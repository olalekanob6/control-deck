const fs = require('node:fs/promises');
const { createHash } = require('node:crypto');
const root = '/sys/bus/usb/devices';

// Only cached Linux attributes. USB release numbers are not firmware versions.
const targets = [
  { model: 'keyboard', usbId: '3434:0531', vendor: 'keychron', name: /^(keychron )?c3 pro 8k( iso)?( rgb)?( keyboard)?$/ },
  { model: 'mouse', usbId: '046d:c08b', vendor: 'logitech', name: /^(logitech )?g502 hero( gaming mouse)?$/ },
];

function attributes(files, entry) {
  return async (field, pattern) => {
    const value = (await files.readFile(`${root}/${entry}/${field}`, 'utf8'))
      .trim().replace(/\s+/g, ' ').toLowerCase();
    if (pattern && !pattern.test(value)) throw new Error('Invalid USB attribute');
    return value;
  };
}

// SHA-256 of each HID report descriptor in the official C3 Pro 8K ISO 1.1.1 image.
// This is a match against public descriptors, never an attestation of flash contents.
const reference = [
  'a1ba560f93538ef8853ffea0b8ef51366a4873d0497b8ee54669f4bc3425ff78',
  'b464b2658e8e41b89af847112efa3c3059c330864e10094425c0b92d55e24d89',
  '10f5a3c8fe3cb29d111584cea1193f0f3ed1eaf8127871e35d04c06b5cbfdd16',
];

function keychronReference(release, hashes) {
  if (release === '0111' && hashes.length === reference.length &&
      reference.every((hash, index) => hashes[index] === hash)) return '1.1.1';
}

// Check the permission bits needed for a request/reply, without opening /dev.
async function interfaceInfo(files, iface, usbId, onNode, onDescriptor) {
  const intervals = [];
  let access = 'unknown';
  try {
    const children = await files.readdir(root + '/' + iface);
    for (const ep of children.filter(name => /^ep_8[1-9a-f]$/i.test(name))) {
      const field = attributes(files, iface + '/' + ep);
      if (await field('type') === 'interrupt') {
        intervals.push(await field('interval', /^\d{1,8}(us|ms)$/));
      }
    }
    const matches = children.filter(name => /^0003:[a-f0-9]{4}:[a-f0-9]{4}\.[a-f0-9]+$/i.test(name) &&
      name.toLowerCase().startsWith('0003:' + usbId + '.'));
    if (matches.length === 1) {
      const hid = root + '/' + iface + '/' + matches[0];
      if (onDescriptor) {
        const bytes = await files.readFile(hid + '/report_descriptor').catch(() => null);
        if (bytes) onDescriptor(createHash('sha256').update(bytes).digest('hex'));
      }
      const nodes = (await files.readdir(hid + '/hidraw'))
        .filter(name => /^hidraw\d+$/.test(name));
      if (nodes.length === 1) {
        await files.access('/dev/' + nodes[0], fs.constants.R_OK | fs.constants.W_OK);
        access = 'available';
        onNode?.(nodes[0]);
      }
    }
  } catch (error) {
    if (error.code === 'EACCES' || error.code === 'EPERM') access = 'denied';
  }
  return { intervals, access };
}

