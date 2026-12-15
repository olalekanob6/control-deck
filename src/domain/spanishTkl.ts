// Quarter-key units keep the alphanumeric and navigation blocks aligned.
// This is a visual preview, independent of any firmware matrix or scan codes.
interface KeyDef {
  label: string;
  code: string;
  width: number;
  start?: number;
  name?: string;
}

function key(label: string, width = 4, code = label, name?: string): KeyDef {
  return { label, width, code, name };
}

function keys(labels: string) {
  return labels.split(' ').map(label => key(label));
}

function at(start: number, entry: KeyDef) {
  return { ...entry, start };
}

const rows: KeyDef[][] = [
  [
    key('Esc'), at(9, key('F1')), ...keys('F2 F3 F4'), at(27, key('F5')), ...keys('F6 F7 F8'),
    at(45, key('F9')), ...keys('F10 F11 F12'), at(63, key('Prt')), ...keys('Scr Pause'),
  ],
  [
    ...keys("º 1 2 3 4 5 6 7 8 9 0 ' ¡"), key('Backspace', 8),
    at(63, key('Ins', 4, 'Insert', 'Insert')), key('Home'), key('PgUp', 4, 'Page Up', 'Page Up'),
  ],
  [
    key('Tab', 6), ...keys('Q W E R T Y U I O P ` +'), key('Intro', 6),
    at(63, key('Del')), key('End'), key('PgDn', 4, 'Page Down', 'Page Down'),
  ],
  [key('Caps', 6), ...keys('A S D F G H J K L Ñ ´ Ç')],
  [
    key('Shift', 5, 'ShiftLeft', 'Left Shift'), ...keys('< Z X C V B N M , . -'),
    key('Shift', 11, 'ShiftRight', 'Right Shift'), at(67, key('↑', 4, 'Arrow Up', 'Arrow Up')),
  ],
  [
    key('Ctrl', 5, 'ControlLeft', 'Left Ctrl'), key('Win', 5), key('Alt', 5),
    key('Space', 25), key('Alt Gr', 5), key('Fn', 5), key('Menu', 5), key('Ctrl', 5, 'ControlRight', 'Right Ctrl'),
    at(63, key('←', 4, 'Arrow Left', 'Arrow Left')), key('↓', 4, 'Arrow Down', 'Arrow Down'),
    key('→', 4, 'Arrow Right', 'Arrow Right'),
  ],
];

// Explicit columns prevent CSS grid auto-placement from filling intentional gaps.
export const spanishTkl = rows.map(row => {
  let column = 1;
  return row.map(entry => {
    const start = entry.start ?? column;
    column = start + entry.width;
    return { ...entry, start };
  });
});
