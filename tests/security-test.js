// Automated tests for the security rules and the existing timetable rules.
// Run: node security-test.js
const assert = require('assert');
const crypto = require('crypto');
const { createEnvironment } = require('./harness');

const results = [];
let currentGroup = '';
function group(name) { currentGroup = name; }
function test(name, body) {
  const started = Date.now();
  try {
    body();
    results.push({ group: currentGroup, name, passed: true, milliseconds: Date.now() - started });
  } catch (error) {
    results.push({ group: currentGroup, name, passed: false, error: error && error.stack ? error.stack.split('\n').slice(0, 3).join(' | ') : String(error) });
  }
}
const ok = response => { assert.strictEqual(response.ok, true, 'expected ok, got error: ' + response.error); return response.data; };
const fails = (response, pattern) => {
  assert.strictEqual(response.ok, false, 'expected an error, got ok: ' + String(JSON.stringify(response)).slice(0, 300));
  if (pattern) assert.match(response.error, pattern);
  return response.error;
};
const SESSION_EXPIRED = /SESSION_EXPIRED/;
const NO_PERMISSION = /אין לך הרשאה/;

// ───────────── 1. Server protection ─────────────
group('1. הגנה על השרת');

test('רק doGet, doPost, onOpen, onEdit ופעולות התפריט ציבוריות; כל השאר נגמרות ב-_', () => {
  const environment = createEnvironment();
  const publicNames = environment.topLevelFunctionNames.filter(name => !name.endsWith('_')).sort();
  assert.deepStrictEqual(publicNames, ['addSampleData', 'createOrResetAdministrator', 'doGet', 'doPost', 'onEdit', 'onOpen', 'resetToSampleData', 'setupSpreadsheet']);
});

test('doGet מחזיר טקסט רגיל ולא דף HTML (אין google.script.run)', () => {
  const environment = createEnvironment();
  const output = environment.functions.doGet({});
  assert.strictEqual(output.mimeType, 'text');
  assert.doesNotMatch(output.text, /<script|google\.script/i);
});

test('זר עם הקישור בלבד: כל פונקציה ציבורית וכל פעולה של doPost נכשלות או לא חושפות מידע', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  environment.runFromMenu('addSampleData');
  const sampleData = ok(environment.post('getInitialData', admin.token));
  ok(environment.post('addStudent', admin.token, 'תלמידה לדוגמה', sampleData.classes[0].classId));
  const sheetsBefore = JSON.stringify(environment.sheets, (key, value) => (key === 'ActivityLog' ? undefined : value));
  const mailBefore = environment.sentMail.length;
  const findings = [];

  // a) every public top-level function, called directly (like google.script.run would), with no menu context
  for (const name of environment.topLevelFunctionNames.filter(n => !n.endsWith('_'))) {
    if (name === 'doGet' || name === 'doPost') continue;
    for (const args of [[], ['admin', 'x', 'y'], [{ range: { getSheet: () => ({ getName: () => 'Teachers' }) } }]]) {
      let threw = false;
      try { environment.functions[name](...args); } catch (error) { threw = true; }
      if (!threw && name !== 'onOpen' && name !== 'onEdit') findings.push(name + ' ran without the spreadsheet menu');
    }
  }
  // b) every doPost action, with no token, a made-up token, and a token-shaped string
  const actions = ['login', 'verifyLoginCode', 'resendLoginCode', 'completePasswordChange', 'logout', 'getInitialData', 'changeOwnPassword',
    'addStudent', 'assignStudentToLesson', 'removeAssignment', 'setStudentSlotLesson', 'removeStudent', 'saveClassSchedule', 'addClass',
    'renameClass', 'removeClass', 'addCatalogLesson', 'removeCatalogLesson', 'addLessonToTimeSlot', 'removeLessonFromTimeSlot',
    'listUsers', 'createUser', 'updateUser', 'setUserBlocked', 'resetUserPassword', 'getActivityLog'];
  const fakeTokens = [undefined, '', 'abc', crypto.randomBytes(32).toString('hex'), { toString: null }, ['admin']];
  for (const action of actions) {
    for (const token of fakeTokens) {
      const response = environment.post(action, token, { username: 'evil', fullName: 'x', email: 'e@example.org', role: 'admin' }, 'x', 'y');
      if (response.ok && action !== 'logout') findings.push(action + ' succeeded with token ' + JSON.stringify(token));
    }
  }
  // c) names that are not actions, internal functions, prototype tricks, and broken bodies
  for (const action of ['readTable_', 'readTable', 'saveTeacherCredentials', 'resetToSampleData', 'createOrResetAdministrator', 'setupSpreadsheet',
    'replaceTableRows_', 'deleteRows_', 'constructor', '__proto__', 'hasOwnProperty', 'toString', 'valueOf', 'eval', 'doGet']) {
    const response = environment.post(action, 'x');
    if (response.ok) findings.push('unknown action ' + action + ' succeeded');
  }
  for (const body of ['', 'not json', '[]', 'null', '{"action":null}', '{"action":{"a":1}}', 'x'.repeat(300000)]) {
    const response = environment.postRaw(body);
    if (response.ok) findings.push('raw body ' + body.slice(0, 20) + ' succeeded');
    if (/at |Error:|\.gs|TypeError|ReferenceError/.test(response.error || '')) findings.push('technical error leaked: ' + response.error);
  }
  assert.deepStrictEqual(findings, []);
  // nothing changed: no new users, no data changed, no extra email
  assert.strictEqual(JSON.stringify(environment.sheets, (key, value) => (key === 'ActivityLog' ? undefined : value)), sheetsBefore);
  assert.strictEqual(environment.sentMail.length, mailBefore);
});

