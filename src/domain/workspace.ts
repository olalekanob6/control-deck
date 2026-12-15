import { validKeyboard, validMouse, type MouseConfig, type KeyboardConfig } from './configuration';

export interface Preferences {
  reduceMotion: boolean;
  showGeneric: boolean;
}
export const defaultPreferences: Preferences = { reduceMotion: false, showGeneric: true };

// Convenience exports for consumers of the workspace API.
export { loadWorkspace, saveWorkspace } from '../adapters/workspaceStorage';

export interface Profile {
  id: string;
  name: string;
  description: string;
  color: string;
  updated: string;
  mouse?: MouseConfig;
  keyboard?: KeyboardConfig;
}

export interface Macro {
  id: number;
  name: string;
  category: string;
  steps: string[];
}

export interface WorkspaceData {
  profiles: Profile[];
  preferences?: Preferences;
  macros: Macro[];
  activeProfileId: string;
  selectedMacroId: number | null;
}

/** Create fresh copies so edits never mutate the defaults. */
export function createDefaultWorkspace(): WorkspaceData {
  return {
    profiles: [
      { id: 'focus', name: 'Deep Focus', description: 'Quiet workspace · minimal distractions', color: 'violet', updated: 'Edited 2h ago' },
      { id: 'studio', name: 'Studio Session', description: 'Creative flow · warm ambient feel', color: 'amber', updated: 'Edited yesterday' },
      { id: 'night', name: 'Night Shift', description: 'Low light · reduced visual noise', color: 'blue', updated: 'Edited Oct 24' },
    ],
    macros: [
      { id: 1, name: 'Start a focus block', category: 'WORKFLOW', steps: ['Set a 45-minute timer', 'Mute notifications', 'Open today’s priority'] },
      { id: 2, name: 'Wrap up the day', category: 'ROUTINE', steps: ['Review completed tasks', 'Capture loose notes', 'Plan tomorrow'] },
    ],
    activeProfileId: 'focus',
    selectedMacroId: 1,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  if (!Array.isArray(value)) return false;
  for (const item of value) {
    if (typeof item !== 'string') return false;
  }
  return true;
}

export function validateWorkspace(value: unknown): value is WorkspaceData {
  if (!isRecord(value) || !Array.isArray(value.profiles) || !Array.isArray(value.macros)) return false;
  const prefs = value.preferences;
  if (prefs !== undefined && (!isRecord(prefs) || typeof prefs.reduceMotion !== 'boolean' || typeof prefs.showGeneric !== 'boolean')) return false;
  const profileIds = new Set<string>();
  for (const profile of value.profiles) {
    if (!isRecord(profile) || typeof profile.id !== 'string' || !profile.id ||
        typeof profile.name !== 'string' || typeof profile.description !== 'string' ||
        typeof profile.color !== 'string' || typeof profile.updated !== 'string' || profileIds.has(profile.id)) return false;
    if (profile.keyboard !== undefined && !validKeyboard(profile.keyboard)) return false;
    if (profile.mouse !== undefined && !validMouse(profile.mouse)) return false;
    profileIds.add(profile.id);
  }
  const macroIds = new Set<number>();
  for (const macro of value.macros) {
    if (!isRecord(macro) || typeof macro.id !== 'number' || !Number.isSafeInteger(macro.id) ||
        typeof macro.name !== 'string' || typeof macro.category !== 'string' ||
        !isStringArray(macro.steps) || macroIds.has(macro.id)) return false;
    macroIds.add(macro.id);
  }
  return typeof value.activeProfileId === 'string' && profileIds.has(value.activeProfileId) &&
    (value.selectedMacroId === null || (typeof value.selectedMacroId === 'number' && macroIds.has(value.selectedMacroId)));
}
