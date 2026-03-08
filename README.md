# VDX Event Platform

A React + Node/Express + MongoDB event discovery app that asks users configurable questions, calls the Ticketmaster Discovery API, and renders scored results. An Admin tab allows editing the question flow.

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 6, TypeScript 5.7, Tailwind CSS 4 |
| Backend | Express 5, Mongoose 8, TypeScript 5.7 |
| Database | MongoDB (local) |
| Shared types | `@vdx/shared` (types-only package) |
| Package manager | npm (workspaces) |
| Testing | Vitest 3 (frontend), Jest 29 (backend), Playwright 1.50 (e2e) |

---

## Getting started

### Prerequisites

- Node.js >= 20

- MongoDB running locally (`mongodb://localhost:27017`)
- A [Ticketmaster API key](https://developer.ticketmaster.com/)

### Setup

```bash
# install node
nvm install 25.6.0

# install dependencies
yarn install

# Copy and configure environment variables
cp .env.example packages/backend/.env
# Edit packages/backend/.env and set TICKETMASTER_API_KEY

# Start everything in parallel (shared watch + backend on :3001 + frontend on :5173)
yarn dev
```

### Run tests

```bash
# Unit tests (backend + frontend)
yarn test

# E2E tests (requires both servers running)
yarn test:e2e
```

> **First-time E2E setup:** Playwright browser binaries are not included with the npm package. After `yarn install`, run the following once to download them:
> ```bash
> yarn playwright install
> ```

---

## Project structure

```
vdx-event-platform/
├── packages/
│   ├── shared/     # @vdx/shared — TypeScript types only
│   ├── backend/    # Express 5 API + Mongoose models
│   └── frontend/   # React 19 + Vite + Tailwind
└── e2e/            # Playwright end-to-end tests
```

---

## Testing strategy

**Frontend.** Added a test folder with matching package structure as the source code. This is in comparison to React default of creating test files in the same package. The test folder contains unit tests for components and hooks packages. 

**Backend.** Added a test folder with matching package structure as the source code. The test folder contains unit tests for routes and services. I omitted adding tests for models, given I would prefer to refactor by spiltting out schemas, and then adding a repsoitory package which would utilize integration tests via mongo-memory-server. I also left out all integration-tests given mandatory requirements and time constraints.

**e2e.** Added an e2e test suite to perform headless happy path tests on a few of the main UI / user flows. 

---

## Why Tailwind CSS?

**Utility-first eliminates dead CSS by default.** Tailwind 4 uses a Vite plugin that scans your source files and emits only the classes you actually use — no purge configuration required, no unused rules in production.

**Co-location of styles with markup.** Styles live alongside the JSX that uses them, so there's no context-switching between `.css` files and components. This makes it faster to understand, change, and delete UI code.

**Tailwind 4's Vite plugin is zero-config.** Add `@tailwindcss/vite` to `vite.config.ts` and `@import "tailwindcss"` to your CSS — done. No `tailwind.config.js` to maintain.

**First-class responsive and dark mode utilities** (`sm:`, `md:`, `dark:`) work without any custom configuration.

### Reducing bloat

**a) `@layer components` for repeated patterns.** Rather than repeating `inline-flex items-center justify-center px-4 py-2 rounded-lg font-medium ...` everywhere, we define `.btn`, `.btn-primary`, `.card`, and `.input` in `src/index.css` using `@layer components`. Style once, use the name everywhere.

**b) Component abstractions as the primary reuse unit.** Utility classes are applied inside a component (`<EventRow>`, `<QuestionCard>`, etc.), not duplicated at every call site. If the style needs to change, you change it in one place.

**c) `tailwind-merge` for dynamic class composition.** When merging conditional classes (e.g. active vs inactive tab), `twMerge(...)` de-duplicates conflicting Tailwind classes so you never end up with `bg-gray-100 bg-indigo-600` (two backgrounds) in the DOM.

**d) Avoid unnecessary arbitrary values.** The ESLint rule `tailwindcss/no-unnecessary-arbitrary-value` (available via `eslint-plugin-tailwindcss`) flags `text-[16px]` when `text-base` exists, keeping the class list readable and the output minimal.

**e) Use consistent naming conventions.** For example, use `btn-primary` instead of `btn-primary-color` for button styles. This improves readability and reduces cognitive load when scanning through code.

### Future Production Enhancements

```
* Enhance parsing on city / state along with validation, also could add zip code search capability
* The search API seems a little finicky based on the combination of zip or city / state / radius, etc. I might make several backend calls using different combinations and then sort of place them in a set to deliver the final result list
* Fix bug if tickets are unavailable (b/c show has started) then maybe remove from results or signify that the show has started and tickets are unavailable
* Move the test packages from being bundled in the main project prod bundle
* Add a repository layer and separate out the schema and model packages. I would also refactor the routes classes to call services, and not call the mongo models directly
* Separate out service stuff from router - keep only we-related concerns in route layer
* Enhance paging. Currently only retrieving the top 50 results without additional pagination
* Reduce the payload size being sent to the browser from a /search call – currently sending the entire events object
* Add an integration-test package and add tests for the repository classes (mongo query classes) using mongo-memory-server
* For the filter, I would like to dynamically build the filters based on the min set of items returned in the search results
* Add logger vs using console.log
* Styling updates, including results filters
```
