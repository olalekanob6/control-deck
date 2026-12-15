const fs = require('node:fs/promises');
const { requestReply, withDevice } = require('./hid.cjs');
const { findMouse } = require('./lookup.cjs');

// Fixed HID++ long reports for one reviewed wired G502 HERO variant.
// No dynamic commands, writes to settings, fallback reports or retries.
async function exchange(handle, request) {
  const frame = Buffer.alloc(20);
  frame.set(request);
  return requestReply(handle, frame, 20, frame.subarray(0, 4));
}

async function querySensor(handle) {
  const feature = await exchange(handle, [0x11, 0xff, 0, 0x05, 0x22, 0x01]);
  if (feature[4] !== 10 || feature[5] !== 0 || feature[6] !== 1) throw new Error('feature');
  const state = await exchange(handle, [0x11, 0xff, feature[4], 0x25, 0]);
  const dpi = state.readUInt16BE(5);
  if (state[4] !== 0 || dpi < 100 || dpi > 25600 || dpi % 50 !== 0) throw new Error('sensor');
  return dpi;
}

function readDpi(files = fs, find = findMouse) {
  return withDevice(files, find, device => device.model === 'mouse' && device.canReadDpi,
    async handle => ({ dpi: await querySensor(handle) }));
}

module.exports = { readDpi, querySensor };
