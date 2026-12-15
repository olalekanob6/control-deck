import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { createDefaultWorkspace, loadWorkspace } from './domain/workspace';

beforeEach(() => localStorage.clear());

async function enterDpi(user: ReturnType<typeof userEvent.setup>, dpi: string) {
  const field = screen.getByLabelText('Preview DPI');
  await user.clear(field);
  await user.type(field, dpi);
}

describe('Control Deck foundation', () => {
  it('starts with clearly labeled illustrative device profiles, not a hardware detection claim', () => {
    render(<App />);

    expect(screen.getByText(/changes stay local/i)).toBeInTheDocument();
  });

  it('clears a selected demo device when navigating away and back', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Select example profile: Keychron C3 Pro 8K' }));
    expect(screen.getByRole('heading', { name: 'Keyboard studio' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Devices' }));

    expect(screen.getByRole('heading', { name: 'Your devices' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Keyboard studio' })).not.toBeInTheDocument();
    expect(screen.getByText('Demo profiles only')).toBeInTheDocument();
  });

  it('opens workspace profile and macro tools from the main navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Profiles' }));
    expect(screen.getByRole('heading', { name: 'Profiles & macros' })).toBeInTheDocument();
    expect(screen.getByText('Not sent to peripherals')).toBeInTheDocument();
  });

  it('creates a new profile from a library preset and remembers preferences', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Library' }));
    expect(screen.getByRole('heading', { name: 'Preset library' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Create Coding profile' }));
    expect(loadWorkspace().profiles).toHaveLength(4);
    expect(loadWorkspace().activeProfileId).toBe(loadWorkspace().profiles[3].id);
    await user.click(screen.getByRole('button', { name: 'Devices' }));
    await user.click(screen.getByRole('button', { name: /Select example profile: Logitech/ }));
    expect(screen.getByRole('button', { name: 'Button 4, Copy' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    await user.click(screen.getByLabelText('Show generic USB example'));
    await user.click(screen.getByLabelText('Reduce motion'));
    await user.click(screen.getByRole('button', { name: 'Devices' }));
    expect(screen.queryByText('Generic USB keyboard')).toBeNull();
    expect(loadWorkspace()).toMatchObject({ preferences: { showGeneric: false, reduceMotion: true } });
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
    expect(screen.getByText(/changes stay local/i)).toBeInTheDocument();
  });

  it('lets a user edit a demo key mapping locally without claiming hardware writes', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Select example profile: Keychron C3 Pro 8K' }));
    expect(screen.getByRole('heading', { name: 'Keyboard studio' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Q, mapped to Q' }));
    const mappingInput = screen.getByLabelText('Key or shortcut');
    await user.clear(mappingInput);
    await user.type(mappingInput, 'Ctrl + Shift + P');
    await user.click(screen.getByRole('button', { name: /Save mapping/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/Saved locally/);
    expect(screen.getByText('No changes are sent to a physical keyboard.')).toBeInTheDocument();
  });
});

it('has one main landmark per studio and a working home link', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /Select example profile: Keychron C3 Pro 8K/ }));
  expect(screen.getAllByRole('main')).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: 'Macros' }));
  expect(screen.getAllByRole('main')).toHaveLength(1);
  await user.click(screen.getByRole('link', { name: 'Control Deck home' }));
  expect(screen.getByRole('heading', { name: 'Your devices' })).toBeVisible();
});

it('guards the macro draft when leaving the workspace', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Macros' }));
  await user.click(screen.getByRole('button', { name: /New macro/ }));
  await user.type(screen.getByLabelText('Macro name'), 'Draft');
  await user.click(screen.getByRole('button', { name: 'Devices' }));
  expect(screen.queryByRole('dialog')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Keep editing' }));
  expect(screen.getByLabelText('Macro name')).toHaveValue('Draft');
  await user.click(screen.getByRole('link', { name: 'Control Deck home' }));
  await user.click(screen.getByRole('button', { name: 'Discard changes' }));
  expect(screen.getByRole('heading', { name: 'Your devices' })).toBeVisible();
});

it('protects profile edits when opening another editor or leaving the workspace', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Profiles' }));
  await user.click(screen.getByRole('button', { name: /Create profile/ }));
  const input = screen.getByLabelText('Profile name');
  expect(input).toHaveFocus();
  await user.type(input, 'Draft');
  for (const name of ['Edit', 'Settings']) {
    await user.click(screen.getAllByRole('button', { name })[0]);
    await user.click(screen.getByRole('button', { name: 'Keep editing' }));
    expect(input).toHaveValue('Draft');
  }
});

it('focuses the requested workspace section while preserving an open draft', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Macros' }));
  expect(screen.getByRole('heading', { name: 'Macro library' })).toHaveFocus();
  await user.tab();
  expect(screen.getByRole('button', { name: /New macro/ })).toHaveFocus();
  await user.keyboard('{Enter}');
  await user.type(screen.getByLabelText('Macro name'), 'Draft');
  await user.click(screen.getByRole('button', { name: 'Profiles' }));
  expect(screen.getByRole('heading', { name: 'Workspace profiles' })).toHaveFocus();
  expect(screen.getByLabelText('Macro name')).toHaveValue('Draft');
});

it('opens a wired TKL preview with dedicated navigation keys for the C3 Pro 8K', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /Select example profile: Keychron C3 Pro 8K/ }));
  expect(screen.getByRole('heading', { name: /TKL/ })).toBeVisible();
  for (const name of ['Home', 'End', 'Insert', 'Del', 'Page Up', 'Page Down', 'Arrow Up', 'Arrow Down', 'Arrow Left', 'Arrow Right']) {
    expect(screen.getByRole('button', { name })).toBeVisible();
  }
  await user.click(screen.getByRole('button', { name: 'Arrow Down' }));
  expect(screen.getByRole('button', { name: 'Arrow Down' })).toHaveAttribute('aria-pressed', 'true');
});

