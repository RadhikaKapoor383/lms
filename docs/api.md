# Backend route groups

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
