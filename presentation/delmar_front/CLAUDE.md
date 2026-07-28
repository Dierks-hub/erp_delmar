# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

This is the frontend for the "ERP Delmar" project (`delmar_front`), currently a freshly scaffolded Vue 3 + Vite app (`create-vue` template) with no application-specific code yet — `App.vue`, the router, and the Pinia store are all still template defaults. Expect to be building the real architecture from scratch rather than following existing conventions.

## Commands

```sh
npm run dev         # start dev server (Vite)
npm run build        # production build, output goes to ../dist (see vite.config.js)
npm run preview      # preview a production build
npm run test:unit    # run unit tests with Vitest
npm run format       # format src/ with Prettier (--write)
```

To run a single test file: `npx vitest run src/__tests__/App.spec.js`
To run tests matching a name: `npx vitest run -t "test name"`

There is no lint script and no ESLint config present.

## Architecture

- Vue 3 with `<script setup>` SFCs, Vite 8 as the build tool, Pinia for state, Vue Router 5.
- Path alias `@` maps to `./src` (configured in both `vite.config.js` and `jsconfig.json`) — use `@/...` imports rather than relative paths across directories.
- Build output is emitted to `../dist` (one level above this package), not the default `dist/`, per `vite.config.js` — this repo is expected to live inside a larger project structure alongside a backend.
- Tests use Vitest with `jsdom` environment and `@vue/test-utils`; test files live under `src/__tests__/`.
- Prettier config: no semicolons, single quotes, 100 print width (`.prettierrc.json`).
- Node engine requirement: `^22.18.0 || >=24.12.0`.