import { describe, expect, it, vi } from 'vitest';
import { createDefaultWorkspace } from '../domain/workspace';
import { loadWorkspace, WORKSPACE_STORAGE_KEY, WORKSPACE_STORAGE_VERSION } from './workspaceStorage';

const envelope = (data: unknown, version: unknown = WORKSPACE_STORAGE_VERSION) =>
  JSON.stringify({ version, data });

const invalidWorkspaceCases: [string, unknown][] = [
  ['null data', null],
  ['array data', []],
  ['missing fields', {}],
  ['non-array profiles', { ...createDefaultWorkspace(), profiles: null }],
  ['malformed profile', { ...createDefaultWorkspace(), profiles: [{ id: 'focus' }] }],
  ['duplicate profile IDs', { ...createDefaultWorkspace(), profiles: [createDefaultWorkspace().profiles[0], createDefaultWorkspace().profiles[0]] }],
  ['malformed macro steps', { ...createDefaultWorkspace(), macros: [{ ...createDefaultWorkspace().macros[0], steps: [42] }] }],
  ['duplicate macro IDs', { ...createDefaultWorkspace(), macros: [createDefaultWorkspace().macros[0], createDefaultWorkspace().macros[0]] }],
  ['unknown active profile', { ...createDefaultWorkspace(), activeProfileId: 'missing' }],
  ['unknown selected macro', { ...createDefaultWorkspace(), selectedMacroId: 999 }],
];

describe('workspace storage corrupt records', () => {
  it.each([
    ['empty string', ''],
    ['truncated JSON', '{"version":1,"data":'],
    ['JSON null', 'null'],
    ['JSON array', '[]'],
    ['JSON string', '"workspace"'],
    ['missing version', JSON.stringify({ data: createDefaultWorkspace() })],
    ['missing data', JSON.stringify({ version: WORKSPACE_STORAGE_VERSION })],
  ])('falls back without overwriting the %s record', (_label, raw) => {
    const storage = { getItem: vi.fn(() => raw), setItem: vi.fn() };
    expect(loadWorkspace(storage)).toEqual(createDefaultWorkspace());
    expect(storage.getItem).toHaveBeenCalledWith(WORKSPACE_STORAGE_KEY);
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it.each(invalidWorkspaceCases)('rejects %s in a supported envelope', (_label, data) => {
    const storage = { getItem: () => envelope(data), setItem: vi.fn() };
    expect(loadWorkspace(storage)).toEqual(createDefaultWorkspace());
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it.each([WORKSPACE_STORAGE_VERSION + 1, 0, -1, '1', null])(
    'does not interpret or overwrite an unknown schema version %s',
    (version) => {
      const data = createDefaultWorkspace();
      data.profiles[0].name = 'Saved edit';
      const storage = { getItem: () => envelope(data, version), setItem: vi.fn() };
      expect(loadWorkspace(storage)).toEqual(createDefaultWorkspace());
      expect(storage.setItem).not.toHaveBeenCalled();
    },
  );

  it('loads valid data with the supported schema version', () => {
    const data = createDefaultWorkspace();
    data.profiles[0].name = 'Saved edit';
    expect(loadWorkspace({ getItem: () => envelope(data), setItem: vi.fn() })).toEqual(data);
  });

  it('returns independent defaults after repeated corrupt reads', () => {
    const storage = { getItem: () => '{', setItem: vi.fn() };
    const first = loadWorkspace(storage);
    first.profiles[0].name = 'Changed';
    expect(loadWorkspace(storage)).toEqual(createDefaultWorkspace());
  });
});
