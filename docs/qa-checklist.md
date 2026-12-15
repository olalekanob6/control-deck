# Acceptance and QA checklist

This checklist separates checks against the current Control Deck foundation from validation that requires real hardware. The visible example keyboard/mouse names and capability badges are mock fixtures; they are not hardware support claims. Linux read-only observations are recorded separately from repeatable automated tests.

## Local verification on 2026-12-15

Linux x64, Node 26.13.1, npm 12.2.3. See [runtime setup](../README.md#local-runtime-checks). Checked items describe this local run only. The remaining items are acceptance criteria.

- [x] Installed the locked dependencies, ran `npm run test` (113 Vitest cases, 34 Node cases and 2 Python cases), `npm run typecheck` and `npm run build`. There is no lint script.
- [x] Ran [production browser checks](../qa/browser.mjs) in Chromium 159.0.8154.6 at 320, 375, 480, 620, 760, 820, 1024 and 1280 CSS px with an 800 px viewport height. Checked Devices, Keyboard Studio, Mouse Studio, Profiles & Macros and both open forms for page overflow and a single main landmark. Reviewed the refreshed UI at 320, 1280 and 1440 px, including presets and settings.
- [x] Tabbed to the first device, opened it with Enter, checked the 88-key layout, function-row order and double-height Intro, tabbed from Intro to Del and activated Del with Space. Clicked all 11 G502 top and five thumb-side targets at every test width, checked selection across views, reassigned button 4 and tested a DPI preset, fine adjustment and lighting swatch. At 320–620 px the keyboard scrolled internally. Verified accessible navigation names, modal focus, Tab, Shift+Tab, Escape, discard, simulated quota rejection, retry and reload.
- [x] Built the unpacked Linux app and ran the [packaged Electron check](../qa/packaged.mjs). See [scope and limits](electron-packaging-review.md). The packaged test checks local persistence across reloads. It replaces the USB, keyboard, DPI and apply handlers before clicking. No real hardware is queried by this test.
- [x] Separate owner-approved [manual run](linux-name-lookup.md) on the same host. Both USB targets matched. A single G502 sensor query succeeded. After the approved udev correction, the [Keychron test](keychron-linux.md) verified the build and read four complete layers. Final UI and interface validation changes were checked with synthetic replies only.

## Foundation checks

- [x] Typecheck the domain model and verify `DeviceTransport` is restricted to `usb | bluetooth | wifi | unknown`.
- [ ] Verify `DeviceStatus` distinguishes online, offline, and unavailable; optional timestamps/reasons are not presented as verified facts when absent.
- [ ] Verify `DeviceCapabilities` are explicit booleans and `false` is treated as unsupported or unverified—not as a temporary error that can be bypassed.
- [ ] Verify each `Device` requires provenance `demo-mock` in this foundation; reject or flag missing/unknown provenance rather than silently treating it as live hardware.
- [ ] Check changes introduce no credentials, device writes, firmware binaries, or hardware side effects in mock-only tests.

## Navigation and interaction acceptance

- [x] App starts to a stable home/device view; no blank screen, uncaught exception, or persistent loading state.
- [ ] Primary navigation destinations can be opened and revisited; active destination is visibly and programmatically indicated; browser/back navigation does not desynchronize the view.
- [ ] Device list handles empty, one-device, and multiple-device fixtures. Selecting a device shows the matching identity, transport, status, capabilities, and mock provenance.
- [ ] Offline and unavailable states are distinguishable from online. Missing `since`, `lastSeen`, or `reason` values do not render misleading timestamps or errors.
- [ ] Unsupported/unverified capabilities are disabled or clearly unavailable, with an explanation; they cannot be invoked via alternate controls.
- [ ] Forms and controls have useful validation, visible success/error feedback, and safe behavior for empty, malformed, repeated, or rapid interactions.
- [ ] Reloading or changing views does not imply mock changes were persisted to a physical device.

## Possible now: keyboard and accessibility

- [ ] Complete core navigation and device inspection using keyboard only (Tab, Shift+Tab, Enter, Space, Escape where applicable); focus order follows visual order and no keyboard trap occurs.
- [ ] Every interactive control is reachable, has a visible focus indicator, and has an accessible name and correct semantic role.
- [ ] Focus is moved or announced sensibly when dialogs, menus, or route/view transitions open and close.
- [ ] Status, validation, and operation feedback is not conveyed by color alone and is announced to assistive technology when dynamic.
- [ ] Check text contrast, zoom/reflow, heading hierarchy, and labels for inputs with an automated accessibility scan plus manual keyboard/screen-reader spot checks.

## Possible now: truthful mock labeling and write safety

- [ ] Show a persistent, unambiguous “Demo / Mock data — no device connected” indicator wherever fixture devices or simulated state are shown; retain it on detail and settings views.
- [ ] Do not label fixture data as detected, connected, synchronized, saved to device, or successful hardware operation. Clearly distinguish simulated outcomes from real observations.
- [ ] Display transport and status as fixture values; do not infer online state, device identity, or capability support from a name or transport alone.
- [x] Browser mode and local Save never send settings. The packaged Linux apply action is tested with a substitute handler. Simulated tests check stale targets, cancellation, readback failure, undo and macro parsing.
- [ ] Independently validate each [experimental operation](linux-apply.md) before claiming hardware compatibility.
- [ ] Firmware flows must remain unavailable until a real adapter and validated device-specific update process exist. Never imply firmware was checked, downloaded, verified, or installed in mock mode.

## Logitech integration compatibility gate (not yet verified)

Do not call the Logitech integration compatible unless every applicable gate below passes against a real, supported Logitech device using the actual integration/API. A mock, fixture, UI-only demonstration, successful build, or name match is not evidence of compatibility. Record results per exact device model/revision and firmware version; mark unsupported or untested paths as such, not as passing. Current compatibility remains unverified unless this evidence is produced.

The [Logitech feasibility review](logitech-feasibility.md) records that OpenGHub documents a community Linux HID++ 2.0/`hidraw` path and reports tests on G502 LIGHTSPEED and G923; this is not Logitech-vendor support and does not establish compatibility for the user's device or for Control Deck. For any proposed Linux path, the gates below still apply. Do not access hardware or perform firmware operations as part of this documentation change.

- [ ] **Document the tested configuration:** Record Logitech model and hardware revision, firmware version, OS/version, connection type, integration/adapter version, API/SDK version, permissions, and test date. State explicitly which device and transport combinations are in scope.
- [ ] **Verify identity and discovery:** With the device present, discover it through the real integration and confirm reported model/revision and stable identity against the physical device. Repeat discovery and test a similarly named/unsupported device to rule out false matches. Capture sanitized API output/logs.
- [ ] **Verify connection lifecycle:** Test initial connection, disconnect, reconnect, app restart, and device unavailable/permission-denied conditions. Confirm reported state and errors match observed conditions; no stale “connected” state or false success. Retain timestamped logs/results.
- [ ] **Verify capabilities and reads:** Query capabilities and supported read-only state for each tested model/firmware. Compare returned values with the device or its authoritative control software; repeat after reconnect. Unsupported, missing, or timed-out values must be reported as unknown/unavailable, not inferred or silently reused as current.
- [ ] **Verify configuration read/write/roundtrip for each claimed setting:** First read and save the device's baseline configuration. Change one supported setting to a recorded value through the integration, verify the write response, then read it back through the integration and independently observe it on the device/control software. Compare exact values; restore the baseline and verify restoration. Record request/result evidence with secrets and personal data redacted. A write acknowledgment alone is not a pass.
- [ ] **Verify no-op and cancellation safety:** Cancel before submission and exercise invalid input, unsupported setting, unavailable device, timeout, and rejected-write cases. Confirm no unintended device change; read back the affected state and retain logs. Do not inject interruption or destructive failures without an approved recovery plan and explicit authorization.
- [ ] **Verify persistence boundaries:** Determine and document whether settings persist on device, in host software, or only for the current session. Restart the app and reconnect; read back the setting and confirm the UI makes no stronger persistence claim than observed.
- [ ] **Verify evidence and release decision:** Attach reproducible steps, expected vs. actual results, sanitized logs/API request-response evidence, read-back comparisons, and any failures. Compatibility may be claimed only for the exact tested model/firmware/OS/transport and passing features; unsupported combinations and untested features must remain explicitly unverified.

## Later: real-hardware validation matrix

Run only with approved, identified devices and a controlled test environment. Record device model/revision, firmware version, OS, transport, adapter version, test result, logs, and recovery outcome. Do not use production-critical devices for destructive/failure-injection tests.

| Scenario | USB | Bluetooth | Wi-Fi | Expected / evidence |
|---|---:|---:|---:|---|
| Discovery and identity match | [ ] | [ ] | [ ] | Correct model/revision and stable unique identity; no false device match |
| Connect, disconnect, reconnect | [ ] | [ ] | [ ] | Accurate online/offline transitions and last-seen handling |
| Permission denied / transport unavailable | [ ] | [ ] | [ ] | Clear unavailable reason; no misleading online state |
| Capability negotiation | [ ] | [ ] | [ ] | Only device- and firmware-verified capabilities enabled |
| Read-only state query | [ ] | [ ] | [ ] | Returned state matches device; timeout/error handled without stale success |
| Mapping/macros/lighting write (where supported) | [ ] | [ ] | [ ] | Explicit target and confirmation; read-back verifies result; cancellation writes nothing |
| Interrupted or rejected write | [ ] | [ ] | [ ] | Safe failure, no false success, recoverable device/application state |
| Firmware compatibility and update (supported devices only) | [ ] | [ ] | [ ] | Exact model/version compatibility, integrity checks, interruption/recovery and rollback behavior documented |
| Unsupported device/firmware | [ ] | [ ] | [ ] | Writes and firmware actions blocked; actionable explanation shown |

Hardware rows are future validation gates, not claims that these paths work today. Firmware and write tests require a documented device-specific safety/recovery plan and explicit authorization before execution.
