# Control Deck — Product Foundation Brief

**Status:** Product foundation / MVP brief
**Product:** Control Deck
**Platform:** Desktop app (React, TypeScript, Vite foundation)
**Current implementation status:** UI/product foundation only; native peripheral communication and device support are not implemented.

## Product summary

Control Deck is an original desktop home for configuring supported computer peripherals. It brings device selection, per-device profiles, lighting, key/button mapping, and macros into a coherent workflow, with keyboards as the first product focus. It takes inspiration from the breadth of workflows found in tools such as Logitech G HUB and Keychron Launcher—not their branding or exact interface designs.

The central product promise is **one understandable place to configure a device, with clear and truthful boundaries around what the app can actually detect and control**. A feature must never appear available for a device unless that device and its integration really support it.

## Problem and opportunity

Peripheral setup is often split across manufacturer-specific applications, device-specific terminology, and inconsistent configuration flows. Users need to know which device is selected, what profile is active, what can be changed, and whether a change has actually been applied. A unified experience can reduce that friction, provided it does not suggest compatibility or hardware control that does not exist.

## Target users

### Primary: keyboard owners who configure their setup

People who use programmable or customizable keyboards and want to manage layouts, key behavior, lighting, and saved configurations without hunting through disconnected controls. This includes enthusiasts and technically curious users, while keeping the main path comprehensible to someone setting up a keyboard for the first time.

### Secondary: multi-peripheral desktop users

People who eventually want one consistent place for keyboards and other peripherals—such as mice or lighting-capable devices—and need profiles and configuration to stay organized across their setup. Broader peripheral coverage is a direction, not an MVP compatibility claim.

### Not the initial audience

Users expecting Control Deck to already replace a vendor utility, flash firmware, control every device, or provide production-grade hardware integrations. The current foundation does not do those things.

## MVP goals

1. Establish a recognizable, original Control Deck desktop product foundation and navigation model.
2. Make keyboards the first-class device category in product concepts and initial configuration flows.
3. Define a coherent path through device discovery/selection, profiles, lighting, key mapping, and macros.
4. Represent device capabilities explicitly so unavailable functions are disabled or explained, not falsely presented as working.
5. Keep the product architecture and interaction model extensible to additional device categories without implying they are already supported.
6. Make the difference between editing, saving, and applying configuration understandable to users.

## Core flows

1. **Open and orient:** The user lands in the device hub, sees the current connection/support state, and can tell whether a usable device is available.
2. **Select a device:** The user chooses a detected or otherwise explicitly represented device. If no native discovery exists, the UI must communicate that honestly rather than fabricate connected hardware.
3. **Choose or create a profile:** The user selects a profile for a context or creates one, then sees which device it belongs to and whether it is active, edited, or saved.
4. **Configure keyboard behavior:** The user selects a key and assigns a supported action or mapping; unsupported actions are not offered as functional controls.
5. **Configure lighting:** The user chooses among lighting controls/effects that the selected device actually exposes. If capability or hardware support is absent, the limitation is clear.
6. **Create a macro:** The user builds or edits a macro, reviews its sequence, and assigns it only where macro execution is supported.
7. **Save and apply:** The user saves changes and receives an accurate status. The UI distinguishes a locally stored draft/profile from settings successfully written to hardware; it must not claim hardware application until a real integration confirms it.
8. **Recover from unavailable support:** The user gets a useful explanation and next step when a device is disconnected, unrecognized, or lacks a capability.

## Product principles

- **Truthful capability:** Device-specific support is explicit and grounded in actual integration results. No pretend detection, fake device state, or misleading “applied” status.
- **Keyboard-first, not keyboard-only forever:** Deliver a useful initial keyboard workflow while keeping future device types in scope for the model and navigation.
- **One system, clear ownership:** Profiles, mappings, lighting, and macros should clearly belong to a device/profile context.
- **Progressive clarity:** Put common tasks on the main path; disclose advanced controls when relevant.
- **Original expression:** Use a dark, focused visual direction with its own hierarchy, language, and interaction patterns. Do not clone G HUB or Keychron Launcher layouts, assets, or exact visual identity.
- **Safe configuration:** Make saving/applying state visible and avoid silently implying that edits are already active on hardware.

## Explicit non-goals for the MVP

- Claiming native support for any specific keyboard, mouse, headset, lighting system, or other peripheral before that support is implemented and verified.
- Shipping production device discovery, USB/Bluetooth communication, firmware updates, firmware flashing, or hardware write/apply functionality as part of the current foundation.
- Parity with every feature in Logitech G HUB, Keychron Launcher, or any vendor utility.
- Recreating another product’s exact UI, branding, assets, terminology, or interaction design.
- Supporting every operating system, device family, protocol, or vendor in the first release.
- Cloud accounts, synchronization, social sharing, marketplace/community profiles, telemetry-led personalization, or mobile companion apps unless separately prioritized.
- Presenting simulated/demo data as real connected hardware or real applied settings.

## Success criteria

The MVP is successful when:

- A new user can identify the selected device and its connection/support state without ambiguity.
- A user can move through the intended keyboard-first path: select device → choose profile → configure an available behavior → save/apply or understand why that is unavailable.
- Profile, mapping, lighting, and macro concepts have clear ownership and do not contradict one another.
- Each device capability shown as available corresponds to an implemented, verified capability; unavailable capabilities are clearly labeled or omitted.
- Save, apply, disconnected, unsupported, and error states are distinguishable and do not overstate hardware effects.
- The visual and interaction language reads as Control Deck rather than a reproduction of a reference product.
- Product and engineering teams can add another device category or capability without redesigning the entire product model.

These are qualitative acceptance criteria for the foundation. Numeric adoption, retention, or performance targets should be set once implementation scope, supported hardware, and a test cohort are known; no baseline or usage data is claimed here.

## Implementation and support status

The desktop foundation is intended for **React + TypeScript + Vite** with an original dark UI direction. **Native device support is not implemented yet.** In particular, this brief does not assert that Control Deck currently discovers peripherals, reads device capabilities, changes hardware settings, or applies profiles to hardware. Until those integrations exist and are verified, any prototype or UI state must be labeled as illustrative or unavailable, and capability claims must remain conservative.

## Open decisions before a hardware-backed MVP

- Which keyboard models and operating systems are the first verified support target?
- Which device communication libraries/protocols are feasible and maintainable for those targets?
- Are profiles stored locally, and what is the intended backup/import story?
- Which changes can be previewed locally versus applied directly to hardware?
- What is the minimum keyboard capability set for a meaningful first supported device?
- What test hardware and validation process will substantiate each support claim?
