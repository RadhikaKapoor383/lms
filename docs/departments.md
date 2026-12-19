# Departments and course length

- A **department** (e.g. Computer Science, Business School) is optional on both courses and instructors. Admins manage them under **Admin → Departments** and put instructors in one under **Admin → Instructors**.
- When an **instructor** creates a course and leaves the department as "No department", the course goes into the instructor's own department. An admin's "No department" is kept as is. Editing a course to "No department" takes it out of its department.
- A department can only be deleted once no course and no instructor belongs to it. Renaming one updates cached course pages straight away.
- A course's **length** is the "Total duration (hours)" the instructor typed in the course form. Only when that is empty is it the sum of the lessons' video minutes. Search cards and the course page show it, and the length filter uses it. A course with no known length (neither) is left out when a length filter is chosen.
- Length buckets: up to 2 hours (2 h exactly included), more than 2 up to 10 hours (10 h exactly included), over 10 hours.
- After deploying this change, clear the course cache once so older cached course pages pick up the department and length: `redis-cli DEL allCourses` (course pages expire on their own within a week, or run `npm run seed:stats -- --yes --reset` on a dev database, which clears them).
