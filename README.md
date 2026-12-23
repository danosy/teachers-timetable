# School timetable: special lesson assignment

A web page where teachers assign students to special lessons. Each student can be in only one special lesson per time slot.

Teachers can add, rename and delete classes on the **ניהול** screen (deleting a class also deletes its students, their assignments and its timetable).

**Rule:** a student can take several special lessons a week, but can miss each regular subject only once a week. If a student already takes a special lesson in place of English, the timetable shows other English hours as "פוספס כבר השבוע" and the server refuses a second one. Hours with no regular lesson never count.

**Speed:** the server keeps a copy of each spreadsheet tab in Apps Script's cache, so most requests don't read the spreadsheet at all. Every write through the app refreshes the copy, and so does editing a cell in the spreadsheet by hand (the `onEdit` trigger). Other hand changes, such as deleting whole rows, show up within 15 minutes.

When a page is published, raise `APP_VERSION` in both `index.html` and `server/Code.gs`: a page left open in a browser then reloads itself once instead of running old code.

**Closed hours:** periods 1 and 2 (the main lesson) never have special lessons: they can't be added to those hours and students can't be assigned there. To change this, set `LockedPeriods` in the `Settings` tab (for example `1,2`, or empty to open every hour).

Special lessons are defined once on the **ניהול** screen (name, and optionally teacher and room; they are kept in the `LessonCatalog` tab, which is created automatically). Each lesson in that list shows the hours it runs at; pick "הוספה לשעה…" to add an hour (it then runs at that hour for every class), or ✕ on an hour to remove it (students assigned to it go back to their regular lesson). In a student's timetable, only hours that have special lessons can be clicked, and the menu is only for choosing. Deleting a lesson from the list removes it from every hour, with its assignments.
Teachers can also edit each class's regular timetable on the **עריכת מערכת** screen: add or remove lessons, then save.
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

## Managing the system (in the spreadsheet)
The spreadsheet has a "מערכת שעות" menu:
- **הקמת הגיליון (פעם ראשונה)**: creates the tabs. Run once.
- **הוספת מורה / איפוס סיסמה**: adds a teacher or resets a password. Run once per teacher.
- **הוספת נתוני דוגמה**: adds sample data, for testing only.
- **הקמה מהירה לבדיקה**: creates a `test` teacher with a random password, plus sample data.
- **איפוס לנתוני דוגמה: כיתה אחת (כיתת שיבולת)**: deletes all classes, students, timetables, special lessons and assignments, and adds one sample class. Teachers and passwords stay. It asks before deleting.

To open or close assignment: on the Settings tab, set `AssignmentOpen` to "כן" (open) or "לא" (view only).

Before real use, delete the sample rows and the `test` teacher.

## Updating the server code
1. In `server/`, create `.clasp.json` with the project's scriptId and `"rootDir": "."`.
2. After changing `index.html`, copy it into `server/PageHtml.gs` too (between the backticks).
3. Run `clasp push --force`.
4. Run `clasp update-deployment <deploymentId>` so the existing web app address gets the new code.

Changes to `index.html` alone only need a push to this repository. GitHub Pages updates within a minute or two.
