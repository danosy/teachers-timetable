# School timetable: special lesson assignment

A web page where teachers assign students to special lessons. Each student can be in only one special lesson per time slot.

Teachers can also edit each class's regular timetable on the **עריכת מערכת** screen: add or remove lessons, then save.
A day can't have an empty period between two lessons. Both the page and the server check this before anything is saved.

**Teacher link:** https://danosy.github.io/teachers-timetable/

## How it works
- `landscape.jpg`: the watercolor background. `art/landscape-source.html` is the source it was rendered from.
- `index.html`: the teacher interface, hosted on GitHub Pages. This is the link you give to teachers.
- `server/`: the Google Apps Script code. It is attached to the Google Sheets spreadsheet where all the data is stored.

The page sends its requests to the Apps Script web app address (the `API_URL` constant in `index.html`).
These requests don't carry the browser's Google sign-ins, so the page works even when the browser is signed in to several Google accounts.
No passwords or student data are stored in this repository. Everything stays in the spreadsheet.

## Managing the system (in the spreadsheet)
The spreadsheet has a "מערכת שעות" menu:
- **הקמת הגיליון (פעם ראשונה)**: creates the tabs. Run once.
- **הוספת מורה / איפוס סיסמה**: adds a teacher or resets a password. Run once per teacher.
- **הוספת נתוני דוגמה**: adds sample data, for testing only.
- **הקמה מהירה לבדיקה**: creates a `test` teacher with a random password, plus sample data.

To open or close assignment: on the Settings tab, set `AssignmentOpen` to "כן" (open) or "לא" (view only).

Before real use, delete the sample rows and the `test` teacher.

## Updating the server code
1. In `server/`, create `.clasp.json` with the project's scriptId and `"rootDir": "."`.
2. After changing `index.html`, copy it into `server/PageHtml.gs` too (between the backticks).
3. Run `clasp push --force`.
4. Run `clasp update-deployment <deploymentId>` so the existing web app address gets the new code.

Changes to `index.html` alone only need a push to this repository. GitHub Pages updates within a minute or two.
