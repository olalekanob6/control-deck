# Local workspace storage, privacy, and recovery

## Scope and data minimization

The current Profiles & Macros workspace is persisted in the browser's `localStorage` under `control-deck.workspace.v1`. Its version-1 JSON envelope contains only the application workspace fields: profile IDs, names, descriptions, colors, and displayed update labels; macro IDs, names, categories, and step strings; the active profile ID; the selected macro ID, optional studio settings per profile and optional interface preferences. The adapter validates the workspace shape before saving and checks the envelope version and shape when loading (`src/adapters/workspaceStorage.ts`, `src/domain/workspace.ts`). Validation checks types, unique IDs, and valid selections, but does not impose general text-length limits.

Explicit saves include keyboard shortcuts and typed text, mouse button assignments, DPI and preview colors. Preferences include reduced motion and generic example visibility. Avoid entering passwords, tokens or secrets in mappings, macro steps or free text. The [Linux desktop checks](linux-name-lookup.md) leave USB details, permissions, firmware responses, physical keymaps and sensor readings out of storage.

On Linux an explicit [review and confirmation](linux-apply.md) can send one setting to hardware or type steps into the focused window. The inspected implementation uses local browser storage; it does not provide account/cloud sync or write these workspace records to hardware. “Local” does not mean encrypted or isolated from other people or software with access to the same browser profile or device. This document makes no claim about browser encryption, OS backups, or third-party software.

## Scope and limits

- Data is associated with the current browser storage context, not an app account. A different browser profile/device does not automatically share it. Reload persistence is possible while that storage remains available, but is not a backup or durability guarantee.
- The application defines no storage quota, maximum profile/macro count, or general text-length cap. The editor limits profile and macro names to 60 characters, but descriptions and macro steps have no corresponding explicit cap. Browser/runtime storage availability and capacity vary.
- There is no in-app export/import, backup, restore, or storage repair flow. The key and envelope are implementation details, not a supported backup format.

## Failure, deletion, and recovery behavior

`saveWorkspace` validates before writing and returns `false` for invalid data or storage/serialization errors; it does not throw those errors. On failure the UI displays “Workspace changes could not be saved. Check browser storage and try again.” The previous workspace stays selected and any open form retains its draft. Free up space or allow storage and retry before leaving. A visible draft provides no evidence of persistence.

When a changed form would be cancelled or replaced, or the user navigates away from the workspace in the app, a dialog lets them keep editing or discard changes. Closing the window or reloading can lose drafts. See the [workspace contract](workspace-data-contract.md#identifiers-and-drafts) for selection and ID behavior.

On load, missing, inaccessible, malformed, invalid, or unsupported-version data yields a fresh default demo workspace. The loader does not overwrite, repair, migrate, or remove a rejected stored record. As a result, the defaults shown in the UI do not establish that prior saved content was recovered. Load warnings go to the console. There is no recovery UI. A later successful save can replace the rejected record with the current workspace.

Deleting a profile or macro in the UI removes it from the workspace and saves the resulting workspace; it is not an erase of all site data or a guaranteed secure deletion from browser/device backups. Clearing site/browser data or losing access to the browser profile can remove the stored workspace. If storage is denied or full, future saves may fail; freeing space does not restore data already cleared or overwritten. Preserve a separate copy using a method you control if the content matters; there is no recovery guarantee.

## Repository basis

Based on `src/adapters/workspaceStorage.ts`, `src/domain/workspace.ts`, `src/components/WorkflowsStudio.tsx`, `src/components/WorkspacePersistence.test.tsx`, and storage adapter tests in `src/adapters/workspaceStorage.test.ts` and `src/adapters/workspaceStorage-edge.test.ts`. Tests cover round-trip persistence, invalid/corrupt/unsupported records, storage errors, and preservation of rejected records; they do not establish browser quotas, secure deletion, backup behavior, or user-facing recovery.
