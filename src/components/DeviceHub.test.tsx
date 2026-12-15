import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import DeviceHub from './DeviceHub';

describe('DeviceHub', () => {
  it('clearly separates example profiles from actual disconnected hardware', () => {
    render(<DeviceHub />);
    expect(screen.getByRole('heading', { name: 'Example device profiles' })).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(/illustrative demo profiles/i);
    expect(screen.getByText(/changes stay local/i)).toBeInTheDocument();
    expect(screen.getAllByText('Demo profile')).toHaveLength(3);
  });

  it('makes choosing the first sample profile explicit', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<DeviceHub onSelect={onSelect} />);
    await user.click(screen.getByRole('button', { name: /select example profile: Keychron C3 Pro 8K/i }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'keychron-c3-pro-8k', status: 'Demo profile' }));
  });
});

it('queries Linux only on demand and replaces stale results', async () => {
  const user = userEvent.setup();
  const device = {
    model: 'keyboard', usbId: '3434:0531', deviceRelease: '0110', usbVersion: '2.00', configuration: 1,
    interfaces: [{ number: 0, classCode: '03', subclass: '01', protocol: '01' }],
  };
  const search = vi.fn()
    .mockResolvedValueOnce({ devices: [device], partial: false })
    .mockResolvedValueOnce({ devices: [device, device], partial: true })
    .mockRejectedValueOnce(new Error());
  vi.stubGlobal('controlDeck', { search });
  try {
    render(<DeviceHub />);
    expect(search).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', {name:'Buscar'}));
    expect(await screen.findByText('3434:0531')).toBeVisible();
    expect(screen.getByText('0110')).toBeVisible();
    expect(screen.getByText(/1 HID/)).toBeVisible();
    expect(screen.getByText(/DPI and key mappings were not read/)).toBeVisible();
    await user.click(screen.getByRole('button', {name:'Buscar'}));
    expect(await screen.findByText(/multiple matches/i)).toBeVisible();
    expect(screen.getByText(/incomplete scan/i)).toBeVisible();
    await user.click(screen.getByRole('button', {name:'Buscar'}));
    expect(await screen.findByText(/could not check/i)).toBeVisible();
    expect(screen.queryByText('3434:0531')).toBeNull();
    expect(search).toHaveBeenCalledTimes(3);
  } finally { vi.unstubAllGlobals(); }
});

it('separates a physical DPI result from the saved preview and clears it on a new scan', async () => {
  const user = userEvent.setup();
  const search = vi.fn().mockResolvedValueOnce({ devices: [{
    model: 'mouse', usbId: '046d:c08b', deviceRelease:'2703', build:'U127.03_B0010',
    usbVersion: '2.00', configuration:1, interfaces: [{number:1, access:'available', classCode:'03'}],
    canReadDpi: true,
  }], partial:false }).mockResolvedValueOnce({devices:[],partial:false});
  let finish!: (value: { dpi: number }) => void;
  const readDpi = vi.fn(() => new Promise(resolve => { finish = resolve; }));
  vi.stubGlobal('controlDeck', { search, readDpi });
  try {
    render(<DeviceHub />);
    await user.click(screen.getByRole('button', {name:'Buscar'}));
    expect(readDpi).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', {name:'Read mouse DPI'}));
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeDisabled();
    finish({ dpi: 1350 });
    expect(await screen.findByText(/Mouse sensor · 1350 DPI/)).toBeVisible();
    expect(screen.getByText(/800 DPI · preview/)).toBeVisible();
    await user.click(screen.getByRole('button', {name:'Buscar'}));
    expect(screen.queryByText(/1350 DPI/)).toBeNull();
    expect(readDpi).toHaveBeenCalledTimes(1);
  } finally { vi.unstubAllGlobals(); }
});

it('separates the USB firmware match from configuration permissions', async () => {
  const user = userEvent.setup();
  const snapshot = (access: string, firmwareMatch?: string) => ({
    devices: [{ model: 'keyboard', usbId: '3434:0531', deviceRelease: '0111', usbVersion: '2.00',
      configuration: 1, firmwareMatch, interfaces: [0, 1, 2].map(number => ({
        number, classCode: '03', subclass: '00', protocol: '00', access: number === 1 ? access : 'denied',
      })) }], partial: false,
  });
  const search = vi.fn().mockResolvedValueOnce(snapshot('denied', '1.1.1'))
    .mockResolvedValueOnce(snapshot('available', '1.1.1')).mockResolvedValueOnce(snapshot('available'));
  vi.stubGlobal('controlDeck', { search });
  try {
    render(<DeviceHub />);
    const button = screen.getByRole('button', { name: 'Buscar' });
    await user.click(button);
    expect(await screen.findByText('1.1.1')).toBeVisible();
    expect(screen.getByText(/configuration interface 1.*denied/i)).toBeVisible();
    await user.click(button);
    expect(await screen.findByText(/configuration interface 1.*available/i)).toBeVisible();
    await user.click(button);
    expect(screen.queryByText('1.1.1')).toBeNull();
    expect(await screen.findByText(/firmware unconfirmed/i)).toBeVisible();
  } finally { vi.unstubAllGlobals(); }
});

it('reads a temporary ISO keymap on a separate click and maps positions across all four layers', async () => {
  const user = userEvent.setup();
  const keyboard = {
    model: 'keyboard', usbId: '3434:0531', deviceRelease: '0111', firmwareMatch: '1.1.1',
    interfaces: [{number: 1, classCode: '03', access: 'available'}],
  };
  const search = vi.fn().mockResolvedValueOnce({ devices: [keyboard], partial: false })
    .mockResolvedValueOnce({ devices: [keyboard], partial: true })
    .mockResolvedValueOnce({ devices: [keyboard, keyboard], partial: false });
  const codes = Array.from({length: 408}, (_, i) => 0x5000 + i);
  codes[3 * 17 + 10] = 0x33;
  const readKeyboard = vi.fn().mockResolvedValue({ firmware: 'v1.1.1 2025-12-11-11:28:56', codes });
  vi.stubGlobal('controlDeck', { search, readKeyboard });
  try {
    render(<DeviceHub />);
    const scan = screen.getByRole('button', { name: 'Buscar' });
    await user.click(scan);
    expect(readKeyboard).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Verify firmware & read keymap' }));
    expect(await screen.findByText(/Firmware verified · v1.1.1/)).toBeVisible();
    const select = screen.getByRole('combobox', { name: 'Physical key' });
    expect(screen.getAllByRole('option')).toHaveLength(88);
    await user.selectOptions(select, 'Ñ');
    expect(screen.getByText('0x0033')).toBeVisible();
    expect(screen.getByText('0x516F')).toBeVisible();
    await user.selectOptions(select, 'Intro');
    expect(screen.getByText('0x502F')).toBeVisible();
    await user.selectOptions(select, 'Arrow Right');
    expect(screen.getByText('0x5197')).toBeVisible();
    expect(readKeyboard).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 2; i++) {
      await user.click(scan);
      expect(screen.queryByText(/Firmware verified/)).toBeNull();
      expect(screen.queryByRole('button', { name: /verify firmware/i })).toBeNull();
    }
  } finally { vi.unstubAllGlobals(); }
});
