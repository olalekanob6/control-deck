const test = require('node:test');
const assert = require('node:assert/strict');
const { lookup, createLookupHandler } = require('./lookup.cjs');

const keyboard = {
  manufacturer: 'Keychron', product: 'Keychron C3 Pro 8K ISO RGB', idVendor: '3434', idProduct: '0531',
  bcdDevice: '0110', version: ' 2.00', bConfigurationValue: '1', bNumInterfaces: '1',
};
const mouse = {
  ...keyboard, manufacturer: 'Logitech', product: 'G502 HERO Gaming Mouse', idVendor: '046d', idProduct: 'C08B',
};
const hid = { bInterfaceNumber: '00', bInterfaceClass: '03', bInterfaceSubClass: '01', bInterfaceProtocol: '02' };

function fakeSysfs(entries) {
  const reads = [];
  return {
    reads,
    readdir: async (path) => {
      if (path !== '/sys/bus/usb/devices') return [];
      return ['usb1', '..', ...Object.keys(entries)];
    },
    readFile: async path => {
      reads.push(path);
      const [, entry, field] = /^\/sys\/bus\/usb\/devices\/([^/]+)\/([^/]+)$/.exec(path);
      const value = entries[entry][field];
      if (!value) throw new Error('denied');
      return value+'\n';
    },
  };
}

test('reads only selected USB descriptor fields and the active interface configuration', async () => {
  const files = fakeSysfs({ '1-1': keyboard, '1-1:1.0': hid, '1-1:2.0': hid, '1-2.1': mouse, '1-2.1:1.0': hid });
  const result = await lookup(files);
  assert.equal(result.partial, false);
  assert.deepEqual(result.devices.map(d => d.model), ['keyboard', 'mouse']);
  assert.deepEqual(result.devices[1], {
    model: 'mouse', usbId: '046d:c08b', deviceRelease: '0110', usbVersion: '2.00',
    configuration: 1, interfaces: [{ number: 0, classCode: '03', subclass: '01', protocol: '02', access: 'unknown', intervals: [] }],
  });
  assert.equal(files.reads.some(path => /serial|hidraw|event|:2\.0/.test(path)), false);
  assert.doesNotMatch(JSON.stringify(result), /1-1|1-2|sys\/bus/);
});

test('rejects similar models and conflicting product IDs without reading configurations', async () => {
  const files = fakeSysfs({
    '1-1': { ...keyboard, product: 'Keychron C3 Pro' },
    '1-2': { ...mouse, product: 'G502 X' },
    '1-3': { ...mouse, product: 'G502 SE HERO' },
    '1-4': { ...mouse, manufacturer: 'Other' },
    '1-5': { ...keyboard, idProduct: '0530' },
  });
  const result = await lookup(files);
  assert.deepEqual(result.devices, []);
  assert.equal(result.partial, true);
  assert.equal(files.reads.some(path => path.endsWith('bConfigurationValue')), false);
});

test('retains duplicate matches without selecting a unit', async () => {
  const files = fakeSysfs({ '1-1': mouse, '1-1:1.0': hid, '2-1': mouse, '2-1:1.0': hid });
  const result = await lookup(files);
  assert.deepEqual(result.devices.map(d => d.model), ['mouse', 'mouse']);
});

test('flags missing, denied or malformed data without leaking paths or retrying', async () => {
  const files = fakeSysfs({ '1-1': {}, '1-2': { ...mouse, bcdDevice: 'bad-field' }, '1-3': keyboard });
  const result = await lookup(files);
  assert.equal(result.partial, true);
  assert.doesNotMatch(JSON.stringify(result), /bad-field|denied/);
  assert.deepEqual(await lookup({ readdir: async () => { throw new Error('denied'); } }), { error: true });
});

test('drops a device disconnected during the scan', async () => {
  const files = fakeSysfs({ '1-1': mouse, '1-1:1.0': hid });
  const read = files.readFile;
  let productReads = 0;
  files.readFile = async path => path.endsWith('/idProduct') && ++productReads === 2 ? '0000' : read(path);
  assert.deepEqual(await lookup(files), { devices: [], partial: true });
});
test('only the app window main frame at its exact entry URL may request a lookup', async () => {
  const url = 'file:///app/dist/index.html';
  const frame = { url };
  const sender = { mainFrame: frame };
  let calls = 0;
  const handler = createLookupHandler(() => sender, url, async () => ++calls);
  for (const event of [{sender, senderFrame:{url}}, {sender:{mainFrame:frame}, senderFrame:frame}, {sender, senderFrame:null}]) {
    assert.deepEqual(await handler(event), { error: true });
  }
  frame.url += '#untrusted';
  assert.deepEqual(await handler({sender, senderFrame:frame}), { error: true });
  frame.url = url;
  assert.equal(await handler({sender, senderFrame:frame}), 1);
});

