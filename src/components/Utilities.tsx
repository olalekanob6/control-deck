import { useState } from 'react';
import { keyboardDefault, lightingColors, mouseDefault, type Lighting } from '../domain/configuration';
import { defaultPreferences, type Profile, type WorkspaceData } from '../domain/workspace';

interface Props {
  data: WorkspaceData;
  commit: (next: WorkspaceData) => boolean;
}

interface Preset {
  name: string;
  lighting: Lighting;
  dpi: number;
  shortcuts: [string, string];
  hotkey: string;
}
const presets: Preset[] = [
  { name: 'Coding', lighting: 'Mint', dpi: 1600, shortcuts: ['Copy', 'Paste'], hotkey: 'Ctrl + Shift + P' },
  { name: 'Editing', lighting: 'Amber', dpi: 800, shortcuts: ['Undo', 'Redo'], hotkey: 'Ctrl + S' },
  { name: 'Browsing', lighting: 'Ice', dpi: 3200, shortcuts: ['Back', 'Forward'], hotkey: 'Ctrl + T' },
];

export function Library({ data, commit }: Props) {
  const [notice, setNotice] = useState('');
  function create(preset: Preset) {
    const { lighting, hotkey, shortcuts, dpi } = preset;
    const assignments = [...mouseDefault.assignments];
    assignments.splice(3, 2, ...shortcuts);
    let name = preset.name;
    let suffix = 2;
    while (data.profiles.some(profile => profile.name === name)) name = preset.name + ' ' + suffix++;
    const profile: Profile = {
      id: `profile-${Date.now()}-${crypto.randomUUID()}`, name,
      color: lighting === 'Ice' ? 'blue' : lighting.toLowerCase(), updated: 'From library',
      description: `${dpi} DPI · ${shortcuts.join(' / ')}`,
      keyboard: { lighting, mappings: { ...keyboardDefault.mappings, Base: { ...keyboardDefault.mappings.Base, F6: { kind: 'key', value: hotkey } } } },
      mouse: { lighting, assignments, dpi },
    };
    setNotice(commit({ ...data, profiles: [...data.profiles, profile], activeProfileId: profile.id })
      ? `${name} is now active. Open Devices to edit its local settings.` : 'Profile could not be saved.');
  }
  return <section className="utility">
    <h1>Preset library</h1>
    <p>Create a new local profile for both devices. Your existing profiles stay intact.</p>
    <div className="preset-list">
      {presets.map(preset => <article key={preset.name}>
        <h2><i style={{ backgroundColor: lightingColors[preset.lighting] }} />{preset.name}</h2>
        <dl>
          <dt>Keyboard · F6</dt><dd>{preset.hotkey}</dd>
          <dt>Mouse · 4 / 5</dt><dd>{preset.shortcuts.join(' / ')}</dd>
          <dt>Sensitivity</dt><dd>{preset.dpi} DPI</dd>
          <dt>Lighting preview</dt><dd>{preset.lighting}</dd>
        </dl>
        <button type="button" className="primary" onClick={() => create(preset)}>Create {preset.name} profile</button>
      </article>)}
    </div>
    <p role="status">{notice}</p>
  </section>;
}

export function Settings({ data, commit }: Props) {
  const [notice, setNotice] = useState('');
  const prefs = data.preferences ?? defaultPreferences;
  function toggle(key: keyof typeof prefs) {
    setNotice(commit({ ...data, preferences: { ...prefs, [key]: !prefs[key] } })
      ? 'Preferences saved locally.' : 'Preferences could not be saved.');
  }
  return <section className="utility">
    <h1>Settings</h1>
    <p>These preferences stay in this browser or desktop profile.</p>
    <article>
      <h2>Workspace</h2>
      <label><input type="checkbox" checked={prefs.showGeneric} onChange={() => toggle('showGeneric')} />Show generic USB example</label>
      <label><input type="checkbox" checked={prefs.reduceMotion} onChange={() => toggle('reduceMotion')} />Reduce motion</label>
      <p role="status">{notice}</p>
    </article>
    <article>
      <h2>Local data</h2>
      <p>{data.profiles.length} profiles · {data.macros.length} macros</p>
      <p>Saved mappings and macro steps are plain text. Avoid storing secrets. Clearing app data removes your workspace.</p>
      <p>{window.controlDeck ? 'Buscar checks USB identity and permissions. Firmware and keymap checks or mouse DPI readings require a separate click. Results are temporary.' : 'USB lookup is available in the Linux desktop app.'} {window.controlDeck?.apply ? 'Applying a setting requires confirmation in the editor.' : 'Edits never reach your hardware.'}</p>
    </article>
  </section>;
}
