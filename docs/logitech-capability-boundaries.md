# Logitech capability boundaries

This is a claim boundary for future Control Deck integrations, not a Logitech support list or an API specification. No physical Logitech device or SDK was tested for this document. A capability marked **unknown** means there is insufficient evidence for the exact combination; it does not mean the device lacks the feature.

## Community HID++ route (approach revision)

OpenGHub's README describes a Linux-native Tauri/Svelte/Rust app using Logitech HID++ 2.0 over `hidraw`; it reports development against G502 LIGHTSPEED and G923 and says the project is not affiliated with or endorsed by Logitech.[4] These are project claims, not independent hardware verification. Its HID++ notes include device/protocol examples (including G915), onboard-memory writes and firmware details; examples do not establish that each referenced model was tested.[5] This establishes a possible community implementation path for verified Linux targets, not a Logitech-supported API or support for another model such as G502 X. Logitech's public HID++ documentation provides protocol-level information, but features are device-dependent and must be verified per target.[6] OpenGHub's permissions guide says HID++ needs read/write `hidraw` access and documents a udev rule covering `uinput`, installed through a privileged polkit flow; do not assume these permissions are appropriate for Control Deck.[7]

Do not infer implementation compatibility from OpenGHub's name, Linux-native status, reported model tests, or MIT license. Do not copy or add the whole project as a dependency. Any proposed code reuse requires component-level license/provenance, dependency, asset and attribution review first. No hardware access or firmware operation is authorized by this assessment.

## Evidence does not transfer

| Evidence available | What it can establish | What must not be inferred |
|---|---|---|
| Logitech name, product family, marketing page, or a demo badge | A candidate identity or a vendor-described feature, subject to the source's scope | Control Deck support, the feature on every revision or connection, or a third-party control interface |
| USB/HID enumeration, vendor/product IDs, input reports, or a successful input event | The observed interface and identification/input behavior, to the extent actually verified | Read or write access to settings, report semantics for configuration, or that every feature is exposed through HID |
| A Logitech app offers a setting | The app's documented feature for the devices and conditions Logitech specifies | A public API, a direct device command, access from Control Deck, persistence on the device, or permission to reuse the app's implementation |
| A gaming SDK provides a specific function | The SDK's documented function within its actual platform, device, version, and dependency limits | General access to other settings, other Logitech product families, all transports, or permanent device configuration |
| A successful read or write on one target | Only that tested operation under the recorded conditions | Support for another operation, firmware, transport, OS, model, revision, or recovery from failure |

Logitech describes Logi Options+ as providing shortcut mapping, app-specific customization, and other features for compatible devices.[2] These are features of Logitech's application; the guide does not by itself establish a third-party configuration API or Control Deck integration. A device's ordinary input behavior, Logitech-app behavior, and Control Deck's own verified capabilities are separate claims.

Logitech's Developer Alliance describes an LED Illumination SDK for lighting effects and G HUB integration.[1] Logitech's `logiPy` repository describes wrappers for the LED and Arx SDKs and illustrates lighting calls; it describes Arx as integration with its second-screen app.[3] These examples are **not evidence** of a general peripheral configuration API. A reference to custom key configurations in lighting documentation is not proof that the LED SDK can remap device keys or write macros.[1][3] Do not infer universal model, transport, platform, or firmware coverage from SDK branding or examples.

## Capabilities requiring separate evidence

For each exact target, independently establish whether the operation exists, how it is accessed, and whether Control Deck can actually perform it:

- **Identity and input:** enumeration, model/revision matching, connection status, input events and report access. Discovery is not proof of configuration access; an ambiguous match stays unknown.
- **Settings reads and telemetry:** battery, DPI, polling rate, lighting state, keymaps, profiles and other state. A displayed vendor-app value does not prove that an independent read interface exists.
- **Individual configuration writes:** button/key remapping, macros, DPI and polling changes, lighting, profiles, app-specific behavior, and other settings. Each operation and value range needs its own verified semantics and limits; neither a lighting API nor normal HID input establishes these writes.
- **Persistence and portability:** host-side versus device-stored settings, onboard profiles, behavior after reconnect or power loss, and operation without a vendor service. Do not claim any of these without specific evidence.
- **Firmware and recovery:** firmware version reads, updates, rollback and recovery are distinct capabilities. Configuration access does not authorize or establish firmware access; never promise rollback or recovery without evidence.

## Gate for a support claim

Record the exact model and hardware revision, firmware version or verified range, transport, OS/version, backend and adapter version, and the individual operation. Link the applicable official documentation or clearly label controlled observation; record date, procedure, permissions, results, failure behavior, and relevant service/SDK dependencies. Verify licensing and redistribution terms separately where an SDK or other material is used. A vendor feature claim is not an implementation test.

Keep unknown or ambiguous combinations unknown; do not enable writes based on identity, resemblance, a fixture, or an undocumented guessed command. Before any future write, require explicit user action, exact target matching, operation-specific validation and evidence, and read-back or failure reporting where available. Firmware operations require a separately reviewed workflow. See [integration strategy](integrations.md) and [compatibility matrix](compatibility-matrix.md) for the project's broader gates; this document does not expand the current support matrix.

## Sources

[1] https://logitechg.com/en-us/programs/developer-alliance
[2] https://logitech.com/en-us/discover/a/options-plus-guide
[3] https://github.com/Logitech/logiPy
[4] https://github.com/Slyvan25/OpenGHub/blob/2443a7220c5f0b5f67eed0c5e3abc5a0cdf82022/README.md
[5] https://github.com/Slyvan25/OpenGHub/blob/2443a7220c5f0b5f67eed0c5e3abc5a0cdf82022/docs/hidpp.md
[6] https://github.com/Logitech/cpg-docs/blob/master/hidpp20/README.rst
[7] https://github.com/Slyvan25/OpenGHub/blob/2443a7220c5f0b5f67eed0c5e3abc5a0cdf82022/docs/permissions.md
[8] https://github.com/Slyvan25/OpenGHub/blob/2443a7220c5f0b5f67eed0c5e3abc5a0cdf82022/LICENSE
[9] https://github.com/Slyvan25/OpenGHub/releases/tag/v0.1.4
