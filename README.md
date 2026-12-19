# Learning Management System

A full-stack LMS built with Next.js (frontend) and Express, TypeScript and MongoDB (backend), with three roles: **Admin**, **Instructor** and **Student**.

> Status: a working MVP/core implementation, not a finished enterprise LMS. See [docs/features.md](docs/features.md) for what is built, what is missing and the design decisions behind it.

## Tech stack

**Frontend:** Next.js 14, React 18, TypeScript, Redux Toolkit, Tailwind CSS, Recharts, Formik + Yup
**Backend:** Node.js, Express, TypeScript, MongoDB (Mongoose), Redis, JWT, Socket.io, Cloudinary, Nodemailer

## Project structure

```
lms/
├── client/                      # Next.js frontend
│   ├── src/
│   │   ├── app/                 # routes: (public) (auth) (learner) admin instructor
│   │   ├── components/          # auth/ course/ dashboard/ landing/ layout/ ledger/
│   │   ├── constants/           # shared UI constants
│   │   ├── hooks/  redux/  types/  utils/
│   └── tests/                   # unit/ and components/
├── server/                      # Express API
│   ├── src/
│   │   ├── app.ts  server.ts  socketServer.ts
│   │   ├── modules/             # one folder per feature
│   │   │   └── <feature>/       #   *.route.ts  *.controller.ts  *.service.ts  *.model.ts
│   │   ├── middleware/  utils/  types/
│   │   └── scripts/
│   │       ├── seed/            # seed.ts, seedStats.ts, data/
│   │       └── migrations/      # one-off data migrations
│   ├── templates/mails/         # EJS e-mail templates
│   ├── fonts/                   # optional Noto fonts for certificate PDFs
│   └── tests/                   # unit/ and integration/ (live API tests)
├── e2e/                         # Playwright end-to-end + visual tests
├── docs/                        # feature docs, database, testing, API notes
├── .github/workflows/           # CI
├── docker-compose.yml           # local MongoDB + Redis
└── package.json                 # convenience scripts (dev, test, build, ...)
```

Server feature modules: `admin`, `analytics`, `assignment`, `certificate`, `community`, `content`, `course`, `enrollment`, `notification`, `permissions`, `quiz`, `user`.

## Prerequisites

- Node.js 20+ and npm (`nvm use` picks the version from `.nvmrc`)
- MongoDB and Redis (run both locally with `docker compose up -d`, or use hosted services)
- A Cloudinary account and SMTP credentials for e-mail

## Getting started

```bash
npm install                 # root helper scripts and git hooks (husky, lint-staged, prettier)
npm run install:all         # installs server, client and e2e dependencies
npm run db:up               # optional: start MongoDB + Redis with Docker

cp server/.env.example server/.env              # then fill in the values (see below)
cp client/.env.local.example client/.env.local

npm run dev                 # API on :8000 and website on :3000
```

Without the root helpers, run `npm run dev` in `server/` and in `client/` in two terminals.

Frontend: http://localhost:3000 · Backend: http://localhost:8000

### Environment

`server/.env` needs: `DB_URL`, `REDIS_URL`, `ACTIVATION_SECRET`, `ACCESS_TOKEN`, `REFRESH_TOKEN`, `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_SECRET_KEY`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_MAIL`, `SMTP_PASSWORD`, `ORIGIN`. Everything else is optional; see `server/.env.example`.

`client/.env.local` needs: `NEXT_PUBLIC_SERVER_URI=http://localhost:8000/api/v1`

### Demo data

```bash
cd server
npm run seed              # admin only: admin@ledger.dev / admin1234
npm run seed -- --demo    # also demo instructor/student and sample courses (development only)
npm run seed:stats -- --yes   # ~150 students, 17 courses and six months of activity
```

More in [docs/database.md](docs/database.md).

## Scripts

| Where | Command | What it does |
|---|---|---|
| root | `npm run dev` / `build` / `test` / `typecheck` / `lint` | run the same script in server and client |
| root | `npm run format` / `format:check` | Prettier over the source (see Code quality) |
| server | `npm run dev` / `build` / `start` | develop, compile to `dist/`, run compiled |
| server | `npm run seed`, `seed:stats`, `migrate:*` | seed data and one-off migrations (`src/scripts/`) |
| server | `npm test` / `npm run test:api` | unit tests / live API tests |
| client | `npm run dev` / `build` / `start` / `lint` / `test` | Next.js app |

## Code quality

- **Lint:** ESLint in both apps (`npm run lint` at the root, or inside `server/` / `client/`). Errors fail CI; the server's remaining `any` usage is reported as warnings so it stays visible.
- **Format:** Prettier (`.prettierrc.json`) and `.editorconfig`. The code base was not reformatted in one go: a pre-commit hook (husky + lint-staged, installed by the root `npm install`) formats and lints the files you change, so files converge gradually.
- **CI** (`.github/workflows/`): typecheck, lint and tests for server and client, a client build, visual tests, a CodeQL security scan, and an `npm audit` report. Dependabot opens weekly update PRs.
- **Health check:** `GET /health` returns 200 when MongoDB and Redis answer and 503 otherwise (`GET /test` is a plain liveness check).

## Documentation

- [Features, gaps and decisions](docs/features.md)
- [Role permissions](docs/permissions.md) · [Completion rules](docs/completion-rules.md) · [Departments and course length](docs/departments.md)
- [Lesson videos](docs/lesson-videos.md) · [Certificate PDFs (Urdu/Hindi)](docs/certificates.md)
- [Database: upgrades, seeding, migrations](docs/database.md)
- [Testing](docs/testing.md) · [API route groups](docs/api.md)

## License

Intended for educational and academic use. Add a `LICENSE` file to make the terms explicit.
