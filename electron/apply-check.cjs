const test = require('node:test');
const assert = require('node:assert/strict');
const { createActions } = require('./apply.cjs');

const key = { kind: 'key', key: 'Ñ', layer: 2, value: 'Ctrl + C' };
const dpi = { kind: 'dpi', value: 1600 };
function fixture(options = {}) {
  const commands = [], dialogs = [], inputs = [], writes = [];
  let code = 51, color = [99, 120], effect = 2;
  const stat = { isCharacterDevice: () => true, dev: 1, ino: 2, rdev: 3 };
  const handle = {
    stat: async () => stat, close: async () => {},
    write: async frame => {
      commands.push([...frame.subarray(1)]);
      return { bytesWritten: frame.length };
    },
    read: async dest => {
      dest.set(commands.at(-1));
      if (dest[0] === 0xa1) dest.write(options.build ?? 'v1.1.1 2025-12-11-11:28:56', 1);
      if (dest[0] === 1) dest.writeUInt16BE(12, 1);
      if (dest[0] === 17) dest[1] = 4;
      if (dest[0] === 4) dest.writeUInt16BE(code, 4);
      if (dest[0] === 5 && !options.ignore) code = dest.readUInt16BE(4);
      if (dest[0] === 8) dest.set(dest[2] === 4 ? color : [effect], 3);
      if (dest[0] === 7 && dest[2] === 4) color = [...dest.subarray(3,5)];
      if (dest[0] === 7 && dest[2] === 2) effect = dest[3];
      return { bytesRead: 32 };
    },
  };
  const mouse = { id: 'mouse-1', label: 'Profile 1', value: options.value ?? 800 };
  const apply = createActions({
    confirm: async text => {
      dialogs.push(text);
      if (options.swap) stat.ino++;
      if (options.change) code++;
      return !options.cancel;
    },
    files: { open: async () => handle, lstat: async () => ({ ...stat }) },
    findKeyboard: async () => ({ devices: [{model:'keyboard', node:'hidraw7', firmwareMatch:'1.1.1'}] }),
    findMouse: async () => ({ devices: [{model:'mouse', node:'hidraw1', canReadDpi:true}] }),
    ratbag: async (target, before, value) => {
      if (before) { writes.push({target, value}); mouse.value = value; }
      return structuredClone(mouse);
    },
    delay: async () => {}, canType: () => true, type: async (...args) => inputs.push(args),
  });
  return { apply, commands, dialogs, inputs, writes };
}

test('invalid inputs never reach adapters', async () => {
  const f = fixture();
  for (const request of [null, {}, {kind:'reset'}, {...key,layer:4}, {...key,key:'Fn'},
    {...key,value:'RESET'}, {...dpi,value:1728}, {kind:'button',index:0,value:'Back'},
    {kind:'mouseLight',value:'unknown'}, {kind:'macro',steps:['text ok','key Enter']}]) {
    assert.equal((await f.apply(request)).error, 'invalid');
  }
  for (const list of [f.commands,f.dialogs,f.inputs,f.writes]) assert.equal(list.length,0);
});

test('one ISO key, protocol checks, explicit preview, readback and separately confirmed undo', async () => {
  const f = fixture();
  const result = await f.apply(key);
  assert.equal(result.status, 'verified');
  assert.match(f.dialogs[0], /Ñ.*layer 2/i);
  assert.match(f.dialogs[0], /0x0033.*0x0106/i);
  assert.deepEqual(f.commands.filter(c=>c[0]===5).map(c=>c.slice(0,6)), [[5,2,3,10,1,6]]);
  assert.equal((await f.apply({kind:'undo',token:result.token})).status, 'verified');
  assert.equal(f.dialogs.length, 2);
  assert.deepEqual(f.commands.filter(c=>c[0]===5).at(-1).slice(4,6),[0,51]);
  assert.ok((await f.apply({kind:'undo',token:result.token})).error);
});

test('cancel, stale value, node change or build mismatch prevent writes', async () => {
  for (const options of [{cancel:true},{change:true},{swap:true},{build:'wrong'}]) {
    const f = fixture(options);
    const result = await f.apply(key);
    assert.ok(result.status==='cancelled' || result.error);
    assert.equal(f.commands.some(c=>c[0]===5),false);
  }
});