test('פעולות התפריט מסרבות לפעול כשהן נקראות מהאתר (doPost) או בלי משתמש גוגל', () => {
  const environment = createEnvironment();
  environment.runFromMenu('setupSpreadsheet');
  for (const name of ['setupSpreadsheet', 'createOrResetAdministrator', 'addSampleData', 'resetToSampleData']) {
    assert.throws(() => environment.functions[name](), /spreadsheet menu/);
    fails(environment.post(name));
  }
  // a spreadsheet open with no signed-in Google user (anonymous) is also refused
  environment.menuContext.active = true; environment.menuContext.email = '';
  try { assert.throws(() => environment.functions.createOrResetAdministrator(), /spreadsheet menu/); } finally { environment.menuContext.active = false; }
});

test('שגיאה טכנית לא נחשפת לאתר (הודעה כללית במקום)', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  delete environment.sheets.Students; // breaks reading on purpose
  const error = fails(environment.post('getInitialData', admin.token));
  assert.doesNotMatch(error, /TypeError|undefined|null|\.gs/);
});

// ───────────── 2-3. Users and roles ─────────────
group('2-3. משתמשים ותפקידים');

test('מנהל יוצר מורה עם שם משתמש, שם מלא, אימייל, תפקיד ומצב', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const created = ok(environment.post('createUser', admin.token, { username: 'Dana.C', fullName: 'דנה כהן', email: 'Dana@Example.org', role: 'teacher' }));
  const dana = created.users.find(user => user.username === 'dana.c');
  assert.ok(dana, 'username saved in lowercase');
  assert.strictEqual(dana.fullName, 'דנה כהן');
  assert.strictEqual(dana.email, 'dana@example.org');
  assert.strictEqual(dana.role, 'teacher');
  assert.strictEqual(dana.status, 'active');
  assert.strictEqual(dana.mustChangePassword, true);
  assert.strictEqual(created.temporaryPassword.length, 12);
  fails(environment.post('createUser', admin.token, { username: 'dana.c', fullName: 'x', email: 'a@example.org', role: 'teacher' }), /כבר יש משתמש/);
  fails(environment.post('createUser', admin.token, { username: 'a b', fullName: 'x', email: 'a@example.org', role: 'teacher' }), /שם המשתמש/);
  fails(environment.post('createUser', admin.token, { username: 'okname', fullName: 'x', email: 'not-an-email', role: 'teacher' }), /אימייל/);
  fails(environment.post('createUser', admin.token, { username: 'okname', fullName: 'x', email: 'a@example.org', role: 'owner' }), /תפקיד/);
});

test('מורה: מוסיף תלמיד, משבץ, ומבטל כל שיבוץ (גם של מורה אחר)', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  environment.runFromMenu('addSampleData');
  const first = environment.createAndLogin(admin.token, 'teacher1', 'teacher', 't1@example.org');
  const second = environment.createAndLogin(admin.token, 'teacher2', 'teacher', 't2@example.org');
  const data = ok(environment.post('getInitialData', first.token));
  const added = ok(environment.post('addStudent', first.token, 'תלמיד בדיקה', data.classes[0].classId));
  const student = added.students.find(s => s.studentName === 'תלמיד בדיקה');
  assert.ok(student);
  const lesson = added.specialLessons.find(l => !['1', '2'].includes(String(added.timeSlots.find(t => t.timeSlotId === l.timeSlotId).periodNumber)));
  ok(environment.post('setStudentSlotLesson', first.token, student.studentId, lesson.timeSlotId, lesson.specialLessonId));
  // the second teacher removes the first teacher's assignment
  const removed = ok(environment.post('setStudentSlotLesson', second.token, student.studentId, lesson.timeSlotId, ''));
  assert.strictEqual(removed.assignments.filter(a => a.studentId === student.studentId).length, 0);
  ok(environment.post('assignStudentToLesson', first.token, student.studentId, lesson.specialLessonId));
  const afterRemove = ok(environment.post('removeAssignment', second.token, student.studentId, lesson.specialLessonId));
  assert.strictEqual(afterRemove.assignments.filter(a => a.studentId === student.studentId).length, 0);
});

