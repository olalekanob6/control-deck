import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import KeyboardStudio from './KeyboardStudio';

describe('KeyboardStudio safety', () => {
  it('communicates demo-only local state and no physical keyboard writes', () => {
    render(<KeyboardStudio />);

    expect(screen.getByText('LOCAL DEMO')).toBeInTheDocument();
    expect(screen.getByText('NO HARDWARE WRITE')).toBeInTheDocument();
    expect(screen.getByText('DEMO MODE')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Changes stay in this preview only.');
    expect(screen.getByText('No changes are sent to a physical keyboard.')).toBeInTheDocument();
    expect(screen.getByText(/All mappings are temporary local state/)).toBeInTheDocument();
  });

  it('saves edited mappings in the preview without making network requests', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const xhrOpenSpy = vi.spyOn(XMLHttpRequest.prototype, 'open');
    const xhrSendSpy = vi.spyOn(XMLHttpRequest.prototype, 'send');
    const beaconSpy = vi.fn();
    Object.defineProperty(navigator, 'sendBeacon', { configurable: true, value: beaconSpy });
    render(<KeyboardStudio />);

    const value = screen.getByLabelText('Text to type');
    await user.clear(value);
    await user.type(value, 'Local-only change');
    await user.click(screen.getByRole('button', { name: /Save mapping/i }));

    expect(screen.getByRole('status')).toHaveTextContent('Saved in local demo state.');
    expect(screen.getByRole('button', { name: 'E, mapped to Local-only change' })).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhrOpenSpy).not.toHaveBeenCalled();
    expect(xhrSendSpy).not.toHaveBeenCalled();
    expect(beaconSpy).not.toHaveBeenCalled();
  });

  it('guides users when the selected key has no mapping on the active layer', async () => {
    const user = userEvent.setup();
    render(<KeyboardStudio />);

    await user.selectOptions(screen.getByLabelText('Active layer'), 'Fn');

    expect(screen.getByRole('button', { name: 'E' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('No mapping on this layer. Configure an example action; changes stay local.');
  });

  it('clears a mapping locally and reports the demo action', async () => {
    const user = userEvent.setup();
    render(<KeyboardStudio />);

    await user.click(screen.getByRole('button', { name: 'Q, mapped to Q' }));
    await user.click(screen.getByRole('button', { name: 'Clear mapping' }));

    expect(screen.getByRole('status')).toHaveTextContent('Demo mapping cleared.');
    expect(within(screen.getByLabelText('Clickable Spanish ISO keyboard layout')).getByRole('button', { name: 'Q' })).toHaveAttribute('aria-pressed', 'true');
  });
});