test('shows endpoint intervals and checks permissions only for matching HID nodes without opening them', async () => {
  const files = fakeSysfs({ '1-1': mouse, '1-1:1.0': hid });
  const dir = '/sys/bus/usb/devices/1-1:1.0';
  const originalList = files.readdir;
  const originalRead = files.readFile;
  const checked = [];
  files.readdir = async path => {
    if (path === dir) return ['ep_81', 'ep_02', '0003:046D:C08B.0001', '0003:046D:ABCD.0002'];
    if (path === dir+'/0003:046D:C08B.0001/hidraw') return ['hidraw8', '../../bad'];
    return originalList(path);
  };
  files.readFile = async path => {
    if (path === dir+'/ep_81/interval') return '1ms\n';
    if (path === dir+'/ep_81/type') return 'Interrupt\n';
    return originalRead(path);
  };
  files.access = async path => {
    checked.push(path);
    throw Object.assign(new Error('Denied'), {code:'EACCES'});
  };
  const failed = await lookup(files);
  assert.deepEqual(checked, ['/dev/hidraw8']);
  assert.equal(failed.devices[0].interfaces[0].access, 'denied');
  assert.deepEqual(failed.devices[0].interfaces[0].intervals, ['1ms']);
  files.access = async () => {};
  const allowed = await lookup(files);
  assert.equal(allowed.devices[0].interfaces[0].access, 'available');
  assert.doesNotMatch(JSON.stringify(allowed), /hidraw|sys\/bus/);
});

test('exposes only the reviewed G502 HERO USB configuration label', async () => {
  const snapshot = configuration => lookup(fakeSysfs({
    '1-1': { ...mouse, bcdDevice: '2703', configuration }, '1-1:1.0': hid,
  }));
  assert.equal((await snapshot('U127.03_B0010')).devices[0].build, 'U127.03_B0010');
  assert.equal((await snapshot('other')).devices[0].build, undefined);
});

test('restricts DPI to the exact wired mouse interfaces and keeps the node private', async () => {
  const descriptor = { ...mouse, bcdDevice: '2703', configuration: 'U127.03_B0010', bNumInterfaces: '2' };
  const secondary = { ...hid, bInterfaceNumber: '01', bInterfaceSubClass: '00', bInterfaceProtocol: '00' };
  const files = fakeSysfs({ '1-1': descriptor, '1-1:1.0': hid, '1-1:1.1': secondary });
  const dir = '/sys/bus/usb/devices/1-1:1.1';
  const list = files.readdir;
  files.readdir = async path => {
    if (path === dir) return ['0003:046D:C08B.0001'];
    if (path === dir+'/0003:046D:C08B.0001/hidraw') return ['hidraw7'];
    return list(path);
  };
  files.access = async () => {};
  const result = await lookup(files);
  assert.equal(result.devices[0].canReadDpi, true);
  assert.doesNotMatch(JSON.stringify(result), /hidraw/);
  const { findMouse } = require('./lookup.cjs');
  assert.equal((await findMouse(files)).devices[0].node, 'hidraw7');
  descriptor.configuration = 'other';
  assert.equal((await lookup(files)).devices[0].canReadDpi, undefined);
  descriptor.configuration = 'U127.03_B0010';
  secondary.bInterfaceNumber = '00';
  assert.equal((await findMouse(files)).devices[0]?.node, undefined);
  secondary.bInterfaceNumber = '01';
  const read = files.readFile;
  files.readFile = async path => path.endsWith('1.0/bInterfaceSubClass') ? '00' : read(path);
  assert.equal((await findMouse(files)).devices[0]?.node, undefined);
});

test('matches the 1.1.1 reference only with all three ordered Keychron HID descriptors', () => {
  const { keychronReference } = require('./lookup.cjs');
  const hashes = [
    'a1ba560f93538ef8853ffea0b8ef51366a4873d0497b8ee54669f4bc3425ff78',
    'b464b2658e8e41b89af847112efa3c3059c330864e10094425c0b92d55e24d89',
    '10f5a3c8fe3cb29d111584cea1193f0f3ed1eaf8127871e35d04c06b5cbfdd16',
  ];
  assert.equal(keychronReference('0111', hashes), '1.1.1');
  assert.equal(keychronReference('0110', hashes), undefined);
  for (const invalid of [[], hashes.slice(1), hashes.toReversed(), [...hashes, ''], hashes.with(1, undefined)]) {
    assert.equal(keychronReference('0111', invalid), undefined);
  }
});
