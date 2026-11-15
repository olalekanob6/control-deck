import { createDefaultWorkspace, validateWorkspace, type WorkspaceData } from '../domain/workspace';

/** Version is part of the key and envelope, leaving room for future migrations. */
export const WORKSPACE_STORAGE_KEY = 'control-deck.workspace.v1';
export const WORKSPACE_STORAGE_VERSION = 1;
type WorkspaceStorage = Pick<Storage, 'getItem' | 'setItem'>;

function warn(message: string): void {
  // Diagnostics must never interfere with the fallback behavior.
  try { console.warn(message); } catch { /* ignore */ }
}

export function loadWorkspace(storage?: WorkspaceStorage): WorkspaceData {
  try {
    const target = storage ?? globalThis.localStorage;
    const raw = target.getItem(WORKSPACE_STORAGE_KEY);
    if (raw === null) return createDefaultWorkspace();
    const saved: unknown = JSON.parse(raw);
    if (saved && typeof saved === 'object' && 'version' in saved && 'data' in saved &&
        saved.version === WORKSPACE_STORAGE_VERSION && validateWorkspace(saved.data)) return saved.data;
    warn('Saved workspace is invalid or has an unsupported version; using defaults.');
  } catch {
    warn('Workspace could not be loaded; using defaults.');
  }
  return createDefaultWorkspace();
}

/** Returns false if validation or persistence fails; never throws on storage errors. */
export function saveWorkspace(data: WorkspaceData, storage?: WorkspaceStorage): boolean {
  try {
    if (!validateWorkspace(data)) {
      warn('Workspace is invalid and was not saved.');
      return false;
    }
    const target = storage ?? globalThis.localStorage;
    target.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify({ version: WORKSPACE_STORAGE_VERSION, data }));
    return true;
  } catch {
    warn('Workspace could not be saved.');
    return false;
  }
}
