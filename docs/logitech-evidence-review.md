# Independent Logitech feasibility evidence review

**Reviewed:** 2026-11-15
**Decision:** Keep Control Deck's Logitech device-configuration integration **unsupported pending exact-target verification**, while recognizing a possible Linux community/open-source HID++ 2.0 path through OpenGHub. This revises the prior review, which did not include OpenGHub. That project is not Logitech-vendor-supported and does not prove compatibility with the user's model or with Control Deck.

## Scope and standard

This is an independent assessment of the previous feasibility conclusion, now amended to include the community OpenGHub repository. Distinguish vendor-supported APIs from community protocol implementations. Neither proves a supported Control Deck integration without exact model, OS, transport, permission and operation tests. No hardware testing, partner-only documentation review or vendor confirmation was performed.

## Findings and qualifications

1. **G-key marketing needs explicit qualification, not dismissal.** Logitech's Developer Alliance page advertises a Windows G-key Macro SDK and says applications can assign G-key functions in their own UI; it also advertises an LED Illumination SDK for lighting and in-game effects.[1] This is a material counterpoint to any blanket assertion that Logitech offers no supported SDK or no application-side assignment. It does not, by itself, establish which devices, operating systems, assignment types, persistence mechanisms or configuration operations are actually supported.

2. **The publicly linked G-key download does not substantiate the broader marketing claim.** The ZIP linked by the Developer Alliance page contains a 2014 G-key SDK reference. Its overview describes reading supported G-key and extra-mouse-button states via callback or polling, requires Logitech Gaming Software 8.55 or later, and says the user must enable reporting in the vendor software; applications receive events while in the foreground.[1][2] Its reference lists initialization, state/string queries and shutdown rather than an API to write arbitrary user macros or mappings.[2] The archive documents older LGS and listed Windows versions; it does not verify current G HUB compatibility or prove that a newer or separate assignment SDK does not exist. The page's stronger language and the inspected package therefore remain an unresolved evidence gap, not proof of a supported configuration workflow.

3. **Official HID++ documentation is real but incomplete for this gate.** Logitech's public HID++ 2.0 index names features including reprogrammable keys/buttons, persistent remappable actions, per-key lighting and onboard profiles; its protocol description says feature availability is per device.[3] Naming these features is not a complete public write/read contract, a model-specific compatibility guarantee, or evidence that the project can safely implement and support them. It would be inaccurate to call the entire protocol undocumented or merely reverse engineered. Whether further official documentation exists or is available under acceptable terms remains open.

4. **Logi Actions SDK is a genuine, narrower extension path.** Logitech's official SDK examples target plugins for the MX Creative Console and compatible devices, require Logi Options+, and demonstrate commands, adjustments, visual feedback and haptics.[4] Logitech's plugin documentation says users assign plugin actions to controls through profiles in the host UI.[6] This can support an application plugin for the documented ecosystem, but does not establish a general API for this application's own UI to read and write arbitrary mouse/keyboard mappings, macros, lighting and profiles. The SDK's default or user-configurable profiles should not be conflated with a general-purpose configuration-management API.[6]

5. **Vendor UI capability is not a third-party API.** Logitech documents configuring compatible devices and Smart Actions in Logi Options+ itself.[5] Those user-facing workflows do not by themselves establish an external integration interface.
6. **OpenGHub changes the feasibility framing.** Its README describes a Tauri 2/Svelte 5/Rust Linux-native app communicating over HID++ 2.0 through `hidraw`, lists settings, assignments, macros, onboard profiles and firmware, and reports development against a G502 LIGHTSPEED and G923.[7] These are repository claims, not independent hardware validation; the README also says the project is not affiliated with or endorsed by Logitech.[7] Its HID++ notes describe protocol/device behavior including G915 examples, onboard-memory writes and firmware; those examples do not add G915 to its stated tested-hardware list. That document explicitly says firmware has not been exercised on every device family, and that no G502 LIGHTSPEED firmware package was published, so firmware could not be tested on that hardware.[8] Logitech's public HID++ documentation describes the protocol and feature model.[9] Together these support a plausible community Linux path for selected devices—not an official Logitech API, a Control Deck API, independent validation of OpenGHub's claims, or evidence for the user's model (including the G502 X fixture). OpenGHub's permission instructions specify `hidraw` read/write access and a udev rule for `hidraw`/`uinput`, with privileged installation via polkit.[10] Those permissions, device writes and firmware operations need separate safety review before any implementation.
7. **MIT is not blanket reuse clearance.** The repository's LICENSE states MIT.[11] Before borrowing code, audit specific components, bundled assets/data, dependencies and their notices/licenses; preserve required copyright/license notices and attribution. Do not copy or adopt the entire project as a dependency without that inventory and a security review.
8. **Release status is time-sensitive.** GitHub marks v0.1.4 as latest and shows it released on 28 September 2026.[12] This is a release listing, not compatibility evidence.

## Gate to revisit

For the Linux community route, identify the exact model/revision, firmware and transport; verify available HID++ features, permissions, reads, each proposed write and persistence on hardware; assess coexistence, failure/recovery and security; and independently review any reused components/licenses. For a vendor-supported label, require Logitech documentation or written confirmation applicable to the exact capability. Do not access hardware or perform firmware operations during this documentation review.

## Sources

[1] https://www.logitechg.com/en-us/programs/developer-alliance
    > "Assign the functions of G-Keys from within your application"
[2] https://www.logitechg.com/sdk/GkeySDK_8.57.148.zip
    > "It can be used via callback or polling."
[3] https://raw.githubusercontent.com/Logitech/cpg-docs/master/hidpp20/README.rst
    > "Persistent Remappable Action"
[4] https://raw.githubusercontent.com/Logitech/actions-sdk/master/README.md
    > "Demonstrates how to trigger haptic feedback from a plugin using the"
[5] https://gaming.logitech.com/en-us/discover/a/options-plus-guide
    > "Select the device you want to customize with Logi Options+"
[6] https://logitech.github.io/actions-sdk-docs/plugin-basics
    > "users assign actions to device controls"
[7] https://github.com/Slyvan25/OpenGHub/blob/2443a7220c5f0b5f67eed0c5e3abc5a0cdf82022/README.md
[8] https://github.com/Slyvan25/OpenGHub/blob/2443a7220c5f0b5f67eed0c5e3abc5a0cdf82022/docs/hidpp.md
[9] https://github.com/Logitech/cpg-docs/blob/master/hidpp20/README.rst
[10] https://github.com/Slyvan25/OpenGHub/blob/2443a7220c5f0b5f67eed0c5e3abc5a0cdf82022/docs/permissions.md
[11] https://github.com/Slyvan25/OpenGHub/blob/2443a7220c5f0b5f67eed0c5e3abc5a0cdf82022/LICENSE
[12] https://github.com/Slyvan25/OpenGHub/releases/tag/v0.1.4
