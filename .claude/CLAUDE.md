# SDD Finance App

Personal finance application. Monorepo-style layout with two independent projects plus an E2E test suite (no root build file, no git repo at the root):

```
sdd-finance-app/
├── backend/    # REST API (Java / Spring Boot)
├── frontend/   # Web SPA (React / TypeScript)
├── e2e/        # End-to-end tests (Playwright)
└── .claude/    # Claude Code config (this file)
```

Each folder is built, run and tested **from inside its own directory** (`cd backend` / `cd frontend`).

---

## Backend (`backend/`)

**Role:** REST API, business logic, persistence and AI features. It is the only layer that talks to the database and to the Anthropic API. The frontend consumes it under the `/api` prefix.

**Stack**
- Java 17 (Gradle toolchain), Gradle wrapper 9.9.4 (Groovy DSL)
- Spring Boot 4.2.0 (`spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa`)
- Spring Modulith 2.2.0-M1 (modular monolith; `-starter-core`, `-starter-jpa`, `-starter-test`)
- Spring AI 2.1.0 with the Anthropic starter (`spring-ai-starter-model-anthropic`)
- PostgreSQL (runtime driver), Lombok, Spring Boot DevTools
- Tests: JUnit Platform via `spring-boot-starter-*-test`

**Layout**
- Base package: `com.ericpinto.financeapp` (entry point: `BackendApplication.java`)
- `src/main/java/com/ericpinto/financeapp/` — application code (organize as Modulith modules: one sub-package per domain module)
- `src/main/resources/application.yaml` — config (currently only `spring.application.name=backend`)
- `src/test/java/...` — tests
- `build/`, `.gradle/`, `.idea/`, `HELP.md` — generated / IDE files, ignore them

**Runs on:** `http://localhost:8080` (Spring Boot default; no `server.port` override).

**Not configured yet** (the app will not fully start until these exist in `application.yaml` or env vars):
- PostgreSQL datasource (`spring.datasource.url/username/password`) — the driver is on the classpath but no connection is defined
- Anthropic API key (`spring.ai.anthropic.api-key`, or env `SPRING_AI_ANTHROPIC_API_KEY`) — never hardcode or commit it

**Commands** (run in `backend/`; use the wrapper `./gradlew`, not a system Gradle)

| Goal | Command |
| --- | --- |
| Install dependencies | `./gradlew dependencies` (also resolved automatically on any build) |
| Run in dev | `./gradlew bootRun` |
| Run tests | `./gradlew test` |
| Run tests + 80% coverage check (JaCoCo) | `./gradlew check` → report in `build/reports/jacoco/test/html/` |
| Run one test class | `./gradlew test --tests 'com.ericpinto.financeapp.SomeTest'` |
| Build (compile + test + jar) | `./gradlew build` |
| Build without tests | `./gradlew build -x test` |
| Runnable jar | `./gradlew bootJar` → `build/libs/*.jar`, run with `java -jar build/libs/<name>.jar` |
| Clean | `./gradlew clean` |
| List tasks | `./gradlew tasks` |

---

## Frontend (`frontend/`)

**Role:** Single-page web UI. Renders the finance screens and calls the backend through `/api`. Holds no business rules that belong to the API and never talks to the database or Anthropic directly.

**Stack**
- React 19 + TypeScript (~7.0) with Vite 8 (`@vitejs/plugin-react`), ES modules (`"type": "module"`)
- Tests: Vitest 5 + jsdom + Testing Library (`react`, `user-event`, `jest-dom`)
- Lint: Oxlint · Format: Prettier
- Requires **Node >= 22** and npm (lockfile: `package-lock.json`)

**Layout** (`src/`, alias `@` → `src/`)
- `app/` — app composition (`App.tsx`, providers, routes)
- `components/` — reusable components (`ui/` for primitives)
- `features/` — modules by domain (e.g. transactions, accounts)
- `hooks/` — shared hooks
- `lib/` — utilities and config (`env.ts` reads `VITE_API_URL`)
- `services/` — API access (`http.ts`: typed `fetch` wrapper that prefixes `env.apiUrl` and throws `HttpError`)
- `types/` — shared types
- `test/` — test setup (`setup.ts`)
- `main.tsx` entry point, `index.css` global styles
- `dist/` — build output (generated, ignore)

**Runs on:**
- Dev server: `http://localhost:5173`
- Preview of the production build: `http://localhost:4173` (Vite default)
- In dev, Vite proxies `/api/*` → `http://localhost:8080` (the backend), so there is no CORS setup needed. Override the target with `VITE_API_PROXY_TARGET`.

**Environment:** copy `.env.example` to `.env` to override. `VITE_API_URL` (default `/api`), `VITE_API_PROXY_TARGET` (optional, default `http://localhost:8080`).

**Commands** (run in `frontend/`)

| Goal | Command |
| --- | --- |
| Install dependencies | `npm install` (use `npm ci` for a clean install from the lockfile) |
| Run in dev | `npm run dev` |
| Build for production | `npm run build` (runs `tsc -b` then `vite build` → `dist/`) |
| Preview the build | `npm run preview` |
| Run tests (once) | `npm test` |
| Run tests + 80% coverage check | `npm run test:coverage` → report in `coverage/` |
| Tests in watch mode | `npm run test:watch` |
| Lint | `npm run lint` |
| Type-check | `npm run typecheck` |
| Format / check format | `npm run format` / `npm run format:check` |

---

## E2E (`e2e/`)

Playwright (Chromium). The config starts the frontend dev server automatically (or reuses a running one); it does not start the backend.

**Commands** (run in `e2e/`)

| Goal | Command |
| --- | --- |
| Install dependencies | `npm install && npx playwright install chromium` |
| Run tests | `npm test` |
| Run in UI mode | `npm run test:ui` |
| Type-check | `npm run typecheck` |
| Open the last report | `npm run report` |

---

## Running the whole project

1. Start PostgreSQL and set the datasource + Anthropic key for the backend (see "Not configured yet").
2. Terminal 1: `cd backend && ./gradlew bootRun` → API on `:8080`
3. Terminal 2: `cd frontend && npm install && npm run dev` → UI on `:5173`
4. Open `http://localhost:5173`.

| Service | Port |
| --- | --- |
| Frontend (Vite dev) | 5173 |
| Frontend (Vite preview) | 4173 |
| Backend (Spring Boot) | 8080 |
| PostgreSQL | 5432 (default; not yet defined in the repo) |

## Conventions for Claude

- Follow the code patterns in @.claude/rules/code-standarts.md (no comments, size limits, guard clauses, constants, enums, etc.).
- Follow the test rules in @.claude/rules/tests.md (mandatory automated tests, 80% minimum coverage, FIRST, AAA / Given-When-Then, test pyramid, E2E in `e2e/`).
- Run commands from the correct subfolder; there is nothing to run at the repo root.
- Before finishing a change, verify it: backend → `./gradlew check`; frontend → `npm run typecheck && npm run lint && npm run test:coverage`; user-facing flows → also `npm test` in `e2e/`.
- Do not edit generated folders (`backend/build`, `backend/.gradle`, `frontend/dist`, `frontend/node_modules`).
- Never commit secrets (API keys, DB passwords); use env vars or untracked `.env` files.