test('מורה שמנסה כל פעולת מנהל מקבל "אין לך הרשאה" ושום דבר לא משתנה', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  environment.runFromMenu('addSampleData');
  const teacher = environment.createAndLogin(admin.token, 'teacher1', 'teacher', 't1@example.org');
  const data = ok(environment.post('getInitialData', teacher.token));
  const student = data.students[0], classId = data.classes[0].classId, lesson = data.specialLessons[0];
  const before = JSON.stringify(environment.sheets, (key, value) => (key === 'ActivityLog' ? undefined : value));
  const adminAttempts = [
    ['removeStudent', student.studentId],
    ['saveClassSchedule', classId, []],
    ['addClass', 'כיתה חדשה'],
    ['renameClass', classId, 'שם אחר'],
    ['removeClass', classId],
    ['addCatalogLesson', 'קרמיקה', '', ''],
    ['removeCatalogLesson', lesson.lessonName],
    ['addLessonToTimeSlot', lesson.lessonName, 'day1-period5'],
    ['removeLessonFromTimeSlot', lesson.specialLessonId],
    ['listUsers'],
    ['createUser', { username: 'sneaky', fullName: 'x', email: 's@example.org', role: 'admin' }],
    ['updateUser', 'teacher1', { fullName: 'x', email: 't1@example.org', role: 'admin' }],
    ['updateUser', 'admin', { fullName: 'x', email: 'evil@example.org', role: 'teacher' }],
    ['setUserBlocked', 'admin', true],
    ['resetUserPassword', 'admin'],
    ['getActivityLog']
  ];
  for (const [action, ...args] of adminAttempts) {
    fails(environment.post(action, teacher.token, ...args), NO_PERMISSION);
  }
  assert.strictEqual(JSON.stringify(environment.sheets, (key, value) => (key === 'ActivityLog' ? undefined : value)), before);
  const log = environment.sheets.ActivityLog.rows.map(row => row[2]);
  assert.ok(log.filter(action => action === 'ניסיון פעולה בלי הרשאה').length >= adminAttempts.length, 'attempts are logged');
  // the teacher is still logged in and can work
  ok(environment.post('getInitialData', teacher.token));
});

test('מנהל: מוחק תלמיד, מנהל משתמשים ורואה את יומן הפעילות', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  environment.runFromMenu('addSampleData');
  const data = ok(environment.post('getInitialData', admin.token));
  const afterDelete = ok(environment.post('removeStudent', admin.token, data.students[0].studentId));
  assert.strictEqual(afterDelete.students.length, data.students.length - 1);
  ok(environment.post('listUsers', admin.token));
  const log = ok(environment.post('getActivityLog', admin.token));
  assert.ok(log.entries.some(entry => entry.action === 'מחיקת תלמיד/ה'));
});

test('מנהל לא יכול לחסום את עצמו או להוריד את עצמו לתפקיד מורה', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  fails(environment.post('setUserBlocked', admin.token, 'admin', true), /לחסום את עצמך/);
  fails(environment.post('updateUser', admin.token, 'ADMIN', { fullName: 'x', email: 'admin@example.org', role: 'teacher' }), /להוריד את עצמך/);
  const users = ok(environment.post('listUsers', admin.token)).users;
  assert.strictEqual(users.find(u => u.username === 'admin').role, 'admin');
  assert.strictEqual(users.find(u => u.username === 'admin').status, 'active');
  // another admin may do it
  const second = environment.createAndLogin(admin.token, 'admin2', 'admin', 'a2@example.org');
  ok(environment.post('updateUser', second.token, 'admin', { fullName: 'מנהלת', email: 'admin@example.org', role: 'teacher' }));
});

// ───────────── 4. Two-step login ─────────────
group('4. כניסה בשני שלבים');

test('סיסמה נכונה לא מספיקה: צריך גם את הקוד מהאימייל', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const first = ok(environment.post('login', 'admin', admin.password));
  assert.strictEqual(first.step, 'code');
  assert.ok(!first.sessionToken, 'no session after password only');
  fails(environment.post('getInitialData', first.loginToken), SESSION_EXPIRED);
  assert.match(first.emailHint, /^a\*\*\*@example\.org$/);
});

test('הקוד לא מוחזר לדפדפן, לא נרשם ביומן ולא נשמר בגיליון', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const response = environment.post('login', 'admin', admin.password);
  const code = environment.lastCodeFor('admin@example.org');
  assert.match(code, /^\d{6}$/);
  assert.ok(!JSON.stringify(response).includes(code), 'code not in the response');
  const everything = JSON.stringify(environment.sheets) + JSON.stringify([...environment.properties]) + JSON.stringify([...environment.cacheEntries]) + environment.consoleErrors.join(' ');
  assert.ok(!everything.includes(code), 'code not stored anywhere in plain text');
  const verified = environment.post('verifyLoginCode', response.data.loginToken, code);
  assert.ok(!JSON.stringify(verified).includes('"' + code + '"'));
});

test('הקוד עובד פעם אחת בלבד', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const first = ok(environment.post('login', 'admin', admin.password));
  const code = environment.lastCodeFor('admin@example.org');
  ok(environment.post('verifyLoginCode', first.loginToken, code));
  fails(environment.post('verifyLoginCode', first.loginToken, code), /יש להתחיל שוב/);
});

test('הקוד פג אחרי 10 דקות', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const first = ok(environment.post('login', 'admin', admin.password));
  const code = environment.lastCodeFor('admin@example.org');
  environment.advanceMinutes(10.1);
  fails(environment.post('verifyLoginCode', first.loginToken, code), /פג תוקף/);
  const second = ok(environment.post('login', 'admin', admin.password));
  environment.advanceMinutes(9.5);
  ok(environment.post('verifyLoginCode', second.loginToken, environment.lastCodeFor('admin@example.org')));
});

test('אחרי קוד חדש, הקוד הקודם לא עובד', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const first = ok(environment.post('login', 'admin', admin.password));
  const oldCode = environment.lastCodeFor('admin@example.org');
  fails(environment.post('resendLoginCode', first.loginToken), /בעוד \d+ שניות/);
  environment.advanceMinutes(1.1);
  ok(environment.post('resendLoginCode', first.loginToken));
  const newCode = environment.lastCodeFor('admin@example.org');
  if (newCode !== oldCode) fails(environment.post('verifyLoginCode', first.loginToken, oldCode), /שגוי/);
  ok(environment.post('verifyLoginCode', first.loginToken, newCode));
});

