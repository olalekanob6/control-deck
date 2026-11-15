# Electron threat model

## Scope and trust boundaries

This assessment covers the repository's current mock-first Electron shell and bundled renderer, not a released binary or a security audit. `electron/main.cjs` loads `dist/index.html` using `loadFile`, applies the session controls to `session.defaultSession` inside `app.whenReady()` before creating a window, and attaches web-contents controls to that window. The window options omit a `preload` property (there is no preload script). The renderer handles user-entered workspace data, which can persist in `localStorage` (`src/adapters/workspaceStorage.ts`). Main-process code, packaged application assets, dependencies, and the local operating system are trusted by this design; renderer content and its stored input should not be treated as trusted. See [local workspace privacy](local-workspace-privacy.md) for storage and recovery limits.

Relevant threats include malicious or compromised renderer content, unwanted navigation or popups, permission or device access, unintended downloads, exposure or loss of local workspace data, and tampering with dependencies or distributed artifacts. A local attacker with access to the user's profile, application files, or OS is not contained by the renderer sandbox. The mock UI is not a hardware integration; the current architecture describes no physical-device discovery, hardware writes, or firmware operations ([architecture](architecture.md)).

## Controls observed in source

These are implementation observations, not proof of end-to-end enforcement by Electron on every platform:

| Boundary | Observed control | Evidence and limit |
| --- | --- | --- |
| Renderer / main process | Window options enable `contextIsolation` and `sandbox`, disable `nodeIntegration` and `webviewTag`, and specify no preload. | `electron/security.cjs` `createWindowOptions`; the main process uses these options. No application preload or IPC bridge is present in the inspected Electron files. Isolation does not make compromised renderer data trustworthy. |
| Session / permissions | Default-session permission checks, requests, and device permission handler return denial; download events are prevented. | `secureSession` in `electron/security.cjs`, called in `electron/main.cjs`. These handlers are not a general network firewall and should not be assumed to cover every possible future API or session. |
| Window / navigation | New-window requests are denied; handlers prevent `will-navigate`, `will-frame-navigate`, `will-redirect`, and `will-attach-webview`. | `secureWebContents` in `electron/security.cjs`. These event handlers were exercised with stubs; comprehensive runtime behavior was not tested. |
| Packaging | Builder configuration includes the built renderer, the two Electron source files and `package.json`, with `asar` enabled. | `package.json` `build.files` and `build.asar`. An ASAR archive is packaging, not proof of integrity, authenticity, encryption, or safe dependencies. |

## Verification performed

`npm run test:desktop` invokes `node --test electron/security-check.cjs`. The final run returned **3 passed, 0 failed**. These tests exercise window options and permission, download, popup, and navigation callbacks using JavaScript stubs, not a running Electron instance. An earlier run failed because the implementation lacked the expected `will-frame-navigate` handler; the implementation and the focused tests were subsequently aligned, then the final run passed.

No live Electron attack simulation, cross-platform navigation/permission test, dependency audit, signing/notarization check, or penetration test was performed for this document. A Linux unpacked package command completed separately, but it does not prove runtime security or other platform builds. In particular, passing stub tests should not be presented as proof that the desktop application is secure. `README.md` documents the desktop scripts defined in `package.json`.

## Residual risks and follow-up

- **Renderer compromise and network exposure:** `index.html` contains no Content Security Policy and the inspected shell does not install one. Navigation and permission handlers are not an outbound request policy. Malicious renderer code or a compromised dependency could potentially access renderer-visible workspace data or make network requests; no comprehensive network-denial guarantee was verified. Evaluate a restrictive CSP against the actual built app and test it in Electron.
- **Navigation gaps:** Test top-level, frame, redirect, popup, and webview behavior in a running Electron build. Do not claim all navigation paths are blocked on the basis of stub tests; programmatic loads and same-document navigation are not comprehensively constrained by these event handlers.
- **Local data:** Workspace text is stored in browser `localStorage`; it may be accessible to someone with access to the local profile or device, and storage can fail or be cleared. Do not store secrets there. No application-level encryption, backup, or recovery guarantee is established; see [local workspace privacy](local-workspace-privacy.md).
- **Supply chain and distribution:** A compromised source tree, dependency, build environment, or executable can bypass renderer-side protections. The inspected packaging configuration alone does not establish signed, notarized, reproducible, or verified distribution. Review dependencies, artifact provenance, platform signing, update mechanisms, and release verification before distribution; none is verified here.
- **Future native capabilities:** The current deny-by-default setup and lack of an application bridge do not authorize future hardware access. Any preload, IPC, new session, external URL handling, or device integration changes the boundary and needs explicit authorization, narrow validated operations, and runtime security tests. Follow the staged hardware gates in [integration strategy](integrations.md).

Reassess these claims whenever Electron, its configuration, renderer content, packaging, or native integrations change. This document records the inspected state and the test result above, not an ongoing security certification.
