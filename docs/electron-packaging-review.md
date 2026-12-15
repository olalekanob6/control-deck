# Electron packaging review

## What was checked

On 2026-12-15, `npm run package:desktop` produced `release/linux-unpacked/control-deck` and `resources/app.asar` on Linux x64 with Electron 45.3.2. The [runtime test](../qa/packaged.mjs) launched the packaged executable under Playwright with a temporary profile and the Chromium sandbox enabled. It found the device hub in the packaged `dist/index.html`, observed one window and confirmed process exit code 0 after closing it.

The renderer had no global `require` or `process`. A notification permission request was denied. A popup returned null. A loopback navigation to a different origin and a data URL download triggered prevented Electron events. The page stayed on the packaged URL. These probes exclude physical device APIs, other origins and protocols, installers, signatures and automatic updates.

The packaged test also exercises mocked USB, keyboard, DPI and apply replies, rejects all four invocations without their button clicks, saves a local DPI choice and reloads. The choice persists and the temporary matches disappear. The runtime check also decodes both local G502 WebP views at 1800 × 1260. The production CSP is present. See the [lookup boundary](linux-name-lookup.md).

## Packaging configuration

`package.json` defines:

- `npm run package:desktop`: builds the web app with TypeScript and Vite (`--base=./`), then invokes `electron-builder --dir` for an unpacked directory.
- `npm run dist:desktop`: runs the same web build and invokes `electron-builder` without `--dir`; it was not run in this review.
- App ID `com.controldeck.app`, product name `Control Deck`, output directory `release`, and `asar: true`. The Electron main entry is `electron/main.cjs`.
- File patterns `dist/**`, `electron/main.cjs`, `electron/security.cjs`, `electron/preload.cjs`, `electron/lookup.cjs`, `electron/dpi.cjs`, `electron/keychron.cjs`, `electron/hid.cjs`, `electron/apply.cjs`, `electron/settings.cjs`, `electron/iso.json`, `electron/ratbag.py` and `package.json`. The main process loads `dist/index.html` locally and imports `security.cjs`.

The existing Linux ASAR listing contained `dist/index.html` and bundled JS/CSS assets, the eleven Electron runtime files, and `package.json`. It also contained production dependency files for `react`, `react-dom`, and `scheduler`; the file patterns are therefore not an exhaustive list of everything electron-builder puts into the archive. The surrounding unpacked directory also contained the Electron executable and runtime resources. Test files and development dependencies were not observed in the ASAR listing.

## Platform and release limitations

- The runtime check covers one Linux x86_64 graphical environment and the unpacked directory. Installation and other Linux configurations remain unverified.
- Windows and macOS packaging and runtime behavior were not tested. No platform-specific targets, icons, signing, or notarization settings are specified in the `build` configuration; platform prerequisites and release requirements need separate verification on the intended build hosts.
- The [manual hardware record](linux-name-lookup.md) covers a separate limited observation. The automated test replaces all three device handlers.
- To reproduce the intended unpacked build after restoring dependencies, run `npm ci` followed by `npm run package:desktop`. Run `npm run test:packaged` in a Linux x64 graphical session to repeat the checks above. `npm run dist:desktop` is a separate, untested distribution path.
