import { LinuxSearch } from './LinuxSearch';
import { type ReactNode } from 'react';
import { KeyboardDiagram, MouseDiagram } from './DeviceDiagrams';
import { lightingColors, keyboardDefault, mouseDefault } from '../domain/configuration';
import type { Profile } from '../domain/workspace';
import './DeviceHub.css';

export type DeviceCapability = 'RGB lighting' | 'Macros' | 'TKL' | 'Spanish ISO' | '11 buttons' | 'DPI' | 'USB HID' | 'Basic input';
export type DeviceStatus = 'Demo profile';

export interface DeviceHubDevice {
  id: string;
  name: string;
  category: string;
  connection: string;
  status: DeviceStatus;
  capabilities: DeviceCapability[];
  icon: ReactNode;
}

export interface DeviceHubProps {
  profile?: Profile;
  showGeneric?: boolean;
  onSelect?: (device: DeviceHubDevice) => void;
}

const demoDevices: DeviceHubDevice[] = [
  {
    id: 'keychron-c3-pro-8k',
    name: 'Keychron C3 Pro 8K',
    category: 'Mechanical keyboard',
    connection: 'USB wired',
    status: 'Demo profile',
    capabilities: ['TKL', 'Spanish ISO', 'RGB lighting'],
    icon: <KeyboardDiagram />,
  },
  {
    id: 'logitech-g502-hero',
    name: 'Logitech G502 HERO',
    category: 'Gaming mouse',
    connection: 'USB wired',
    status: 'Demo profile',
    capabilities: ['11 buttons', 'DPI', 'RGB lighting'],
    icon: <MouseDiagram />,
  },
  {
    id: 'generic-usb-keyboard',
    name: 'Generic USB keyboard',
    category: 'Standard keyboard',
    connection: 'USB wired',
    status: 'Demo profile',
    capabilities: ['USB HID', 'Basic input'],
    icon: <KeyboardIcon />,
  },
];

export default function DeviceHub({ onSelect, profile, showGeneric = true }: DeviceHubProps) {
  const devices = demoDevices.filter(device => showGeneric || device.id !== 'generic-usb-keyboard');
  const mouse = profile?.mouse ?? mouseDefault;
  const keyboard = profile?.keyboard ?? keyboardDefault;
  return (
    <section className="device-hub" aria-labelledby="device-hub-title">
      <header className="hub-heading">
        <div>
          <h1 id="device-hub-title">Your devices</h1>
          <p>Choose a device to edit its local profile.</p>
        </div>
        <span className="preview-tag">LOCAL PREVIEW</span>
      </header>
      <LinuxSearch />
      <h2 className="hub-label">Example device profiles</h2>
      <ul className="hub-list">
        {devices.map(device => {
          const isMouse = device.id === 'logitech-g502-hero';
          const color = isMouse ? mouse.lighting : keyboard.lighting;
          return (
            <li key={device.id} className={device.id}>
              <button type="button" className="hub-device" onClick={() => onSelect?.(device)}
                aria-label={`Select example profile: ${device.name}`}>
                <span className="hub-art" aria-hidden="true" style={{ color: device.id === 'generic-usb-keyboard' ? 'var(--text-secondary)' : lightingColors[color] }}>{device.icon}</span>
                <span className="hub-details">
                  <span className="hub-meta">{device.category} · {device.connection}</span>
                  <strong>{device.name}</strong>
                  <span className="hub-specs">
                    {device.capabilities.map(capability => <span key={capability}>
                      {isMouse && <span className="sr-only">Example: </span>}
                      {capability === 'DPI' ? <><span className="sr-only">DPI </span>{mouse.dpi} DPI · preview</> : capability}
                    </span>)}
                  </span>
                </span>
                <span className="hub-action"><span>{device.status}</span><b>Open profile →</b></span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="hub-note" role="note">{window.controlDeck?.apply ? 'Profiles are local. Review a single change in the editor to apply it to a USB device.' : 'Illustrative demo profiles only. Changes stay local and never reach your devices.'}</p>
    </section>
  );
}

function KeyboardIcon() {
  return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="13" width="38" height="23" rx="5"/><path d="M11 20h2m5 0h2m5 0h2m5 0h2m5 0h2M11 26h2m5 0h2m5 0h2m5 0h2m5 0h2M15 31h18"/></svg>;
}
