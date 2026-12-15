# Community HID++ reuse: go/no-go gate

**Decision: NO-GO for reuse, hardware access, device writes, or support claims at this time.** This checklist governs a future proposal to reuse components from a community HID++ implementation such as OpenGHub. It is not a hardware test, vendor endorsement, or statement that Control Deck supports any Logitech device. The [separate G502 HERO read](linux-name-lookup.md) used an original implementation. It does not authorize community code reuse or additional hardware tests.

A proposal may advance only when every gate below is documented and independently reviewed. A pass permits further scoped implementation review; it does not itself establish support.

## Required gates

1. **Exact target and operation** — Identify the exact model, hardware revision, firmware version (or justified verified range), transport, OS/version, backend/version, and each individual capability. Treat every combination and each read/write operation separately. Unknown or mismatched identity means **no-go**; do not generalize from a related model, fixture, receiver, or protocol example.
2. **Reuse and security review** — Independently review the specific proposed code/components, provenance, dependencies, assets, license obligations, notices and attribution before copying or linking anything. Separately review attack surface, privileged boundaries, data handling, failure modes and recovery. A repository-wide license label is not blanket clearance; a community implementation is not vendor support.
3. **Permissions and consent** — Document the least privilege required for this exact operation and platform, why it is necessary, what data/device access it grants, and how denial and revocation stop the operation. No broad or elevated access by default. Require explicit, informed user opt-in for the exact device and action; a permission grant or connection is not consent to change settings. Never write during discovery, selection, connection, reconnect, startup, or profile load.
4. **Read/write separation** — Define and authorize reads and writes independently. Read-only evidence or enumeration never authorizes writes. For each proposed write, document its semantics, allowed values, impact, reversibility, persistence and verified recovery limits. Require fresh confirmation, exact-target revalidation, validation at execution, and honest result reporting (including **outcome unknown**); read-back is evidence only when its path is verified. Firmware/update operations are excluded and require a separate review and opt-in workflow.
5. **Test evidence** — Provide dated, repeatable evidence on controlled hardware for the exact target tuple and operation, including test build/backend, permission state, procedure, results, read-back where applicable, and negative/failure cases (unsupported target/value, denial/revocation, device swap, disconnect, timeout, interruption and recovery). Distinguish observed results from vendor documentation and community claims. No guessed commands or untested recovery promises.
6. **Release and claim review** — Record the approved exact tuple, allowed operations, limitations, evidence links and reviewers in the compatibility record. Re-review on relevant device, firmware, OS, backend or dependency changes; stale or incomplete evidence returns the entry to **no-go**. Do not claim compatibility, support, or vendor endorsement beyond the evidence.

## Outcome

- **GO to scoped implementation review only** when every gate is satisfied and reviewers explicitly approve the bounded proposal.
- **NO-GO** if any identity, permission, provenance/license, security, operation, recovery, opt-in, or test evidence is missing or ambiguous. Keep the capability disabled and the support claim absent.

Related: [capability boundaries](logitech-capability-boundaries.md), [security review](logitech-security-review.md), and [compatibility matrix](compatibility-matrix.md).
