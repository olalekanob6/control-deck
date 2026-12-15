import Apply from './Apply';
import { useState, type CSSProperties } from 'react';
import { actions, lightingColors, mouseDefault, mouseDpi, validDpi, type Lighting, type MouseConfig } from '../domain/configuration';
import { useDeviceDraft, type StudioProps } from './deviceDraft';
import MouseMap from './MouseMap';
import './MouseStudio.css';

type Props = StudioProps<MouseConfig> & { onBack?: () => void };
const colors = Object.keys(lightingColors) as Lighting[];

export default function MouseStudio(props: Props) {
  const [led, setLed] = useState(0);
  const [selected, setSelected] = useState(0);
  const [beforeReset, setBeforeReset] = useState<MouseConfig>();
  const { draft, update, save, notice } = useDeviceDraft(props, mouseDefault);
  const { assignments, dpi, lighting } = draft;
  const saved = props.initial ?? mouseDefault;
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const original = mouseDefault.assignments[selected];
  const valid = validDpi(dpi);

  function edit(changes: Partial<MouseConfig>) {
    setBeforeReset(undefined);
    update({ ...draft, ...changes });
  }

  function assign(action: string) {
    edit({ assignments: assignments.map((value, i) => i === selected ? action : value) });
  }

  return (
    <section className="mouse-studio" aria-labelledby="mouse-title"
      style={{ '--mouse-light': lightingColors[lighting] } as CSSProperties}>
      <header className="ms-head">
        <div>
          {props.onBack && <button className="ms-back" type="button" onClick={props.onBack}>
            <span aria-hidden="true">←</span> All example profiles
          </button>}
          <h1 id="mouse-title">Logitech G502 HERO</h1>
        </div>
        <span className="ms-local">Local preview</span>
      </header>
      <div className="ms-layout">
        <section className="ms-stage" aria-labelledby="ms-buttons">
          <MouseMap assignments={assignments} selected={selected} select={setSelected} />
        </section>
        <aside aria-label="Mouse preview settings" className="ms-editor">
          <div className="ms-section">
            <div className="ms-line">
              <h2>Button {selected + 1} · {original}</h2>
              <button type="button" className="ms-restore" aria-label="Restore button"
                disabled={assignments[selected] === original} onClick={() => assign(original)}>Restore</button>
            </div>
            <label className="ms-action">Button action
              <select value={assignments[selected]} onChange={event => assign(event.target.value)}>
                {actions.map(action => <option key={action}>{action}</option>)}
              </select>
            </label>
            <span className="ms-shortcuts" id="ms-shortcuts">Assign a shortcut</span>
            <div className="ms-choices" role="group" aria-labelledby="ms-shortcuts">
              {['Copy', 'Paste', 'Undo', 'Redo'].map(action =>
                <button key={action} type="button" aria-pressed={assignments[selected] === action}
                  onClick={() => assign(action)}>{action}</button>)}
            </div>
          </div>
          <div className="ms-section">
            <div className="ms-line ms-sensitivity">
              <h2><label htmlFor="ms-dpi">Sensitivity</label></h2>
              <div className="ms-stepper">
                <button type="button" aria-label="Decrease DPI" disabled={!valid || dpi <= mouseDpi.min}
                  onClick={() => edit({ dpi: dpi - mouseDpi.step })}>−</button>
                <input type="number" inputMode="numeric" id="ms-dpi" aria-label="Preview DPI"
                  {...mouseDpi} value={Number.isNaN(dpi) ? '' : dpi} aria-invalid={!valid}
                  aria-describedby={valid ? undefined : 'ms-error'} onChange={event => edit({ dpi: event.target.valueAsNumber })} />
                <span>DPI</span>
                <button type="button" aria-label="Increase DPI" disabled={!valid || dpi >= mouseDpi.max}
                  onClick={() => edit({ dpi: dpi + mouseDpi.step })}>+</button>
              </div>
            </div>
            {!valid && <p id="ms-error" role="alert">Enter 100–25600 DPI in steps of 50.</p>}
            <div className="ms-choices" role="group" aria-label="DPI presets">
              {[400, 800, 1600, 2400, 3200].map(step => <button key={step} type="button"
                aria-label={step + ' DPI'} aria-pressed={step === dpi} onClick={() => edit({ dpi: step })}>{step}</button>)}
            </div>
          </div>
          <div className="ms-section">
            <div className="ms-line"><h2>Lighting preview</h2><span>{lighting}</span></div>
            <div className="ms-colors" role="group" aria-label="Lighting preview">
              {colors.map(color => <button key={color} type="button" aria-pressed={color === lighting}
                aria-label={color} title={color} onClick={() => edit({ lighting: color })}>
                <span style={{ backgroundColor: lightingColors[color] }}>{color === 'Off' ? '∕' : ''}</span>
              </button>)}
            </div>
          </div>
        </aside>
      </div>
      <Apply title="Apply to G502 HERO" hint={selected < 2
        ? 'Select a side or wheel button to remap. Primary clicks are protected. Each review reads the active profile via libratbag.'
        : 'Review one change on the active profile via libratbag. Unassigned is preview only. Close other mouse editors first.'}
        options={[
          {label:'Review DPI', request:{kind:'dpi',value:dpi}, disabled:!valid},
          {label:'Review button', request:{kind:'button',index:selected,value:assignments[selected]},
            disabled:selected < 2 || assignments[selected] === 'Unassigned'},
          {label:'Review RGB', request:{kind:'mouseLight',index:led,value:lighting}},
        ]}>
        <label>LED<select value={led} onChange={event=>setLed(Number(event.target.value))}>
          <option value="0">0 · Logo</option><option value="1">1 · DPI</option>
        </select></label>
      </Apply>
      <footer className="ms-footer">
        <div>
          <p role="status" className={dirty ? 'ms-pending' : ''}>{notice || (dirty ? 'Unsaved changes' : 'Local profile')}</p>
          <p>{window.controlDeck?.apply ? 'Save updates the local profile only.' : 'No changes are sent to a physical mouse.'}</p>
        </div>
        <div className="ms-actions">
          {beforeReset
            ? <button type="button" onClick={() => edit(beforeReset)}>Undo reset</button>
            : <button type="button" onClick={() => { setBeforeReset(draft); update(mouseDefault); }}>Reset preview</button>}
          <button type="button" disabled={!dirty} onClick={() => edit(saved)}>Revert changes</button>
          <button className="primary" type="button" disabled={!valid}
            onClick={() => { setBeforeReset(undefined); save(); }}>Save mouse settings</button>
        </div>
      </footer>
    </section>
  );
}
