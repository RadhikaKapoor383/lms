# Testing

**Unit tests** - `cd server && npm test`, `cd client && npm test` (the client's include component tests in jsdom). CI runs both, plus type-checks.
**Live API tests** - run against a real server, comparing answers with what MongoDB holds: departments and search filters, refresh-token rotation, role permissions, protected video links, and real-time notifications.
```bash
cd server
npm run seed
npm run seed:stats -- --yes --reset
npm run dev                 # in another terminal
npm run test:api            # API_URL defaults to http://localhost:8000/api/v1
```
They log in as `admin@ledger.dev` / `admin1234` (override with `API_ADMIN_EMAIL` / `API_ADMIN_PASSWORD`) and as seeded people. Records they create are named `zz-api-test…` and removed; anything they change (an instructor's department, permissions) is put back. The video test streams a real video only when `API_VIDEO_COURSE` and `API_VIDEO_LESSON` point at a lesson with an uploaded video.
**End-to-end tests** - Playwright drives the website in Chromium (desktop and phone): see `e2e/README.md`.
