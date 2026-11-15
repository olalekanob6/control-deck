import { describe, expect, it } from 'vitest';
import { createDefaultWorkspace } from '../domain/workspace';
import { loadWorkspace, saveWorkspace, WORKSPACE_STORAGE_KEY } from './workspaceStorage';

describe('workspace storage', () => {
  it('round trips edits and selections without changing IDs', () => {
    const storage = new Map<string, string>();
    const adapter = { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => { storage.set(key, value); } };
    const data = createDefaultWorkspace();
    data.profiles[0].name = 'Updated';
    data.activeProfileId = 'studio';
    data.selectedMacroId = 2;
    expect(saveWorkspace(data, adapter)).toBe(true);
    expect(storage.has(WORKSPACE_STORAGE_KEY)).toBe(true);
    expect(loadWorkspace(adapter)).toEqual(data);
  });

  it('falls back for missing, corrupt, invalid or unknown-version records', () => {
    const data = createDefaultWorkspace();
    for (const raw of [null, '{bad json', JSON.stringify({ version: 2, data }), JSON.stringify({ version: 1, data: {} })]) {
      const storage = { getItem: () => raw, setItem: () => {} };
      expect(loadWorkspace(storage)).toEqual(data);
    }
  });

  it('handles storage errors and refuses to overwrite with invalid data', () => {
    const failing = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('quota'); } };
    expect(loadWorkspace(failing)).toEqual(createDefaultWorkspace());
    expect(saveWorkspace(createDefaultWorkspace(), failing)).toBe(false);
    let written = false;
    const storage = { getItem: () => null, setItem: () => { written = true; } };
    const invalid = { ...createDefaultWorkspace(), activeProfileId: 'missing' };
    expect(saveWorkspace(invalid, storage)).toBe(false);
    expect(written).toBe(false);
  });

  it('persists the version 1 envelope under the versioned key', () => {
    const entries = new Map<string, string>();
    const storage = { getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => { entries.set(key, value); } };
    const data = createDefaultWorkspace();
    data.profiles[0].name = 'Saved profile';

    expect(saveWorkspace(data, storage)).toBe(true);
    expect([...entries.keys()]).toEqual(['control-deck.workspace.v1']);
    expect(JSON.parse(entries.get('control-deck.workspace.v1')!)).toEqual({ version: 1, data });
  });

  it.each([
    ['null', 'null'],
    ['array', '[]'],
    ['missing version', JSON.stringify({ data: createDefaultWorkspace() })],
    ['missing data', JSON.stringify({ version: 1 })],
    ['string version', JSON.stringify({ version: '1', data: createDefaultWorkspace() })],
    ['older version', JSON.stringify({ version: 0, data: createDefaultWorkspace() })],
    ['future version', JSON.stringify({ version: 2, data: createDefaultWorkspace() })],
  ])('does not overwrite the %s envelope when loading', (_description, raw) => {
    const entries = new Map([['control-deck.workspace.v1', raw]]);
    const storage = { getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => { entries.set(key, value); } };
    expect(loadWorkspace(storage)).toEqual(createDefaultWorkspace());
    expect(entries.get('control-deck.workspace.v1')).toBe(raw);
  });

  it('preserves existing storage when validation rejects a save', () => {
    const original = 'existing content';
    const entries = new Map([['control-deck.workspace.v1', original]]);
    const storage = { getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => { entries.set(key, value); } };
    const invalid = { ...createDefaultWorkspace(), activeProfileId: 'missing' };
    expect(saveWorkspace(invalid, storage)).toBe(false);
    expect(entries.get('control-deck.workspace.v1')).toBe(original);
  });

  it('uses browser localStorage when no adapter is supplied', () => {
    localStorage.clear();
    const data = createDefaultWorkspace();
    data.selectedMacroId = null;
    expect(saveWorkspace(data)).toBe(true);
    expect(loadWorkspace()).toEqual(data);
    localStorage.clear();
  });
});
