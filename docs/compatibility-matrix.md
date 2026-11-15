# Compatibility matrix and limits — Phase 1

Review date: 2026-11-15. This matrix describes **Control Deck**, not the vendor's product. No physical device, firmware, transport, OS/backend, or hardware operation was validated in this review. A fixture name or capability badge is not evidence of support.

## Status and evidence

- **Verified in this workspace** means confirmed by inspecting the current implementation or its mock tests, not verified on hardware.
- **Not implemented** means there is no current Control Deck integration or operation in the inspected implementation.
- **Unknown / unverified** means no device-specific evidence is available; it does not mean that the device itself lacks a feature.

| Target / scope | Transport, firmware, OS/backend | Capability | Control Deck status | Evidence and limit |
|---|---|---|---|---|
| Keychron Q1 Pro (Device Hub example) | Displayed as “Wireless · USB-C”; this is hard-coded demo text, not a validated transport for a target revision/firmware/OS | Profile selection; displayed “RGB lighting”, “Macros”, “Wireless” badges | **Demo profile only; not detected, connected, or hardware-supported.** UI behavior verified in source/tests; product attributes and device compatibility unknown/unverified. | `src/components/DeviceHub.tsx` hard-codes the named profile, connection string and badges; the component labels it “DEMO DATA · NOT DETECTED HARDWARE” and “Demo profile”. `src/components/DeviceHub.test.tsx` tests selecting the example profile, not a device. No Keychron-specific adapter or physical-device evidence was found. Treat every badge as illustrative, not a claim about the actual Q1 Pro or Control Deck support. |
| Logitech G502 X (Device Hub example) | Displayed as “USB wired”; hard-coded demo text, not a validated target configuration | Profile selection; badges explicitly prefixed “Example:” (RGB lighting, macros, polling rate) | **Demo profile only; not detected, connected, or hardware-supported.** UI behavior verified in source/tests; product attributes and device compatibility unknown/unverified. | `src/components/DeviceHub.tsx` hard-codes an “illustrative profile” and prefixes its badges with “Example:”; `src/components/DeviceHubSupport.test.tsx` checks these labels. This does not establish vendor features, transport support, or Control Deck integration. |
| Generic USB keyboard (Device Hub example) | Displayed as “USB wired”; hard-coded demo text, not discovery | Profile selection; “USB HID” and “Basic input” badges | **Demo profile only; not detected, connected, or hardware-supported.** UI behavior verified in source; device behavior unknown/unverified. | `src/components/DeviceHub.tsx` hard-codes the profile and labels the catalog illustrative. Badges do not establish a physical HID implementation or configuration path. |
| Synthetic adapter fixtures (`Demo Controller`, `Demo Peripheral`) | `unknown` transport; synthetic fixture values | Capability lookup contract | **Mock-only behavior verified in workspace; no device compatibility implied.** | `src/adapters/mockDevices.ts` marks fixtures `demo-mock`; `src/adapters/mockDeviceAdapter.ts` performs fixture lookup only. `src/domain/deviceAdapter.test.ts` tests declared demo capability results. This separate catalog is not hardware discovery and must not be conflated with Device Hub vendor-named examples. |
| Keyboard example | Not applicable; UI state | Key mapping and layers | Verified in workspace; demo only | `src/components/KeyboardStudio.tsx` keeps mappings in React state; saving does not write to hardware. No persistence across reload is established. |
| Workspace profiles and macros | Not applicable; UI state | Select profile, create/edit macro | Verified in workspace; demo only | `src/components/WorkflowsStudio.tsx` uses React state; no hardware apply and no durable persistence established. |
| Any physical keyboard, mouse, or other peripheral | Any model/revision, firmware, transport and OS | Discovery, identity, connection, capability read | Not implemented; compatibility unknown | `README.md`, `src/App.tsx`, and inspected `src/adapters/`: no real discovery or device adapter is established. |
| Any physical peripheral | Any model/revision, firmware, transport and OS | Mapping, macros, lighting, other configuration writes | Not implemented; compatibility unknown | The sample controls and badges are not hardware operations. No model-specific write or read-back has been validated. |
| Any physical peripheral | Any model/revision, firmware, transport and OS | Firmware update / flashing | Not implemented | No updater, recovery procedure, or eligible device combination validated. |
| Keychron Launcher / Logitech vendor integration | Any | Vendor service or device integration | Not implemented | Product references and fixture names do not provide an integration; see `README.md` and `package.json`. |
| Logitech community HID++ route (OpenGHub) | Linux; exact model/firmware/transport unverified in Control Deck | Potential HID++ configuration path | Not implemented; possible community path, compatibility unknown | OpenGHub's README reports development against G502 LIGHTSPEED/G923; claims are not independent hardware verification, Logitech-vendor support, or evidence for the user's model or Control Deck. See [Logitech feasibility review](logitech-feasibility.md). |

There are **no hardware-supported matrix entries**. The independent examples shown by the UI do not select a first supported keyboard or establish compatibility for any Logitech product. USB, Bluetooth, and Wi-Fi labels in fixtures are illustrative only; even a successful future enumeration would not establish configuration support.

## Official Keychron Launcher evidence and licensing boundary

Keychron describes Launcher as a browser application using WebHID, and documents configuration features and browser requirements for its own product.[7] Those statements are **vendor-product documentation**, not evidence that Control Deck implements them or that every model/transport/firmware combination works. Verify the exact vendor documentation and device combination before planning an adapter.

The Keychron GitHub organization publishes a ZMK firmware fork.[4] At commit `7f8d16732a3782e237915bff30a1f67de09268b7`, that fork contains `app/src/launcher/launcher.c`: firmware-side Launcher-related code, not proof that the Launcher web application's source is published.[5] The root `LICENSE` at that commit is MIT and requires retaining the copyright and permission notices in copies or substantial portions; it disclaims warranties.[6] The inspected `launcher.c` has no license header in its opening lines; the root license is evidence for the repository, not a completed file-by-file or dependency license audit. Verify provenance and any additional notices before reuse. This is not legal advice.

**Not verified:** an official public source repository or reuse license for the Launcher **web application itself**. The reviewed official organization listing did not identify a Launcher web-app repository; this is a bounded search, not proof none exists.[4] Do not assume the firmware fork's MIT license covers the web app, other repositories, third-party dependencies, assets, trademarks, or all firmware files. No Launcher code was identified as a dependency in this workspace's `package.json` / `package-lock.json`; no code reuse is authorized by this matrix.

## Gate for a future hardware support claim

Record the exact model and hardware revision, firmware version/range, transport, OS/version, backend/adapter version, capability and permission requirements. Link the official specification or controlled observation, test date, reproducible procedure and results, including safe failure. Separate discovery, each read, each write and firmware update; a pass in one cell does not prove another. Unknown combinations must not enable writes. Configuration writes require an explicit target and user action, validation and capability-specific evidence; firmware updates additionally require a separately reviewed recovery plan. These are future acceptance gates, not current functionality.

## Sources

[4] https://github.com/Keychron
[5] https://github.com/Keychron/zmk/blob/7f8d16732a3782e237915bff30a1f67de09268b7/app/src/launcher/launcher.c
[6] https://github.com/Keychron/zmk/blob/7f8d16732a3782e237915bff30a1f67de09268b7/LICENSE
[7] https://www.keychron.com/blogs/news/keychron-launcher-guide
[8] https://github.com/Slyvan25/OpenGHub/blob/2443a7220c5f0b5f67eed0c5e3abc5a0cdf82022/README.md
[9] https://github.com/Slyvan25/OpenGHub/releases/tag/v0.1.4
