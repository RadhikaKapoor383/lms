# Database: upgrades, seeding and migrations

## Upgrading an existing database

After pulling these changes:
```bash
cd server && npm install && cd ../client && npm install     # new packages: socket.io, socket.io-client, test tools
cd ../server
npm run migrate:lesson-questions             # copy old lesson Q&A into Discussions (safe to re-run)
npm run migrate:lesson-questions -- --clear  # then remove the old Q&A from lessons
redis-cli DEL allCourses                     # refresh cached course pages
```
Commit the updated `package-lock.json` files. Logins from before refresh-token rotation keep working; their next refresh starts rotating.

## Sample data for the statistics pages

An empty database makes the admin and instructor statistics look empty. This script fills it with realistic activity, written straight into MongoDB (not through the website): six months of sign-ups, enrolments, lesson progress, quiz attempts, assignment grades, reviews, certificates, discussions, payments and the activity log.
```bash
cd server
npm run seed                          # once, if you have no admin yet
npm run seed:stats                    # shows what it would do and changes nothing
npm run seed:stats -- --yes           # add the data
npm run seed:stats -- --yes --reset   # remove what it added, then add it again
npm run seed:stats -- --yes --remove  # just remove it
```
- It adds about 150 students, 6 instructors, 17 courses (12 published, a few pending / draft / archived / rejected) and roughly 350 enrolments. It also creates four departments (Computer Science, Data & Analytics, Business School, Arts & Design), puts every instructor in one, and every course in its instructor's department, with one course in a different department and one published course with none, so the filters have edge cases to show. Use `--students=300` for more, and `--seed=7` for a different (but repeatable) set.
- Every seeded account uses the password `Learn@2026` (change it with `SEED_PASSWORD` in `.env`). Instructors: `sana.ahmed@faculty.ledger.example`, `imran.qureshi@...`, and so on. Students: any `...@learners.ledger.example` address.
- The e-mail addresses end in the reserved `.example` domain, so nothing sent by the platform can reach a real person.
- `--remove` deletes only what the script added (those accounts, their courses and everything attached to them). Your own accounts and courses are never touched.
- It refuses to run when `NODE_ENV=production` unless you add `--force`.
- The website keeps the public course list in Redis for a week. After adding or removing data the script clears that cache (the course list and each course page) so Browse courses shows the change at once. If Redis can't be reached it says so, and you can clear it yourself with `redis-cli DEL allCourses`.

## Seed demo data

```bash
cd server
npm run seed              # only the admin account: admin@ledger.dev / admin1234
npm run seed -- --demo    # also demo users and three sample courses (development only)
```
With `--demo` it also creates:
- Instructor: `instructor@ledger.dev` / `demo1234`
- Student: `student@ledger.dev` / `demo1234`
- categories, the departments Computer Science, Business School and Arts & Design (the demo instructor goes in Computer Science unless they already have a department), and three sample courses, each with a category and a department.
For realistic statistics (150 students, 6 instructors, 17 courses), use `npm run seed:stats` instead or as well; see [database.md](database.md).
