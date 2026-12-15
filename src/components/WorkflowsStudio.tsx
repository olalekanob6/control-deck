import Apply from './Apply';
import DiscardDialog from './DiscardDialog';
import { useImperativeHandle, useLayoutEffect, useRef, useState, type FormEvent, type Ref } from 'react';
import {
  createDefaultWorkspace,
  loadWorkspace,
  saveWorkspace,
  type WorkspaceData,
} from '../domain/workspace';
import './WorkflowsStudio.css';

const SAVE_ERROR = 'Workspace changes could not be saved. Check browser storage and try again.';
const NEW_PROFILE = { name: '', description: 'A fresh workspace profile', color: 'mint' };

export interface WorkspaceHandle {
  requestLeave: (leave: () => void) => void;
}

export function WorkflowsStudio({
  ref,
  section,
  initialWorkspace,
  onSaved,
}: {
  initialWorkspace?: WorkspaceData;
  onSaved?: (value: WorkspaceData) => void;
  ref?: Ref<WorkspaceHandle>;
  section?: 'Profiles' | 'Macros';
}) {
  const profilesHeading = useRef<HTMLHeadingElement>(null);
  const macrosHeading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (section) (section === 'Macros' ? macrosHeading : profilesHeading).current?.focus();
  }, [section]);

  const [workspace, setWorkspace] = useState<WorkspaceData>(() => initialWorkspace ?? loadWorkspace());
  const workspaceRef = useRef(workspace);
  const { profiles, macros, activeProfileId: activeProfile, selectedMacroId } = workspace;
  function updateWorkspace(update: (current: WorkspaceData) => WorkspaceData) {
    const current = workspaceRef.current;
    const next = update(current);
    if (saveWorkspace(next)) {
      workspaceRef.current = next;
      setWorkspace(next);
      onSaved?.(next);
      return true;
    }
    setNotice(SAVE_ERROR);
    return false;
  }
  const [editing, setEditing] = useState<'new' | 'edit' | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftSteps, setDraftSteps] = useState('');
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [profileName, setProfileName] = useState('');
  const [profileDescription, setProfileDescription] = useState('');
  const [profileColor, setProfileColor] = useState('mint');
  const [notice, setNotice] = useState('');
  const [discarding, setDiscarding] = useState<(() => void) | null>(null);
  const activeMacro = macros.find((macro) => macro.id === selectedMacroId);
  const selectedProfile =
    profiles.find((profile) => profile.id === activeProfile) ?? createDefaultWorkspace().profiles[0];
  const originalProfile = profiles.find((item) => item.id === editingProfileId) ?? NEW_PROFILE;
  const profileDirty =
    editingProfileId !== null &&
    (profileName !== originalProfile.name ||
      profileDescription !== originalProfile.description ||
      profileColor !== originalProfile.color);
  const originalMacro = editing === 'edit' ? activeMacro : undefined;
  const macroDirty =
    editing !== null &&
    (draftName !== (originalMacro?.name ?? '') || draftSteps !== (originalMacro?.steps.join('\n') ?? ''));

  function requestDiscard(dirty: boolean, action: () => void) {
    if (dirty) setDiscarding(() => action);
    else action();
  }
  useImperativeHandle(ref, () => ({
    requestLeave: (leave) => requestDiscard(profileDirty || macroDirty, leave),
  }));

  function selectMacro(id: number) {
    if (id !== selectedMacroId && !updateWorkspace((current) => ({ ...current, selectedMacroId: id })))
      return;
    setEditing(null);
    setNotice('');
  }
  function selectProfile(id: string) {
    if (!updateWorkspace((current) => ({ ...current, activeProfileId: id }))) return;
    setNotice(`“${profiles.find((profile) => profile.id === id)?.name}” selected for this workspace.`);
  }
  function beginNewMacro() {
    setDraftName('');
    setDraftSteps('');
    setEditing('new');
    setNotice('');
  }
  function beginEditMacro() {
    if (!activeMacro) return beginNewMacro();
    setDraftName(activeMacro.name);
    setDraftSteps(activeMacro.steps.join('\n'));
    setEditing('edit');
    setNotice('');
  }
  function saveMacro(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draftName.trim();
    const steps = draftSteps
      .split('\n')
      .map((step) => step.trim())
      .filter(Boolean);
    if (!name || !steps.length) return;
    let saved = false;
    if (editing === 'edit') {
      saved = updateWorkspace((current) => ({
        ...current,
        macros: current.macros.map((macro) =>
          macro.id === selectedMacroId ? { ...macro, name, steps } : macro,
        ),
      }));
    } else {
      const id = Math.max(0, ...workspaceRef.current.macros.map((macro) => macro.id)) + 1;
      saved = updateWorkspace((current) => ({
        ...current,
        macros: [...current.macros, { id, name, category: 'CUSTOM', steps }],
        selectedMacroId: id,
      }));
    }
    if (!saved) return;
    setEditing(null);
    setNotice('Macro saved in this demo workspace.');
  }
  function addProfile() {
    setEditingProfileId('');
    setProfileName(NEW_PROFILE.name);
    setProfileDescription(NEW_PROFILE.description);
    setProfileColor(NEW_PROFILE.color);
    setNotice('');
  }
  function editProfile(id: string) {
    const profile = profiles.find((item) => item.id === id);
    if (!profile) return;
    setEditingProfileId(id);
    setProfileName(profile.name);
    setProfileDescription(profile.description);
    setProfileColor(profile.color);
    setNotice('');
  }
  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = profileName.trim();
    if (!name || editingProfileId === null) return;
    if (editingProfileId) {
      if (
        !updateWorkspace((current) => ({
          ...current,
          profiles: current.profiles.map((profile) =>
            profile.id === editingProfileId
              ? {
                  ...profile,
                  name,
                  description: profileDescription.trim(),
                  color: profileColor,
                  updated: 'Just updated',
                }
              : profile,
          ),
        }))
      )
        return;
      setNotice(`“${name}” profile updated.`);
    } else {
      const profile = {
        id: `profile-${Date.now()}-${crypto.randomUUID()}`,
        name,
        description: profileDescription.trim(),
        color: profileColor,
        updated: 'Just created',
      };
      if (
        !updateWorkspace((current) => ({
          ...current,
          profiles: [...current.profiles, profile],
          activeProfileId: profile.id,
        }))
      )
        return;
      setNotice(`“${profile.name}” profile created.`);
    }
    setEditingProfileId(null);
  }
  function duplicateProfile(id: string) {
    const source = profiles.find((item) => item.id === id);
    if (!source) return;
    const profile = {
      ...source,
      id: `profile-${Date.now()}-${crypto.randomUUID()}`,
      name: `${source.name} copy`,
      updated: 'Just duplicated',
    };
    if (
      !updateWorkspace((current) => ({
        ...current,
        profiles: [...current.profiles, profile],
        activeProfileId: profile.id,
      }))
    )
      return;
    setNotice(`“${profile.name}” profile duplicated.`);
  }
  function deleteProfile(id: string) {
    if (profiles.length <= 1) {
      setNotice('Keep at least one workspace profile.');
      return;
    }
    const profile = profiles.find((item) => item.id === id);
    if (!profile || !window.confirm(`Delete “${profile.name}”?`)) return;
    if (
      !updateWorkspace((current) => ({
        ...current,
        profiles: current.profiles.filter((item) => item.id !== id),
        activeProfileId:
          current.activeProfileId === id
            ? current.profiles.find((item) => item.id !== id)!.id
            : current.activeProfileId,
      }))
    )
      return;
    if (editingProfileId === id) setEditingProfileId(null);
    setNotice(`“${profile.name}” profile deleted.`);
  }
  function duplicateMacro(id: number) {
    const source = macros.find((item) => item.id === id);
    if (!source) return;
    const nextId = Math.max(0, ...workspaceRef.current.macros.map((macro) => macro.id)) + 1;
    const macro = { ...source, id: nextId, name: `${source.name} copy`, steps: [...source.steps] };
    if (
      !updateWorkspace((current) => ({
        ...current,
        macros: [...current.macros, macro],
        selectedMacroId: nextId,
      }))
    )
      return;
    setEditing(null);
    setNotice(`“${macro.name}” macro duplicated.`);
  }
  function deleteMacro(id: number) {
    const macro = macros.find((item) => item.id === id);
    if (!macro || !window.confirm(`Delete “${macro.name}”?`)) return;
    if (
      !updateWorkspace((current) => {
        const remaining = current.macros.filter((item) => item.id !== id);
        return {
          ...current,
          macros: remaining,
          selectedMacroId:
            current.selectedMacroId === id ? (remaining[0]?.id ?? null) : current.selectedMacroId,
        };
      })
    )
      return;
    setEditing(null);
    setNotice(`“${macro.name}” macro deleted.`);
  }
  function duplicateMacroActive() {
    if (activeMacro) duplicateMacro(activeMacro.id);
  }

  return (
    <div className="workflow-studio">
      <header className="ws-header">
        <div>
          <h1>Profiles &amp; macros</h1>
          <p>Choose a profile for both devices or edit your macro library.</p>
        </div>
        <div className="ws-demo-note">
          <span aria-hidden="true">ⓘ</span>
          <span>
            <strong>Saved only in this browser/profile</strong>
            <br />
            {window.controlDeck?.apply ? 'Review separately to run a macro' : 'Not sent to peripherals'}
          </span>
        </div>
      </header>
      <section className="ws-profile-section" aria-labelledby="profiles-heading">
        <div className="ws-section-heading">
          <div>
            <span className="ws-index">01</span>
            <h2 id="profiles-heading" tabIndex={-1} ref={profilesHeading}>
              Workspace profiles
            </h2>
          </div>
          <span className="ws-count">{String(profiles.length).padStart(2, '0')} PROFILES</span>
        </div>
        <div className="ws-profile-grid">
          {profiles.map((profile) => (
            <div key={profile.id} className="ws-profile-wrap">
              <button
                type="button"
                className={`ws-profile-card ${profile.color} ${activeProfile === profile.id ? 'is-active' : ''}`}
                onClick={() => selectProfile(profile.id)}
                aria-pressed={activeProfile === profile.id}
              >
                <span className="ws-card-top">
                  <span className={`ws-profile-glyph ${profile.color}`} aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className={`ws-selected-mark ${activeProfile === profile.id ? 'visible' : ''}`}>
                    ✓
                  </span>
                </span>
                <strong>{profile.name}</strong>
                <span className="ws-profile-description">{profile.description}</span>
                <span className="ws-card-footer">
                  <span>{profile.updated}</span>
                  <span className="ws-profile-open">OPEN ↗</span>
                </span>
              </button>
              <div className="ws-profile-actions">
                <button
                  type="button"
                  onClick={() => requestDiscard(profileDirty, () => editProfile(profile.id))}
                >
                  Edit
                </button>
                <button type="button" onClick={() => duplicateProfile(profile.id)}>
                  Duplicate
                </button>
                <button type="button" onClick={() => deleteProfile(profile.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
          <button
            className="ws-add-profile"
            type="button"
            onClick={() => requestDiscard(profileDirty, addProfile)}
          >
            <span className="ws-add-icon">＋</span>
            <strong>Create profile</strong>
            <span>A new workspace preset</span>
          </button>
        </div>
        {editingProfileId !== null && (
          <form className="ws-profile-editor" onSubmit={saveProfile}>
            <label>
              Profile name
              <input
                autoFocus
                value={profileName}
                onChange={(event) => setProfileName(event.target.value)}
                required
                maxLength={60}
              />
            </label>
            <label>
              Description
              <input
                value={profileDescription}
                onChange={(event) => setProfileDescription(event.target.value)}
              />
            </label>
            <label>
              Color
              <select value={profileColor} onChange={(event) => setProfileColor(event.target.value)}>
                <option value="mint">Mint</option>
                <option value="violet">Violet</option>
                <option value="blue">Blue</option>
                <option value="amber">Amber</option>
              </select>
            </label>
            <button className="ws-primary-button" type="submit">
              Save profile
            </button>
            <button
              type="button"
              className="ws-text-button"
              onClick={() => requestDiscard(profileDirty, () => setEditingProfileId(null))}
            >
              Cancel
            </button>
          </form>
        )}
        <div className="ws-profile-context">
          <span className="ws-context-icon">◈</span>
          <span>
            <strong>{selectedProfile.name}</strong> is active in this workspace.
          </span>
          <span className="ws-capability-separation">
            Saved keyboard and mouse settings belong to this profile.
          </span>
        </div>
      </section>
      <section className="ws-macro-section" aria-labelledby="macros-heading">
        <div className="ws-section-heading">
          <div>
            <span className="ws-index">02</span>
            <h2 id="macros-heading" tabIndex={-1} ref={macrosHeading}>
              Macro library
            </h2>
          </div>
          <button
            className="ws-primary-button"
            type="button"
            onClick={() => requestDiscard(macroDirty, beginNewMacro)}
          >
            <span>＋</span> New macro
          </button>
        </div>
        <div className="ws-macro-layout">
          <nav className="ws-macro-list" aria-label="Macros">
            {macros.map((macro) => (
              <button
                key={macro.id}
                type="button"
                className={`ws-macro-item ${selectedMacroId === macro.id && !editing ? 'selected' : ''}`}
                aria-pressed={selectedMacroId === macro.id && !editing}
                onClick={() => requestDiscard(macroDirty, () => selectMacro(macro.id))}
              >
                <span className="ws-macro-item-icon">⌘</span>
                <span className="ws-macro-item-copy">
                  <strong>{macro.name}</strong>
                  <small>
                    {macro.category} · {macro.steps.length} STEPS
                  </small>
                </span>
                <span className="ws-chevron">›</span>
              </button>
            ))}
            {!macros.length && <p className="ws-empty">No macros yet. Create one to get started.</p>}
          </nav>
          <div className="ws-macro-detail">
            {editing ? (
              <form className="ws-editor" onSubmit={saveMacro}>
                <div className="ws-detail-top">
                  <div>
                    <span className="ws-detail-kicker">
                      {editing === 'new' ? 'NEW WORKFLOW' : 'EDIT WORKFLOW'}
                    </span>
                    <h3>{editing === 'new' ? 'Build a macro' : 'Edit macro'}</h3>
                  </div>
                  <button
                    type="button"
                    className="ws-text-button"
                    onClick={() => requestDiscard(macroDirty, () => setEditing(null))}
                  >
                    CANCEL
                  </button>
                </div>
                <label>
                  Macro name
                  <input
                    autoFocus
                    value={draftName}
                    onChange={(event) => setDraftName(event.target.value)}
                    placeholder="e.g. Start my morning"
                    maxLength={60}
                    required
                  />
                </label>
                <label>
                  Steps <span className="ws-label-hint">one action per line</span>
                  <textarea
                    value={draftSteps}
                    onChange={(event) => setDraftSteps(event.target.value)}
                    placeholder={window.controlDeck?.apply ? 'text Hola\nwait 250\nkey ctrl+a' : 'Open the daily brief\nSet a focus timer'}
                    rows={5}
                    required
                  />
                </label>
                {window.controlDeck?.apply && <p className="ws-detail-subtitle">Up to 10 lines. Use text Hola, wait 250 or key ctrl+c. Shortcuts support A, C, V, X, Y and Z.</p>}
                <div className="ws-editor-footer">
                  <span>{draftSteps.split('\n').filter((step) => step.trim()).length} steps</span>
                  <button className="ws-primary-button" type="submit">
                    Save macro <span>↗</span>
                  </button>
                </div>
              </form>
            ) : activeMacro ? (
              <>
                <div className="ws-detail-top">
                  <div>
                    <span className="ws-detail-kicker">
                      {activeMacro.category} <span>·</span> LOCAL DEMO
                    </span>
                    <h3>{activeMacro.name}</h3>
                  </div>
                  <div className="ws-record-actions">
                    <button type="button" className="ws-edit-button" onClick={beginEditMacro}>
                      ✎ <span>Edit</span>
                    </button>
                    <button type="button" className="ws-edit-button" onClick={duplicateMacroActive}>
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="ws-edit-button"
                      onClick={() => deleteMacro(activeMacro.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="ws-detail-subtitle">A simple sequence for your everyday flow.</p>
                <div className="ws-steps">
                  {activeMacro.steps.map((step, index) => (
                    <div className="ws-step" key={`${index}-${step}`}>
                      <span className="ws-step-number">{String(index + 1).padStart(2, '0')}</span>
                      <span>{step}</span>
                      <span className="ws-step-check">✓</span>
                    </div>
                  ))}
                </div>
                {window.controlDeck?.apply ? <Apply key={activeMacro.id} title="Run on Wayland"
                  hint="Use explicit lines like text Hola, wait 250 or key ctrl+c. After confirming, focus the destination within 3 seconds. Input follows focus."
                  options={[{label:'Review macro',request:{kind:'macro',steps:activeMacro.steps}}]}/>
                  : <div className="ws-macro-hint">
                    <span>◇</span> Macros are saved locally for this preview. Nothing is sent to a device.
                  </div>}
              </>
            ) : (
              <div className="ws-no-selection">
                <span>⌘</span>
                <strong>Select a macro</strong>
                <p>Choose a workflow to view or edit its steps.</p>
              </div>
            )}
          </div>
        </div>
      </section>
      {notice && (
        <div className={notice === SAVE_ERROR ? 'ws-notice is-error' : 'ws-notice'} role="status">
          {notice}
        </div>
      )}
      {discarding && (
        <DiscardDialog
          onKeep={() => setDiscarding(null)}
          onDiscard={() => {
            setDiscarding(null);
            discarding();
          }}
        />
      )}
      <footer className="ws-footer">
        <span>
          CONTROL DECK <span>·</span> WORKSPACE STUDIO
        </span>
        <span>
          DEMO ENVIRONMENT <i />
        </span>
      </footer>
    </div>
  );
}

export default WorkflowsStudio;
