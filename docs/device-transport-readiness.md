# Device transport readiness review

Review date: 2026-11-15. Scope: a documentation and validation checklist for a future, explicitly identified Keychron device. This review performs no device discovery, connection, physical I/O or configuration. Control Deck remains mock-first; a fixture, a transport label or a reference to a standard is not evidence that any physical device or feature is supported.

## Decision and open gate

**Gate OPEN / unresolved: real-device transport and capabilities are not approved.** The model, hardware revision, firmware and version, transport and host OS/version have not been supplied. The relevant device-specific documentation, permissions, implementation and test evidence are also missing. No protocol, report, identifier, Bluetooth profile or configuration capability is assumed. Do not enable or advertise real-device detection, reads, writes, profile synchronization or compatibility on this basis.

Close the gate only for a named combination and individually named operation after every applicable evidence and safety criterion below is satisfied and recorded. Missing, conflicting, stale or inapplicable evidence keeps that combination and operation unverified; a successful test of one operation, firmware, transport or OS does not validate another. Reopen the gate when any relevant component or documentation changes.

## Identify the target and evidence

- [ ] Obtain from the user the exact product/model and variant, hardware revision, current firmware identity/version, intended connection mode, host OS and version, and desired operations. Record unknowns as unknown, not guesses. Identify adapter/runtime version and dependencies if a candidate implementation exists.
- [ ] Obtain model- and revision-specific manufacturer documentation and firmware release information applicable to the exact combination. Record title, publisher, URL or artifact location, document/version, publication or revision date, retrieval date, relevant section and any conflicts. A related model's manual or a product marketing page alone is insufficient.
- [ ] For each operation, find the documented interface, supported transport and OS, version constraints, input/output format, permissions, dependencies, error semantics, persistence and licensing/redistribution terms. Distinguish official support from third-party observations and experimental or undocumented interfaces. A standard, driver or vendor application's UI does not establish a third-party configuration API.
- [ ] Maintain a traceable evidence record: target tuple; feature and operation; sources and applicability; required access; test method and result; date, tester, software versions, limitations and decision. Keep sensitive identifiers and user data out of shared evidence; redact where appropriate.

## Evaluate each candidate transport

These are questions to investigate, not a claim that the target implements any particular option. Evaluate USB and Bluetooth separately; HID is an interface/class concept and must not be treated as a synonym for either transport or for configuration support.

### USB and HID

- [ ] Establish from target-specific sources whether the intended wired mode carries data and which interfaces and driver or host API are relevant. If available and appropriately obtained later, record vendor/product identifiers, interface and collection details, descriptors and report definitions tied to the exact target; identifiers alone are not proof of capability or authorization.
- [ ] For any documented HID interface, identify the applicable usage pages/usages, collections and report types, IDs, lengths and semantics, plus access restrictions. A report descriptor describes report layout; it does not by itself establish the meaning, safety or authorization of an undocumented vendor-specific configuration command.
- [ ] Independently substantiate discovery, ordinary input, configuration reads, configuration writes and persistence. Do not infer a supported configuration channel from normal keyboard input or HID enumeration.

### Bluetooth

- [ ] Establish whether the exact target and desired mode support Bluetooth at all, then document the applicable radio mode, profile/service and host API from target-specific evidence. Do not assume BLE, BR/EDR, GATT, HID over GATT, or equivalence with wired behavior.
- [ ] Record documented pairing/bonding, authentication/encryption, consent, permissions, reconnect and disconnect behavior, and whether the needed configuration interface is exposed in that mode and on that OS. Bluetooth input support alone is not configuration support.
- [ ] Evaluate operations and persistence independently from USB, including behavior across reconnects and switching modes where applicable. Do not transfer test results across modes.

## OS-specific access and permissions — unverified

No host OS/version or device has been identified, so this review makes **no claim** about required, available, or granted permissions on Windows, macOS, Linux, or any other platform. Do not infer access requirements from the transport name or from another operating system. Before any future OS-specific work, establish for the exact OS release, backend/runtime, device and operation: the applicable official platform documentation; required user consent, entitlements, device rules, drivers or services; least-privilege scope; denial/revocation behavior; and distribution/signing requirements. Record source/version and evidence. These are research gates, not instructions to request access or alter the host. If requirements are unknown, denied, or would require an unreviewed privilege bypass, that OS/operation remains unverified and must not be enabled.

## Future validation protocol — not performed in this review

1. **Read-only discovery boundary:** This document review did not enumerate devices, inspect host devices, request permissions, connect, pair, capture traffic/input, read configuration, or perform any physical I/O. Any future discovery requires prior explicit authorization for the exact device, host, operation and test window, plus a separately approved procedure. Begin with applicable documentation only. If later authorized, limit initial observation to documented, demonstrably non-mutating identity/interface metadata; do not collect keystrokes, pairing secrets or unrelated identifiers. Discovery must not change settings.
2. For any proposed physical test, identify the test device and documented interface; agree on stop conditions, potential data loss, backup and a feasible recovery path before state-changing work. Do not probe guessed commands, bypass permissions, elevate privileges unnecessarily, or install/update firmware as discovery. Use safe mocks first for denied permissions, unsupported targets, malformed application input, timeouts and disconnects. Mock results validate application behavior only, not device support.
3. **Safe acceptance gates:** Record pass/fail/not-tested independently for each exact model/revision, firmware, transport, OS/version/backend and named operation. Require applicable evidence, scoped authorization and permissions, reproducible procedure, expected and observed results, error/denial behavior, reviewer approval and documented limits. Missing, conflicting or inconclusive evidence is a fail-to-acceptance: retain `unknown / unverified`; do not advertise or enable the operation. A discovery pass is not a read pass; a read pass is not a write pass; results do not transfer across OSes, transports, firmware or operations.
4. Consider a documented configuration write only after a separate security/risk review and explicit operation-level consent, value validation, known safe value, recorded baseline and feasible recovery plan. Test one capability at a time; inspect documented responses, read back where supported, check persistence only when relevant and restore the original state. Stop on unexpected behavior and report inability to restore. Firmware flashing is out of scope and requires a separate review.

## General references, not device evidence

- USB-IF, *Device Class Definition for Human Interface Devices (HID) 1.11*: https://www.usb.org/sites/default/files/documents/hid1_11.pdf
- USB-IF, *Human Interface Devices Specifications and Tools*: https://usb.org/hid
- Bluetooth SIG, *HID over GATT Profile*, version 1.2: https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/hogp_v1-2_1777405843/HOGP_v1.2/out/en/index-en.html

These specifications explain possible general interfaces only. None establishes that an unidentified Keychron model implements them, exposes configuration, or works with Control Deck.
