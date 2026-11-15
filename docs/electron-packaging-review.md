# Electron packaging review

## What was checked

The repository configures `npm run package:desktop` to build the web app and ask electron-builder for an unpacked directory (`--dir`). The prior review notes report that this command completed on Linux x64 and produced `release/linux-unpacked` for Electron 45.3.2, but that execution evidence was not reproduced during this documentation-only audit. Treat this as a reported Linux x64 unpacked target, not as a currently verified build result.

The prior review notes also report an ASAR listing containing `dist/index.html`, bundled JS/CSS assets, both named Electron files, `package.json`, and production dependency files for `react`, `react-dom`, and `scheduler`; the surrounding directory reportedly contained Electron runtime files. These contents were not independently rechecked in this audit. The app was not launched or functionally tested here. The installer/distribution command, signing, notarization, update flow, and publishing remain untested; nothing was published as part of this review.

## Packaging configuration

`package.json` defines:

- `npm run package:desktop`: builds the web app with TypeScript and Vite (`--base=./`), then invokes `electron-builder --dir` for an unpacked directory.
- `npm run dist:desktop`: runs the same web build and invokes `electron-builder` without `--dir`; it was not run in this review.
- App ID `com.controldeck.app`, product name `Control Deck`, output directory `release`, and `asar: true`. The Electron main entry is `electron/main.cjs`.
- File patterns `dist/**`, `electron/main.cjs`, `electron/security.cjs`, and `package.json`. The main process loads `dist/index.html` locally and imports `security.cjs`.

The existing Linux ASAR listing contained `dist/index.html` and bundled JS/CSS assets, both named Electron files, and `package.json`. It also contained production dependency files for `react`, `react-dom`, and `scheduler`; the file patterns are therefore not an exhaustive list of everything electron-builder puts into the archive. The surrounding unpacked directory also contained the Electron executable and runtime resources. Source files, tests, and development dependencies were not observed in the ASAR listing.

## Platform and release limitations

- The observed artifact is an unpacked Linux x86_64 directory, not evidence of a working installer or of successful execution. Linux display, sandbox, system-library, and installation behavior remain unverified.
- Windows and macOS packaging and runtime behavior were not tested. No platform-specific targets, icons, signing, or notarization settings are specified in the `build` configuration; platform prerequisites and release requirements need separate verification on the intended build hosts.
- The application is mock-only; packaging does not add device discovery, hardware access, or vendor integration.
- To reproduce the intended unpacked build after restoring dependencies, run `npm ci` followed by `npm run package:desktop`. Inspect the resulting output and launch it on the target platform before treating it as validated. `npm run dist:desktop` is a separate, untested distribution path.