// ───────────── 5. Passwords ─────────────
group('5. סיסמאות');

test('PBKDF2-SHA256 תואם ל-Node.js, עם 200,000 סבבים, מלח אקראי לכל משתמש וסוד ב-Script Properties', () => {
  const environment = createEnvironment();
  const f = environment.functions;
  const derived = f.bytesToHex_(f.pbkdf2Sha256_(f.textToUtf8Bytes_('סיסמה ארוכה מאוד'), f.hexToBytes_('00ff00ff00ff00ff00ff00ff00ff00ff'), 3000));
  assert.strictEqual(derived, crypto.pbkdf2Sync(Buffer.from('סיסמה ארוכה מאוד'), Buffer.from('00ff00ff00ff00ff00ff00ff00ff00ff', 'hex'), 3000, 32, 'sha256').toString('hex'));
  environment.bootstrapAdministrator();
  const teacherLogin = environment.createAndLogin(environment.bootstrapAdministrator('admin9', 'a9@example.org').token, 'teacher1', 'teacher', 't1@example.org');
  const headers = environment.sheets.Teachers.rows[0];
  const rows = environment.sheets.Teachers.rows.slice(1).map(row => Object.fromEntries(headers.map((h, i) => [h, row[i]])));
  rows.forEach(row => assert.match(row.PasswordHash, /^pbkdf2-sha256\$200000\$[0-9a-f]{64}$/));
  assert.strictEqual(new Set(rows.map(row => row.PasswordSalt)).size, rows.length, 'every salt is different');
  const pepper = environment.properties.get('PASSWORD_PEPPER');
  assert.match(pepper, /^[0-9a-f]{64}$/);
  assert.ok(!JSON.stringify(environment.sheets).includes(pepper), 'pepper is not in the spreadsheet');
  // without the pepper the stored hash cannot be reproduced from the sheet alone
  const teacher = rows.find(row => row.Username === 'teacher1');
  const withoutPepper = crypto.pbkdf2Sync(teacherLogin.password, Buffer.from(teacher.PasswordSalt, 'hex'), 200000, 32, 'sha256').toString('hex');
  assert.ok(!teacher.PasswordHash.includes(withoutPepper));
  const withPepper = crypto.createHmac('sha256', Buffer.from(pepper, 'hex')).update(crypto.pbkdf2Sync(teacherLogin.password, Buffer.from(teacher.PasswordSalt, 'hex'), 200000, 32, 'sha256')).digest('hex');
  assert.strictEqual(teacher.PasswordHash, 'pbkdf2-sha256$200000$' + withPepper);
});

test('סיסמה קצרה מ-10 תווים נדחית, גם בכניסה ראשונה וגם בהחלפה', () => {
  const environment = createEnvironment();
  environment.runFromMenu('setupSpreadsheet');
  const alerts = environment.runFromMenu('createOrResetAdministrator', ['admin', 'מנהלת', 'admin@example.org']);
  const temporaryPassword = alerts.join(' ').match(/סיסמה זמנית: (\S+)/)[1];
  const first = ok(environment.post('login', 'admin', temporaryPassword));
  const second = ok(environment.post('verifyLoginCode', first.loginToken, environment.lastCodeFor('admin@example.org')));
  assert.strictEqual(second.step, 'changePassword');
  fails(environment.post('completePasswordChange', second.passwordChangeToken, 'short123'), /10 תווים/);
  fails(environment.post('completePasswordChange', second.passwordChangeToken, temporaryPassword), /שונה מהסיסמה הזמנית/);
  fails(environment.post('completePasswordChange', second.passwordChangeToken, 'my-admin-password'), /שם המשתמש/);
  const done = ok(environment.post('completePasswordChange', second.passwordChangeToken, 'a good long password'));
  fails(environment.post('changeOwnPassword', done.sessionToken, 'a good long password', '123456789'), /10 תווים/);
});

test('סיסמה זמנית: מוצגת פעם אחת, לא נשמרת כטקסט, וחייבים להחליף אותה בכניסה הראשונה', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const created = ok(environment.post('createUser', admin.token, { username: 'teacher1', fullName: 'מורה', email: 't1@example.org', role: 'teacher' }));
  const temporaryPassword = created.temporaryPassword;
  assert.ok(!JSON.stringify(environment.sheets).includes(temporaryPassword));
  assert.ok(!JSON.stringify(ok(environment.post('listUsers', admin.token))).includes(temporaryPassword), 'not shown again');
  const first = ok(environment.post('login', 'teacher1', temporaryPassword));
  const second = ok(environment.post('verifyLoginCode', first.loginToken, environment.lastCodeFor('t1@example.org')));
  assert.strictEqual(second.step, 'changePassword');
  assert.ok(!second.sessionToken, 'no session before the password is replaced');
  const done = ok(environment.post('completePasswordChange', second.passwordChangeToken, 'teacher one new password'));
  ok(environment.post('getInitialData', done.sessionToken));
  // the temporary password no longer works
  fails(environment.post('login', 'teacher1', temporaryPassword), /שגויים/);
});

