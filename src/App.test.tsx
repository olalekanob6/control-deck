import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { createDefaultWorkspace, loadWorkspace } from './domain/workspace';

beforeEach(() => localStorage.clear());

describe('Control Deck foundation', () => {
  it('starts with clearly labeled illustrative device profiles, not a hardware detection claim', () => {
    render(<App />);

    expect(screen.getByText(/no hardware is connected or detected/i)).toBeInTheDocument();
  });

  it('clears a selected demo device when navigating away and back', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Select example profile: Keychron Q1 Pro' }));
    expect(screen.getByRole('heading', { name: 'Keyboard studio' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Devices' }));

    expect(screen.getByRole('heading', { name: 'Your devices' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Keyboard studio' })).not.toBeInTheDocument();
    expect(screen.getByText('Demo profiles only · no device connected')).toBeInTheDocument();
  });

  it('opens workspace profile and macro tools from the main navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Profiles' }));
    expect(screen.getByRole('heading', { name: 'Profiles & macros' })).toBeInTheDocument();
    expect(screen.getByText('Not sent to peripherals')).toBeInTheDocument();
  });

  it('explains that Library and Settings are not implemented', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Library' }));
    expect(screen.getByRole('heading', { name: 'Preset library' })).toBeInTheDocument();
    expect(screen.getByText('Saved and shared presets are planned for a later stage.')).toBeInTheDocument();
    expect(screen.getByText('Hardware access not implemented')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByText(/LOCAL DEMO · NO HARDWARE ACCESS/i)).toBeInTheDocument();
  });

  it('distinguishes workspace profiles from macros in navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Macros' }));
    expect(screen.getByRole('heading', { name: 'Profiles & macros' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Macro library' })).toBeInTheDocument();
    expect(screen.getByText(/Nothing is sent to a device/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Macros' })).toHaveAttribute('aria-current', 'page');
  });

  it('persists created profile, macro and their selected ids after reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Profiles' }));
    await user.click(screen.getByRole('button', { name: /Create profile/ }));
    await user.type(screen.getByLabelText('Profile name'), 'Reading');
    await user.click(screen.getByRole('button', { name: 'Save profile' }));
    await user.click(screen.getByRole('button', { name: /New macro/ }));
    await user.type(screen.getByLabelText('Macro name'), 'Read session');
    await user.type(screen.getByLabelText(/Steps/), 'Open book{enter}Start timer');
    await user.click(screen.getByRole('button', { name: /Save macro/i }));
    unmount();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Profiles' }));
    expect(screen.getByRole('button', { name: /Reading/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Read session' })).toBeInTheDocument();
    expect(loadWorkspace().selectedMacroId).toBeTypeOf('number');
  });

  it('shows default demo UI when there is no saved workspace', () => {
    expect(loadWorkspace()).toEqual(createDefaultWorkspace());
    render(<App />);
    expect(screen.getByText(/no hardware is connected or detected/i)).toBeInTheDocument();
  });

  it('lets a user edit a demo key mapping locally without claiming hardware writes', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Select example profile: Keychron Q1 Pro' }));
    expect(screen.getByRole('heading', { name: 'Keyboard studio' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Q, mapped to Q' }));
    const mappingInput = screen.getByLabelText('Key or shortcut');
    await user.clear(mappingInput);
    await user.type(mappingInput, 'Ctrl + Shift + P');
    await user.click(screen.getByRole('button', { name: /Save mapping/i }));

    expect(screen.getByRole('status')).toHaveTextContent('Saved in local demo state.');
    expect(screen.getByText('No changes are sent to a physical keyboard.')).toBeInTheDocument();
  });
});
