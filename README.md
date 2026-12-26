# School timetable: special lesson assignment

A web page where teachers assign students to special lessons. Each student can be in only one special lesson per time slot.

Teachers can add, rename and delete classes on the **ניהול** screen (deleting a class also deletes its students, their assignments and its timetable).

**Rule:** a student can take several special lessons a week, but can miss each regular subject only once a week. If a student already takes a special lesson in place of English, the timetable shows other English hours as "פוספס כבר השבוע" and the server refuses a second one. Hours with no regular lesson never count.

**Speed:** the server keeps a copy of each spreadsheet tab in Apps Script's cache, so most requests don't read the spreadsheet at all. Every write through the app refreshes the copy, and so does editing a cell in the spreadsheet by hand (the `onEdit` trigger). Other hand changes, such as deleting whole rows, show up within 15 minutes.

When a page is published, raise `APP_VERSION` in both `index.html` and `server/Code.gs`: a page left open in a browser then reloads itself once instead of running old code.

**Closed hours:** periods 1 and 2 (the main lesson) never have special lessons: they can't be added to those hours and students can't be assigned there. To change this, set `LockedPeriods` in the `Settings` tab (for example `1,2`, or empty to open every hour).

Special lessons are defined once on the **ניהול** screen (name, and optionally teacher and room; they are kept in the `LessonCatalog` tab, which is created automatically). Each lesson in that list shows the hours it runs at; pick "הוספה לשעה…" to add an hour (it then runs at that hour for every class), or ✕ on an hour to remove it (students assigned to it go back to their regular lesson). In a student's timetable, only hours that have special lessons can be clicked, and the menu is only for choosing. Deleting a lesson from the list removes it from every hour, with its assignments.
Admins can also edit each class's regular timetable on the **עריכת מערכת** screen: add or remove lessons, then save.
A day can't have an empty period between two lessons. Both the page and the server check this before anything is saved.

**Teacher link:** https://danosy.github.io/teachers-timetable/

## How it works
- `logo.png`: the school logo on the login page.
- `guide-he.pdf`: a step-by-step user guide in Hebrew, for staff. Download link: https://danosy.github.io/teachers-timetable/guide-he.pdf
- `help-poster.jpg`: cover image for the video in the in-app help window. The **עזרה** button in the top bar opens the video and the PDF guide; on someone's first login on a device, a small bubble points to it (remembered in the browser's localStorage as `helpSeen`).
- `guide-video.mp4`: a short tutorial video in Hebrew (made-up student names). Link: https://danosy.github.io/teachers-timetable/guide-video.mp4
- `painting-wide.jpg`: the watercolor painting used as the background on every screen.
- `index.html`: the teacher interface, hosted on GitHub Pages. This is the link you give to teachers.
- `server/`: the Google Apps Script code. It is attached to the Google Sheets spreadsheet where all the data is stored.

The page sends its requests to the Apps Script web app address (the `API_URL` constant in `index.html`).
These requests don't carry the browser's Google sign-ins, so the page works even when the browser is signed in to several Google accounts.
No passwords or student data are stored in this repository. Everything stays in the spreadsheet.
Only student names and classes are stored: no ID numbers, phone numbers, addresses or health details.

## Users, roles and security
- Everyone signs in with their own username (no Google account needed): password first, then a 6-digit code sent to their email. The code works once and expires after 10 minutes.
- Roles, checked on the server for every request:
  - **מורה** (teacher): adds students, assigns them, and removes any assignment (also other teachers').
  - **מנהל** (admin): everything a teacher can do, plus deleting students, classes, special lessons and the regular timetable, managing users, and viewing the activity log. An admin can't block or demote themselves.
- Admins manage users on the **משתמשים** screen: add, edit, block, reset password. A new or reset user gets a temporary password, shown once, and must choose their own (at least 10 characters) at first login.
- Passwords are stored as PBKDF2-SHA256 (200,000 rounds, random salt per user) combined with a secret kept in Script Properties (`PASSWORD_PEPPER`), not in the spreadsheet. Don't delete that property: if it is lost, every user needs a password reset.
- 5 wrong passwords or 5 wrong codes lock the account for 15 minutes.
- Sessions end after 30 idle minutes or 6 hours. Blocking a user, resetting or changing a password, or changing their email or role disconnects them immediately.
- The `ActivityLog` tab records logins, user changes, and adding, assigning, removing and deleting. Passwords and codes are never logged.
- Server code rule: only `doGet`, `doPost`, `onOpen`, `onEdit` and the menu functions are public. Every internal function name ends with `_`, because Apps Script lets outsiders call any other top-level function. The menu functions refuse to run outside the spreadsheet. The page is never served from Google (`doGet` returns plain text). It talks to the server only through `doPost`.

## Managing the system (in the spreadsheet)
The spreadsheet has a "מערכת שעות" menu:
- **הקמת הגיליון (פעם ראשונה)**: creates the tabs. Run once.
- **יצירת מנהל / איפוס מנהל**: creates an admin, or makes an existing user an admin with a new temporary password and clears a lockout. Use it for the first login and whenever an admin is locked out. The temporary password is shown only in that window.
- **הוספת נתוני דוגמה**: adds sample data, for testing only.
- **איפוס לנתוני דוגמה: כיתה אחת (כיתת שיבולת)**: deletes all classes, students, timetables, special lessons and assignments, and adds one sample class. Users and passwords stay. It asks before deleting.

To open or close assignment: on the Settings tab, set `AssignmentOpen` to "כן" (open) or "לא" (view only).

Before real use, delete the sample rows, and block any test users on the **משתמשים** screen.

## Updating the server code
1. In `server/`, create `.clasp.json` with the project's scriptId and `"rootDir": "."`.
2. Run `clasp push --force`. Only `Code.gs` and `appsscript.json` are pushed (see `.claspignore`).
3. Run `clasp update-deployment <deploymentId>` so the existing web app address gets the new code.

When the page changes, raise `APP_VERSION` in both `index.html` and `server/Code.gs`. Changes to `index.html` alone only need a push to this repository. GitHub Pages updates within a minute or two.

## Tests
- `node tests/security-test.js`: runs the server code on a mock of the Google services and checks the security rules and the data rules (41 tests). It includes a stranger with only the site link trying every reachable function, and a teacher trying every admin action.
- `node tests/browser-end-to-end.js`: the real page against the same mock server, in a headless browser (needs Playwright).