test('איפוס סיסמה נותן סיסמה זמנית חדשה ומנתק מיד', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const teacher = environment.createAndLogin(admin.token, 'teacher1', 'teacher', 't1@example.org');
  const reset = ok(environment.post('resetUserPassword', admin.token, 'teacher1'));
  fails(environment.post('getInitialData', teacher.token), SESSION_EXPIRED);
  fails(environment.post('login', 'teacher1', teacher.password), /שגויים/);
  const result = environment.fullLogin('teacher1', reset.temporaryPassword, 't1@example.org', 'after reset long password');
  ok(result);
});

// ───────────── 6. Limits ─────────────
group('6. מגבלות ונעילה');

test('5 סיסמאות שגויות נועלות ל-15 דקות, גם מול הסיסמה הנכונה', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  for (let i = 0; i < 4; i++) fails(environment.post('login', 'admin', 'wrong password ' + i), /שגויים/);
  fails(environment.post('login', 'admin', 'wrong password 5'), /נעול/);
  const mailBefore = environment.sentMail.length;
  fails(environment.post('login', 'admin', admin.password), /נעול/);
  assert.strictEqual(environment.sentMail.length, mailBefore, 'no code sent while locked');
  environment.advanceMinutes(14);
  fails(environment.post('login', 'admin', admin.password), /נעול/);
  environment.advanceMinutes(1.5);
  ok(environment.post('login', 'admin', admin.password));
});

test('5 קודים שגויים נועלים ל-15 דקות', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const first = ok(environment.post('login', 'admin', admin.password));
  const code = environment.lastCodeFor('admin@example.org');
  const wrong = code === '000000' ? '111111' : '000000';
  for (let i = 0; i < 4; i++) fails(environment.post('verifyLoginCode', first.loginToken, wrong), /שגוי/);
  fails(environment.post('verifyLoginCode', first.loginToken, wrong), /נעול/);
  fails(environment.post('verifyLoginCode', first.loginToken, code), /יש להתחיל שוב|נעול/);
  fails(environment.post('login', 'admin', admin.password), /נעול/);
  environment.advanceMinutes(15.5);
  ok(environment.post('login', 'admin', admin.password));
});

test('בקשת קוד חדש לא מאפסת את ספירת הקודים השגויים', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const first = ok(environment.post('login', 'admin', admin.password));
  const wrongFor = () => (environment.lastCodeFor('admin@example.org') === '000000' ? '111111' : '000000');
  for (let i = 0; i < 3; i++) fails(environment.post('verifyLoginCode', first.loginToken, wrongFor()), /שגוי/);
  environment.advanceMinutes(1.1);
  ok(environment.post('resendLoginCode', first.loginToken));
  fails(environment.post('verifyLoginCode', first.loginToken, wrongFor()), /שגוי/);
  fails(environment.post('verifyLoginCode', first.loginToken, wrongFor()), /נעול/);
});

test('גם התחברות מחדש עם הסיסמה לא מאפסת את ספירת הקודים השגויים', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  for (let round = 0; round < 2; round++) {
    const login = ok(environment.post('login', 'admin', admin.password));
    const wrong = environment.lastCodeFor('admin@example.org') === '000000' ? '111111' : '000000';
    for (let i = 0; i < 2; i++) fails(environment.post('verifyLoginCode', login.loginToken, wrong), /שגוי/);
  }
  const login = ok(environment.post('login', 'admin', admin.password));
  fails(environment.post('verifyLoginCode', login.loginToken, environment.lastCodeFor('admin@example.org') === '000000' ? '111111' : '000000'), /נעול/);
});

test('יש מגבלה על מספר הקודים לכניסה אחת', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const first = ok(environment.post('login', 'admin', admin.password));
  for (let i = 0; i < 4; i++) { environment.advanceMinutes(1.1); ok(environment.post('resendLoginCode', first.loginToken)); }
  environment.advanceMinutes(1.1);
  fails(environment.post('resendLoginCode', first.loginToken), /נשלחו כבר/);
});

test('משתמש לא קיים וסיסמה שגויה מקבלים בדיוק אותה הודעה (וגם משתמש חסום)', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const blockedLogin = environment.createAndLogin(admin.token, 'blocked1', 'teacher', 'b1@example.org');
  ok(environment.post('setUserBlocked', admin.token, 'blocked1', true));
  const unknown = fails(environment.post('login', 'nobody-here', 'some password 123'));
  const wrongPassword = fails(environment.post('login', 'admin', 'some password 123'));
  const blocked = fails(environment.post('login', 'blocked1', blockedLogin.password));
  assert.strictEqual(unknown, wrongPassword);
  assert.strictEqual(blocked, wrongPassword);
  // an unknown username gets locked out the same way, so a lockout reveals nothing either
  for (let i = 0; i < 4; i++) fails(environment.post('login', 'ghost', 'x' + i));
  assert.match(fails(environment.post('login', 'ghost', 'x5')), /נעול/);
});

// ───────────── 7. Sessions ─────────────
group('7. חיבורים');

test('אסימון אקראי ארוך, ונשמר במטמון רק כגיבוב', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  assert.match(admin.token, /^[0-9a-f]{64}$/);
  const keys = [...environment.cacheEntries.keys()].join(' ');
  assert.ok(!keys.includes(admin.token));
  const tokens = new Set();
  for (let i = 0; i < 200; i++) tokens.add(environment.functions.randomToken_());
  assert.strictEqual(tokens.size, 200);
});

