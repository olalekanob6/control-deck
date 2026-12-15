import { describe, expect, it } from 'vitest';
import { createDefaultWorkspace, validateWorkspace, loadWorkspace, saveWorkspace } from './workspace';

describe('workspace domain', () => {
  it('exposes storage functions through the workspace API', () => {
    expect(loadWorkspace).toBeTypeOf('function');
    expect(saveWorkspace).toBeTypeOf('function');
  });
  it('creates independent default workspaces with stable selected IDs', () => {
    const first = createDefaultWorkspace();
    const second = createDefaultWorkspace();
    expect(first).toEqual(second);
    expect(validateWorkspace(first)).toBe(true);
    first.profiles[0].name = 'Changed';
    first.macros[0].steps.push('Changed');
    expect(first).not.toEqual(second);
  });

  it('rejects malformed data, duplicate IDs and dangling selections', () => {
    const base = createDefaultWorkspace();
    const invalid: unknown[] = [
      null, {}, { ...base, profiles: [] },
      { ...base, profiles: [base.profiles[0], base.profiles[0]] },
      { ...base, macros: [base.macros[0], base.macros[0]] },
      { ...base, activeProfileId: 'missing' },
      { ...base, selectedMacroId: 999 },
      { ...base, macros: [{ ...base.macros[0], steps: [42] }] },
      { ...base, profiles: [{ ...base.profiles[0], color: null }] },
    ];
    for (const value of invalid) expect(validateWorkspace(value)).toBe(false);
    expect(validateWorkspace({ ...base, macros: [], selectedMacroId: null })).toBe(true);
  });
});

it('accepts existing profiles and rejects malformed device settings', () => {
  const data = createDefaultWorkspace();
  expect(validateWorkspace(data)).toBe(true);
  for (const fields of [
    { mouse: { dpi: -1, assignments: [], lighting: 'Ice' } },
    { keyboard: { mappings: { Base: {}, Fn: {}, Macro: { F1: { kind: 'script', value: '' } } }, lighting: 'Ice' } },
    { keyboard: null },
  ]) {
    expect(validateWorkspace({ ...data, profiles: [{ ...data.profiles[0], ...fields }] })).toBe(false);
  }
  expect(validateWorkspace({ ...data, preferences: { reduceMotion: 'no' } })).toBe(false);
});
