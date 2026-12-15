import { useState } from 'react';
import { lightingColors, type Lighting } from '../domain/configuration';

export type StudioProps<T> = {
  initial?: T;
  onSave?: (value: T) => boolean;
  onDirty?: (dirty: boolean) => void;
};

export function useDeviceDraft<T>(props: StudioProps<T>, defaults: T) {
  const saved = props.initial ?? defaults;
  const [draft, setDraft] = useState(saved);
  const [notice, setNotice] = useState('');
  function update(next: T) {
    setDraft(next);
    props.onDirty?.(JSON.stringify(next) !== JSON.stringify(saved));
    setNotice('');
  }
  function save() {
    if (!props.onSave) return setNotice('Saved in local demo state.');
    if (!props.onSave(draft)) return setNotice('Changes could not be saved. Check local storage and retry.');
    props.onDirty?.(false);
    setNotice('Saved locally to this profile.');
  }
  return { draft, update, save, notice, setNotice };
}

export function LightingPicker({ value, change }: { value: Lighting; change: (value: Lighting) => void }) {
  return <label className="lighting-picker">Lighting preview
    <select value={value} onChange={event => change(event.target.value as Lighting)}>
      {Object.keys(lightingColors).map(color => <option key={color}>{color}</option>)}
    </select>
  </label>;
}
