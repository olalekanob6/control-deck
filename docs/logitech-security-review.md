# Logitech integration: security review and safety gates

**Review date:** 2026-11-15. **Decision: no-go for hardware writes or firmware operations.** This is a design review of risks and future acceptance criteria, not an implementation, security certification, or claim of Logitech device support. The repository's [compatibility matrix](compatibility-matrix.md) records no hardware-supported entries. No device, transport, firmware, permission flow, or recovery procedure was tested for this review. Vendor documentation about vendor software does not establish an API or permission requirement for Control Deck.

This review now includes OpenGHub and revises the earlier framing: a community Linux HID++ path appears possible for selected, repository-reported models, but is not Logitech-vendor-supported and does not verify the user's exact device or Control Deck. OpenGHub documents the need for `hidraw` read/write permissions, a udev rule that also covers `/dev/uinput`, and installation through polkit with a privileged prompt; its HID++ document describes onboard-memory writes and firmware operations.[12][13] The repository declares MIT, but no code/dependency reuse is proposed; any later reuse requires component-level license, provenance and attribution review.[14] These are risk evidence, not permission to run commands, install rules, access hardware, or update firmware. No such access or operation was attempted. Treat all mentioned tested models as claims from OpenGHub's README, not independent verification.

## Scope and evidence boundary

Treat each model and hardware revision, firmware version, transport, operating system/version, backend/version, and individual capability as a separate target. Neither a brand name, receiver, HID interface, successful enumeration, nor a neighboring model proves command semantics, safety, or support. A source that documents a vendor application is not a specification for controlling its devices from this application. Do not use guessed commands, probe arbitrary reports, or call a state-changing handshake discovery. Unknown identity, firmware, semantics, permission state, or recovery status means **deny the operation**.

Logitech describes accessibility, input-monitoring, Bluetooth and other macOS permissions for its own Options+ application, with details varying by OS and feature.[7] This illustrates potentially sensitive permissions; it does not prove that the same permissions are necessary or sufficient for a future Control Deck adapter. Electron documents separate device-selection and device-permission controls for WebHID, and its examples include automatic selection; those examples are not a recommendation to grant broad access here.[8] Linux documents hidraw as a raw USB/Bluetooth HID interface, with unparsed reports sent to and received from a device.[9] Raw transport access is not proof of a safe Logitech configuration interface.

## Permissions and trust boundaries

- **Default deny.** Retain the current Electron session's deny-by-default posture described in the [Electron threat model](electron-threat-model.md). Review every new session, browser/device API, native helper, IPC channel, and origin independently; those existing handlers are not a universal OS or native-process sandbox. Do not disable browser HID blocklists or bypass platform protections to gain access.
- **Least privilege and clear consent.** Before requesting an OS or application permission, identify the exact feature, platform/version, transport and data accessed; request only what that operation requires. Explain the selected target and consequences. A general permission grant is not consent to change settings. Do not request input monitoring, accessibility, screen capture, Bluetooth, administrator privileges, or broad device access merely because Logitech's own app uses them. Denial or revocation stops the affected operation; provide disconnect and documented revocation guidance without bypass or privilege escalation.
- **Device identity is not authorization.** Select a single device explicitly. Match against a reviewed compatibility record and bind consent to its current connection and capability; do not silently select the first matching device, trust display names alone, or silently reconnect and write. Revalidate identity and authorization after reconnect, permission changes, or transport changes. If a receiver cannot uniquely identify the intended endpoint, fail closed.
- **Broker and renderer boundary.** If a future privileged broker is proposed, expose narrow, typed operations rather than arbitrary report bytes, shell commands, file paths or generic transport handles. Validate caller, origin/session, target identity, capability, parameters and current authorization at the privileged boundary, not just in the UI. Never let renderer compromise turn a read authorization into device writes. Test each boundary under denial and malicious input.
- **Sensitive data.** Minimize device metadata, serial numbers and telemetry; avoid recording keystrokes or raw reports. Do not persist identifiers or settings without a documented purpose and retention policy. Logs should contain outcome, capability and coarse error details, not raw inputs or unique identifiers by default. Local access and compromised dependencies remain relevant risks.

## Configuration write gate

Writes are **not enabled or validated by this document**. An eventual proposal must pass all of the following for the exact target and operation:

