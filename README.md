# Control Deck

Control Deck is a Linux peripheral configuration studio for **Keychron C3 Pro 8K** and **Logitech G502 HERO**: local device profiles, key mapping, DPI, RGB previews and macros.

![Control Deck device hub – local example profiles](docs/capturas/01-dispositivos.png)

> **Current status:** the interface and local profiles work. Hardware write paths and macros have been tested with simulations only. Review [the current scope and limitations](#current-scope-and-limitations) before using physical hardware.

**Explore the [visual guide](docs/capturas/README.md)** for annotated Spanish screenshots of the device hub, Keychron keyboard, Logitech mouse, profiles, and macros. The gallery below previews every screen.

The requested demo profiles are **Keychron C3 Pro 8K** (Spanish ISO TKL) and **Logitech G502 HERO** (11 buttons and a DPI selector). Save keyboard mappings, mouse assignments, DPI and preview colors to the active local profile. Library creates new profiles from presets. Settings controls motion and the generic example. See the [compatibility matrix](docs/compatibility-matrix.md) for sources and hardware limitations.

## Prerequisites

- Node.js 22 or newer and npm.
- For desktop packaging, install the prerequisites required by Electron for your operating system (including native build tools if prompted by dependencies).

## Quick start (web preview)

```sh
git clone https://github.com/olalekanob6/control-deck.git
cd control-deck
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

Electron Builder output and signing requirements depend on the target operating system and configuration; verify the generated artifacts on the intended platform. Linux integration dependencies are supplied by the host. The simulated desktop tests also require Python 3.

## Checks

```sh
npm run test       # Vitest and simulated desktop checks
npm run typecheck  # TypeScript project checks
npm run build      # production web build
```

The web build can also be invoked directly with `npm run build:web`. To run the Vitest suite in watch mode, use `npm run test:watch`. CI runs the checks with Node.js 22 and 24.

### Local runtime checks

After `npm ci`, run the following from the repository root. These checks use temporary profiles and run separately from CI.

```sh
npx playwright-core install chromium  # once per browser revision
npm run test:browser                 # build, loopback preview, headless Chromium
npm run package:desktop              # rebuild before testing the Linux package
npm run test:packaged                # Linux x64 with a graphical session
```

The packaged test opens and closes `release/linux-unpacked/control-deck`. Both checks require a working Chromium sandbox. See the [QA record](docs/qa-checklist.md) for coverage and outstanding checks.

## Current scope and limitations

**Save** stores a profile locally. In the Linux desktop build **Review** opens a separate confirmation for one physical change or one Wayland macro. See [Linux setup, limits and recovery](docs/linux-apply.md) before use. The new write and macro paths have been tested with simulations only. Bluetooth and firmware updates are excluded.

- G502 HERO uses system libratbag 0.18 and PyGObject for active DPI, secondary buttons and RGB. Verification is service-reported.
- Keychron C3 Pro 8K ISO uses VIA for a persistent single-key remap or temporary RGB changes. Select the physical layer explicitly.
- Macros use wtype with explicit steps such as `text Hola`, `wait 250` and `key ctrl+a`. A confirmed run starts after three seconds in the focused window.

In the Linux desktop app, go to **Devices → Buscar** to check USB identity, interfaces and permissions for the two target models. On the verified wired G502 HERO variant, **Read mouse DPI** sends two read requests to display the current sensitivity. The reading disappears when you leave Devices or search again. It never replaces your preview. For the verified C3 Pro 8K ISO, **Verify firmware & read keymap** checks the firmware build and displays the four layers for each physical key. See [Keychron access and limits](docs/keychron-linux.md). The web build has no hardware access. See the [Linux test record and limits](docs/linux-name-lookup.md).

See `docs/product-brief.md`, `docs/architecture.md`, `docs/integrations.md`, and `docs/qa-checklist.md` for product scope, implementation boundaries, and future integration criteria.

## Guía visual en español

Explora las capturas explicativas. Haz clic en una miniatura para verla a tamaño completo. La [guía paso a paso](docs/capturas/README.md) explica cada pantalla.

| Dispositivos | Biblioteca | Perfiles |
|:---:|:---:|:---:|
| ![Perfiles de dispositivos de ejemplo](docs/capturas/01-dispositivos.png) | ![Plantillas de perfiles](docs/capturas/02-biblioteca.png) | ![Gestión de perfiles](docs/capturas/03-perfiles.png) |
| Teclado Keychron | Ratón G502 | Botones del pulgar |
| ![Asignación de teclas del Keychron](docs/capturas/04-teclado.png) | ![DPI y luz del G502](docs/capturas/05-raton.png) | ![Botones laterales del G502](docs/capturas/06-botones.png) |
| Macro nueva | Macro guardada | Preferencias |
| ![Editor de macros](docs/capturas/07-macro.png) | ![Macro y revisión](docs/capturas/08-macro-guardada.png) | ![Preferencias del espacio de trabajo](docs/capturas/09-preferencias.png) |

Las imágenes muestran perfiles y previsualizaciones locales. No demuestran cambios físicos en periféricos.
