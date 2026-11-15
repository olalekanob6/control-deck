import { useState } from 'react';
import AppShell, { type AppSection } from './components/AppShell';
import DeviceHub, { type DeviceHubDevice } from './components/DeviceHub';
import KeyboardStudio from './components/KeyboardStudio';
import { WorkflowsStudio } from './components/WorkflowsStudio';
import './styles/tokens.css';
import './global.css';

function UtilityPlaceholder({ section }: { section: 'Library' | 'Settings' }) {
  const copy = section === 'Library'
    ? { title: 'Preset library', description: 'Saved and shared presets are planned for a later stage.', tag: 'NOT AVAILABLE IN THIS FOUNDATION' }
    : { title: 'Settings', description: 'Application preferences and verified device integrations will live here.', tag: 'LOCAL DEMO · NO HARDWARE ACCESS' };

  return (
    <section className="cd-placeholder" aria-labelledby="placeholder-title">
      <span className="cd-placeholder-eyebrow">CONTROL DECK / {section.toUpperCase()}</span>
      <h1 id="placeholder-title">{copy.title}</h1>
      <p>{copy.description}</p>
      <span className="cd-placeholder-tag">{copy.tag}</span>
    </section>
  );
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('Devices');
  const [selectedDevice, setSelectedDevice] = useState<DeviceHubDevice | null>(null);

  function changeSection(section: AppSection) {
    setActiveSection(section);
    setSelectedDevice(null);
  }

  let content;
  if (activeSection === 'Devices') {
    if (selectedDevice?.category === 'Mechanical keyboard') {
      content = (
        <>
          <button className="cd-back-button" type="button" onClick={() => setSelectedDevice(null)}>← All example profiles</button>
          <div className="cd-selected-profile-note" role="note">
            Viewing the sample profile for <strong>{selectedDevice.name}</strong>. It is not a connected device.
          </div>
          <KeyboardStudio />
        </>
      );
    } else if (selectedDevice) {
      content = (
        <section className="cd-placeholder" aria-labelledby="device-placeholder-title">
          <button className="cd-back-button" type="button" onClick={() => setSelectedDevice(null)}>← All example profiles</button>
          <span className="cd-placeholder-eyebrow">DEMO DEVICE PROFILE</span>
          <h1 id="device-placeholder-title">{selectedDevice.name}</h1>
          <p>This is illustrative profile data. Control Deck has no verified integration for this device.</p>
          <span className="cd-placeholder-tag">NO HARDWARE CONTROL</span>
        </section>
      );
    } else {
      content = <DeviceHub onSelect={setSelectedDevice} />;
    }
  } else if (activeSection === 'Profiles' || activeSection === 'Macros') {
    content = <WorkflowsStudio />;
  } else {
    content = <UtilityPlaceholder section={activeSection} />;
  }

  return (
    <AppShell
      activeSection={activeSection}
      onSectionChange={changeSection}
      connectionStatus="Hardware access not implemented"
      deviceStatus={selectedDevice ? `Demo profile · ${selectedDevice.name}` : 'Demo profiles only · no device connected'}
    >
      {content}
    </AppShell>
  );
}
