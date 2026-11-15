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
