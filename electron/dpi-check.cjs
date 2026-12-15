const test = require('node:test');
const assert = require('node:assert/strict');
const { readDpi, querySensor } = require('./dpi.cjs');

const report = (...values) => Buffer.concat([Buffer.from(values), Buffer.alloc(20 - values.length)]);
const feature = report(0x11, 0xff, 0, 0x05, 10, 0, 1);
const resolution = report(0x11, 0xff, 10, 0x25, 0, 0x03, 0x20);
function transport(replies) {
  return {
    requests: [],
    async write(bytes) { this.requests.push(Buffer.from(bytes)); return { bytesWritten: bytes.length }; },
    async read(bytes) {
      const frame = replies.shift();
      if (frame instanceof Error) throw frame;
      frame.copy(bytes);
      return { bytesRead: frame.length };
    },
  };
}

test('sends only GetFeature(AdjustableDPI) and GetSensorDpi(0)', async () => {
  const io = transport([feature, resolution]);
  assert.equal(await querySensor(io), 800);
  assert.deepEqual(io.requests, [report(17,255,0,5,34,1), report(17,255,10,37,0)]);
});

test('refuses mismatched, missing, short and error replies without a second request', async () => {
  for (const bad of [Buffer.alloc(7), report(17,255,255,0,5,1), report(17,255,0,5,0),
    report(17,255,0,5,9,0,1), report(17,255,0,5,10,0,2), report(17,255,0,7,10,0,1), new Error('gone')]) {
    const io = transport([bad]);
    await assert.rejects(querySensor(io));
    assert.equal(io.requests.length, 1);
  }
});

test('rejects invalid sensor index, out-of-range DPI and wrong response header', async () => {
  for (const bad of [report(17,255,10,37,1,3,32), report(17,255,10,37,0,0,0), report(17,255,10,39,0,3,32)]) {
    const io = transport([feature, bad]);
    await assert.rejects(querySensor(io));
    assert.equal(io.requests.length, 2);
  }
});

test('does not open a node without one unambiguous exact target', async () => {
  let opened = false;
  const files = { open: async () => { opened = true; } };
  for (const devices of [[], [{model:'keyboard'}], [{model:'mouse'}], [{model:'mouse'}, {model:'mouse'}]]) {
    assert.deepEqual(await readDpi(files, async () => ({devices, partial:false})), {error:'identity'});
  }
  assert.equal(opened, false);
});

test('checks the opened node and closes it on mismatch before sending', async () => {
  const io = transport([]);
  let closed = false;
  io.close = async () => { closed = true; };
  io.stat = async () => ({isCharacterDevice: () => true, ino:1});
  const files = { open: async () => io, lstat: async () => ({ino:2}) };
  const find = async () => ({devices:[{model:'mouse',canReadDpi:true,node:'hidraw7'}],partial:false});
  assert.deepEqual(await readDpi(files, find), {error:'identity'});
  assert.equal(closed, true);
  assert.equal(io.requests.length, 0);
});

test('times out a silent device without repeating the request', async () => {
  const io = transport([]);
  io.read = async () => { throw Object.assign(new Error(), {code:'EAGAIN'}); };
  await assert.rejects(querySensor(io), /timeout/);
  assert.equal(io.requests.length, 1);
});
