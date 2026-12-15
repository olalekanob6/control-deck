# Control Deck — Architecture and Core Data Model

## Purpose and scope

Control Deck is a desktop-first control surface for managing supported peripherals through a consistent interface. Its early product should establish the shell, navigation, device overview, profiles, and clear capability/status presentation. Borrow only broad workflow ideas common to peripheral managers—discover, inspect, configure, save profiles—not another product’s branding, copy, or visual identity.

The MVP is mock-first. A visible device in the UI is not a claim of hardware compatibility: device communication uses separate explicit Linux actions. Do not infer protocols, APIs, or vendor support.

## Phase 1 decision and implementation boundary

Profiles, assignments, lighting and macros are local previews. The [Linux desktop bridge](linux-name-lookup.md) can inspect USB metadata, read a G502 HERO sensor or [verify a C3 Pro 8K ISO build and read its keymap](keychron-linux.md) on separate clicks. These results remain outside the mock adapter and workspace. The [apply flow](linux-apply.md) accepts one typed operation, asks for native confirmation and keeps the previous setting in memory. Firmware updates are excluded. See the [compatibility matrix](compatibility-matrix.md).

The current implementation is narrower than the target design below:

- `src/domain/device.ts` defines fixture transports, online/offline/unavailable status, explicit capability booleans, and required `demo-mock` provenance. A false capability means unsupported **or unverified**, not proof the physical device lacks it.
- `src/domain/deviceAdapter.ts` and `src/adapters/mockDeviceAdapter.ts` provide only a synchronous, read-only capability lookup by supplied fixture ID. They do not discover, connect, read from, or write to hardware. `src/adapters/mockDevices.ts` contains separate synthetic fixtures; `DeviceHub.tsx` currently maintains its own example catalog rather than consuming this adapter.
- `App.tsx` selects demo screens in React state; `KeyboardStudio.tsx` and `MouseStudio.tsx` edit drafts and save device settings to the active profile through App. `WorkflowsStudio.tsx` uses a versioned localStorage workspace helper for profiles and macros; storage can fail or fall back to defaults and is not a hardware sync. This is not a general profile repository or migration system.
- The Electron shell exists (`electron/main.cjs`) and loads the built UI. `electron/security.cjs` disables Node integration, enables context isolation and sandboxing, denies device/permission requests, and blocks navigation, popups, and downloads. The Linux preload exposes search(), readKeyboard(), readDpi() and apply(request). The main process validates the sender and resolves the device internally in lookup.cjs, hid.cjs, keychron.cjs and dpi.cjs.

The interfaces, discovery, write flow, directory layout, and profile model in the following sections are **future proposals**, not descriptions of implemented features or authorization to add hardware access. Phase 1 must not enable mock writes as a route to real writes.

## Application shape

- **UI:** React + TypeScript, built and served in development with Vite. Keep UI components focused on presentation and user intent.
- **Domain/core:** Typed models and use-case interfaces independent of React and transport details. This keeps mock data and future adapters behind the same contracts.
- **Persistence:** The current workspace helper is local-only; a general profile/preferences repository and migration policy remain future work. Persistence format and migration behavior should be explicit before shipping.
- **Future native bridge:** A narrow, versioned boundary between the renderer and desktop host if hardware integration is later approved. The renderer must not assume Node access, USB privileges, vendor SDKs, or direct hardware access. The bridge should expose validated domain operations/events, not arbitrary shell or filesystem execution. The existing three-operation Linux bridge has no general device API.

Suggested flow:

```text
React screens → application use cases → domain interfaces
                                      ↘ mock repositories (MVP)
                                      ↘ native bridge → platform adapters (later)
```

Keep the bridge replaceable and capability-oriented. Validate all bridge messages at runtime as well as with TypeScript; renderer input is not trusted merely because it is typed.

## Proposed future TypeScript model

Use stable opaque IDs, ISO timestamps, and discriminated unions. Avoid vendor-specific fields in shared abstractions unless they are optional adapter metadata.

```ts
type DeviceId = string;
type ProfileId = string;
type CapabilityId = string;
type AdapterId = string;

type DeviceConnectionState =
  | "connected"
  | "disconnected"
  | "busy"
  | "unsupported"
  | "error";

type CapabilityKind =
  | "lighting"
  | "button-mapping"
  | "pointer-settings"
  | "keyboard-settings"
  | "firmware-info"
  | "battery-status";

interface DeviceCapability {
  id: CapabilityId;
  kind: CapabilityKind;
  label: string;
  available: boolean;
  readOnly: boolean;
  /** Optional schema/version hint for UI or adapter negotiation. */
  schemaVersion?: string;
  unavailableReason?: string;
}

interface PeripheralDevice {
  id: DeviceId;
  displayName: string;
  category: "keyboard" | "mouse" | "headset" | "controller" | "other";
  connection: DeviceConnectionState;
  capabilities: DeviceCapability[];
  adapterId?: AdapterId;
  /** Human-readable source/model metadata; never evidence of compatibility by itself. */
  modelLabel?: string;
  lastSeenAt?: string;
}

interface Profile {
  id: ProfileId;
  name: string;
  description?: string;
  assignments: ProfileAssignment[];
  createdAt: string;
  updatedAt: string;
}

interface ProfileAssignment {
  deviceId: DeviceId;
  capabilityId: CapabilityId;
  /** Versioned, capability-specific payload; validate against its capability schema. */
  value: unknown;
}

type DiscoveryResult =
  | { status: "complete"; devices: PeripheralDevice[] }
  | { status: "partial"; devices: PeripheralDevice[]; warnings: string[] }
  | { status: "unavailable"; devices: PeripheralDevice[]; reason: string };
```

