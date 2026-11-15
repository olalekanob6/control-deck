# Control Deck

Control Deck is a mock-first peripheral configuration studio with an original dark UI. It provides workflows for a device hub, workspace profiles, key mapping, and macros.

## Prerequisites

- Node.js 22 or newer and npm.
- For desktop packaging, install the prerequisites required by Electron for your operating system (including native build tools if prompted by dependencies).

## Web development

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To create and preview a production web build, run:

```sh
npm run build
npm run preview
```

## Electron desktop development and packaging

The project includes an Electron shell. Run it locally with:

```sh
npm run dev:desktop
```

`npm run start:desktop` is an equivalent development launch command. Both scripts rebuild the web UI and launch the Electron app from the project (they do not create a packaged artifact). To create an unpacked desktop build or a distributable package, run:

```sh
npm run package:desktop  # unpacked directory (electron-builder --dir)
npm run dist:desktop     # distributable package (electron-builder)
```

Electron Builder output and signing requirements depend on the target operating system and configuration; verify the generated artifacts on the intended platform. These commands package the current shell and do not add hardware support.

## Checks

```sh
npm run test       # Vitest suite and Electron security checks
npm run typecheck  # TypeScript project checks
npm run build      # production web build
```

The web build can also be invoked directly with `npm run build:web`. To run the Vitest suite in watch mode, use `npm run test:watch`. CI runs the checks with Node.js 22 and 24.

## Current scope and limitations

The web UI and Electron shell are mock-first: device entries and capabilities are illustrative, while workspace profiles and macros use local demo state. **There is no hardware access**—no physical device discovery, vendor integration, USB/Bluetooth communication, firmware update, or hardware write/apply path. The Electron shell explicitly denies device and permission requests and exposes no hardware bridge; packaging or launching it does not enable peripheral access.

See `docs/product-brief.md`, `docs/architecture.md`, `docs/integrations.md`, and `docs/qa-checklist.md` for product scope, implementation boundaries, and future integration criteria.
