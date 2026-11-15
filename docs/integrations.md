# Compatibility and integration strategy

## Scope and compatibility model

This control deck should treat compatibility as a set of verified combinations—not as a single “supported brand” claim. Support can differ by **device model**, **transport** (for example USB HID, Bluetooth LE, or a vendor service), **firmware version**, and **capability** (enumeration, telemetry, lighting, keymaps, macros, or other settings). Two devices from the same manufacturer may expose different protocols, and one device may expose different capabilities over different transports or firmware revisions.

Represent support as an explicit matrix keyed at least by model/revision, transport, firmware range, operating system/backend, and capability. Each cell should carry a status such as `verified`, `experimental`, `read-only`, or `unsupported`, plus evidence, constraints, and a test date/build. Do not infer support for one model from another model’s success. Unknown combinations remain unknown; they must not silently fall back to potentially unsafe writes.

## Evidence: documented versus assumed

Keep a clear boundary between:

- **Documented interfaces:** vendor-published SDKs, protocols, APIs, or device documentation, with the relevant version and licensing constraints recorded.
- **Open standards:** publicly specified protocols with interoperable implementations and documented behavior, used only when the device actually exposes them.
- **Observed but undocumented behavior:** behavior confirmed on specific hardware and firmware by controlled testing. Record exact device identity, firmware, transport, test procedure, and limits. Treat this as fragile and potentially changing.
- **Assumptions and hypotheses:** inferred from product-family similarities, UI behavior, packet shapes, names, or community reports. These are not support claims and must never enable write operations.

Do not present a reverse-engineered or inferred interface as a vendor-supported API. Do not copy proprietary code or UI from Logitech G HUB or Keychron Launcher. The product can combine workflow ideas while implementing its own interface and relying on independently validated integrations. Vendor-specific APIs, permissions, and device behavior must be verified for each proposed integration before implementation is described as supported.

## Prefer open standards where available

Prefer standards-based paths when they are supported by the exact device and offer the required capability. Examples to evaluate include USB HID for input/report access, Bluetooth LE GATT services, and standard lighting or configuration interfaces where applicable. Use established operating-system device APIs and mature, maintained libraries rather than implementing transport stacks unnecessarily.

A standard transport does not imply a standard configuration protocol: a device can use HID for normal input while keeping configuration in a private feature report or vendor service. Identify the actual report descriptors, service/characteristic definitions, access rules, and operation semantics before claiming compatibility. Where the vendor provides a documented SDK or API, evaluate it alongside open options, including its platform coverage, redistribution terms, and maintenance risks. Avoid undocumented vendor endpoints unless the specific behavior has been verified and its limitations are explicit.

## Safe discovery, permissions, and firmware

### Discovery

- Begin with passive enumeration and metadata: model identifiers, interface descriptors, advertised services, and firmware/version information when safely available.
- Do not send guessed commands, probe arbitrary endpoints, or use a write-capable handshake as “discovery.” Keep discovery bounded, rate-limited, and attributable to a selected device.
- Make device identity and the evidence behind a match visible. If identification is ambiguous, expose the device as unknown/read-only rather than selecting a nearby protocol by resemblance.
- Provide a mock backend so UI and workflows can be developed and tested without hardware.

### Permissions and user control

- Request only the operating-system permissions needed for the chosen transport and capability. Explain why access is needed and which device will be affected.
- Separate read and write permissions in both the adapter API and user experience. Make writes opt-in, explicit, and scoped to the selected device; do not silently write during connection, discovery, or app startup.
- Follow platform permission and device-access policies. Handle permission denial without bypasses or privilege escalation, and provide a clear disconnect/revoke path.
- Never collect device data unrelated to the feature, and avoid retaining identifiers or telemetry unless necessary and disclosed.

### Firmware and recovery

- Do not update, downgrade, unlock, or modify firmware as part of routine discovery or configuration.
- If a future, verified vendor-supported updater is considered, make it a separate, explicit workflow with exact model/firmware eligibility checks, power and connection guidance, user confirmation, integrity/authenticity validation using vendor-supported mechanisms, and a documented recovery path. Do not imply that recovery is guaranteed.
- Keep ordinary configuration writes distinct from firmware operations. Protect against interrupted writes where the protocol permits, and never invent rollback or safety guarantees that the device does not provide.

## Staged adapter roadmap

### Stage 1 — Mock adapter

Define a transport-neutral capability interface and implement a deterministic mock device. Exercise connection states, device selection, capability reporting, permission failures, errors, and UI flows with no hardware access. Establish tests for validation, cancellation, and the rule that unsupported capabilities cannot be invoked.

### Stage 2 — Read-only discovery

Add platform-specific discovery adapters that enumerate devices and read safe metadata only. Use standards-based enumeration where applicable and documented APIs when available. Validate against a small, explicitly identified device/firmware/transport matrix. Preserve unknown fields and report unsupported or ambiguous identities honestly. No configuration writes, firmware operations, or guessed protocol commands are allowed at this stage.

### Stage 3 — Capability-specific verification

For each proposed capability, gather authoritative documentation or controlled evidence on the exact model, transport, firmware, and platform. Record the command/report semantics, permission requirements, failure modes, and limits. Add automated tests with mocks and, where feasible, hardware-in-the-loop tests. A verified read-only capability does not validate a write capability.

### Stage 4 — Limited writes only after verification

Enable a narrowly scoped write adapter only after the API/device matrix has been reviewed and the specific write path has been verified on supported combinations. Start with reversible, low-risk settings; validate values before transmission, require user confirmation, read back state when supported, and surface partial failure clearly. Gate writes per capability and per matrix entry; unknown or mismatched firmware remains read-only. Expand only after repeatable tests and a documented recovery strategy.

### Stage 5 — Ongoing compatibility maintenance

Track vendor/API and firmware changes, regression-test supported matrix entries, and reclassify entries when evidence becomes stale or behavior changes. Version adapters independently, keep integrations isolated so one vendor change cannot destabilize others, and publish precise compatibility notes rather than broad brand-level promises.

## Logitech feasibility and hardware gate

The Logitech assessment is documented in the [G HUB feasibility review](logitech-feasibility.md), with an [independent evidence review](logitech-evidence-review.md), [capability boundaries](logitech-capability-boundaries.md), and [security review](logitech-security-review.md). This revises the previous assessment: OpenGHub indicates a possible community/open-source HID++ route on Linux for verified devices, but it is not vendor-supported and does not establish Control Deck compatibility. The [Logitech integration compatibility gate](qa-checklist.md#logitech-integration-compatibility-gate-not-yet-verified) defines evidence required before any support claim. Until the exact model/OS/protocol/permissions and proposed writes are verified, real integration remains unsupported.

Before implementing a hardware adapter or making any compatibility claim, require a verified, exact target record with **model and hardware revision, firmware version, transport, operating system (and backend where applicable), and the specific capability**. Record the authoritative documentation or controlled verification for that exact combination, including permissions and limits. If any required identity or capability evidence is missing, treat the combination as unknown and do not implement or claim compatibility. A verified result for one combination does not transfer to another.

## Acceptance criteria for a support claim

A capability may be labeled supported only when its matrix entry identifies the model/revision, transport, firmware range, platform/backend, and capability; its source of truth is labeled documented, standard-based, or observed; permission and failure behavior are understood; and tests cover both success and safe failure. Otherwise label it experimental, read-only, or unknown as appropriate. No write claim may rely solely on a neighboring model, a shared brand, or an assumed protocol.