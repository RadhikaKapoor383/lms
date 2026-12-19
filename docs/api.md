# Backend route groups

## Health

- `GET /health` - `200 {"status":"ok","checks":{"mongo":"up","redis":"up"},"uptimeSeconds":N}` when MongoDB and Redis both answer; `503` with `"status":"degraded"` and the failing check marked `"down"` otherwise. Point load balancers and uptime monitors here.
- `GET /test` - plain liveness check that does not touch the databases.

## Routes

The server mounts routes under `/api/v1` for:
- users
- courses
- enrollments
- orders
- notifications
- analytics
- announcements
- audit logs
- categories
- departments
- assignments
- quizzes
- certificates, discussions, reviews, reports, materials, settings
- permissions
- lesson videos (upload, watch links, streaming)
Real-time events use Socket.io on the same host and port as the API.

## Notes

- The app uses strict role-based access checks in backend routes.
- Frontend route guards exist for convenience, but the real authorization is enforced by server middleware.
- MongoDB and Redis are required for the full app flow.
- Socket.io shares the API's port; behind a proxy, allow WebSocket upgrades for it.