1. **Evidence and scope:** record an authoritative protocol/SDK specification or clearly labeled independently observed evidence, including permission requirements, constraints, firmware/transport range, source provenance, dated repeatable tests and known failure modes. Observation is not vendor endorsement; unverified or stale evidence cannot authorize a write.
2. **Risk and recovery:** classify impact, persistence, reversibility and dependencies, including whether a device could lose input or pairing. Prefer low-risk, reversible changes; if reset or restoration is unknown, do not write. Record an independently verified recovery route and its limitations; do not claim rollback, atomicity or recovery unless demonstrated for that exact case.
3. **Explicit authorization:** show exact target, setting, intended value and known risk; require a fresh user action and confirmation for the operation. Never write at startup, discovery, selection, connection, permission grant, reconnect, or profile load. No bulk writes or automatic retries without separate review.
4. **Validate before and at execution:** constrain operation and values to the verified capability; confirm identity, active permission, connection and firmware immediately before transmission. Serialize operations per target. On ambiguity, disconnect, timeout, changed firmware, unsupported value, cancellation or permission denial, stop and fail closed. Cancellation after a write begins is not a guarantee of reversal.
5. **Verify honestly:** read back only where the documented/verified path permits it; distinguish confirmed applied, rejected, and **outcome unknown**. A successful transport send alone is not proof of a persistent change. After an interruption or failed read-back, stop further writes and direct the user to the documented recovery procedure; never promise automatic rollback.
6. **Release gate:** exercise authorization, malformed requests, unsupported targets, device swaps, disconnects, partial failures and read-back failures using mocks and controlled hardware tests. Record the exact matrix entry, test date/build, results and limitations; security review and explicit approval precede enablement. Revoke the entry on changed firmware, backend or stale evidence until revalidated.

## Firmware: separate and prohibited by default

Firmware update, downgrade, unlock, bootloader entry and flashing are out of scope for ordinary configuration and must not occur during discovery or connection. Logitech documents a recovery flow for a particular failed-update symptom, including attempting recovery in Options+ if the device is detected and contacting support if problems persist.[11] This is evidence of a vendor-specific failure mode and a limited vendor procedure, **not** an updater API, proof of compatibility, or a guarantee of recovery. Refer users to current, exact-device Logitech guidance rather than bundling or invoking an assumed updater.

Any future firmware proposal requires a separate security review and opt-in workflow, exact device/revision/firmware/transport eligibility, an official supported update path and redistribution terms, vendor-supported authenticity and integrity verification, version and downgrade policy, power/connection prerequisites, explicit informed confirmation, and tested interruption and recovery procedures. If any prerequisite or credible recovery route is unavailable, remain no-go. Never invent signing checks, image formats, recovery commands, or a success guarantee. Record partial failure and provide a support escalation path; do not automatically retry, downgrade, or switch transports.

## Review checklist and residual risk

- [ ] Exact target, evidence, permissions and capability matrix entry reviewed; no extrapolation from another combination.
- [ ] Denial, revocation, target selection and privileged boundary tested on each proposed OS/backend.
- [ ] Per-write validation, fresh consent, failure handling and truthful read-back tested, including device swap and interrupted operations.
- [ ] Firmware remains disabled unless a separate approved firmware review meets every prerequisite above.
- [ ] Security and compatibility evidence re-reviewed on relevant device, firmware, OS, Electron or backend changes.

Even if these future gates pass, they reduce risk rather than guarantee safety: firmware defects, unexpected device behavior, compromised local software and unavailable recovery may still cause loss of settings or device functionality. No physical tests, vendor endorsement, or support certification are implied.

## Sources

[7] https://support.logi.com/hc/en-my/articles/1500005514962-Logi-Options-permissions-on-macOS
[8] https://www.electronjs.org/docs/latest/tutorial/devices
[9] https://docs.kernel.org/7.0/hid/hidraw.html
[11] https://support.logi.com/hc/en-ch/articles/31423137031191-Mouse-or-keyboard-stopped-working-during-firmware-update-and-blinks-red-and-green
[12] https://github.com/Slyvan25/OpenGHub/blob/2443a7220c5f0b5f67eed0c5e3abc5a0cdf82022/docs/permissions.md
[13] https://github.com/Slyvan25/OpenGHub/blob/2443a7220c5f0b5f67eed0c5e3abc5a0cdf82022/docs/hidpp.md
[14] https://github.com/Slyvan25/OpenGHub/blob/2443a7220c5f0b5f67eed0c5e3abc5a0cdf82022/LICENSE