test('failed readback stops without retrying or silently reverting', async () => {
  const f = fixture({ignore:true});
  assert.equal((await f.apply(key)).error,'uncertain');
  assert.equal((await f.apply(key)).error,'uncertain');
  assert.equal(f.commands.filter(c=>c[0]===5).length,1);
});

test('keyboard RGB uses the volatile color or mode register, never save', async () => {
  const f = fixture();
  for (const value of ['Ice','Off']) assert.equal((await f.apply({kind:'keyboardLight',value})).status,'verified');
  assert.deepEqual(f.commands.filter(c=>c[0]===7).map(c=>c.slice(0,3)), [[7,3,4],[7,3,2]]);
  assert.ok(!f.commands.some(c=>c[0]===9));
});

test('G502 commits only the chosen setting, separately confirmed undo', async () => {
  for (const [request, old] of [[dpi,800],[{kind:'button',index:3,value:'Forward'},[1,4]],
    [{kind:'mouseLight',index:0,value:'Ice'},[1,255,255,255]]]) {
    const f = fixture({value:old});
    const result = await f.apply(request);
    assert.equal(result.status,'reported');
    assert.equal(f.writes.length,1);
    assert.equal((await f.apply({kind:'undo',token:result.token})).status,'reported');
    assert.deepEqual(f.writes[1].value,old);
    const cancelled = fixture({value:old,cancel:true});
    assert.equal((await cancelled.apply(request)).status,'cancelled');
    assert.deepEqual(cancelled.writes,[]);
  }
});

test('macro is parsed completely before review and sends literal text via stdin', async () => {
  const f = fixture();
  const steps = ['text -k Return','wait 100','key ctrl+c'];
  assert.equal((await f.apply({kind:'macro', steps})).status,'sent');
  assert.deepEqual(f.inputs,[[['-'],'-k Return'],[['-M','ctrl','-k','c','-m','ctrl'],'']]);
  assert.match(f.dialogs[0],/text -k Return/);
  const c = fixture({cancel:true});
  await c.apply({kind:'macro',steps});
  assert.deepEqual(c.inputs,[]);
});

test('unchanged, unsupported and stale requests never write', async () => {
  const f = fixture();
  assert.equal((await f.apply({...dpi,value:800})).status,'unchanged');
  assert.equal((await f.apply({kind:'undo',token:'made-up'})).error,'changed');
  assert.equal((await f.apply({kind:'button',index:6,value:'Back'})).error,'unsupported');
  assert.deepEqual(f.writes,[]);
  assert.deepEqual(f.dialogs,[]);
});

test('rejects unsafe steps, excessive waits, oversized text and missing macro focus', async () => {
  const f = fixture();
  for (const steps of [['key ctrl+c','wait 2001'],['text a\nb'],['text '+ 'x'.repeat(81)],
    ['wait 10'],['key ctrl+q'],['text hello','wait 2000','wait 2000','wait 2000']]) {
    assert.equal((await f.apply({kind:'macro',steps})).error,'invalid');
  }
  assert.deepEqual(f.dialogs,[]);
  const apply = createActions({confirm:async()=>true, delay:async()=>{}, canType:()=>false, type:assert.fail});
  assert.equal((await apply({kind:'macro',steps:['text ok']})).error,'focus');
});

test('rejects two G502s without calling ratbagd', async () => {
  const mouse = {model:'mouse',canReadDpi:true,node:'hidraw7'};
  const apply = createActions({findMouse:async()=>({devices:[mouse,mouse]}),ratbag:assert.fail,confirm:assert.fail});
  assert.equal((await apply(dpi)).error,'identity');
});

test('ratbagd readback must match the value and the exact slot or execution stops', async () => {
  let commits = 0;
  const apply = createActions({
    confirm:async()=>true, files:{lstat:async()=>({dev:1,ino:2,rdev:3})},
    findMouse:async()=>({devices:[{model:'mouse',canReadDpi:true,node:'hidraw7'}]}),
    ratbag:async (_,before)=>{
      if (before) commits++;
      return {id:before?'different':'first',value:before?1600:800,label:'Profile',choices:[800,1600]};
    },
  });
  assert.equal((await apply(dpi)).error,'uncertain');
  assert.equal((await apply(dpi)).error,'uncertain');
  assert.equal(commits,1);
});
