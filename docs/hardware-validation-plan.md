# Hardware validation plan — future exact Keychron target

**Status: planning only; no hardware access performed.** This plan does not establish support for any Keychron model, firmware, transport, operating system, or Control Deck capability. The exact target has not been provided. Record unknowns as `unknown`; never infer device behavior from a product family, demo fixture, related model, standard, or successful enumeration. This document does not authorize physical access or writes.

Scope is a future, exact Keychron model and one explicitly selected host/transport combination. Do not test or claim any other target or environment under this plan.

## 1. Prerequisites and authorization

Before scheduling physical validation, complete and review the target record below. If any required field is unknown, stop before device access and use mocks or documentation review only.

| Field | Required value and evidence |
|---|---|
| Product | Exact commercial model, SKU/model identifier, region/variant; how identified |
| Hardware | Revision, board/PCB variant if documented; identification source |
| Firmware | Exact installed version/build and how read/confirmed; applicable vendor release notes |
| Connection | One intended mode (wired USB or a specifically documented wireless mode); exact interface/transport evidence. Do not infer that input support means configuration support. |
| Host | Exact OS edition/version/build, architecture, relevant runtime/backend/driver and version |
| Control Deck | App build/commit, adapter/backend version, dependencies and configuration |
| Operation | One named operation at a time: identity/discovery, a particular read, a particular setting write, or firmware action (firmware actions are excluded from this plan) |
| Evidence | Applicable model/revision-specific vendor documentation or other clearly labeled source; title/version/date/location and relevant sections; known limitations/conflicts |
| Test ownership | Device owner, authorized tester, reviewer, test date/window and explicit scope of permission |

Obtain explicit authorization from the device owner for the named device, host, connection mode, and each activity. Permission to inspect or read is not permission to write. Confirm any OS/application permission separately, explain why it is needed, request the minimum scope, and do not bypass denial or elevate privileges unnecessarily. Use a dedicated test device where possible; do not use a device carrying irreplaceable settings or data. Agree on stop conditions and a disconnect/revoke procedure. No permission, ambiguous identity, conflicting evidence, unexpected prompt, or authorization withdrawal means stop.

Before each test, inspect the device and host setup, ensure stable power/connection, close competing vendor utilities that could alter state, and record initial device settings using an approved method. Do not collect keystrokes, pairing secrets, unrelated identifiers, or personal data. Redact identifiers from shared records where they are not necessary.

## 2. Test boundaries and safety classes

Use the following classification in the test record:

- **Read-only:** observe documented identity/interface metadata, or perform a specifically documented read that does not change device state. Even discovery may require permissions; obtain them first. Do not send guessed commands or treat enumeration as configuration support.
- **Write:** any action that changes configuration, persistent state, lighting, mappings, macros, profiles, calibration, or other device data. It is disabled by default and requires its own opt-in gate below.
- **Firmware:** flashing, updating, downgrading, bootloader entry, or recovery. **Out of scope** here; requires a separate risk, authorization, eligibility, and recovery review.

Development and negative/fault tests should use mocks first. A mock validates application behavior only, never device compatibility. Never test malformed or exploratory protocol payloads on hardware. Never run a write during app startup, device discovery, connection establishment, or an unrelated test.

## 3. Read-only validation sequence (no writes)

Proceed in order, recording pass/fail/not tested and evidence for each step. Stop on any mismatch or unexpected state; do not continue by trying alternate interfaces or guessed commands.

1. **Preflight review:** confirm the complete target record, device-owner authorization, applicable documentation, test procedure, permission scope, stop conditions, and reviewer approval. Confirm no firmware operation is planned.
2. **Baseline:** record date/time, app build, OS/build/architecture, backend and dependency versions, exact model/revision/firmware evidence, selected connection mode, initial relevant settings, and the source/method for each value. Mark unavailable values unknown rather than probing.
3. **Permission handling:** request only documented, necessary access. Verify that denial or revocation stops the operation cleanly without bypass, hidden retries, or state change. This can be tested with a mock before any physical test.
4. **Identity observation:** only observe documented, non-mutating identity/interface data through the approved OS path. Compare it to the intended target; identifiers alone do not prove model, capability, or authorization. If identification is ambiguous or inconsistent, disconnect and stop.
5. **Documented read:** only if a read interface and exact read operation are established by applicable evidence, perform that single read. Record request category (not sensitive payloads), response/result, errors, timing, and whether the device state remained unchanged. Do not infer write support from a successful read.
6. **Safe failure checks:** exercise unsupported target, permission denial, timeout, disconnect, and malformed application input in mocks. On hardware, test only naturally occurring safe conditions explicitly approved in advance; do not induce disconnect/power loss if it could affect device state.
7. **Review:** independently review the record and evidence. Any unknown, mismatch, unexplained output, state change, or undocumented behavior is a failed gate; preserve the device state, stop testing, and escalate for review.

