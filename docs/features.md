# Features, gaps and design decisions

## Implemented features

### Authentication and access control
- User registration and activation flow.
- Login/logout with JWT + cookie-based auth.
- Role-based route protection for admin, instructor, and student.
- Redis-backed session/user retrieval.
- Admin-level role change management.
- Refresh tokens are rotated on every use; a refresh token used twice (a copied one) ends that login at once.
- Role permissions: an admin can switch off things a whole role may do (see [permissions.md](permissions.md)).
### Admin features
- Admin dashboard overview.
- Admin course management.
- Course approval/status handling.
- User management.
- Enrollment monitoring.
- Analytics dashboard cards.
- Announcements management.
- Notifications page.
- Activity log view.
- Categories management.
- Departments: create, rename, delete (refused while a course or instructor is still in it), put instructors in a department.
- Permissions page: switch role permissions on and off.
- Completion rules for any course.
### Instructor features
- Instructor dashboard.
- Course creation and editing.
- Instructor-owned course listing.
- Student management for assigned courses.
- Assignment creation and grading.
- Quiz creation and results review.
- Course content access control.
- Upload a video file for a lesson (kept private; students watch it but can't download it).
- Attach course files to a lesson, or move them later.
- Completion rules: what a student must do to complete a course.
### Student features
- Student dashboard.
- Browse and view course list.
- Course content access after enrollment.
- Lesson completion tracking.
- Assignment submission and visibility.
- Quiz taking and attempts.
- Progress tracking.
- Upcoming deadline tracking.
- Questions about a lesson, right under it (they are course discussions about that lesson).
- The lesson page lists what is still needed for the certificate.
### Course and enrollment system
- Course catalog and details pages.
- Course search with filters for category, department, level, instructor, length ("Up to 2 hours", "2 to 10 hours", "Over 10 hours") and enrollment type.
- Student enrollment flow.
- Instructor/manual enrollment support.
- Course status lifecycle: Draft, Pending Approval, Published, Rejected, Archived.
- Access gating for course content.
### Assignment and quiz system
- Create / edit / delete assignments.
- Submit assignments and grade them.
- Quiz creation with question types and attempt tracking.
- Basic result/score tracking.
### Notifications and announcements
- Announcement posting and listing.
- Notification read flow.
- Notification creation for key events.
- New notifications appear at once (Socket.io); the bell still re-checks now and then in case the live connection drops.

## Remaining gaps / not fully completed yet

Everything on the original list is now built. What is left is mostly verification and polish:
- **Not yet run against a real database.** The latest features (completion rules, permissions, video upload, real-time notifications, Urdu/Hindi certificate PDFs, lesson questions in Discussions, refresh-token rotation) were written and unit-tested without a running MongoDB, Cloudinary account or browser. Run the live API tests and the e2e suite (see [testing.md](testing.md)) before relying on them.
- **Urdu/Hindi certificate PDFs** need the free Noto fonts copied into `server/fonts/` (see `server/fonts/README.md`). A name that mixes scripts (e.g. "Ali علی") still falls back to the browser's Print / Save as PDF.
- **Uploaded videos** pass through this server while they play (so the storage address stays secret). That is fine for a class or a school; for many viewers at once, a CDN with signed URLs (a paid Cloudinary feature) would take the load off.
- **Real-time notifications** assume one server process. Running several behind a load balancer needs the Socket.io Redis adapter.
- **Permissions** are per role, not per person.

## Decisions worth knowing

- **Editing a published course** keeps it published - no re-approval (by design).
- **Quiz time limits** are enforced by the server. When time runs out the attempt is used up with a score of 0, whether the student submits late or just leaves (a 10 second grace covers the auto-submit). Quizzes with no time limit are never timed out.
- **Completion rules**: a course without its own rules uses the original rule (every lesson, every quiz passed, assignments optional). Changing a course's rules never takes back certificates already issued; students who now qualify get theirs the next time they open the course. A course's "Completed" badge in My courses still means "every lesson finished"; the certificate follows the rules.
- **Role permissions** start with everything allowed, and admins can always do everything, so nobody can lock the platform out. Switching something off doesn't touch what people already made.
- **Lesson questions are Discussions**: the old per-lesson Q&A was retired. `npm run migrate:lesson-questions` copies old questions (with answers, names and dates) into threads about their lesson; see "Upgrading an existing database".
- **Refresh-token rotation** allows 20 seconds of overlap, so two tabs refreshing at the same moment both stay logged in.
- **Login sessions**: a login ends after 30 minutes with no activity, and never while the person is active (change the 30 with `SESSION_IDLE_MINUTES` in `server/.env`). The website warns a minute before an idle logout. There is no time cap by default; set `SESSION_MAX_HOURS` if you also want everyone logged out that many hours after logging in (the site then warns five minutes before).
