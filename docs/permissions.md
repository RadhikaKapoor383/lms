# Role permissions

Under **Admin → Permissions** an admin can switch off, for every instructor or every student at once:
- Instructors: create courses, edit their courses, submit courses for approval, manage course files, assignments, quizzes and announcements, enroll and remove students, reply to reviews.
- Students: enroll in or buy courses themselves, post in discussions, write reviews, flag posts.
Everything is on until switched off, and admins are never limited. A blocked request gets `403` with code `PERMISSION_DENIED` and a plain reason, and the website hides buttons a role can't use.
