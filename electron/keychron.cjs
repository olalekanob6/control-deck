const fs = require('node:fs/promises');
const { requestReply, withDevice } = require('./hid.cjs');
const { findKeyboard } = require('./lookup.cjs');

const firmware = 'v1.1.1 2025-12-11-11:28:56';
const expected = Buffer.from(firmware + '\0', 'ascii');

// Linux hidraw requires report ID 0 before an unnumbered 32-byte output report.
function request(handle, ...bytes) {
  const frame = Buffer.alloc(33);
  frame.set(bytes, 1);
  return requestReply(handle, frame, 32, Buffer.from(bytes));
}

async function checkProtocol(handle) {
  const via = await request(handle, 0x01);
  if (via.readUInt16BE(1) !== 12) throw new Error('protocol');
  const layers = await request(handle, 0x11);
  if (layers[1] !== 4) throw new Error('layers');
}

async function readLayers(handle) {
  await checkProtocol(handle);
  const size = 4 * 6 * 17 * 2;
  const codes = [];
  for (let offset = 0; offset < size; offset += 28) {
    const count = Math.min(28, size - offset);
    const reply = await request(handle, 0x12, offset >> 8, offset & 255, count);
    for (let i = 0; i < count; i += 2) codes.push(reply.readUInt16BE(4 + i));
  }
  return codes;
}

async function verifyAndRead(handle) {
  const reply = await request(handle, 0xa1);
  if (!reply.subarray(1, 1 + expected.length).equals(expected)) return { error: 'firmware' };
  try {
    return { firmware, codes: await readLayers(handle) };
  } catch {
    return { firmware, error: 'keymap' };
  }
}

function readKeyboard(files = fs, find = findKeyboard) {
  return withDevice(files, find, device => device.model === 'keyboard' && device.firmwareMatch === '1.1.1',
    verifyAndRead);
}

async function checkKeyboard(handle) {
  const reply = await request(handle, 0xa1);
  if (!reply.subarray(1, 1 + expected.length).equals(expected)) throw new Error('firmware');
  await checkProtocol(handle);
}

module.exports = { readKeyboard, checkKeyboard, request };
