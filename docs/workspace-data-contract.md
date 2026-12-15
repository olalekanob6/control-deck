# Workspace data contract

This document describes the implemented Profiles & Macros workspace data, not the broader profile repository proposed in `architecture.md`. The current workspace is a local demo feature; its records are not device configuration and are never applied to peripherals.

## Persisted shape

`WorkspaceData` (defined in `src/domain/workspace.ts`) contains exactly these application fields:

```ts
// Device types are defined in src/domain/configuration.ts.
interface Profile {
  keyboard?: KeyboardConfig;
  mouse?: MouseConfig;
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
  preferences?: { reduceMotion: boolean; showGeneric: boolean };
  profiles: Profile[];
  macros: Macro[];
  activeProfileId: string;
  selectedMacroId: number | null;
}
```

The storage adapter wraps this shape in `{ version: 1, data: WorkspaceData }` under the key `control-deck.workspace.v1`. The version is part of both key and envelope. The default workspace has three illustrative profiles (`focus`, `studio`, `night`), two illustrative macros (IDs `1` and `2`), selects `focus`, and selects macro `1`.

Profiles without device fields load the built-in previews. The optional keyboard field holds Base, Fn and Macro key maps and a lighting color. Mouse settings hold 11 action labels, a DPI value from 100 through 25600 in steps of 50 and a lighting color. The validator checks recognized key codes and action types, assignment count, allowed mouse actions, DPI options, lighting names and both preference booleans. Existing v1 records remain valid.

Saving from either studio updates only that device on the active profile. Profile duplication carries both configurations and deleting a profile removes them. Library creates and activates a new profile from a preset. Preferences apply across profiles. Unsaved device changes prompt on in-app navigation. The macro library remains workspace-wide and no action executes.

## Identifiers and drafts

- Profiles are workspace preferences. Creation and duplication generate `profile-${Date.now()}-${crypto.randomUUID()}`. The UUID distinguishes creations in the same millisecond. The name, description and color are editable. The update label is display text.
- Creation and duplication of macros use one plus the largest current ID or zero, whichever is greater. This can reuse a deleted ID. New macros use category `CUSTOM`. Saving trims the name and each line of steps and skips blank lines.
- Opening a new macro leaves the saved selection untouched. A successful save inserts and selects the new record in one workspace write. Retrying after a failed save still creates a new macro.
- Cancelling or replacing a changed draft prompts for confirmation, including when starting another macro or selecting a saved macro. Leaving Profiles & Macros through the sidebar also checks both forms. “Keep editing” and Escape preserve the draft. “Discard changes” continues the requested action. Switching between Profiles and Macros keeps both editors mounted. Closing or reloading the page loses unsaved edits.

## Validation and load/save behavior

`validateWorkspace` checks that the value is a non-array object with `profiles` and `macros` arrays. Each profile must be a non-array object with string fields, a non-empty unique `id`; each macro must be a non-array object with a safe-integer unique numeric `id`, string name/category, and an array of string steps. `activeProfileId` must be a string matching a stored profile ID. `selectedMacroId` must be `null` or a number matching a stored macro ID (integer-ness follows because it must match an existing safe-integer ID). Empty arrays are permitted only where selections remain valid; consequently a workspace must always have at least one profile, while it may have no macros if `selectedMacroId` is `null`. Validation does not reject extra object properties, impose length limits, validate timestamp formats, restrict color/category vocabularies, or enforce other content constraints.

`loadWorkspace()` reads browser `localStorage` by default. A missing value, invalid JSON, inaccessible storage, wrong/missing envelope version, or invalid workspace yields a fresh default workspace. It does not migrate older formats. It does not repair or remove rejected stored data.

`saveWorkspace(data)` validates before writing JSON to localStorage. It returns `true` on success and `false` on invalid data or storage/serialization errors; it does not throw those errors. The UI commits a workspace change only after a successful write. On failure it reports “Workspace changes could not be saved”, retains the previous records and selections and leaves the editor open for retry. Visible drafts exist only in memory. The adapter accepts a minimal get/set storage implementation for tests.

## Persistence boundaries and limits

- This data is persisted in the current browser profile's localStorage. It may survive reloads in that same storage context, but it is not a backup or a guarantee against browser data clearing, storage restrictions, or quota failures.
- There is no cloud sync, account synchronization, import/export, cross-device portability, or shared repository in this contract.
- Saving the workspace never triggers a hardware operation. [Device changes and macros](linux-apply.md) are separate, explicitly confirmed actions. USB metadata and restoration values are excluded from storage.
- Transient selections in a device editor, pending drafts and Linux USB lookup results stay outside the workspace.
- The storage envelope is versioned, but no migration path is implemented. Treat incompatible or malformed stored values as defaults, not as successfully recovered user data.