A discovery-only result supports only the statement that the documented identity/interface observation succeeded for this exact tuple. It does not establish configuration reads, writes, persistence, or support on another OS, firmware, revision, or transport.

## 4. Separate opt-in gate for each configuration write

No write is allowed unless every item below is affirmatively completed for that exact operation. Each distinct setting or write pathway needs a separate gate and explicit confirmation; broad authorization such as “test configuration” is insufficient.

- [ ] Applicable, model/revision/firmware/transport-specific documentation establishes the write interface, operation semantics, value bounds, persistence behavior, and error behavior. No guessed or reverse-engineered command is permitted under this plan.
- [ ] A named reviewer has approved a concise risk assessment and exact test procedure. Identify possible side effects, data loss, recovery limitations, and what evidence would stop the test.
- [ ] Device owner explicitly opts in to the exact device, setting, original value, proposed test value, host, time window, and operation. Record consent; read permission does not count.
- [ ] The original state is recorded and a documented, feasible restoration method is confirmed before changing anything. If reliable restoration cannot be established, do not write.
- [ ] Value validation, allowlisted operation, target identity binding, and application-level confirmation are tested with mocks. No implicit/default writes, bulk changes, retries with altered values, or writes on reconnect.
- [ ] The operator verifies the exact target immediately before the single write, performs only the approved change, records the result, and reads back the setting through a documented method where supported.
- [ ] Restore the original state if approved and feasible; verify restoration using a documented read. If the write or restoration behaves unexpectedly, stop further operations, preserve evidence, and notify the owner/reviewer. Do not promise rollback where the interface does not guarantee it.
- [ ] Record outcome and limitations; obtain reviewer sign-off before any compatibility or support claim is changed.

If any gate is unchecked, denied, or uncertain: **no write**. Firmware updating remains excluded even if a configuration write gate passes.

## 5. Evidence record and exact version capture

Create one record per exact target tuple and operation. Use these fields; capture values exactly as reported, preserve source/version strings verbatim, and use `unknown` when unavailable. Do not normalize or infer identifiers.

```text
Validation ID:
Date/time and timezone:
Tester / reviewer:
Device owner authorization reference and scope:
Exact Keychron commercial model:
SKU / model identifier and source:
Hardware revision / variant and source:
Firmware version/build and source/method:
Connection mode / transport:
Relevant interface details and source (only documented/observed):
Host OS name/edition:
OS version/build:
Architecture:
Backend/runtime/driver name and exact version:
Control Deck commit/build:
Adapter/dependency versions:
Operation and safety class (read-only / write):
Vendor documentation title, revision/version, date, location, applicable section:
Other evidence source and evidence status (official / observation / third-party):
Permissions requested, rationale, granted/denied/revoked:
Pre-test state and capture method:
Procedure and exact steps:
Result (pass / fail / not tested) and observed errors:
Post-test state / read-back evidence:
Data collected and redactions:
Stop conditions encountered and disposition:
Limitations / unresolved unknowns:
Owner confirmation (for write, exact opt-in):
Reviewer decision and date:
```

Store evidence in the approved project location with access limited to people who need it. Do not include secrets, raw keystrokes, pairing credentials, or unnecessary personal data. Keep source materials and observed results distinguishable; a third-party report is not vendor confirmation.

## 6. Acceptance and claim limits

A result is valid only for the exact model/revision, firmware, transport, OS/build, backend version, app build, and operation recorded. Mark each operation independently as **pass**, **fail**, or **not tested**. Do not generalize across a product family or from one operation to another. Discovery is not a read; a read is not a write; a successful write is not proof of persistence or safe recovery. Keep untested combinations **unknown / unverified** and do not enable writes for them.

This plan has no completed physical-device tests. It does not modify the compatibility matrix, authorize hardware access, or constitute a Control Deck support claim. Firmware operations require a separate plan and approval.