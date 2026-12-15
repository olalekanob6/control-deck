import { useRef, useState } from 'react';
import AppShell, { type AppSection } from './components/AppShell';
import DeviceHub, { type DeviceHubDevice } from './components/DeviceHub';
import MouseStudio from './components/MouseStudio';
import KeyboardStudio from './components/KeyboardStudio';
import { WorkflowsStudio, type WorkspaceHandle } from './components/WorkflowsStudio';
import './styles/tokens.css';
import './global.css';

import { Library, Settings } from './components/Utilities';
import DiscardDialog from './components/DiscardDialog';
import { loadWorkspace, saveWorkspace, type WorkspaceData, type Profile } from './domain/workspace';

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('Devices');
  const [selectedDevice, setSelectedDevice] = useState<DeviceHubDevice | null>(null);

  const [data, setData] = useState(loadWorkspace);
  const [dirty, setDirty] = useState(false);
  const [destination, setDestination] = useState<AppSection | null>(null);
  const profile = data.profiles.find(item => item.id === data.activeProfileId)!;
  function commit(next: WorkspaceData) {
    if (!saveWorkspace(next)) return false;
    setData(next);
    return true;
  }
  function saveDevice(patch: Pick<Profile, 'keyboard' | 'mouse'>) {
    return commit({ ...data, profiles: data.profiles.map(item => item.id === profile.id
      ? { ...item, ...patch, updated: 'Just updated' } : item) });
  }

  const workspace = useRef<WorkspaceHandle>(null);

  function changeSection(section: AppSection) {
    if (dirty) return setDestination(section);
    function navigate() {
      setActiveSection(section);
      setSelectedDevice(null);
    }
    if (workspace.current && section !== 'Profiles' && section !== 'Macros') {
      workspace.current.requestLeave(navigate);
    } else {
      navigate();
    }
  }

  let content;
  if (activeSection === 'Devices') {
    if (selectedDevice?.id === 'logitech-g502-hero') {
      content = <MouseStudio initial={profile.mouse} onDirty={setDirty} onSave={mouse => saveDevice({ mouse })}
        onBack={() => changeSection('Devices')} />;
    } else if (selectedDevice?.id === 'keychron-c3-pro-8k') {
      content = (
        <>
          <button className="cd-back-button" type="button" onClick={() => changeSection('Devices')}>← All example profiles</button>
          <div className="cd-selected-profile-note" role="note">
            <strong>{selectedDevice.name}</strong> · {profile.name} · {dirty ? 'Unsaved changes' : 'Local preview'}
          </div>
          <KeyboardStudio initial={profile.keyboard} onDirty={setDirty} onSave={keyboard => saveDevice({ keyboard })} />
        </>
      );
    } else if (selectedDevice) {
      content = (
        <section className="cd-placeholder" aria-labelledby="device-placeholder-title">
          <button className="cd-back-button" type="button" onClick={() => changeSection('Devices')}>← All example profiles</button>
          <span className="cd-placeholder-eyebrow">DEMO DEVICE PROFILE</span>
          <h1 id="device-placeholder-title">{selectedDevice.name}</h1>
          <p>This is illustrative profile data. Control Deck has no verified integration for this device.</p>
          <span className="cd-placeholder-tag">NO HARDWARE CONTROL</span>
        </section>
      );
    } else {
      content = <DeviceHub profile={profile} onSelect={setSelectedDevice} showGeneric={data.preferences?.showGeneric} />;
    }
  } else if (activeSection === 'Profiles' || activeSection === 'Macros') {
    content = <WorkflowsStudio ref={workspace} section={activeSection} initialWorkspace={data} onSaved={setData} />;
  } else {
    content = activeSection === 'Library' ? <Library data={data} commit={commit} /> : <Settings data={data} commit={commit} />;
  }

  return (
    <AppShell
      activeSection={activeSection}
      onSectionChange={changeSection}
      profileName={profile.name}
      reduceMotion={data.preferences?.reduceMotion}
      connectionStatus={window.controlDeck?.apply ? 'Local profiles · review to apply' : 'Local previews · no settings applied'}
      deviceStatus={selectedDevice ? `Demo profile · ${selectedDevice.name}` : 'Demo profiles only'}
    >
      {content}
      {destination && <DiscardDialog onKeep={() => setDestination(null)} onDiscard={() => {
        setDirty(false);
        setSelectedDevice(null);
        setActiveSection(destination);
        setDestination(null);
      }} />}
    </AppShell>
  );
}
