import { useState, type ReactNode } from 'react';
import './Apply.css';

const messages: Record<string,string> = {
  identity: 'Connect one matching USB device and check access in Devices.',
  denied: 'HID access denied. Check permissions in Devices.',
  unavailable: 'Could not verify the device or firmware. No change requested.',
  busy: 'Another operation is in progress.',
  ratbag: 'Check libratbag, close other editors and confirm that one G502 profile is active.',
  invalid: 'Unsupported setting. Check the input and the available actions.',
  changed: 'The target or value changed. Review it again.',
  unsupported: 'This profile or setting cannot be safely changed and restored.',
  uncertain: 'Result unknown. Stop and check the device before restarting Control Deck.',
  reported: 'Reported by ratbagd. Check the physical result.',
  verified: 'Read back from the keyboard.',
  unchanged: 'Already set. No write needed.',
  cancelled: 'Cancelled. No changes made.',
  focus: 'No external Wayland target. Switch to another window within 3 seconds.',
  interrupted: 'Stopped. Some keys may have been sent. Check wtype and the target window.',
  sent: 'wtype finished. Check the destination window.',
};

type Option = { label: string; request: DeviceAction; disabled?: boolean };
type Props = { title: string; hint: string; options: Option[]; children?: ReactNode };

// Keep only an opaque handle during in-app navigation. The main process owns the original value.
let lastChange: { studio: string; token: string } | undefined;

export default function Apply({ title, hint, options, children }: Props) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [undo, setUndo] = useState(() => lastChange?.studio === title ? lastChange.token : undefined);
  function remember(token?: string) {
    lastChange = token ? { studio: title, token } : undefined;
    setUndo(token);
  }
  const apply = window.controlDeck?.apply;
  if (!apply) return null;
  async function review(request: DeviceAction) {
    setBusy(true);
    setNotice(request.kind === 'macro' ? 'After confirmation, focus the destination within 3 seconds.' : 'Checking the current value…');
    try {
      const result = await apply!(request);
      if (result.status === 'reported' || result.status === 'verified') remember(result.token);
      if (result.error === 'uncertain' || (request.kind === 'undo' && result.error === 'changed')) remember();
      const message = messages[result.error ?? result.status ?? ''] ?? 'Request blocked.';
      setNotice([result.summary, message].filter(Boolean).join(' · '));
    } catch { setNotice(messages.uncertain); }
    finally { setBusy(false); }
  }
  return <section className="cd-apply" aria-label={title}>
    <div className="cd-apply-copy"><strong>{title}</strong><p>{hint}</p></div>
    <div className="cd-apply-controls">
      {children}
      {options.map(({label,request,disabled}) => <button key={label} type="button" id={'review-'+request.kind}
        disabled={busy || disabled} onClick={() => review(request)}>{label}</button>)}
      {undo && <button type="button" disabled={busy} id="review-undo"
        onClick={() => review({kind:'undo',token:undo})}>Undo device change</button>}
    </div>
    <div className="cd-apply-status" role="status">{notice}</div>
  </section>;
}
