# EHR

EHR demo project.

## Features

Every screen works at desktop and mobile widths, in light and dark themes. The theme follows your device until you switch it with the button at the bottom of the desktop side rail; your choice is saved in the browser.

- [Sign in](docs/features/sign-in.md): choose a demo doctor or nurse.
- [Patients](docs/features/patients.md): search the patient list by name or NHS number.
- [Patient record](docs/features/patient-record.md): profile, allergies, observations, medication orders (doctors can place them, safely retried) and access history.
- [Import lab results](docs/features/lab-import.md): import a Lab A CSV or Lab B JSON file and see what was accepted, skipped or rejected.

## How to run locally

You need Node.js 26.13.1 (the version in [.nvmrc](.nvmrc); run `nvm use` if you use nvm).

```sh
npm install
npm start
```

`npm start` runs `nx serve web`, which also starts the API. Open http://localhost:4200. The web app forwards `/api` requests to the API on http://localhost:3333.

To try lab imports, use the sample files in [fixtures/labs](fixtures/labs).

## Technology stack

- **Web app** ([apps/web](apps/web)): Angular 22 with TypeScript 6, styled with SCSS.
- **API** ([apps/api](apps/api)): Node.js with Express. Data is kept in memory and seeded at startup, so there is no database.
- **Monorepo:** Nx 24. Feature code lives in libraries under [packages](packages), split into `web`, `api` and `shared` (models used by both sides).
- **Testing:** Vitest for unit tests (with vitest-axe for accessibility checks and Supertest for API routes) and Playwright for end-to-end tests ([apps/web-e2e](apps/web-e2e)).
- **Code quality:** ESLint, Stylelint and Prettier, run on commit by Husky and lint-staged. Commit messages are checked by commitlint (Conventional Commits).
- **CI:** GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)).

## Decisions

Architecture decisions are recorded in [docs/ADR](docs/ADR):

- [1. Who can read the audit log](docs/ADR/0001-who-can-read-the-audit-log.md)
- [2. How the access history is shown](docs/ADR/0002-how-the-access-history-is-shown.md)
