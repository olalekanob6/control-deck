# Keychron first-device integration checklist

**Read validated on one unit.** The owner approved the [specific test and access rule](keychron-linux.md). Only the reviewed version, build and wired configuration were tested.

This is an intake and review checklist, not authorization to access a device or a claim that an interface or capability exists. Record unknown values as `unknown`; do not infer them from a brand, related model or example fixture.

## Required target record

Complete one record per exact combination before planning a hardware integration:

- [x] **Requested model** — Keychron C3 Pro 8K, Spanish ISO (user confirmed).
- [ ] **Exact SKU** — unknown.
- [ ] **Hardware revision:** exact revision/variant and how it was identified: `unknown`.
- [x] **Firmware** — v1.1.1 2025-12-11-11:28:56 reported by the keyboard and checked against the official image.
- [x] **Operating system** — Omarchy 4.6.1 x86_64, kernel 7.3.6-17-omarchy, Electron 45.3.2.
- [x] **Transport** — Wired USB 3434:0531, bcdDevice 0111. Configuration interface 1, VIA protocol 12.
- [x] **Requested capabilities** — Metadata, permission check and conditional keymap read. A narrowly scoped permission change was separately authorized. No keyboard settings changed.
- [x] **Evidence** — [Linux test record, protocol sources and permission scope](keychron-linux.md).

## Permission and authorization gate

- [ ] Obtain the device owner's explicit authorization for the selected device and each proposed activity before any physical access; record scope, time, and who authorized it. Authorization to inspect is not authorization to write.
- [ ] Identify the minimum OS and application permissions needed for each activity and explain their purpose. A user consent grant and OS access permission are separate requirements.
- [ ] If authorization or permission is missing, denied, revoked or ambiguous, stop; do not bypass controls, escalate privileges, or access a different device. Provide a disconnect/revoke path.
- [ ] Obtain separate, explicit confirmation for each proposed write, with the exact device and change identified. Do not perform writes during startup, discovery or connection.

## Capability verification gate

- [ ] Establish an applicable interface and its permitted operations from authoritative documentation or controlled evidence; record its version, licensing constraints where relevant, prerequisites and limits. Do not assume a protocol or send guessed commands.
- [ ] Verify discovery, each read and each write independently for the exact model/revision, firmware, transport and OS/backend. Enumeration alone does not verify configuration support; a successful read does not verify a write.
- [ ] Define reproducible tests and safe failure cases, including denied permissions, ambiguous identity, unsupported operations and disconnection. Record date, build, results and evidence; use mocks for development until physical testing is separately authorized.
- [ ] For any later proposed write, verify value validation, failure handling and read-back where supported; document the recovery approach without promising rollback. Unknown or mismatched combinations must not enable writes.
- [ ] Treat firmware updates as a separate, higher-risk workflow requiring separate review, explicit authorization, verified eligibility and a documented recovery path. Do not update firmware as part of discovery or routine configuration.

## Exit criteria

Proceed only when the target record is complete, the relevant permissions and explicit authorization are established, and each intended capability has specific, reviewable evidence and safe-failure criteria. A future support claim requires controlled verification of that exact combination and capability; missing or inconclusive evidence leaves physical support **unknown / unverified**. Nothing in this checklist changes the compatibility matrix or establishes current hardware support.