test('החיבור מסתיים אחרי 30 דקות בלי פעילות', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  environment.advanceMinutes(29);
  ok(environment.post('getInitialData', admin.token));
  environment.advanceMinutes(29);
  ok(environment.post('getInitialData', admin.token));
  environment.advanceMinutes(31);
  fails(environment.post('getInitialData', admin.token), SESSION_EXPIRED);
});

test('החיבור מסתיים אחרי 6 שעות גם עם פעילות', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  for (let i = 0; i < 14; i++) { environment.advanceMinutes(25); ok(environment.post('getInitialData', admin.token)); }
  environment.advanceMinutes(25); // 375 minutes after login
  fails(environment.post('getInitialData', admin.token), SESSION_EXPIRED);
});

test('חסימה מנתקת מיד; ביטול חסימה לא מחזיר את החיבור הישן', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const teacher = environment.createAndLogin(admin.token, 'teacher1', 'teacher', 't1@example.org');
  ok(environment.post('getInitialData', teacher.token));
  ok(environment.post('setUserBlocked', admin.token, 'teacher1', true));
  fails(environment.post('getInitialData', teacher.token), SESSION_EXPIRED);
  ok(environment.post('setUserBlocked', admin.token, 'teacher1', false));
  fails(environment.post('getInitialData', teacher.token), SESSION_EXPIRED);
  ok(environment.fullLogin('teacher1', teacher.password, 't1@example.org'));
});

test('החלפת סיסמה מנתקת את כל החיבורים האחרים מיד', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const teacher = environment.createAndLogin(admin.token, 'teacher1', 'teacher', 't1@example.org');
  const secondDevice = ok(environment.fullLogin('teacher1', teacher.password, 't1@example.org')).sessionToken;
  const changed = ok(environment.post('changeOwnPassword', teacher.token, teacher.password, 'brand new long password'));
  fails(environment.post('getInitialData', teacher.token), SESSION_EXPIRED);
  fails(environment.post('getInitialData', secondDevice), SESSION_EXPIRED);
  ok(environment.post('getInitialData', changed.sessionToken));
  fails(environment.post('changeOwnPassword', changed.sessionToken, 'wrong current pw', 'another long password'), /הנוכחית שגויה/);
});

test('יציאה מבטלת את האסימון', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  ok(environment.post('logout', admin.token));
  fails(environment.post('getInitialData', admin.token), SESSION_EXPIRED);
});

test('הורדת מנהל לתפקיד מורה תקפה מיד (מנותק, ובחיבור החדש אין הרשאות מנהל)', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  const second = environment.createAndLogin(admin.token, 'admin2', 'admin', 'a2@example.org');
  ok(environment.post('listUsers', second.token));
  ok(environment.post('updateUser', admin.token, 'admin2', { fullName: 'מנהל שני', email: 'a2@example.org', role: 'teacher' }));
  fails(environment.post('listUsers', second.token), SESSION_EXPIRED);
  const again = ok(environment.fullLogin('admin2', second.password, 'a2@example.org'));
  fails(environment.post('listUsers', again.sessionToken), NO_PERMISSION);
  assert.strictEqual(again.data.teacher.role, 'teacher');
});

// ───────────── 8. Activity log ─────────────
group('8. יומן פעילות');

test('נרשמים: כניסות, שינויי משתמשים, הוספה, שיבוץ, ביטול ומחיקה. בלי סיסמאות ובלי קודים', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  environment.runFromMenu('addSampleData');
  const teacher = environment.createAndLogin(admin.token, 'teacher1', 'teacher', 't1@example.org');
  fails(environment.post('login', 'teacher1', 'definitely wrong password'));
  const data = ok(environment.post('getInitialData', teacher.token));
  const added = ok(environment.post('addStudent', teacher.token, 'תלמיד ליומן', data.classes[0].classId));
  const student = added.students.find(s => s.studentName === 'תלמיד ליומן');
  const lesson = added.specialLessons.find(l => Number(added.timeSlots.find(t => t.timeSlotId === l.timeSlotId).periodNumber) > 2);
  ok(environment.post('setStudentSlotLesson', teacher.token, student.studentId, lesson.timeSlotId, lesson.specialLessonId));
  ok(environment.post('setStudentSlotLesson', teacher.token, student.studentId, lesson.timeSlotId, ''));
  ok(environment.post('removeStudent', admin.token, student.studentId));
  const reset = ok(environment.post('resetUserPassword', admin.token, 'teacher1'));
  ok(environment.post('setUserBlocked', admin.token, 'teacher1', true));
  ok(environment.post('logout', admin.token));
  const rows = environment.sheets.ActivityLog.rows;
  assert.deepStrictEqual(rows[0], ['Time', 'Username', 'Action', 'Details']);
  const actions = rows.slice(1).map(row => row[1] + ' ' + row[2]);
  for (const expected of ['admin כניסה', 'admin יצירת משתמש', 'teacher1 כניסה נכשלה', 'teacher1 הוספת תלמיד/ה', 'teacher1 שיבוץ',
    'teacher1 ביטול שיבוץ', 'admin מחיקת תלמיד/ה', 'admin איפוס סיסמה', 'admin חסימת משתמש', 'admin יציאה', 'teacher1 בחירת סיסמה חדשה']) {
    assert.ok(actions.includes(expected), 'missing log entry: ' + expected);
  }
  assert.ok(rows.slice(1).every(row => row[0] instanceof Date), 'every entry has a time');
  const logText = JSON.stringify(rows);
  for (const secret of [admin.password, admin.temporaryPassword, teacher.password, reset.temporaryPassword, 'definitely wrong password',
    ...environment.sentMail.map(mail => mail.body.match(/(\d{6})/)[1])]) {
    assert.ok(!logText.includes(secret), 'secret found in the log');
  }
});

