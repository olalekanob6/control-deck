import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import KeyboardStudio from './KeyboardStudio';

describe('KeyboardStudio demo safety', () => {
  it('identifies the preview as a local demo with no physical keyboard changes', () => {
    render(<KeyboardStudio />);

    expect(screen.getByText('LOCAL DEMO')).toBeInTheDocument();
    expect(screen.getByText('DEMO MODE')).toBeInTheDocument();
    expect(screen.getByText('No changes are sent to a physical keyboard.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Changes stay in this preview only.');
  });

  it('supports keyboard navigation and editing without writing to external APIs', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const xhrOpenSpy = vi.spyOn(XMLHttpRequest.prototype, 'open');
    const xhrSendSpy = vi.spyOn(XMLHttpRequest.prototype, 'send');
    const beaconSpy = vi.fn();
    Object.defineProperty(navigator, 'sendBeacon', { configurable: true, value: beaconSpy });
    render(<KeyboardStudio />);

    const qKey = screen.getByRole('button', { name: 'Q, mapped to Q' });
    qKey.focus();
    await user.keyboard('{Tab}');
    expect(screen.getByRole('button', { name: 'W' })).toHaveFocus();

    await user.selectOptions(screen.getByLabelText('Active layer'), 'Fn');
    await user.click(screen.getByRole('button', { name: 'F1, mapped to Open calculator (demo)' }));
    expect(screen.getByText('F1 · Fn layer')).toBeInTheDocument();
    expect(screen.getByLabelText('Example app action')).toHaveValue('Open calculator (demo)');

    await user.click(screen.getByRole('button', { name: /Save mapping/i }));
    expect(screen.getByRole('status')).toHaveTextContent('Saved in local demo state.');
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhrOpenSpy).not.toHaveBeenCalled();
    expect(xhrSendSpy).not.toHaveBeenCalled();
    expect(beaconSpy).not.toHaveBeenCalled();
  });

  it('clears the selected demo mapping locally', async () => {
    const user = userEvent.setup();
    render(<KeyboardStudio />);

    await user.click(screen.getByRole('button', { name: 'Q, mapped to Q' }));
    await user.click(screen.getByRole('button', { name: 'Clear mapping' }));

    expect(screen.getByRole('status')).toHaveTextContent('Demo mapping cleared.');
    expect(screen.getByRole('button', { name: 'Q' })).toBeInTheDocument();
    expect(within(screen.getByLabelText('Clickable Spanish ISO keyboard layout')).getByRole('button', { name: 'Q' })).toHaveAttribute('aria-pressed', 'true');
  });
});
it('renders an 88-key Spanish ISO preview with independent Ñ and N mappings', async () => {
  const user = userEvent.setup();
  render(<KeyboardStudio />);
  const layout = within(screen.getByRole('group', { name: /Spanish ISO/ }));
  expect(layout.getAllByRole('button')).toHaveLength(88);
  for (const name of ['Intro', 'Ç', '<', 'º', 'Alt Gr']) {
    expect(layout.getByRole('button', { name })).toBeVisible();
  }
  await user.click(layout.getByRole('button', { name: 'Ñ' }));
  await user.type(screen.getByLabelText('Key or shortcut'), 'Ctrl + P');
  expect(layout.getByRole('button', { name: 'Ñ, mapped to Ctrl + P' })).toBeVisible();
  await user.click(layout.getByRole('button', { name: 'N' }));
  expect(screen.getByLabelText('Key or shortcut')).toHaveValue('');
});
