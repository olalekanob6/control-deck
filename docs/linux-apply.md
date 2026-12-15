# Applying one setting on Linux

This is an experimental path in the Linux desktop build. Development and packaging tests used simulated devices and a fake macro sender. The [earlier USB tests](linux-name-lookup.md) verified reads only. Physical writes, persistence, recovery and macro delivery remain unverified.

## Review and undo

**Save** stores a local profile. **Review** reads the current hardware or service value for one draft setting. A native dialog shows the target, original and proposed values. Cancel is the default. Close other peripheral editors before starting. Check the exact profile, physical key or button index, and layer before confirming. Neither startup, profile selection, USB discovery nor reconnect applies settings.

After confirmation, Control Deck checks identity and the old value again. It attempts one change, then checks the result. A mismatch or timeout after a write attempt blocks further actions until restart. Check the device externally before continuing. A failed operation may have changed the device or left pending edits in ratbagd. Avoid committing those edits from another client.

**Undo device change** is available in the originating editor for the last successful change until reload, exit or a subsequent device change. It checks the device and value again, shows a fresh confirmation and verifies restoration. No automatic rollback or backup is available. Record important settings independently. Keep an alternative input device available when remapping.

## G502 HERO

The application expects one wired 046d:c08b, release 2703 with the USB configuration label U127.03_B0010. This label does not attest firmware contents. It checks Linux metadata, then uses system Python 3, PyGObject and libratbag 0.18 via the system D-Bus service. On Arch, the package is `libratbag`. D-Bus may start ratbagd when reviewing a setting. This separate system service manages its own device discovery and permissions. Control Deck installs no packages or rules at runtime.

- Review DPI changes the active scalar resolution slot. Both values must be listed by the service and within the studio range.
- Review button changes one of buttons 3–11. The two primary buttons are protected. Unassigned and unrecognized existing actions are excluded. Copy, Paste, Undo and Redo use Ctrl+C/V/Z/Y sequences. Check the ratbag index and previous mapping in the dialog.
- Review RGB changes the selected RGB LED to a solid color or turns it off. Mode and color share a single commit. Brightness is unchanged.

The adapter requires API 2, one matching model, one active profile and no pending edits on any profile. It uses object paths supplied by the service, pins the service owner, checks the current slot and issues one Commit. It watches for Resync for three seconds and rechecks the clean profile and value. The result is **service-reported**. Another client may race with this operation, late errors are possible, and a cached value alone cannot prove persistence. Use **Devices → Buscar → Read mouse DPI** for a separate sensor observation. Verify lighting visually and test mappings in a safe window.

Protocol references include the [libratbag device definition](https://github.com/libratbag/libratbag/blob/v0.18/data/devices/logitech-g502-hero.device), [D-Bus interface](https://github.com/libratbag/libratbag/blob/v0.18/doc/dbus.rst), [0.18 enum values](https://github.com/libratbag/libratbag/blob/v0.18/src/libratbag-enums.h), [asynchronous commit](https://github.com/libratbag/libratbag/blob/v0.18/ratbagd/ratbagd-device.c) and [Piper button numbering](https://github.com/libratbag/piper/blob/master/data/svgs/logitech-g502.svg). The installed version uses 1 for key press and 2 for release. No external driver code or Piper artwork is bundled.

## C3 Pro 8K ISO español

The [keyboard identity and permission checks](keychron-linux.md) must pass on interface 1. The firmware string and build, VIA protocol 12 and four layers are checked for each read. Pick the VIA layer 0–3 independently of the preview layer. The 88 positions in `electron/iso.json` match the [Launcher matrix and RGB menu](https://launcher.keychron.com/static/device/875824433/json/v3.json).

- Review key reads one entry, writes a persistent QMK keycode and reads it back. Use a single supported ISO key name, F1–F12 or Ctrl+A/C/V/X/Y/Z. The app protects Esc, Intro, Fn and modifier positions and rejects unknown original codes. Text and app actions remain local.
- Review RGB changes hue and saturation at current brightness, or separately sets the effect to Solid or Off. If an effect ignores color, select Solid first and then review the color. These calls use the volatile setters without sending a save command. A later operation outside Control Deck could store the resulting state.

See Keychron's [VIA protocol](https://github.com/Keychron/qmk_firmware/blob/57e682caa0a821e6de1b589e6f983f266151ab02/quantum/via.h) and [handling of dynamic keycodes and RGB matrix](https://github.com/Keychron/qmk_firmware/blob/57e682caa0a821e6de1b589e6f983f266151ab02/quantum/via.c). These sources document interfaces. The exact installed build has not been tested for writes.

## Macros

Use **Macros → New macro**, save, then **Review macro**. Each line is explicit.

```text
text Hola
wait 250
key ctrl+a
```

The parser accepts 1–10 lines, up to 80 printable characters per text line, waits of 1–2000 ms with a 5000 ms total and Ctrl+A/C/V/X/Y/Z shortcuts. At least one input step is required. Free-form example descriptions do not run. After confirming, focus the intended window within three seconds. Returning to Control Deck stops subsequent input steps. Input follows focus and can trigger application shortcuts. Avoid terminals, sensitive fields and unexpected clipboard contents.

Execution uses [wtype](https://github.com/atx/wtype) on Wayland, with literal text on standard input and fixed shortcut arguments. No shell is invoked. Completion confirms the process exit only. The application cannot determine which external window received the input, verify its effect or undo it. Macro definitions remain in local storage and are never uploaded to a device.
