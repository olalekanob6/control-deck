import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import WorkflowsStudio from './WorkflowsStudio';
import { createDefaultWorkspace, loadWorkspace, saveWorkspace } from '../domain/workspace';

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe('workspace persistence across reload', () => {
  it('restores the selected workspace profile and macro after the studio remounts', async () => {
    const user = userEvent.setup();
    const firstRender = render(<WorkflowsStudio />);

    await user.click(screen.getByRole('button', { name: /Studio Session/ }));
    await user.click(screen.getByRole('button', { name: /Wrap up the day/ }));

    expect(screen.getByRole('button', { name: /Studio Session/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Wrap up the day' })).toBeInTheDocument();
    expect(loadWorkspace().activeProfileId).toBe('studio');
    expect(loadWorkspace().selectedMacroId).toBe(2);
    firstRender.unmount();

    render(<WorkflowsStudio />);

    expect(screen.getByRole('button', { name: /Studio Session/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Wrap up the day' })).toBeInTheDocument();
  });

  it('persists profile and macro edits through storage and restores them on remount', async () => {
    const user = userEvent.setup();
    const firstRender = render(<WorkflowsStudio />);

    await user.click(screen.getByRole('button', { name: /Create profile/ }));
    await user.type(screen.getByLabelText('Profile name'), 'Reading');
    await user.click(screen.getByRole('button', { name: 'Save profile' }));
    await user.click(screen.getByRole('button', { name: /New macro/ }));
    await user.type(screen.getByLabelText('Macro name'), 'Read session');
    await user.type(screen.getByLabelText(/Steps/), 'Open book{enter}Start timer');
    await user.click(screen.getByRole('button', { name: /Save macro/i }));

    expect(loadWorkspace().profiles.some((profile) => profile.name === 'Reading')).toBe(true);
    expect(loadWorkspace().macros.some((macro) => macro.name === 'Read session')).toBe(true);
    firstRender.unmount();
    render(<WorkflowsStudio />);

    expect(screen.getByRole('button', { name: /Reading/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Read session' })).toBeInTheDocument();
  });

  it('keeps the profile editor open and reports a save failure when storage rejects the update', async () => {
    const user = userEvent.setup();
    render(<WorkflowsStudio />);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota exceeded'); });
    await user.click(screen.getByRole('button', { name: /Create profile/ }));
    await user.type(screen.getByLabelText('Profile name'), 'Unsaved');
    await user.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(screen.getByLabelText('Profile name')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/could not be saved/i);
  });

  it('assigns distinct IDs when profiles are created in the same millisecond', async () => {
    const user = userEvent.setup();
    render(<WorkflowsStudio />);
    const dateNow = vi.spyOn(Date, 'now').mockReturnValue(1234);
    for (const name of ['One', 'Two']) {
      await user.click(screen.getByRole('button', { name: /Create profile/ }));
      await user.type(screen.getByLabelText('Profile name'), name);
      await user.click(screen.getByRole('button', { name: 'Save profile' }));
    }
    dateNow.mockRestore();
    const saved = loadWorkspace();
    expect(new Set(saved.profiles.map((profile) => profile.id)).size).toBe(saved.profiles.length);
  });

  it('retains profile and macro changes when persistence fails', async () => {
    const original = createDefaultWorkspace();
    saveWorkspace(original);
    const user = userEvent.setup();
    render(<WorkflowsStudio />);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota exceeded'); });
    await user.click(screen.getByRole('button', { name: /New macro/ }));
    await user.type(screen.getByLabelText('Macro name'), 'Unsaved macro');
    await user.type(screen.getByLabelText(/Steps/), 'Step one');
    await user.click(screen.getByRole('button', { name: /Save macro/i }));
    expect(screen.getByLabelText('Macro name')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/could not be saved/i);
  });

  it('warns before discarding edited macro steps on Cancel', async () => {
    const user = userEvent.setup();
    render(<WorkflowsStudio />);
    await user.click(screen.getByRole('button', { name: /✎ Edit/ }));
    const steps = screen.getByLabelText(/Steps/);
    await user.clear(steps);
    await user.type(steps, 'Unsaved edit');
    await user.click(screen.getByRole('button', { name: /CANCEL/i }));
    expect(screen.getByRole('dialog', { name: /discard/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /keep editing/i }));
    expect(screen.getByLabelText(/Steps/)).toHaveValue('Unsaved edit');
  });
});

describe('workspace write failures', () => {
  function blockWrites() {
    return vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage full', 'QuotaExceededError');
    });
  }

  it('creates a separate macro on retry even if storage was full when the editor opened', async () => {
    const user = userEvent.setup();
    const original = createDefaultWorkspace();
    saveWorkspace(original);
    render(<WorkflowsStudio />);
    const writes = blockWrites();
    await user.click(screen.getByRole('button', { name: /New macro/ }));
    await user.type(screen.getByLabelText('Macro name'), 'Another routine');
    await user.type(screen.getByLabelText(/Steps/), 'Read');
    await user.click(screen.getByRole('button', { name: /Save macro/ }));
    expect(loadWorkspace()).toEqual(original);
    writes.mockRestore();
    await user.click(screen.getByRole('button', { name: /Save macro/ }));
    expect(loadWorkspace().macros).toEqual([...original.macros, {
      id: 3, name: 'Another routine', category: 'CUSTOM', steps: ['Read'],
    }]);
  });

  it.each([
    ['select profile', /Studio Session/, 0],
    ['duplicate profile', /Duplicate/, 0],
    ['delete profile', /Delete/, 0],
    ['select macro', /Wrap up the day/, 0],
    ['duplicate macro', /Duplicate/, 3],
    ['delete macro', /Delete/, 3],
  ] as const)('reports failure and keeps the previous selection on %s', async (_, name, index) => {
    const user = userEvent.setup();
    render(<WorkflowsStudio />);
    blockWrites();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await user.click(screen.getAllByRole('button', { name })[index]);
    expect(screen.queryByRole('status')).toHaveTextContent(/could not be saved/i);
    expect(screen.getByRole('button', { name: /Deep Focus/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Start a focus block' })).toBeVisible();
  });

  it('keeps the draft when the requested macro switch fails', async () => {
    const user = userEvent.setup();
    render(<WorkflowsStudio />);
    await user.click(screen.getByRole('button', { name: /✎ Edit/ }));
    await user.type(screen.getByLabelText(/Steps/), ' updated');
    blockWrites();
    await user.click(screen.getByRole('button', { name: /Wrap up the day/ }));
    await user.click(screen.getByRole('button', { name: /Discard changes/ }));
    expect(screen.queryByLabelText<HTMLTextAreaElement>(/Steps/)?.value).toContain('updated');
  });
});

it('protects new drafts when cancelling, starting over or switching macros', async () => {
  const user = userEvent.setup();
  render(<WorkflowsStudio />);
  await user.click(screen.getByRole('button', { name: /New macro/ }));
  expect(loadWorkspace().selectedMacroId).toBe(1);
  await user.type(screen.getByLabelText('Macro name'), 'Draft');
  for (const name of [/Cancel/i, /New macro/, /Wrap up the day/]) {
    await user.click(screen.getByRole('button', { name }));
    await user.click(screen.getByRole('button', { name: 'Keep editing' }));
    expect(screen.getByLabelText('Macro name')).toHaveValue('Draft');
  }
  await user.click(screen.getByRole('button', { name: /Cancel/i }));
  await user.click(screen.getByRole('button', { name: 'Discard changes' }));
  expect(screen.queryByLabelText('Macro name')).toBeNull();
  expect(screen.getByRole('heading', { name: 'Start a focus block' })).toBeVisible();
});