it('previews eleven HERO button assignments and DPI without changing a real mouse', async () => {
  const user = userEvent.setup();
  render(<App />);
  const openMouse = () => user.click(screen.getByRole('button', { name: /Select example profile: Logitech G502 HERO/ }));
  await openMouse();
  expect(screen.getByRole('heading', { name: 'Logitech G502 HERO' })).toBeVisible();
  expect(screen.getByText('No changes are sent to a physical mouse.')).toBeVisible();
  expect(screen.getAllByRole('button', { name: /^Button \d+,/ })).toHaveLength(11);
  await user.click(screen.getByRole('button', { name: 'Button 4, Back' }));
  await user.selectOptions(screen.getByLabelText('Button action'), 'Copy');
  expect(screen.getByRole('button', { name: 'Button 4, Copy' })).toHaveAttribute('aria-pressed', 'true');
  await enterDpi(user, '1600');
  await user.click(screen.getByRole('button', { name: /Reset preview/ }));
  expect(screen.getByRole('button', { name: 'Button 4, Back' })).toBeVisible();
  expect(screen.getByLabelText('Preview DPI')).toHaveValue(800);
  await enterDpi(user, '3200');
  await user.click(screen.getByRole('button', { name: /All example profiles/ }));
  await user.click(screen.getByRole('button', { name: 'Discard changes' }));
  await openMouse();
  expect(screen.getByLabelText('Preview DPI')).toHaveValue(800);
  expect(localStorage.length).toBe(0);
});

it('restores both devices and lighting on reload, scoped to the active profile', async () => {
  const user = userEvent.setup();
  const first = render(<App />);
  const button = (name: string | RegExp) => screen.getByRole('button', { name });
  await user.click(button(/Select example profile: Keychron/));
  await user.click(button('Ñ'));
  await user.type(screen.getByLabelText('Key or shortcut'), 'Ctrl + J');
  await user.selectOptions(screen.getByLabelText('Lighting preview'), 'Amber');
  await user.click(button(/Save mapping/));
  await user.click(button('Devices'));
  await user.click(button(/Select example profile: Logitech/));
  await enterDpi(user, '3200');
  await user.selectOptions(screen.getByLabelText('Button action'), 'Undo');
  await user.click(button('Save mouse settings'));
  first.unmount();
  render(<App />);
  await user.click(button(/Select example profile: Logitech/));
  expect(screen.getByLabelText('Preview DPI')).toHaveValue(3200);
  expect(button('Button 1, Undo')).toBeVisible();
  await user.click(button('Devices'));
  await user.click(button(/Select example profile: Keychron/));
  expect(button('Ñ, mapped to Ctrl + J')).toBeVisible();
  expect(screen.getByLabelText('Lighting preview')).toHaveValue('Amber');
  await user.click(button('Profiles'));
  await user.click(button(/Studio Session/));
  await user.click(button('Devices'));
  await user.click(button(/Select example profile: Keychron/));
  expect(button('Ñ')).toBeVisible();
  await user.click(button('Devices'));
  await user.click(button(/Select example profile: Logitech/));
  expect(screen.getByLabelText('Preview DPI')).toHaveValue(800);
});

it('keeps unsaved mouse edits on a failed write and protects navigation', async () => {
  const user = userEvent.setup();
  render(<App />);
  const button = (name: string | RegExp) => screen.getByRole('button', { name });
  await user.click(button(/Select example profile: Logitech/));
  await enterDpi(user, '1600');
  const fail = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
  await user.click(button('Save mouse settings'));
  expect(screen.getByRole('status')).toHaveTextContent(/could not be saved/i);
  await user.click(button('Settings'));
  await user.click(button('Keep editing'));
  expect(screen.getByLabelText('Preview DPI')).toHaveValue(1600);
  fail.mockRestore();
  await user.click(button('Save mouse settings'));
  expect(screen.getByRole('status')).toHaveTextContent(/Saved locally/);
});
