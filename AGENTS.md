# AGENTS.md

## Cursor Cloud specific instructions

This is the **Adobe React Spectrum monorepo** — a collection of front-end React UI
libraries (React Spectrum, Spectrum 2, React Aria, React Aria Components, React
Stately, Internationalized, icons) plus dev tooling. There is **no backend,
database, or external service**; everything runs locally on `localhost`. Setup is
driven entirely by `yarn install` (see `CONTRIBUTING.md` for the canonical guide).

### Toolchain (critical)
- **Node 24 is mandatory.** Native Parcel/`sharp` builds segfault on other Node
  versions (see the Q&A in `CONTRIBUTING.md`). The dev container ships an
  `/exec-daemon/node` (Node 22) that sits ahead of nvm on `PATH`, so interactive
  login shells are configured (in `~/.bashrc`) to prepend the nvm Node 24 bin so
  `node`/`yarn` resolve to Node 24. The startup update script does the same for
  non-login shells. If you ever see `node --version` reporting v22 in a fresh
  shell, run `nvm use 24` and re-prepend `~/.nvm/versions/node/v24*/bin` to `PATH`.
- **Package manager is Yarn 4** (Berry), provided via the vendored binary +
  corepack. Do not use npm or yarn 1 in the workspace.

### Standard commands (all from repo root)
- Lint (format check + `tsgo` type check + oxlint + constraints): `yarn lint`
- Unit tests (Jest + Testing Library): `yarn test` (runs the whole suite; scope it
  with a path, e.g. `yarn jest packages/react-aria-components/test/Button.test.js`).
  SSR tests: `yarn test:ssr`.
- Storybook dev server (primary way to view/exercise components): `yarn start` →
  http://localhost:9003 . Spectrum 2 Storybook: `yarn start:s2` (:6006).
- Docs site: `yarn start:s2-docs` (:1234).
- Browser tests (Vitest + Playwright, needs `yarn playwright install`):
  `yarn test:browser`.

### Non-obvious gotchas
- React Spectrum component tests are not co-located in each
  `packages/@react-spectrum/<comp>` folder; many live under
  `packages/@adobe/react-spectrum/test/` and `packages/react-aria-components/test/`.
  Jest `testMatch` is `**/packages/**/*.test.[tj]s?(x)`.
- `yarn install` runs a `postinstall` (`patch-package && yarn build:icons`) that
  generates icon source files (e.g. `packages/@spectrum-icons/workflow/src/*`).
  These are gitignored generated artifacts; a clean `git status` after install is
  expected.
- If `yarn start` fails with errors like "does not export X" after a prior
  `yarn build`, run `make clean_all && yarn` (or delete `.parcel-cache`) to clear
  stale build artifacts.
- Storybook prints two URLs: the manager UI is on **:9003**; the internal preview
  server log line `Server running at http://localhost:3000` is normal.