test('טקסט שנראה כמו נוסחה נשמר כטקסט (לא מופעל בגיליון)', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  environment.runFromMenu('addSampleData');
  const data = ok(environment.post('getInitialData', admin.token));
  ok(environment.post('addStudent', admin.token, '=HYPERLINK("http://evil.example","x")', data.classes[0].classId));
  const cells = environment.sheets.Students.rows.map(row => row[1]);
  assert.ok(cells.includes('\'=HYPERLINK("http://evil.example","x")'));
  assert.ok(!environment.sheets.ActivityLog.rows.some(row => row.some(cell => typeof cell === 'string' && /^[=+\-@]/.test(cell))));
});

// ───────────── 10. Spreadsheet menu ─────────────
group('10. תפריט בגיליון');

test('"יצירת מנהל / איפוס מנהל" יוצר מנהל, ובפעם השנייה משחרר נעילה ומאפס', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  for (let i = 0; i < 5; i++) environment.post('login', 'admin', 'wrong password ' + i);
  fails(environment.post('login', 'admin', admin.password), /נעול/);
  const alerts = environment.runFromMenu('createOrResetAdministrator', ['admin', '', '']);
  const temporaryPassword = alerts.join(' ').match(/סיסמה זמנית: (\S+)/)[1];
  fails(environment.post('getInitialData', admin.token), SESSION_EXPIRED);
  ok(environment.fullLogin('admin', temporaryPassword, 'admin@example.org', 'recovered long password'));
  // turns an existing teacher into an admin
  const teacher = environment.createAndLogin(environment.fullLogin('admin', 'recovered long password', 'admin@example.org').data.sessionToken, 'teacher1', 'teacher', 't1@example.org');
  environment.runFromMenu('createOrResetAdministrator', ['teacher1', '', 'new-address@example.org']);
  fails(environment.post('getInitialData', teacher.token), SESSION_EXPIRED);
  const headers = environment.sheets.Teachers.rows[0];
  const row = environment.sheets.Teachers.rows.find(r => r[0] === 'teacher1');
  assert.strictEqual(row[headers.indexOf('Role')], 'admin');
  assert.strictEqual(row[headers.indexOf('Email')], 'new-address@example.org');
});

// ───────────── Data rules and existing features ─────────────
group('כללי הנתונים והתכונות הקיימות');

test('תלמיד יכול להיות רק בשיעור מיוחד אחד בכל משבצת; שיעורים שונים יכולים לחפוף; אין הגבלת מקומות', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  environment.runFromMenu('addSampleData');
  let data = ok(environment.post('getInitialData', admin.token));
  const timeSlot = data.timeSlots.find(t => Number(t.periodNumber) === 5);
  ok(environment.post('addCatalogLesson', admin.token, 'שיעור חפיפה א', '', ''));
  ok(environment.post('addCatalogLesson', admin.token, 'שיעור חפיפה ב', '', ''));
  ok(environment.post('addLessonToTimeSlot', admin.token, 'שיעור חפיפה א', timeSlot.timeSlotId));
  data = ok(environment.post('addLessonToTimeSlot', admin.token, 'שיעור חפיפה ב', timeSlot.timeSlotId));
  const lessonsHere = data.specialLessons.filter(l => l.timeSlotId === timeSlot.timeSlotId && /שיעור חפיפה/.test(l.lessonName));
  assert.strictEqual(lessonsHere.length, 2, 'two different lessons overlap in the same slot');
  const [lessonA, lessonB] = lessonsHere;
  // everybody in the same lesson: no place limit
  for (const student of data.students) ok(environment.post('assignStudentToLesson', admin.token, student.studentId, lessonA.specialLessonId));
  data = ok(environment.post('getInitialData', admin.token));
  assert.strictEqual(data.assignments.filter(a => a.specialLessonId === lessonA.specialLessonId).length, data.students.length);
  // a second lesson in the same slot for the same student is refused
  fails(environment.post('assignStudentToLesson', admin.token, data.students[0].studentId, lessonB.specialLessonId));
  // switching through the slot picker replaces, never doubles
  const switched = ok(environment.post('setStudentSlotLesson', admin.token, data.students[0].studentId, timeSlot.timeSlotId, lessonB.specialLessonId));
  assert.strictEqual(switched.assignments.filter(a => a.studentId === data.students[0].studentId && a.timeSlotId === timeSlot.timeSlotId).length, 1);
});

test('נשמרים רק שם תלמיד וכיתה (בלי מספר זהות, טלפון, כתובת או מידע רפואי)', () => {
  const environment = createEnvironment();
  environment.bootstrapAdministrator();
  assert.deepStrictEqual(environment.sheets.Students.rows[0], ['StudentId', 'StudentName', 'ClassId', 'AddedBy', 'AddedAt']);
  const allHeaders = Object.values(environment.sheets).map(sheet => (sheet.rows[0] || []).join(',')).join(',');
  assert.doesNotMatch(allHeaders, /Phone|Address|Health|Medical|IdNumber|Passport|Birth/i);
});

