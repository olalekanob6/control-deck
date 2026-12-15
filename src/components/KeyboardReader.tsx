import { useState } from 'react';
import { spanishTkl } from '../domain/spanishTkl';

import matrix from '../../electron/iso.json';

const positions = spanishTkl.flatMap((row, r) => row.map((key) => ({
  label: key.name ?? key.label, code: key.code, offset: r * 17 + matrix[r].indexOf(key.code),
})));

const names: Record<number, string> = {
  0: 'Disabled', 1: 'Transparent', 40: 'Intro', 41: 'Esc', 42: 'Backspace', 43: 'Tab', 44: 'Space',
  45: "'", 46: '¡', 47: '`', 48: '+', 50: 'Ç', 51: 'Ñ', 52: '´', 53: 'º', 54: ',', 55: '.', 56: '-',
  57: 'Caps', 70: 'Print Screen', 71: 'Scroll Lock', 72: 'Pause', 73: 'Insert', 74: 'Home', 75: 'Page Up',
  76: 'Delete', 77: 'End', 78: 'Page Down', 79: '→', 80: '←', 81: '↓', 82: '↑', 100: '<', 101: 'Menu',
  224: 'Left Ctrl', 225: 'Left Shift', 226: 'Left Alt', 227: 'Left GUI',
  228: 'Right Ctrl', 229: 'Right Shift', 230: 'Alt Gr', 231: 'Right GUI',
};
function keyName(code: number) {
  if (code >= 4 && code <= 29) return String.fromCharCode(65 + code - 4);
  if (code >= 30 && code <= 39) return String((code - 29) % 10);
  if (code >= 58 && code <= 69) return 'F' + (code - 57);
  return names[code] ?? '—';
}

function Keymap({ codes }: { codes: number[] }) {
  const [selected, setSelected] = useState('Esc');
  const position = positions.find(item => item.code === selected)!;
  return <div className="physical-keymap">
    <label>Physical key
      <select value={selected} onChange={event => setSelected(event.target.value)}>
        {positions.map(item => <option key={item.code} value={item.code}>{item.label}</option>)}
      </select>
    </label>
    <table aria-label="Key assignments on the keyboard">
      <thead><tr><th>Layer</th><th>ISO ES</th><th>QMK</th></tr></thead>
      <tbody>{[0, 1, 2, 3].map(layer => {
        const code = codes[layer * 102 + position.offset];
        return <tr key={layer}><th scope="row">{layer}</th><td>{keyName(code)}</td>
          <td><code>0x{code.toString(16).padStart(4, '0').toUpperCase()}</code></td></tr>;
      })}</tbody>
    </table>
    <p>88 keys · 4 layers · Read only. A dash means the code has no local label.</p>
  </div>;
}

export type ReaderProps = { reading?: UsbSnapshot['model']; setReading: (model?: UsbSnapshot['model']) => void };

export function KeyboardReader({ reading, setReading }: ReaderProps) {
  const [result, setResult] = useState<KeyboardResult>();
  async function read() {
    setReading('keyboard');
    setResult(undefined);
    try {
      setResult(await window.controlDeck!.readKeyboard());
    } catch {
      setResult({ error: 'unavailable' });
    } finally { setReading(); }
  }
  return <div className="usb-reader">
    <button id="read-keyboard" type="button" disabled={Boolean(reading)} onClick={read}>
      {reading === 'keyboard' ? 'Reading…' : 'Verify firmware & read keymap'}
    </button>
    <div role="status">
      {result?.firmware && <div>Firmware verified · {result.firmware}</div>}
      {result?.error && (result.error === 'keymap' ? 'Incomplete keymap. No assignments displayed.'
        : result.error === 'firmware' ? 'Unexpected firmware or build. Keymap skipped.'
        : result.error === 'denied' ? 'HID access denied.'
        : 'No verified response. Check USB identity and permissions.')}
    </div>
    {result?.codes && <Keymap codes={result.codes} />}
  </div>;
}
