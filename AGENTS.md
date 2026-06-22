# AGENTS.md

## Cursor Cloud specific instructions

This is the Adobe **React Spectrum** monorepo (React Spectrum, React Aria, React Stately, Internationalized). It is a component library, not a deployed app — the "applications" you run for development are Storybook and the docs site. Package manager is **Yarn 4** (Berry) via Corepack; build tooling is **Parcel**.

### Node version (important, non-obvious)
- The repo requires **Node 24** (`.nvmrc` = 24; see `CONTRIBUTING.md`). The Cloud VM's daemon ships its own `node` (v22) at `/exec-daemon/node` which is early on `PATH`.
- This is already handled in the snapshot: Node 24 is installed via `nvm`, and `node`/`yarn`/`npx`/`corepack` symlinks in `/usr/local/cargo/bin` (which precedes `/exec-daemon` on `PATH`) point at Node 24 for non-interactive shells, while `~/.bashrc` prepends Node 24 for interactive/tmux shells. So `node --version` should report v24.x and `yarn --version` should report 4.13.0 in any new shell.
- If a shell ever resolves Node 22, prepend Node 24 manually: `export PATH="$(ls -d $HOME/.nvm/versions/node/v24.*/bin | tail -1):$PATH"`.
- Building with Node 22 can segfault Parcel (see CONTRIBUTING Q&A) — always use Node 24.

### Services / how to run (run from repo root)
- `yarn start` — main Storybook (Spectrum v3 + React Aria components). Manager on http://localhost:9003 (Parcel preview server on :3000). This is the primary dev app.
- `yarn start:s2` — Spectrum 2 (S2) Storybook on http://localhost:6006.
- `yarn start:s2-docs` — documentation site on http://localhost:1234.

### Lint / test / build
- Lint: `yarn lint` runs `format:check` (oxfmt), `check-types` (tsgo `--noEmit`), `oxlint packages`, `node scripts/lint-packages.js`, and `yarn constraints`. All are fast except `oxlint` (~35s).
- Format only: `yarn format:check` / autofix with `yarn format`.
- Tests: `yarn test` (Jest, runs with `STRICT_MODE=1 VIRT_ON=1`). The full suite is large; scope to specific files for quick runs, e.g. `STRICT_MODE=1 VIRT_ON=1 yarn jest react-aria-components/test/Checkbox.test.js`.
  - Tests are **not** colocated inside the hook packages (e.g. `@react-aria/checkbox`). Component/integration tests live under `packages/@adobe/react-spectrum/test/**` and `packages/react-aria-components/test/**`.
- `cross-env` is not on `PATH` directly; invoke package scripts through `yarn` (e.g. `yarn jest`) or set env vars inline rather than calling `cross-env` yourself.
- `yarn build` (= `make build`) is the **production** library build; it is slow and prints expected `@parcel/transformer-typescript-types` errors that do not fail the build (see CONTRIBUTING Q&A). For development, use Storybook instead of building.

### Gotchas
- If `yarn start` fails with errors like `does not export 'X'`, you likely have stale build artifacts: run `make clean_all && yarn` (then restart). Deleting `.parcel-cache` clears a stale Parcel cache.
- `yarn install` postinstall runs `patch-package` and `yarn build:icons` (generates `@spectrum-icons/*` source/JS); the first install therefore takes longer.
