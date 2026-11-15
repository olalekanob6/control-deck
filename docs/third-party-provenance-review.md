# Third-party provenance and reuse review

Review date: 2026-11-15. This is an engineering provenance review, not legal advice or a license clearance. It is a bounded review of the official sources linked below and relevant workspace files, not an exhaustive search or a file-by-file audit.

## Finding: separate works, separate permissions

| Material | Primary evidence | What it establishes and does not establish |
| --- | --- | --- |
| Keychron Launcher web application | Keychron's guide describes Launcher as its browser-based app and describes WebHID and configuration features.[2] | Vendor product documentation is not a source-code license, an API grant, or evidence of Control Deck integration. In the reviewed Keychron organization listing, no repository was identified as the Launcher web app itself.[5] That limited search does **not** prove a source repository or license does not exist elsewhere. Web-app source, bundled code, UI, service, and assets remain unverified for reuse; do not copy or redistribute them on the basis of the firmware license. |
| Launcher-related firmware | Keychron's public ZMK fork contains `app/src/launcher/launcher.c` at commit `7f8d16732a3782e237915bff30a1f67de09268b7`; it is a firmware source file, not the web application's source.[3] The root license at that commit is MIT and requires inclusion of the copyright and permission notice in copies or substantial portions, and disclaims warranty.[4] | The repository-level license is not a completed file-by-file, history, submodule, dependency, or asset audit; check exact files, notices and provenance before any proposed reuse. It does not grant rights in the web app or other repositories. Other Keychron firmware projects must be reviewed separately; the organization lists a QMK fork separately from ZMK.[5] |
| Firmware binaries and updates | Keychron's Launcher guide describes firmware updates as a feature of its product.[2] | A firmware update feature does not grant redistribution or flashing rights for firmware images. No image license, exact device compatibility, integrity scheme or recovery procedure was reviewed here. Do not bundle firmware or implement a flashing flow on this evidence. |
| Brands, names, images and UI assets | Keychron's terms address its and its licensors' intellectual property; Logitech publishes distinct trademark guidelines.[6][11] | A code license is not a blanket permission to use logos, photographs, product artwork, screenshots, UI layouts or trademarks. Assess each asset's origin and permission separately; do not imply affiliation, sponsorship or certification. Use original assets and interface expression, and seek appropriate permission before reuse. |

## Workspace boundary

`README.md` describes the current web and Electron interfaces as mock-only, with no hardware access. `src/components/DeviceHub.tsx` contains example Keychron and Logitech model names; these are demo identifiers, not claims of compatibility or endorsement. The existing `docs/integrations.md` calls for original UI expression and separately verified vendor integrations. This review does not validate any device, protocol, firmware, OS, transport, read or write operation, and does not modify the compatibility matrix.

## Reuse gate

1. Identify the exact upstream work, author/rightsholder, immutable version and individual files; collect its applicable license, notices and dependency licenses. A repository's root license alone is not a blanket clearance for unrelated works.
2. Document intended use and distribution, preserve required notices, and review license compatibility and any other applicable terms with the project owner or counsel before importing code or assets. Keychron's service terms include restrictions that warrant separate review for the particular intended interaction; this document does not determine their applicability or enforceability.[6]
3. Use independently developed interface designs and properly sourced or original assets. Descriptive references to product names should not suggest an official relationship. No proprietary code or vendor assets are incorporated by this review.
4. Treat any future device integration as a separate engineering and permissions decision: obtain model/revision-, firmware-, transport-, OS/backend- and capability-specific evidence; keep unknowns unclaimed and do not enable writes or firmware updates without the project's separate safety and validation gates.

## Scope and follow-up

The reviewed public listing and linked documents do not establish the Launcher web app's source availability or licensing, terms for all vendor assets, or rights to any firmware image. A future reuse proposal should locate the exact authoritative grant or seek written permission, retain its evidence, and perform the relevant legal and dependency review. This review does not assert that every possible use is prohibited or that an unlocated license does not exist.
## Sources

[2] https://www.keychron.com/blogs/news/keychron-launcher-guide
[3] https://github.com/Keychron/zmk/blob/7f8d16732a3782e237915bff30a1f67de09268b7/app/src/launcher/launcher.c
[4] https://github.com/Keychron/zmk/blob/7f8d16732a3782e237915bff30a1f67de09268b7/LICENSE
[5] https://github.com/keychron
[6] https://www.keychron.com/policies/terms-of-service
[11] https://www.logitech.com/en-us/tos/trademark-guidelines