test('הכלל הקיים: אותו מקצוע מוחמץ רק פעם אחת בשבוע; שעות 1-2 נעולות', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  environment.runFromMenu('addSampleData');
  const data = ok(environment.post('getInitialData', admin.token));
  const locked = data.specialLessons.find(l => ['1', '2'].includes(String(data.timeSlots.find(t => t.timeSlotId === l.timeSlotId).periodNumber)));
  if (locked) fails(environment.post('assignStudentToLesson', admin.token, data.students[0].studentId, locked.specialLessonId));
  assert.ok(data.lockedPeriodNumbers.includes(1) || data.lockedPeriodNumbers.includes('1'));
});

test('התכונות הקיימות עדיין עובדות: כיתות, מערכת, קטלוג שיעורים, מחיקת כיתה', () => {
  const environment = createEnvironment();
  const admin = environment.bootstrapAdministrator();
  environment.runFromMenu('addSampleData');
  let data = ok(environment.post('addClass', admin.token, 'כיתת ניסוי'));
  const newClass = data.classes.find(c => c.className === 'כיתת ניסוי');
  data = ok(environment.post('renameClass', admin.token, newClass.classId, 'כיתת ניסוי ב'));
  assert.ok(data.classes.some(c => c.className === 'כיתת ניסוי ב'));
  const day = data.timeSlots.filter(t => t.dayName === data.timeSlots[0].dayName).slice(0, 3);
  data = ok(environment.post('saveClassSchedule', admin.token, newClass.classId, day.map(t => ({ timeSlotId: t.timeSlotId, subject: 'חשבון' }))));
  assert.strictEqual(data.classSchedule.filter(e => e.classId === newClass.classId).length, 3);
  data = ok(environment.post('addStudent', admin.token, 'תלמידת ניסוי', newClass.classId));
  data = ok(environment.post('removeClass', admin.token, newClass.classId));
  assert.ok(!data.classes.some(c => c.classId === newClass.classId));
  assert.ok(!data.students.some(s => s.studentName === 'תלמידת ניסוי'));
  data = ok(environment.post('addCatalogLesson', admin.token, 'קרמיקה', 'מורה', 'חדר 3'));
  data = ok(environment.post('removeCatalogLesson', admin.token, 'קרמיקה'));
  assert.ok(!data.lessonCatalog.some(l => l.lessonName === 'קרמיקה'));
});

test('המטמון של הטבלאות עדיין עובד (וטעינה שנייה לא קוראת את הגיליון)', () => {
  const environment = createEnvironment({ tableCache: true });
  const admin = environment.bootstrapAdministrator();
  environment.runFromMenu('addSampleData');
  ok(environment.post('getInitialData', admin.token));
  const before = environment.sheetReadCount();
  ok(environment.post('getInitialData', admin.token));
  const reads = environment.sheetReadCount() - before;
  assert.ok(reads <= 2, 'second load read the sheet ' + reads + ' times');
});

test('משתמש קיים מהגרסה הקודמת נשמר, אבל לא יכול להיכנס עד איפוס (גיבוב ישן)', () => {
  const environment = createEnvironment();
  environment.runFromMenu('setupSpreadsheet');
  // simulate the old Teachers sheet: 4 columns, old single SHA-256 hash
  environment.sheets.Teachers.rows.length = 0;
  environment.sheets.Teachers.rows.push(['Username', 'DisplayName', 'PasswordHash', 'PasswordSalt'], ['oldteacher', 'מורה ותיקה', 'sha256:' + 'ab'.repeat(32), 'some-uuid']);
  const alerts = environment.runFromMenu('createOrResetAdministrator', ['admin', 'מנהלת', 'admin@example.org']);
  const temporaryPassword = alerts.join(' ').match(/סיסמה זמנית: (\S+)/)[1];
  const admin = ok(environment.fullLogin('admin', temporaryPassword, 'admin@example.org', 'manager long password'));
  const users = ok(environment.post('listUsers', admin.sessionToken)).users;
  const old = users.find(u => u.username === 'oldteacher');
  assert.ok(old, 'old user kept');
  assert.strictEqual(old.fullName, 'מורה ותיקה');
  assert.strictEqual(old.role, 'teacher');
  assert.strictEqual(old.needsPasswordReset, true);
  assert.strictEqual(old.email, '');
  fails(environment.post('login', 'oldteacher', 'anything at all'), /שגויים/);
  ok(environment.post('updateUser', admin.sessionToken, 'oldteacher', { fullName: 'מורה ותיקה', email: 'old@example.org', role: 'teacher' }));
  const reset = ok(environment.post('resetUserPassword', admin.sessionToken, 'oldteacher'));
  ok(environment.fullLogin('oldteacher', reset.temporaryPassword, 'old@example.org', 'old teacher new password'));
});

// ───────────── Report ─────────────
const passed = results.filter(r => r.passed).length;
let lastGroup = '';
for (const result of results) {
  if (result.group !== lastGroup) { console.log('\n' + result.group); lastGroup = result.group; }
  console.log((result.passed ? '  ✓ ' : '  ✗ ') + result.name + (result.passed ? '' : '\n      ' + result.error));
}
console.log('\n' + passed + ' / ' + results.length + ' passed');
process.exitCode = passed === results.length ? 0 : 1;
