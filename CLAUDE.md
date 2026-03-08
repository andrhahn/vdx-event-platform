# CLAUDE.md

## Stack
React 19 + Vite 6 (frontend), Express 5 + Mongoose 8 (backend), MongoDB, Playwright (e2e). Monorepo managed with yarn workspaces.

## Key conventions
- Package manager: **yarn** (not npm)
- Workspaces: `packages/shared`, `packages/backend`, `packages/frontend`, `e2e`
- Frontend tests: Vitest + React Testing Library, co-located under `src/test/` mirroring source structure
- Backend tests: Jest + mongodb-memory-server
- `@vdx/shared` is types-only — no runtime code
