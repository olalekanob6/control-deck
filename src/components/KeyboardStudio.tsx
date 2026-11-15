import { useMemo, useState } from 'react';
import './KeyboardStudio.css';

type Action = { kind: 'key' | 'text' | 'app'; value: string };
type Layer = 'Base' | 'Fn' | 'Macro';
type KeyDef = { label: string; code: string; width?: number };

const rows: KeyDef[][] = [
  ['Esc','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12','Prt','Del'].map((label) => ({ label, code: label })),
  ['`','1','2','3','4','5','6','7','8','9','0','-','=','Backspace'].map((label) => ({ label, code: label, width: label === 'Backspace' ? 1.8 : undefined })),
  ['Tab','Q','W','E','R','T','Y','U','I','O','P','[',']','\\'].map((label) => ({ label, code: label, width: label === 'Tab' || label === '\\' ? 1.45 : undefined })),
  ['Caps','A','S','D','F','G','H','J','K','L',';','\'','Enter'].map((label) => ({ label, code: label, width: label === 'Caps' || label === 'Enter' ? 1.7 : undefined })),
  ['Shift','Z','X','C','V','B','N','M',',','.','/','Shift'].map((label, i) => ({ label, code: `${label}${i}`, width: i === 0 || i === 11 ? 2.15 : undefined })),
  ['Ctrl','Win','Alt','Space','Alt','Fn','Menu','Ctrl'].map((label, i) => ({ label, code: `${label}${i}`, width: label === 'Space' ? 5.5 : 1.2 })),
];
const initial: Record<Layer, Record<string, Action>> = {
  Base: { Q: { kind: 'key', value: 'Q' }, E: { kind: 'text', value: 'Hello from demo' }, Space3: { kind: 'key', value: 'Space' } },
  Fn: { F1: { kind: 'app', value: 'Open calculator (demo)' }, F2: { kind: 'key', value: 'Volume down' }, F3: { kind: 'key', value: 'Volume up' } },
  Macro: { G: { kind: 'text', value: 'Thanks — I’ll follow up shortly.' } },
};
const actionNames: Record<Action['kind'], string> = { key: 'Key / shortcut', text: 'Type text', app: 'Open app (demo)' };

export default function KeyboardStudio() {
  const [layer, setLayer] = useState<Layer>('Base');
  const [selected, setSelected] = useState('E');
  const [mappings, setMappings] = useState(initial);
  const [notice, setNotice] = useState('');
  const selectedKey = useMemo(() => rows.flat().find((key) => key.code === selected), [selected]);
  const action = mappings[layer][selected];

  const updateAction = (next: Action) => setMappings((current) => ({
    ...current,
    [layer]: { ...current[layer], [selected]: next },
  }));

  return (
    <main className="keyboard-studio">
      <header className="ks-header">
        <div><div className="ks-eyebrow">CONTROL DECK <span> / INPUT</span></div><h1>Keyboard studio</h1><p>Shape a layer, one key at a time.</p></div>
        <div className="ks-demo-badge"><span aria-hidden="true">●</span> <span>LOCAL DEMO</span><span>NO HARDWARE WRITE</span></div>
      </header>
      <section className="ks-workspace" aria-label="Keyboard configuration">
        <div className="ks-board-panel">
          <div className="ks-panel-heading"><div><span className="ks-eyebrow">LAYOUT PREVIEW</span><h2>ANSI · 60% preview</h2></div><span className="ks-readonly">DEMO STATE</span></div>
          <div className="ks-keyboard" aria-label="Clickable ANSI keyboard layout">
            {rows.map((row, rowIndex) => <div className="ks-key-row" key={rowIndex}>
              {row.map((key) => {
                const mapped = mappings[layer][key.code];
                return <button type="button" key={key.code} className={`ks-key${selected === key.code ? ' is-selected' : ''}${mapped ? ' is-mapped' : ''}`} style={{ '--key-width': key.width ?? 1 } as React.CSSProperties} aria-pressed={selected === key.code} aria-label={`${key.label}${mapped ? `, mapped to ${mapped.value}` : ''}`} onClick={() => { setSelected(key.code); setNotice(''); }}>
                  <span>{key.label}</span>{mapped && <i aria-hidden="true" />}
                </button>;
              })}
            </div>)}
          </div>
          <div className="ks-legend"><span><i className="ks-legend-selected" />Selected key</span><span><i className="ks-legend-mapped" />Has demo action</span><span>Click a key to edit</span></div>
        </div>
        <aside className="ks-editor">
          <div className="ks-panel-heading"><div><span className="ks-eyebrow">MAPPING EDITOR</span><h2>Configure key</h2></div><span className="ks-edit-icon" aria-hidden="true">⌘</span></div>
          <label className="ks-field-label" htmlFor="ks-layer">Active layer</label>
          <select id="ks-layer" className="ks-select" value={layer} onChange={(event) => { setLayer(event.target.value as Layer); setNotice(''); }}>
            <option>Base</option><option>Fn</option><option>Macro</option>
          </select>
          <div className="ks-selected-card"><span className="ks-eyebrow">SELECTED KEY</span><strong>{selectedKey?.label ?? selected}</strong><small>{selectedKey?.code ?? selected} · {layer} layer</small></div>
          <label className="ks-field-label" htmlFor="ks-action">Action type</label>
          <select id="ks-action" className="ks-select" value={action?.kind ?? 'key'} onChange={(event) => updateAction({ kind: event.target.value as Action['kind'], value: '' })}>
            {Object.entries(actionNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <label className="ks-field-label" htmlFor="ks-value">{action?.kind === 'text' ? 'Text to type' : action?.kind === 'app' ? 'Example app action' : 'Key or shortcut'}</label>
          {action?.kind === 'app' ? <select id="ks-value" className="ks-select" value={action.value} onChange={(event) => updateAction({ kind: 'app', value: event.target.value })}><option value="Open calculator (demo)">Open calculator (demo)</option><option value="Open notes (demo)">Open notes (demo)</option><option value="Launch timer (demo)">Launch timer (demo)</option></select>
            : <input id="ks-value" className="ks-input" value={action?.value ?? ''} placeholder={action?.kind === 'text' ? 'Enter example text' : 'e.g. Ctrl + C'} onChange={(event) => updateAction({ kind: action?.kind ?? 'key', value: event.target.value })} />}
          <div className="ks-editor-actions"><button type="button" className="ks-clear-button" onClick={() => { setMappings((current) => { const next = { ...current, [layer]: { ...current[layer] } }; delete next[layer][selected]; return next; }); setNotice('Demo mapping cleared.'); }}>Clear mapping</button><button type="button" className="ks-save-button" onClick={() => setNotice('Saved in local demo state.')}>Save mapping <span aria-hidden="true">↗</span></button></div>
          <div className="ks-notice" role="status">{notice || (action ? 'Changes stay in this preview only.' : 'No mapping on this layer. Configure an example action; changes stay local.')}</div>
        </aside>
      </section>
      <footer className="ks-footer"><span><b>DEMO MODE</b> · All mappings are temporary local state.</span><span>No changes are sent to a physical keyboard.</span></footer>
    </main>
  );
}
