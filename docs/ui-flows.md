# Control Deck UI flows (Phase 1)

## Navigation and shell
The sidebar's **Main navigation** has five buttons: **Devices**, **Profiles**, **Macros**, **Library**, and **Settings**. The selected section is marked as the current page; the top breadcrumb follows it. Switching sections clears any selected device profile.

- **Devices** lists demo profiles for the Keychron C3 Pro 8K and Logitech G502 HERO. The optional generic USB example explains its limitations. The Linux desktop app also includes [Buscar](linux-name-lookup.md). A matching keyboard exposes [Verify firmware & read keymap](keychron-linux.md) for a temporary comparison across four layers. A unique eligible mouse exposes **Read mouse DPI**. The result is temporary and independent of the local preview.
- **Profiles** and **Macros** share one studio. Focus moves to the requested heading without dropping open drafts. The active profile appears in the top bar.
- **Library** creates and selects a new Coding, Editing or Browsing profile. Each template sets F6, buttons 4 and 5, mouse DPI and both lighting previews. Name collisions receive a numeric suffix.
- **Settings** saves reduced motion and generic example visibility locally.

## Editing and saving

1. Select the Keychron example to edit the Spanish ISO layout. Choose a layer, key, action and lighting color. **Clear mapping** removes a draft assignment. **Save mapping** saves all three layers and the color.
2. Open the G502 HERO and select any of its 11 buttons on the [Blender render](../design/g502/README.md) or by its numbered label. **Thumb side** enlarges the five thumb and DPI controls. Switch back to **Top view** to see all 11. Both views share the same selection and draft. Pick an action or a shortcut. **Restore** returns only that button to its example action. Type a DPI value, use the 50 DPI controls or choose a preset, then select a lighting swatch. **Reset preview** loads example defaults and can be undone immediately. **Revert changes** restores the last saved profile. **Save mouse settings** writes the draft locally.
3. Switch profiles to restore the saved settings for both devices. A new profile without settings starts with the built-in examples. Duplicating a profile copies its saved settings.
4. Use **New macro** to record a name and a text step per line. Saving a macro stores it locally. On Linux, use [Review macro](linux-apply.md) to run explicit steps. The same guide explains device review, readback and undo.

In-app navigation prompts before discarding changed device and workspace drafts. Unsaved changes can be lost when closing or reloading. Failed writes preserve the draft and display an error. See the [workspace contract](workspace-data-contract.md).