async function inspect(files, entries, entry, scope) {
  const read = attributes(files, entry);
  if (scope && (await read('idVendor') !== scope.usbId.slice(0, 4) ||
      await read('idProduct') !== scope.usbId.slice(5))) return null;
  const name = await read('product');
  const target = targets.find(item => item.name.test(name));
  if (!target || (scope && scope !== target) || !(await read('manufacturer')).startsWith(target.vendor)) return null;

  const word = /^[a-f0-9]{4}$/;
  const byte = /^[a-f0-9]{2}$/;
  const usbId = async () => (await read('idVendor', word)) + ':' + (await read('idProduct', word));
  if (await usbId() !== target.usbId) throw new Error('Model mismatch');
  const usbVersion = await read('version', /^\d{1,2}\.\d{2}$/);
  const deviceRelease = await read('bcdDevice', word);
  let build;
  if (target.model === 'mouse' && deviceRelease === '2703' &&
      await read('configuration').catch(() => '') === 'u127.03_b0010') {
    build = 'U127.03_B0010';
  }
  const config = await read('bConfigurationValue', /^\d{1,3}$/);
  const count = Number(await read('bNumInterfaces', /^\d{1,3}$/));
  const prefix = entry + ':' + config + '.';
  const names = entries.filter(item => item.startsWith(prefix) && /^\d{1,3}$/.test(item.slice(prefix.length)));
  if (!count || names.length !== count) throw new Error('Incomplete descriptor set');

  const interfaces = [];
  const hashes = [];
  const review = target.model === 'keyboard' && deviceRelease === '0111' &&
    usbVersion === '2.00' && config === '1' && count === 3;
  let node;
  for (const iface of names) {
    const get = attributes(files, iface);
    const classCode = await get('bInterfaceClass', byte);
    const number = parseInt(await get('bInterfaceNumber', byte), 16);
    if (iface !== prefix + number) throw new Error('Interface mismatch');
    interfaces.push({
      number,
      classCode,
      ...(classCode === '03' && await interfaceInfo(files, iface, target.usbId, name => {
        if (iface === prefix + '1') node = name;
      }, review ? hash => { hashes[number] = hash; } : undefined)),
      subclass: await get('bInterfaceSubClass', byte),
      protocol: await get('bInterfaceProtocol', byte),
    });
  }
  // Reject a swap, disappearance or reconfiguration during this snapshot.
  if (await usbId() !== target.usbId || await read('bConfigurationValue') !== config ||
      await read('bcdDevice') !== deviceRelease) throw new Error('Device changed');
  interfaces.sort((a, b) => a.number - b.number);
  const firmwareMatch = review && interfaces.every((item, index) =>
    item.number === index && item.classCode === '03' && item.subclass === (index ? '00' : '01') &&
    item.protocol === (index ? '00' : '01')) && keychronReference(deviceRelease, hashes);
  const exact = Boolean(build && node && config === '1' && usbVersion === '2.00' &&
    interfaces.length === 2 && interfaces[0].number === 0 && interfaces[0].classCode === '03' &&
    interfaces[0].subclass === '01' && interfaces[0].protocol === '02' &&
    interfaces[1].number === 1 && interfaces[1].classCode === '03' && interfaces[1].subclass === '00' &&
    interfaces[1].protocol === '00');
  return {
    model: target.model, usbId: target.usbId, deviceRelease, usbVersion, configuration: Number(config), interfaces,
    ...(firmwareMatch && { firmwareMatch }), ...(build && { build }), ...(exact && { canReadDpi: true }),
    ...(scope && (exact || firmwareMatch) && node && { node }),
  };
}

async function scan(files, scope) {
  const result = { devices: [], partial: false };
  try {
    const entries = await files.readdir(root);
    for (const entry of entries) {
      if (!/^\d+-\d+(?:\.\d+)*$/.test(entry)) continue;
      try {
        const device = await inspect(files, entries, entry, scope);
        if (device) result.devices.push(device);
      } catch {
        result.partial = true;
      }
    }
    return result;
  } catch {
    return { error: true };
  }
}

function lookup(files = fs) {
  return scan(files);
}

// Private to the main process. Do not send node names across IPC.
function findMouse(files) {
  return scan(files, targets.find(item => item.model === 'mouse'));
}

function findKeyboard(files) {
  return scan(files, targets.find(item => item.model === 'keyboard'));
}

function createLookupHandler(currentWindowContents, entryUrl, search = lookup, acceptsInput = false) {
  return ({ sender, senderFrame }, input) => {
    if (!senderFrame || sender !== currentWindowContents() || senderFrame !== sender.mainFrame ||
        senderFrame.url !== entryUrl) return { error: true };
    return acceptsInput ? search(input) : search();
  };
}

module.exports = { keychronReference, lookup, findKeyboard, findMouse, createLookupHandler };
