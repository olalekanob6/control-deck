# Electron threat model

## Scope and trust boundaries

This assessment covers the repository's current mock-first Electron shell and bundled renderer, not a released binary or a security audit. `electron/main.cjs` loads `dist/index.html` using `loadFile`, applies the session controls to `session.defaultSession` inside `app.whenReady()` before creating a window, and attaches web-contents controls to that window. On Linux, a sandboxed preload exposes [manual USB inspection, keyboard verification and DPI reads](linux-name-lookup.md) and [manual device changes and macros](linux-apply.md). Other platforms omit the preload. The renderer handles user-entered workspace data, which can persist in `localStorage` (`src/adapters/workspaceStorage.ts`). Main-process code, packaged application assets, dependencies, and the local operating system are trusted by this design; renderer content and its stored input should not be treated as trusted. See [local workspace privacy](local-workspace-privacy.md) for storage and recovery limits.

Relevant threats include malicious or compromised renderer content, unwanted navigation or popups, permission or device access, unintended downloads, exposure or loss of local workspace data, and tampering with dependencies or distributed artifacts. A local attacker with access to the user's profile, application files, or OS is not contained by the renderer sandbox. The DPI and keyboard readers send request reports through read/write hidraw descriptors. The [Keychron udev rule](keychron-linux.md) grants the active local session access to the configuration interface. Other apps could use that access to change settings. Chromium permission handlers do not govern this main-process code. The app cannot change settings or flash firmware.

## Controls observed in source

These are implementation observations, not proof of end-to-end enforcement by Electron on every platform:

| Boundary | Observed control | Evidence and limit |
| --- | --- | --- |
| Renderer / main process | Window options enable `contextIsolation` and `sandbox`, disable `nodeIntegration` and `webviewTag`, and load a dedicated Linux preload. | `electron/security.cjs` `createWindowOptions`; the main process uses these options. Only apply accepts a typed request. Main validates a closed set of operations. The main process validates the window, frame and exact bundled URL. Isolation does not make compromised renderer data trustworthy. |
| Session / permissions | Default-session permission checks, requests, and device permission handler return denial; download events are prevented. | `secureSession` in `electron/security.cjs`, called in `electron/main.cjs`. These handlers are not a general network firewall and should not be assumed to cover every possible future API or session. |
| Window / navigation | New-window requests are denied; handlers prevent `will-navigate`, `will-frame-navigate`, `will-redirect`, and `will-attach-webview`. | `secureWebContents` in `electron/security.cjs`. These event handlers were exercised with stubs; comprehensive runtime behavior was not tested. |
| Packaging | Builder configuration includes the built renderer, eleven Electron runtime files and `package.json`, with `asar` enabled. | `package.json` `build.files` and `build.asar`. An ASAR archive is packaging, not proof of integrity, authenticity, encryption, or safe dependencies. |

## Verification performed

`npm run test:desktop` runs simulated checks across the Electron modules and the Python ratbag adapter. They cover sender validation, window restrictions, exact descriptors, permission failures, stale device nodes, allowed reports, malformed replies and timeouts.

The separate [packaged Linux runtime check](electron-packaging-review.md) exercised a popup, top-level navigation, notification permission and download, and checked for two Node globals. It provides no evidence about physical device permissions, cross-platform behavior, dependency integrity or signing. In particular, passing stub tests should not be presented as proof that the desktop application is secure. `README.md` documents the desktop scripts defined in `package.json`.

## Residual risks and follow-up

- **Renderer compromise and network exposure** — The production build adds a Content Security Policy with local scripts, same-origin images for the bundled mouse renders, inline style support and `connect-src 'none'`. The packaged test checks policy presence. This does not constitute a network audit. The development server is outside that policy.
- **Navigation gaps:** Extend the packaged tests to cover subframes, redirects and webview attachment. Do not claim all navigation paths are blocked on the basis of stub tests; programmatic loads and same-document navigation are not comprehensively constrained by these event handlers.
- **Local data:** Workspace text is stored in browser `localStorage`; it may be accessible to someone with access to the local profile or device, and storage can fail or be cleared. Do not store secrets there. No application-level encryption, backup, or recovery guarantee is established; see [local workspace privacy](local-workspace-privacy.md).
- **Supply chain and distribution:** A compromised source tree, dependency, build environment, or executable can bypass renderer-side protections. The inspected packaging configuration alone does not establish signed, notarized, reproducible, or verified distribution. Review dependencies, artifact provenance, platform signing, update mechanisms, and release verification before distribution; none is verified here.
- **USB and DPI** — A trusted click can invoke only its corresponding fixed method. A compromised renderer can disguise that button. USB descriptors can be spoofed. Main rechecks the unique target and character device before sending requests. These checks reduce accidental selection and cannot authenticate hardware.
- **Device writes and host input** — Main reviews current values and prompts with cancel as default. A compromised renderer can request an allowed operation on a trusted click. Check the native dialog. The D-Bus service and local Python installation are trusted. Service state can be stale and other clients can race a commit. Macro text goes to wtype via stdin. A focus change could deliver input to the wrong window. No delivery acknowledgement or automatic rollback exists.
- **Future native capabilities** — A manual read does not authorize further access. Any preload, IPC, new session, external URL handling, or device integration changes the boundary and needs explicit authorization, narrow validated operations, and runtime security tests. Follow the staged hardware gates in [integration strategy](integrations.md).

Reassess these claims whenever Electron, its configuration, renderer content, packaging, or native integrations change. This document records the inspected state and the test result above, not an ongoing security certification.
