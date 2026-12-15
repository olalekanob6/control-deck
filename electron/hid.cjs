const fs = require('node:fs/promises');
const { setTimeout: delay } = require('node:timers/promises');
async function requestReply(handle, frame, size, header) {
  const started = performance.now();
  const { bytesWritten } = await handle.write(frame);
  if (bytesWritten !== frame.length) throw new Error('transfer');
  const response = Buffer.alloc(64);
  while (performance.now() - started < 750) {
    try {
      const { bytesRead } = await handle.read(response, 0, response.length, null);
      if (performance.now() - started >= 750 || bytesRead !== size || !response.subarray(0, header.length).equals(header)) {
        throw new Error('response');
      }
      return response;
    } catch (error) {
      // Wait for this single request to complete on the nonblocking file descriptor.
      if (error.code !== 'EAGAIN') throw error;
      await delay(5);
    }
  }
  throw new Error('timeout');
}

async function target(files, find, eligible) {
  const snapshot = await find(files);
  if (snapshot.partial || snapshot.devices?.length !== 1) return null;
  const device = snapshot.devices[0];
  return eligible(device) && /^hidraw\d+$/.test(device.node)
    ? '/dev/' + device.node : null;
}

async function withDevice(files, find, eligible, query) {
  let handle;
  try {
    const path = await target(files, find, eligible);
    if (!path) return { error: 'identity' };
    const { O_RDWR, O_NONBLOCK, O_NOFOLLOW } = fs.constants;
    handle = await files.open(path, O_RDWR | O_NONBLOCK | O_NOFOLLOW);
    // Validate the open node again before sending anything.
    const opened = await handle.stat();
    if (!opened.isCharacterDevice() || await target(files, find, eligible) !== path) return { error: 'identity' };
    const current = await files.lstat(path);
    if (opened.dev !== current.dev || opened.ino !== current.ino || opened.rdev !== current.rdev) {
      return { error: 'identity' };
    }
    const id = [path, opened.dev, opened.ino, opened.rdev].join('/');
    async function stillPresent() {
      if (await target(files, find, eligible) !== path) return false;
      const now = await files.lstat(path);
      return id === [path, now.dev, now.ino, now.rdev].join('/');
    }
    return await query(handle, id, stillPresent);
  } catch (error) {
    return { error: ['EACCES', 'EPERM'].includes(error.code) ? 'denied' : 'unavailable' };
  } finally {
    if (handle) await handle.close().catch(() => {});
  }
}

module.exports = { requestReply, withDevice };
