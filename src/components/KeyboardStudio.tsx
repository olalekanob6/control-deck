import Apply from './Apply';
import { useMemo, useState } from 'react';
import { spanishTkl as rows } from '../domain/spanishTkl';
import { keyboardDefault, lightingColors, type KeyboardConfig, type Layer, type Action } from '../domain/configuration';
import { LightingPicker, useDeviceDraft, type StudioProps } from './deviceDraft';
import './KeyboardStudio.css';

const actionNames: Record<Action['kind'], string> = { key: 'Key / shortcut', text: 'Type text', app: 'Open app (demo)' };

export default function KeyboardStudio(props: StudioProps<KeyboardConfig>) {
  const [via, setVia] = useState(2);
  const [solid, setSolid] = useState(false);
  const [layer, setLayer] = useState<Layer>('Base');
  const [selected, setSelected] = useState('E');
  const { draft, update, save, notice, setNotice } = useDeviceDraft(props, keyboardDefault);
  const { mappings, lighting } = draft;
  function setMappings(edit: (current: KeyboardConfig['mappings']) => KeyboardConfig['mappings']) {
    update({ ...draft, mappings: edit(mappings) });
  }
  const selectedKey = useMemo(() => rows.flat().find((key) => key.code === selected), [selected]);
  const action = mappings[layer][selected];

  const updateAction = (next: Action) => setMappings((current) => ({
    ...current,
    [layer]: { ...current[layer], [selected]: next },
  }));

  return (
    <div className="keyboard-studio">
      <header className="ks-header">
        <div><div className="ks-eyebrow">CONTROL DECK <span> / INPUT</span></div><h1>Keyboard studio</h1><p>Shape a layer, one key at a time.</p></div>
        <div className="ks-demo-badge"><span aria-hidden="true">●</span> <span>{window.controlDeck?.apply ? 'LOCAL PROFILE' : 'LOCAL DEMO'}</span><span>{window.controlDeck?.apply ? 'REVIEW TO APPLY' : 'NO HARDWARE WRITE'}</span></div>
      </header>
      <section className="ks-workspace" aria-label="Keyboard configuration">
        <div className="ks-board-panel">
          <div className="ks-panel-heading"><div><span className="ks-eyebrow">LAYOUT PREVIEW</span><h2>TKL · ISO español</h2></div><span className="ks-readonly">{window.controlDeck?.apply ? 'PROFILE' : 'DEMO STATE'}</span></div>
          <div className="ks-keyboard" role="group" aria-label="Clickable Spanish ISO keyboard layout">
            <div className="ks-keys" style={{ '--light': lightingColors[lighting] } as React.CSSProperties}>
              {rows.map((row, rowIndex) => row.map((key) => {
                const mapped = mappings[layer][key.code];
                return <button type="button" key={key.code} className={`ks-key${selected === key.code ? ' is-selected' : ''}${mapped ? ' is-mapped' : ''}`} style={{
                  gridColumn: `${key.start} / span ${key.width}`,
                  gridRow: `${rowIndex + 1} / span ${key.code === 'Intro' ? 2 : 1}`,
                }} aria-pressed={selected === key.code} aria-label={`${key.name ?? key.label}${mapped ? `, mapped to ${mapped.value}` : ''}`} onClick={() => { setSelected(key.code); setNotice(''); }}>
                  <span>{key.label}</span>{mapped && <i aria-hidden="true" />}
                </button>;
              }))}
            </div>
          </div>
          <div className="ks-legend"><LightingPicker value={lighting} change={value => update({ ...draft, lighting: value })} /><span><i className="ks-legend-selected" />Selected key</span><span><i className="ks-legend-mapped" />Has demo action</span><span>Click a key to edit</span></div>
        </div>
        <aside className="ks-editor">
          <div className="ks-panel-heading"><div><span className="ks-eyebrow">MAPPING EDITOR</span><h2>Configure key</h2></div><span className="ks-edit-icon" aria-hidden="true">⌘</span></div>
          <label className="ks-field-label" htmlFor="ks-layer">Active layer</label>
          <select id="ks-layer" className="ks-select" value={layer} onChange={(event) => { setLayer(event.target.value as Layer); setNotice(''); }}>
            <option>Base</option><option>Fn</option><option>Macro</option>
          </select>
          <div className="ks-selected-card"><span className="ks-eyebrow">SELECTED KEY</span><strong>{selectedKey?.label ?? selected}</strong><small>{selectedKey?.code ?? selected} · {layer} layer</small></div>
          <label className="ks-field-label" htmlFor="ks-action">Action type</label>
          <select id="ks-action" className="ks-select" value={action?.kind ?? 'key'} onChange={(event) => updateAction({ kind: event.target.value as Action['kind'], value: event.target.value === 'app' ? 'Open calculator (demo)' : '' })}>
            {Object.entries(actionNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <label className="ks-field-label" htmlFor="ks-value">{action?.kind === 'text' ? 'Text to type' : action?.kind === 'app' ? 'Example app action' : 'Key or shortcut'}</label>
          {action?.kind === 'app' ? <select id="ks-value" className="ks-select" value={action.value} onChange={(event) => updateAction({ kind: 'app', value: event.target.value })}><option value="Open calculator (demo)">Open calculator (demo)</option><option value="Open notes (demo)">Open notes (demo)</option><option value="Launch timer (demo)">Launch timer (demo)</option></select>
            : <input id="ks-value" className="ks-input" value={action?.value ?? ''} placeholder={action?.kind === 'text' ? 'Enter example text' : 'e.g. Ctrl + C'} onChange={(event) => updateAction({ kind: action?.kind ?? 'key', value: event.target.value })} />}
          <div className="ks-editor-actions"><button type="button" className="ks-clear-button" onClick={() => { setMappings((current) => { const next = { ...current, [layer]: { ...current[layer] } }; delete next[layer][selected]; return next; }); setNotice('Demo mapping cleared.'); }}>Clear mapping</button><button type="button" className="ks-save-button" onClick={save}>Save mapping <span aria-hidden="true">↗</span></button></div>
          <div className="ks-notice" role="status">{notice || (props.onSave ? 'Edits stay in the preview until you save.' : action ? 'Changes stay in this preview only.' : 'No mapping on this layer. Configure an example action; changes stay local.')}</div>
        </aside>
      </section>
      <Apply title="Apply to Keychron C3 Pro 8K" hint="Pick the physical layer separately. Use single keys or Ctrl + A/C/V/X/Y/Z. RGB is temporary. Select Solid first if your current effect ignores color."
        options={[
          {label:'Review key',request:{kind:'key',key:selected,layer:via,value:action?.value ?? ''},
            disabled:action?.kind!=='key' || !action.value.trim() || ['Esc','Intro','Fn','ShiftLeft','ShiftRight','Win','ControlLeft','ControlRight','Alt','Alt Gr'].includes(selected)},
          {label:'Review RGB',request:{kind:'keyboardLight',value:solid ? 'Solid' : lighting}},
        ]}>
        <label>VIA layer<select value={via} onChange={event=>setVia(Number(event.target.value))}>
          {[0,1,2,3].map(n=><option key={n} value={n}>{n}</option>)}
        </select></label>
        <label>RGB<select value={solid ? 'solid':'color'} onChange={event=>setSolid(event.target.value==='solid')}>
          <option value="color">{lighting}</option><option value="solid">Solid effect</option>
        </select></label>
      </Apply>
      <footer className="ks-footer"><span><b>{window.controlDeck?.apply ? 'LOCAL SAVE' : 'DEMO MODE'}</b> · {props.onSave ? 'Save all layers and lighting to your local profile.' : 'All mappings are temporary local state.'}</span><span>{window.controlDeck?.apply ? 'A confirmed key remap persists on the keyboard.' : 'No changes are sent to a physical keyboard.'}</span></footer>
    </div>
  );
}
