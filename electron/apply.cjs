const fs = require('node:fs/promises');
const { execFile } = require('node:child_process');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { isDeepStrictEqual: same } = require('node:util');
const { randomUUID } = require('node:crypto');
const { withDevice } = require('./hid.cjs');
const { findKeyboard, findMouse } = require('./lookup.cjs');
const { setting, keyboardValue, keyboardWrite } = require('./settings.cjs');

// No renderer input in a command line. In particular, literal text uses stdin.
function execute(file, args, stdin) {
  return new Promise((resolve, reject) => {
    const child = execFile(file, args, { timeout: 10000, maxBuffer: 65536, shell: false },
      (error, stdout) => error ? reject(error) : resolve(stdout));
    child.stdin.on('error', reject);
    child.stdin.end(stdin);
  });
}

async function ratbag({kind,index}, before, value) {
  const script = await fs.readFile(path.join(__dirname,'ratbag.py'), 'utf8');
  return JSON.parse(await execute('/usr/bin/python3', ['-I','-c',script],
    JSON.stringify({target:{kind,index},before,value})));
}

function parseMacro(steps) {
  if (!Array.isArray(steps) || steps.length < 1 || steps.length > 10) return;
  const actions = [];
  let pause = 0;
  for (const step of steps) {
    if (typeof step !== 'string' || step.length > 85) return;
    if (/^text [\p{L}\p{N}\p{P}\p{S} ]{1,80}$/u.test(step)) {
      actions.push({args:['-'],text:step.slice(5)});
    } else if (/^key ctrl\+[acvxyz]$/.test(step)) {
      actions.push({args:['-M','ctrl','-k',step.at(-1),'-m','ctrl'],text:''});
    } else if (/^wait [1-9]\d{0,3}$/.test(step)) {
      const ms = Number(step.slice(5));
      pause += ms;
      if (ms > 2000 || pause > 5000) return;
      actions.push({ms});
    } else return;
  }
  if (actions.some(a=>a.args)) return actions;
}

async function macro(io, steps) {
  const actions = parseMacro(steps);
  if (!actions) return {error:'invalid'};
  if (!await io.confirm('Wayland · send keystrokes once\n\n'+steps.join('\n')+
    '\n\nYou have 3 seconds to focus the destination. Input follows focus and cannot be undone. Avoid terminals and password fields.', true)) {
    return {status:'cancelled'};
  }
  await io.delay(3000);
  let sent = 0;
  try {
    for (const action of actions) {
      if (!io.canType()) return {error:sent ? 'interrupted' : 'focus'};
      if (action.ms) await io.delay(action.ms);
      else {
        await io.type(action.args,action.text);
        sent++;
      }
    }
    return {status:'sent'};
  } catch { return {error:'interrupted'}; }
}

const mouseLabel = 'Logitech G502 HERO · 046d:c08b · U127.03_B0010';
const keyboardLabel = 'Keychron C3 Pro 8K ISO · 3434:0531 · v1.1.1';
function createActions(overrides) {
  const io = { files:fs, findKeyboard, findMouse, ratbag, delay,
    type:(args,text)=>execute('/usr/bin/wtype',args,text), ...overrides };
  let undo;
  let uncertain = false;

  async function review(target, restore, adapter) {
    const before = await adapter.read();
    if (!target.valid(before.value)) return {error:'unsupported'};
    if (restore && (!same(before.id,restore.id) || !same(before.value,restore.after))) return {error:'changed'};
    const next = restore ? restore.before : target.value ?? [0,...before.value.slice(1)];
    if (same(before.value,next)) return {status:'unchanged'};
    if (before.choices && !before.choices.includes(target.kind==='dpi' ? next : next[0])) return {error:'unsupported'};
    const detail = [
      before.label, target.name, target.format(before.value)+'  →  '+target.format(next), '',
      adapter.warning, 'Close other device editors. Keep this device connected.',
      'Only the last change can be undone during this session.',
    ].join('\n');
    if (!await io.confirm((restore ? 'Restore previous value\n' : '')+detail,false)) return {status:'cancelled'};
    if (!same(before,await adapter.read())) return {error:'changed'};
    if (adapter.present && !await adapter.present()) return {error:'changed'};
    try {
      const after = await adapter.write(before,next);
      if (!same(after.id,before.id) || !same(after.value,next)) throw new Error('readback');
      undo = restore ? undefined : {target,id:before.id,before:before.value,after:next,token:randomUUID()};
      return {status:adapter.status, token:undo?.token, summary:target.name+' · '+target.format(next)};
    } catch {
      uncertain = true;
      undo = undefined;
      return {error:'uncertain'};
    }
  }

  async function mouseId() {
    const result = await io.findMouse(io.files);
    const device = result.devices?.[0];
    if (result.partial || result.devices?.length!==1 || device.model!=='mouse' || !device.canReadDpi ||
        !/^hidraw\d+$/.test(device.node)) throw new Error('identity');
    const {dev,ino,rdev} = await io.files.lstat('/dev/'+device.node);
    return [device.node,dev,ino,rdev].join('/');
  }

  async function mouse(target, restore) {
    const node = await mouseId();
    async function access(before, next) {
      if (await mouseId()!==node) throw new Error('identity');
      const raw = await io.ratbag(target,before?.raw,next);
      if (await mouseId()!==node) throw new Error('identity');
      return {raw, id:[node,raw.id], label:mouseLabel+'\n'+raw.label, value:raw.value, choices:raw.choices};
    }
    return review(target,restore,{
      read:()=>access(), write:access, status:'reported',
      warning:'ratbagd will commit to the active profile. Changes can persist. Verification uses the service state.',
    });
  }

  return async input => {
    if (uncertain) return {error:'uncertain'};
    if (!input || typeof input!=='object') return {error:'invalid'};
    const restore = input.kind==='undo' && undo && undo.token===input.token ? undo : undefined;
    if (input.kind==='undo' && !restore) return {error:'changed'};
    if (input.kind==='macro') return macro(io,input.steps);
    const target = restore?.target ?? setting(input);
    if (!target) return {error:'invalid'};
    if (target.kind==='key' || target.kind==='keyboardLight') {
      return withDevice(io.files, io.findKeyboard, d=>d.model==='keyboard' && d.firmwareMatch==='1.1.1',
        async (handle,id,present)=>{
          async function read() {
            if (!await present()) throw new Error('identity');
            return {id,label:keyboardLabel,value:await keyboardValue(handle,target)};
          }
          return review(target,restore,{
            read, present, status:'verified',
            warning:target.kind==='key' ? 'This remap persists in the keyboard.' : 'Temporary RGB setting. No EEPROM save.',
            async write(before,value) {
              await keyboardWrite(handle,target,value);
              return read();
            },
          });
        });
    }
    try { return await mouse(target,restore); }
    catch (error) { return {error:error.message==='identity' ? 'identity' : 'ratbag'}; }
  };
}

module.exports = { createActions };
