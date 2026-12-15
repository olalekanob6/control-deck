import { useState, type ReactNode } from 'react';
import { KeyboardReader, type ReaderProps } from './KeyboardReader';
import './LinuxSearch.css';

const names = { keyboard: 'Keychron C3 Pro 8K', mouse: 'Logitech G502 HERO' };

function DpiReader({ reading, setReading }: ReaderProps) {
  const [message, setMessage] = useState('');
  async function read() {
    setReading('mouse');
    setMessage('');
    try {
      const result = await window.controlDeck!.readDpi();
      if ('dpi' in result) setMessage(`Mouse sensor · ${result.dpi} DPI`);
      else if (result.error === 'identity') setMessage('Device identity changed or ambiguous. Scan again.');
      else if (result.error === 'denied') setMessage('HID access denied.');
      else setMessage('No verified DPI reply. No settings changed.');
    } catch {
      setMessage('DPI unavailable.');
    } finally { setReading(); }
  }
  return <div className="usb-reader">
    <button id="read-mouse-dpi" type="button" disabled={Boolean(reading)} onClick={read}>
      {reading === 'mouse' ? 'Reading…' : 'Read mouse DPI'}
    </button>
    <div role="status">{message}</div>
  </div>;
}

function UsbDevice({ device, children }: { device: UsbSnapshot; children?: ReactNode }) {
  const hid = device.interfaces.filter(item => item.classCode === '03').length;
  return (
    <article>
      <h3>{names[device.model]}</h3>
      <dl>
        <dt>USB ID</dt><dd>{device.usbId}</dd>
        <dt>USB version</dt><dd>{device.usbVersion}</dd>
        <dt>Device release</dt><dd>{device.deviceRelease}</dd>
        {device.build && <><dt>USB build label</dt><dd>{device.build}</dd></>}
        {device.firmwareMatch && <><dt>Firmware reference</dt><dd>{device.firmwareMatch}</dd></>}
        <dt>USB configuration</dt><dd>{device.configuration}</dd>
        <dt>USB input interval</dt><dd>{device.interfaces.find(item => item.subclass === '01')?.intervals?.join(', ') || 'Unknown'}</dd>
      </dl>
      <details>
        <summary>{device.interfaces.length} interfaces · {hid} HID</summary>
        <table>
          <thead><tr><th>ID</th><th>Class</th><th>Subclass</th><th>Protocol</th></tr></thead>
          <tbody>{device.interfaces.map(item => (
            <tr key={item.number}>
              <td>{item.number}</td><td>{item.classCode}</td><td>{item.subclass}</td><td>{item.protocol}</td>
            </tr>
          ))}</tbody>
        </table>
        {device.interfaces.map(item => (
          <p key={item.number}>#{item.number} · {item.intervals?.join(', ') || 'No interval'} · HID access {item.access ?? 'unknown'}</p>
        ))}
        <p>Access shows OS permissions only. Intervals describe USB scheduling, not measured input rates.</p>
      </details>
      {device.model === 'keyboard' && (device.firmwareMatch ? <>
        <p>USB release and all three HID descriptors match the reference.</p>
        <p>Configuration interface 1 · access {device.interfaces.find(item => item.number === 1)?.access ?? 'unknown'}</p>
      </> : <p>Firmware unconfirmed. No exact descriptor match.</p>)}
      {children}
    </article>
  );
}

export function LinuxSearch() {
  const [result, setResult] = useState<UsbResult>();
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState<UsbSnapshot['model']>();
  if (!window.controlDeck) return null;
  async function search() {
    setBusy(true);
    setResult(undefined);
    try {
      setResult(await window.controlDeck!.search());
    } catch {
      setResult({ error: true });
    } finally {
      setBusy(false);
    }
  }
  const devices = result && 'devices' in result ? result.devices : [];
  const ready = result && 'devices' in result && !result.partial;
  const repeated = new Set(devices.map(item => item.model)).size < devices.length;
  return (
    <section className="usb-search" aria-label="Linux USB lookup">
      <div>
        <strong>Linux USB</strong>
        <p>Check USB identity, interfaces and permissions once. No device settings will change.</p>
      </div>
      <button id="usb-search" type="button" disabled={busy || Boolean(reading)} onClick={search}>Buscar</button>
      <div role="status">
        {busy && 'Checking…'}
        {result && ('error' in result ? 'Could not check USB devices. Try again.' : <>
          {devices.length ? 'USB snapshot · DPI and key mappings were not read by this scan.' : 'No confirmed USB matches.'}
          {repeated && <p>Multiple matches for the same model. No unit selected.</p>}
          {result.partial && <p>Incomplete scan. Some descriptors were missing or inconsistent.</p>}
        </>)}
      </div>
      {devices.length > 0 && <div className="usb-snapshots">
        {devices.map((device, index) => (
          <UsbDevice key={device.model + index} device={device}>
            {ready && device.model === 'mouse' && device.canReadDpi &&
              devices.filter(other => other.model === 'mouse').length === 1 &&
              <DpiReader reading={reading} setReading={setReading} />}
            {ready && device.model === 'keyboard' && device.firmwareMatch &&
              devices.filter(other => other.model === 'keyboard').length === 1 &&
              device.interfaces.some(item => item.number === 1 && item.access === 'available') &&
              <KeyboardReader reading={reading} setReading={setReading} />}
          </UsbDevice>
        ))}
      </div>}
    </section>
  );
}
