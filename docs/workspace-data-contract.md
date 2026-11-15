# Workspace data contract

This document describes the implemented Profiles & Macros workspace data, not the broader profile repository proposed in `architecture.md`. The current workspace is a local demo feature; its records are not device configuration and are never applied to peripherals.

## Persisted shape

`WorkspaceData` (defined in `src/domain/workspace.ts`) contains exactly these application fields:

```ts
interface Profile {
  id: string;
  name: string;
  description: string;
  color: string;
  updated: string;
}

interface Macro {
  id: number;
  name: string;
  category: string;
  steps: string[];
}

interface WorkspaceData {
  profiles: Profile[];
  macros: Macro[];
  activeProfileId: string;
  selectedMacroId: number | null;
}
```

The storage adapter wraps this shape in `{ version: 1, data: WorkspaceData }` under the key `control-deck.workspace.v1`. The version is part of both key and envelope. The default workspace has three illustrative profiles (`focus`, `studio`, `night`), two illustrative macros (IDs `1` and `2`), selects `focus`, and selects macro `1`.

In the UI, profiles are workspace preferences, not device-bound assignments. A created profile gets a timestamp-derived ID and fixed demo description/color/update label. Macro steps are plain strings: saving trims the name, splits steps by line, trims them, and drops blank lines; new macros use the next integer ID and category `CUSTOM`. Editing drafts remain component state until saved.

## Validation and load/save behavior

`validateWorkspace` checks that the value is a non-array object with `profiles` and `macros` arrays. Each profile must be a non-array object with string fields, a non-empty unique `id`; each macro must be a non-array object with a safe-integer unique numeric `id`, string name/category, and an array of string steps. `activeProfileId` must be a string matching a stored profile ID. `selectedMacroId` must be `null` or a number matching a stored macro ID (integer-ness follows because it must match an existing safe-integer ID). Empty arrays are permitted only where selections remain valid; consequently a workspace must always have at least one profile, while it may have no macros if `selectedMacroId` is `null`. Validation does not reject extra object properties, impose length limits, validate timestamp formats, restrict color/category vocabularies, or enforce other content constraints.

`loadWorkspace()` reads browser `localStorage` by default. A missing value, invalid JSON, inaccessible storage, wrong/missing envelope version, or invalid workspace yields a fresh default workspace. It does not migrate older formats. It does not repair or remove rejected stored data.

`saveWorkspace(data)` validates before writing JSON to localStorage. It returns `true` on success and `false` on invalid data or storage/serialization errors; it does not throw those errors. The UI calls it on workspace updates but ignores the return value, so an in-memory change can appear successful even when persistence failed. The adapter accepts a minimal get/set storage implementation for tests.

## Persistence boundaries and limits

- This data is persisted in the current browser profile's localStorage. It may survive reloads in that same storage context, but it is not a backup or a guarantee against browser data clearing, storage restrictions, or quota failures.
- There is no cloud sync, account synchronization, import/export, cross-device portability, or shared repository in this contract.
- There is no device/peripheral write, macro execution, hardware discovery, or claim that these records configure hardware. UI text identifies the workspace as a local demo and says changes are not sent to peripherals.
- The contract covers only Profiles & Macros. Other UI state, including the keyboard mapping preview, is not part of `WorkspaceData` and is not persisted by this adapter.
- The storage envelope is versioned, but no migration path is implemented. Treat incompatible or malformed stored values as defaults, not as successfully recovered user data.
