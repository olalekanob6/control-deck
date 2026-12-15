const matrix = require('./iso.json');
const { request, checkKeyboard } = require('./keychron.cjs');

const colors = { Ice:[118,207,252], Mint:[100,224,195], Amber:[255,182,96], Coral:[255,133,112] };
const codes = new Map();
function group(first, labels) {
  labels.forEach((name, i) => codes.set(name.toUpperCase(), first + i));
}
group(4, [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890']);
group(40, ['Intro','Esc','Backspace','Tab','Space',"'",'¡','`','+']);
group(50, ['Ç','Ñ','´','º',',','.','-','Caps']);
group(58, Array.from({length:12}, (_,i) => 'F'+(i+1)));
group(70, ['Prt','Scr','Pause','Insert','Home','Page Up','Del','End','Page Down','Arrow Right','Arrow Left','Arrow Down','Arrow Up']);
group(100, ['<','Menu']);
for (const letter of 'ACVXYZ') codes.set('CTRL+'+letter, 0x100 + codes.get(letter));

function keyLabel(code) {
  const name = [...codes].find(([,v]) => v === code)?.[0] ?? (code === 1 ? 'Transparent' : 'Disabled');
  return name + ' (0x' + code.toString(16).padStart(4,'0') + ')';
}

function hueSat([r,g,b]) {
  const top = Math.max(r,g,b);
  const range = top - Math.min(r,g,b);
  const hue = top === r ? (g-b)/range : top === g ? 2+(b-r)/range : 4+(r-g)/range;
  return [Math.round(((hue+6)%6)*255/6),Math.round(255*range/top)];
}

const buttonMap = new Map(['Left click','Right click','Wheel click','Back','Forward'].map((name,i)=>[name,[1,i+1]]));
for (const [name,n] of Object.entries({
  'Scroll left':2,'Scroll right':3,'DPI up':9,'DPI down':10,'DPI shift':11,'Profile select':13,
})) buttonMap.set(name,[2,0x40000000+n]);
// libRatbag 0.18 enum values for pressed and released, Linux evdev key codes.
for (const [name,n] of Object.entries({Copy:46,Paste:47,Undo:44,Redo:21})) {
  buttonMap.set(name,[4,[[1,29],[1,n],[2,n],[2,29]]]);
}
function buttonName(value) {
  return [...buttonMap].find(([,v]) => JSON.stringify(v) === JSON.stringify(value))?.[0];
}

function setting(input) {
  const {kind, key, layer, value, index} = input;
  const color = typeof value === 'string' && Object.hasOwn(colors,value) && colors[value];
  if (kind === 'key' && typeof key === 'string' && Number.isInteger(layer) && layer >= 0 && layer < 4 &&
      typeof value === 'string' && value.length <= 24) {
    const row = matrix.findIndex(line => line.includes(key));
    const code = codes.get(value.trim().toUpperCase().replace(/^CTRL\s*\+\s*/, 'CTRL+'));
    if (row < 0 || !code || !codes.has(key.toUpperCase()) || key === 'Esc' || key === 'Intro') return;
    return { kind, address:[layer,row,matrix[row].indexOf(key)], value:code, name:key+' · layer '+layer,
      valid:n=>n===0 || n===1 || [...codes.values()].includes(n), format:keyLabel };
  }
  if (kind === 'keyboardLight') {
    if (value === 'Off' || value === 'Solid') return { kind, address:[3,2], value:[Number(value==='Solid')],
      name:'RGB effect', valid:([n])=>n<=24, format:([n])=>['off','solid'][n] ?? 'mode '+n };
    if (color) return { kind, address:[3,4], value:hueSat(color), name:'RGB color · brightness and effect unchanged',
      valid:()=>true, format:([h,s])=>'hue '+h+', saturation '+s };
  }
  if (kind === 'dpi') {
    const valid = n=>Number.isInteger(n) && n>=100 && n<=25600 && n%50===0;
    if (valid(value)) return {kind,value,valid,name:'Active resolution',format:n=>n+' DPI'};
  }
  if (kind === 'button' && Number.isInteger(index) && index>=2 && index<=10 && buttonMap.has(value)) {
    // The preview orders the tilt controls before profile cycle. Piper uses the opposite order.
    const slot = [0,1,2,3,4,5,6,7,10,9,8][index];
    return {kind,index:slot,value:buttonMap.get(value),name:'Button '+(index+1)+' · ratbag index '+slot,
      valid:v=>Boolean(buttonName(v)),format:buttonName};
  }
  if (kind === 'mouseLight' && (index===0 || index===1) && (color || value==='Off')) {
    return {kind,index,name:'RGB LED '+index, value:color ? [1,...color] : null,
      valid:v=>Array.isArray(v) && v.length===4 && v[0]<=3 && v.every(n=>Number.isInteger(n)&&n>=0&&n<=255),
      format:([mode,...rgb])=>['Off','Solid','Cycle','Breathing'][mode]+' · RGB '+rgb.join(', ')};
  }
}

async function keyboardValue(handle, target) {
  await checkKeyboard(handle);
  const key = target.kind === 'key';
  const data = await request(handle,key ? 4 : 8,...target.address);
  return key ? data.readUInt16BE(4) : [...data.subarray(3,3+target.value.length)];
}

async function keyboardWrite(handle, target, value) {
  if (target.kind === 'key') await request(handle,5,...target.address,value >> 8,value & 255);
  else await request(handle,7,...target.address,...value);
}

module.exports = { setting, keyboardValue, keyboardWrite };
