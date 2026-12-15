import { spanishTkl } from './spanishTkl';

export const lightingColors = { Ice: '#76cffc', Mint: '#64e0c3', Amber: '#ffb660', Coral: '#ff8570', Off: '#697883' };
export type Lighting = keyof typeof lightingColors;
export type Action = { kind: 'key' | 'text' | 'app'; value: string };
export type Layer = 'Base' | 'Fn' | 'Macro';
export type KeyboardConfig = { mappings: Record<Layer, Record<string, Action>>; lighting: Lighting };
export type MouseConfig = { assignments: string[]; dpi: number; lighting: Lighting };

export const keyboardDefault: KeyboardConfig = {
  lighting: 'Mint',
  mappings: {
    Base: { Q: { kind: 'key', value: 'Q' }, E: { kind: 'text', value: 'Hello from demo' }, Space: { kind: 'key', value: 'Space' } },
    Fn: { F1: { kind: 'app', value: 'Open calculator (demo)' }, F2: { kind: 'key', value: 'Volume down' }, F3: { kind: 'key', value: 'Volume up' } },
    Macro: { G: { kind: 'text', value: 'Thanks — I’ll follow up shortly.' } },
  },
};

// G502 HERO preview positions exclude the mechanical wheel-mode switch.
export const mouseDefault: MouseConfig = {
  lighting: 'Ice',
  dpi: 800,
  assignments: [
    'Left click', 'Right click', 'Wheel click', 'Back', 'Forward', 'DPI shift',
    'DPI down', 'DPI up', 'Scroll left', 'Scroll right', 'Profile select',
  ],
};
export const actions = [...mouseDefault.assignments, 'Copy', 'Paste', 'Undo', 'Redo', 'Unassigned'];
export const mouseDpi = { min: 100, max: 25600, step: 50 } as const;

export function validDpi(dpi: unknown): dpi is number {
  return typeof dpi === 'number' && dpi >= mouseDpi.min && dpi <= mouseDpi.max && dpi % mouseDpi.step === 0;
}

const codes = new Set(spanishTkl.flat().map(key => key.code));
function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function lit(value: unknown): value is Record<string, unknown> {
  return record(value) && typeof value.lighting === 'string' && Object.hasOwn(lightingColors, value.lighting);
}

export function validKeyboard(value: unknown): value is KeyboardConfig {
  if (!lit(value)) return false;
  const mappings = value.mappings;
  if (!record(mappings)) return false;
  return ['Base', 'Fn', 'Macro'].every(layer => {
    const keys = mappings[layer];
    return record(keys) && Object.entries(keys).every(([code, action]) =>
      codes.has(code) && record(action) && typeof action.value === 'string' &&
      (action.kind === 'key' || action.kind === 'text' || action.kind === 'app'));
  });
}

export function validMouse(value: unknown): value is MouseConfig {
  return lit(value) && validDpi(value.dpi) &&
    Array.isArray(value.assignments) && value.assignments.length === mouseDefault.assignments.length &&
    Array.from(value.assignments).every(action => actions.includes(action));
}
