# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

ERP Delmar is an application to help a business track profits, expenses, and an order log, and to keep an exhaustive inventory of what's in the warehouse. Basic requirements (from the original README, in Spanish):

1. User can create, edit, delete, and change the status of products.
2. User can register clients and view each client's order history.
3. User can create, edit, and cancel orders associated with clients.
4. Products must have a registered brand at creation time.
5. The system must be adapted for phone (mobile-friendly).
6. The system should be simple and must distinguish between product brands.

## Database: never execute changes

**The user runs all database changes personally, from DBeaver.** Never connect to
the database to run `ALTER`, `DROP`, `INSERT`, `UPDATE`, `DELETE`, or any script
that does so indirectly — and do not add runners that apply migrations
automatically.

When a schema change is needed: write a numbered `.sql` file in
`service/migrations/`, explain in the conversation what it does and why, and let
the user apply it. Then update `service/BD.md`, which is the reference schema for
creating the database from scratch. See `service/migrations/README.md`.

Read-only inspection of the code and schema files is fine; connecting to the live
database is not.

## Repository structure

This is two independent, unlinked npm packages side by side — there is no root `package.json`, workspace config, or shared tooling. Run commands from within each package directory.

- `presentation/delmar_front/` — Vue 3 + Vite frontend. Has its own `CLAUDE.md` with commands and architecture notes; read that when working here. In short: `npm run dev|build|preview|test:unit|format`, path alias `@` → `./src`, build output goes to `../dist` (i.e. `presentation/dist`).
- `service/` — Backend, intended to be an Express API (`delmar_backend` in `package.json`). Currently just a stub: `service/src/index.js` creates an Express app but never starts a server, and `service/bootstrap.js` is empty. `npm start` / `npm run dev` invoke `app.js`, which does not exist yet — the entry point needs to be created (or the scripts pointed at `src/index.js`) before the backend actually runs.

## Backend (`service/`)

- CommonJS (`"type": "commonjs"`), targeting Node with TypeScript as a peer dependency.
- Dependencies indicate the intended stack: `express` (API), `sqlite3` (database), `bcrypt` + `jsonwebtoken` + `cookie-parser` (auth), `cors`, `multer` (file uploads), `dotenv` (config), `zod` (validation).
- No tests, lint, or build scripts are defined yet.
- Essentially unimplemented — expect to be building the backend architecture from scratch rather than following existing conventions.

## Frontend (`presentation/delmar_front/`)

Freshly scaffolded via `create-vue` with no application-specific code yet (`App.vue`, router, and Pinia store are still template defaults). See `presentation/delmar_front/CLAUDE.md` for the full command list and architecture details. Key points:

- Vue 3 (`<script setup>`), Vite 8, Pinia, Vue Router 5, Axios.
- `src/api/publicApi.ts` and `src/layouts/PreventLayout.vue` exist as empty placeholder files — no implementation yet.
- Prettier: no semicolons, single quotes, 100 print width.
- Node engine requirement: `^22.18.0 || >=24.12.0`.