`unknown` is intentional at the generic profile boundary: capability-specific values must be parsed/validated by the matching capability implementation before use. Do not treat profile data as executable code.

## Device capabilities and operations

A device is not assumed to support every feature. The UI should render controls from the capabilities actually reported by the active source. Distinguish “not available,” “read-only,” “not yet implemented,” and “operation failed”; do not silently substitute a different behavior.

Future application API proposal (not the current `DeviceAdapter`; in particular, no discovery or write operation exists today):

```ts
interface DeviceService {
  discover(signal?: AbortSignal): Promise<DiscoveryResult>;
  getDevice(id: DeviceId): Promise<PeripheralDevice | undefined>;
  readCapability(deviceId: DeviceId, capabilityId: CapabilityId): Promise<unknown>;
  writeCapability(
    deviceId: DeviceId,
    capabilityId: CapabilityId,
    value: unknown,
  ): Promise<{ applied: boolean; message?: string }>;
  subscribe(listener: (devices: PeripheralDevice[]) => void): () => void;
}

interface ProfileRepository {
  list(): Promise<Profile[]>;
  get(id: ProfileId): Promise<Profile | undefined>;
  save(profile: Profile): Promise<void>;
  remove(id: ProfileId): Promise<void>;
}
```

If this proposal is adopted, a mock service should provide deterministic sample devices, capabilities, and failure cases, and UI code should depend on contracts rather than fixtures. Simulated discovery would be explicit and cancellable; refresh errors should preserve the last known view while showing a truthful status. These behaviors are not established by the current lookup-only adapter.

## Mock-first discovery

If discovery is added to the demo, use a mock service that can simulate connected/disconnected devices, varied capability sets, delayed discovery, and recoverable errors without accessing hardware. Mark all sample data conspicuously as simulated in the interface. Centralizing fixtures is a goal, not the current state. Do not present mock devices as detected hardware, and do not make compatibility promises based on names or category.

When a real adapter is considered, first require evidence for the exact model/revision, firmware, transport, OS/backend, and capability, including permissions, lifecycle, error handling, and tests. Begin with separately approved read-only discovery; a verified read is not a verified write. Unknown or ambiguous combinations must not enable writes. Capability-specific writes require separate verification, explicit target and confirmation, validation, and a documented recovery strategy. Firmware is a separate, later gate. See [integration strategy](integrations.md) for the staged roadmap; none of these hardware stages is implemented.

## Profiles

The future profile model above proposes named collections of capability-scoped settings, optionally associated with devices; it is not the shape of today's local demo workspace. If hardware application is later approved, treat it as a sequence of validated operations, not an assumed atomic transaction: report per-capability success/failure and preserve the previous state where possible. Never apply settings to a different device solely because its display name matches; use stable IDs plus an explicit compatibility/mapping decision. Handle missing devices and capabilities as partial application with an explanation. No profile application to hardware exists now.

The existing local workspace uses a versioned envelope and falls back to defaults for invalid or unsupported data; it has no migration system. Before evolving or relying on persistent user data, define and test versioned migrations and failure handling. Import/export, cloud sync, automatic switching, and cross-device portability are outside the initial architecture unless separately scoped.

## Safety and trust

- Require an explicit user action for configuration writes; discovery and viewing can be non-destructive.
- Validate capability IDs, payload schemas, ranges, and device state at the boundary. Reject unknown operations by default.
- Avoid firmware flashing, device resets, macros that execute arbitrary commands, and other high-impact operations in the MVP.
- Show which device and setting will change, provide clear errors, and do not claim success until the adapter confirms it.
- Treat device labels, profile imports, and bridge responses as untrusted data. Escape text in the UI and validate imported data.
- Do not store credentials or secrets in profiles or logs. Minimize diagnostic data and obtain consent before collecting/exporting it.

## Platform limits

Device access varies by OS, permissions, connection type, drivers, and vendor support. Browser-based UI code alone cannot promise access to arbitrary USB/Bluetooth devices. Future adapters may require native services, OS permissions, signing, or vendor SDKs, with different capabilities on Windows, macOS, and Linux. Represent platform restrictions and permission failures as explicit capability/status information; do not mask them as generic disconnection. Ship only integrations whose support and distribution requirements are understood. No specific device, protocol, platform coverage, or vendor API is promised by this proposal.

## Initial directory proposal

```text
src/
  app/                 app composition, routing, global providers
  features/
    devices/            device list/detail and capability UI
    profiles/           profile list, editor, and apply flow
  domain/
    devices.ts          device/capability types and invariants
    profiles.ts         profile types and validation contracts
  application/
    devices/            discovery/read/write use cases
    profiles/           profile repository and apply use cases
  infrastructure/
    mocks/              deterministic mock services and fixtures
    persistence/        future local profile repository
    bridge/             future typed native bridge client (not MVP hardware access)
  components/           shared presentational components
  styles/
  test/
docs/
  architecture.md
```

Keep dependency direction inward: UI and infrastructure implement/use application contracts; domain types do not import React, Vite, platform APIs, or vendor SDKs. This is a proposal, not a claim that the directories or integrations already exist.
