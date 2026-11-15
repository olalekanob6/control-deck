# Control Deck UI flows (Phase 1)

## Navigation and shell
The sidebar's **Main navigation** has five buttons: **Devices**, **Profiles**, **Macros**, **Library**, and **Settings**. The selected section is marked as the current page; the top breadcrumb follows it. Switching sections clears any selected device profile.

- **Devices** starts at **Your devices**, showing three illustrative example profiles and an explicit notice that no hardware is connected or detected. Selecting **Keychron Q1 Pro** opens Keyboard Studio; selecting either other profile opens a demo profile explanation, not a device-control screen.
- **Profiles** and **Macros** both open **Profiles & macros** (the same workspace studio). The sidebar still marks whichever section was chosen. The studio contains workspace-profile tools and the Macro library.
- **Library** opens **Preset library**, which says saved/shared presets are planned for a later stage and labels the feature unavailable in this foundation.
- **Settings** opens a placeholder for future preferences/integrations and states **LOCAL DEMO · NO HARDWARE ACCESS**.
- The shell status bar reports **Hardware access not implemented**, the selected demo profile or **Demo profiles only · no device connected**, and configuration saved locally.

## Device and keyboard demo flow
1. In **Devices**, confirm the notice reads “Illustrative demo profiles only. No hardware is connected or detected.”
2. Select **Keychron Q1 Pro** (or another example profile). The keyboard view identifies itself as a sample profile, not a connected device; other profiles state that no verified integration exists. Use **← All example profiles** to return.
3. In Keyboard Studio, choose an ANSI 60% preview key, change its layer (Base, Fn, Macro) or action (key/shortcut, text, or demo app), and use **Clear mapping** or **Save mapping**. Save reports “Saved in local demo state.” The footer states mappings are temporary local state and no changes are sent to a physical keyboard.

## Workspace profiles and macros
1. Open **Profiles** or **Macros** to reach **Profiles & macros**. Select a workspace profile to set the active selection; use **Edit**, **Duplicate**, **Delete**, or **Create profile** to manage profile preview data. Profile editing offers name, description, color, and Save profile/Cancel controls.
2. In **Macro library**, select a macro to view its steps, or use **New macro** to enter a name and one action per line. **Save macro** creates or updates the macro; Edit, Duplicate, and Delete controls are also available for the selected macro. Confirmation notices describe the action taken.
3. The studio states workspace data is saved only in this browser/profile and not sent to peripherals. Macro details likewise disclose that nothing is sent to a device.

## Demo and persistence boundaries
All device entries and keyboard actions are illustrative; there is no device detection, physical-device write, or verified hardware integration. Keyboard mappings are temporary component state and are not persisted. Workspace profiles and macros are persisted in browser local storage (versioned workspace key), so they can remain after reload in the same browser/profile; storage failures fall back to defaults. These workspace records are local preview data, not peripheral configuration. Library and Settings remain placeholders, not implemented preset or integration features.
