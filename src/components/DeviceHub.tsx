import type { ReactNode } from 'react';
import './DeviceHub.css';

export type DeviceCapability = 'RGB lighting' | 'Macros' | 'Wireless' | 'Polling rate' | 'USB HID' | 'Basic input';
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
  onSelect?: (device: DeviceHubDevice) => void;
}

const demoDevices: DeviceHubDevice[] = [
  {
    id: 'keychron-q1-pro',
    name: 'Keychron Q1 Pro',
    category: 'Mechanical keyboard',
    connection: 'Wireless · USB-C',
    status: 'Demo profile',
    capabilities: ['RGB lighting', 'Macros', 'Wireless'],
    icon: <KeyboardIcon />,
  },
  {
    id: 'logitech-g502-x',
    name: 'Logitech G502 X (illustrative profile)',
    category: 'Gaming mouse',
    connection: 'USB wired',
    status: 'Demo profile',
    capabilities: ['RGB lighting', 'Macros', 'Polling rate'],
    icon: <MouseIcon />,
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

export default function DeviceHub({ onSelect }: DeviceHubProps) {
  return (
    <section className="device-hub" aria-labelledby="device-hub-title">
      <header className="device-hub__header">
        <div>
          <div className="device-hub__eyebrow"><span className="device-hub__eyebrow-dot" /> DEVICE HUB</div>
          <h1 id="device-hub-title">Your devices</h1>
          <p className="device-hub__intro">Browse illustrative profiles; no connected hardware is shown.</p>
        </div>
        <span className="device-hub__demo-label">DEMO DATA · NOT DETECTED HARDWARE</span>
      </header>

      <div className="device-hub__notice" role="note">
        <span aria-hidden="true" className="device-hub__notice-icon">i</span>
        <p>Illustrative demo profiles only. No hardware is connected or detected.</p>
      </div>

      <div className="device-hub__section-heading">
        <h2>Example device profiles</h2>
        <span>03 PROFILES</span>
      </div>

      <ul className="device-hub__list">
        {demoDevices.map((device, index) => (
          <li className="device-hub__item" key={device.id}>
            <button className="device-hub__card" type="button" onClick={() => onSelect?.(device)} aria-label={`Select example profile: ${device.name}`}>
              <span className={`device-hub__device-icon device-hub__device-icon--${index + 1}`} aria-hidden="true">{device.icon}</span>
              <span className="device-hub__main">
                <span className="device-hub__name-row"><span className="device-hub__name">{device.name}</span><span className="device-hub__status device-hub__status--demo"><i />{device.status}</span></span>
                <span className="device-hub__meta">{device.category}<span className="device-hub__separator">/</span>{device.connection}</span>
                <span className="device-hub__capabilities" aria-label="Capabilities">
                  {device.capabilities.map((capability) => <span className="device-hub__badge" key={capability}>{device.id === 'logitech-g502-x' ? `Example: ${capability}` : capability}</span>)}
                </span>
              </span>
              <span className="device-hub__open">Open profile <span aria-hidden="true">↗</span></span>
            </button>
          </li>
        ))}
      </ul>
      <footer className="device-hub__footer"><span className="device-hub__footer-mark">CD</span><span>Profiles shown are sample content for preview purposes.</span></footer>
    </section>
  );
}

function KeyboardIcon() {
  return <svg viewBox="0 0 48 48" fill="none"><rect x="5" y="13" width="38" height="23" rx="5"/><path d="M11 20h2m5 0h2m5 0h2m5 0h2m5 0h2M11 26h2m5 0h2m5 0h2m5 0h2m5 0h2M15 31h18"/></svg>;
}

function MouseIcon() {
  return <svg viewBox="0 0 48 48" fill="none"><path d="M24 5c-8 0-14 6.1-14 14v10c0 8 6 14 14 14s14-6 14-14V19c0-7.9-6-14-14-14Z"/><path d="M24 5v15m0 0h14m-14 0H10"/><path d="M24 11v3"/></svg>;
}
