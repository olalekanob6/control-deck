const test = require('node:test');
const assert = require('node:assert/strict');
const { readKeyboard } = require('./keychron.cjs');

const firmware = 'v1.1.1 2025-12-11-11:28:56';
const eligible = { model: 'keyboard', firmwareMatch: '1.1.1', node: 'hidraw7' };

function simulate({ device = eligible, replace, partial = false, change = false } = {}) {
  const requests = [];
  const stat = { isCharacterDevice: () => true, dev: 1, ino: 2, rdev: 3 };
  let opens = 0;
  let closed = false;
  const handle = {
    stat: async () => stat,
    close: async () => { closed = true; },
    write: async bytes => {
      requests.push(Buffer.from(bytes));
      return { bytesWritten: bytes.length };
    },
    read: async dest => {
      const reply = Buffer.from(requests.at(-1).subarray(1));
      if (reply[0] === 0xa1) reply.write(firmware, 1);
      if (reply[0] === 1) reply.writeUInt16BE(12, 1);
      if (reply[0] === 0x11) reply[1] = 4;
      if (reply[0] === 0x12) {
        for (let i = 0; i < reply[3]; i += 2) reply.writeUInt16BE((reply.readUInt16BE(1) + i) / 2, 4+i);
      }
      const result = replace?.(reply) ?? reply;
      result.copy(dest);
      return { bytesRead: result.length };
    },
  };
  const files = {
    open: async path => {
      assert.equal(path, '/dev/hidraw7');
      opens++;
      return handle;
    },
    lstat: async () => stat,
  };
  const find = async () => ({ partial, devices: change && opens ? [] : [device] });
  return { requests, run: () => readKeyboard(files, find), opens: () => opens, closed: () => closed };
}

test('reads the exact firmware, VIA 12 and four complete 6x17 layers once', async () => {
  const io = simulate();
  const result = await io.run();
  assert.equal(result.firmware, firmware);
  assert.deepEqual(result.codes, Array.from({length: 408}, (_, i) => i));
  assert.equal(io.closed(), true);
  assert.equal(io.requests.length, 33);
  for (const [i, request] of io.requests.entries()) {
    const expected = Buffer.alloc(33);
    const offset = (i - 3) * 28;
    expected.set(i < 3 ? [0, [0xa1, 1, 0x11][i]] :
      [0, 0x12, offset >> 8, offset & 255, Math.min(28, 816 - offset)]);
    assert.deepEqual(request, expected);
  }
});

test('rejects mismatched, denied, ambiguous or stale targets before sending', async () => {
  for (const options of [{device:{...eligible,node:undefined}}, {device:{...eligible,firmwareMatch:'1.1.0'}},
    {device:{...eligible, model:'mouse'}}, {partial:true}, {change:true}]) {
    const io = simulate(options);
    assert.deepEqual(await io.run(), {error:'identity'});
    assert.equal(io.requests.length, 0);
    assert.equal(io.opens(), options.change ? 1 : 0);
    assert.equal(io.closed(), Boolean(options.change));
  }
});

test('never queries VIA on any unexpected firmware or build reply', async () => {
  for (const replace of [r => r.subarray(0, 28), r => { r[0] = 0; }, r => { r[6] = 48; },
    r => { r[26] = 48; }, r => { r[27] = 65; }, () => { throw new Error('gone'); }]) {
    const io = simulate({replace});
    const result = await io.run();
    assert.ok(result.error);
    assert.equal(result.firmware, undefined);
    assert.equal(io.requests.length, 1);
    assert.ok(io.closed());
  }
});

test('stops at a VIA mismatch and discards partial keymaps', async () => {
  for (const [command, index, count] of [[1,2,2],[0x11,1,3],[0x12,2,4],[0x12,3,4]]) {
    const io = simulate({ replace: r => { if (r[0] === command) r[index]++; } });
    assert.deepEqual(await io.run(), {firmware, error:'keymap'});
    assert.equal(io.requests.length, count);
    assert.ok(io.closed());
  }
});
