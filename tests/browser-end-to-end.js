// The real page (index.html) talking to the real server code (Code.gs) running on the mock Google services.
// Checks the three login steps, the admin users screen, and what a teacher can and cannot see.
const { chromium } = require('playwright');
const assert = require('assert');
const fs = require('fs');
const { createEnvironment } = require('./harness');

const OUTPUT = require('path').join(require('os').tmpdir(), 'timetable-test-shots');
fs.mkdirSync(OUTPUT, { recursive: true });
const results = [];
const check = (name, condition) => { results.push({ name, passed: Boolean(condition) }); };

(async () => {
  const environment = createEnvironment();
  environment.runFromMenu('setupSpreadsheet');
  const alerts = environment.runFromMenu('createOrResetAdministrator', ['admin', 'רונית מנהלת', 'admin@example.org']);
  const adminTemporaryPassword = alerts.join(' ').match(/סיסמה זמנית: (\S+)/)[1];
  environment.runFromMenu('addSampleData');

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 });
  const requests = [];
  await page.route('https://script.google.com/**', route => {
    const request = JSON.parse(route.request().postData());
    requests.push(request.action);
    const response = environment.post(request.action, ...request.args);
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(response) });
  });
  await page.route('https://danosy.github.io/**', route => {
    const name = route.request().url().split('/').pop().split('?')[0];
    route.fulfill({ path: require('path').join(__dirname, '..', name) });
  });
  page.on('pageerror', error => results.push({ name: 'page error: ' + error.message, passed: false }));
  await page.goto('file://' + require('path').join(__dirname, '..', 'index.html'));

  // ── Admin, first login: password → code → new password ──
  await page.fill('#usernameInput', 'admin');
  await page.fill('#passwordInput', 'wrong password here');
  await page.click('#loginButton');
  await page.waitForFunction(() => document.getElementById('loginMessage').textContent !== '');
  check('wrong password shows the shared error', (await page.textContent('#loginMessage')).includes('שם משתמש או סיסמה שגויים'));

  await page.fill('#passwordInput', adminTemporaryPassword);
  await page.click('#loginButton');
  await page.waitForSelector('#codeForm:not([hidden])');
  check('code step appears after the password', true);
  check('email hint is masked', (await page.textContent('#codeEmailHint')) === 'a***@example.org');
  check('resend is disabled for a minute', await page.isDisabled('#resendCodeButton'));
  await page.screenshot({ path: OUTPUT + '/1-code-step.png' });

  const realCode = environment.lastCodeFor('admin@example.org');
  check('the code never reached the browser', !(await page.content()).includes(realCode));
  await page.fill('#codeInput', realCode === '123456' ? '654321' : '123456');
  await page.click('#codeButton');
  await page.waitForFunction(() => document.getElementById('loginMessage').textContent !== '');
  check('wrong code shows an error and stays on the code step', (await page.textContent('#loginMessage')).includes('הקוד שגוי') && await page.isVisible('#codeForm'));

  await page.fill('#codeInput', realCode);
  await page.click('#codeButton');
  await page.waitForSelector('#newPasswordForm:not([hidden])');
  await page.screenshot({ path: OUTPUT + '/2-new-password-step.png' });
  await page.fill('#newPasswordInput', 'short');
  await page.fill('#newPasswordRepeatInput', 'short');
  await page.click('#newPasswordButton');
  await page.waitForTimeout(300);
  check('short new password is refused (browser blocks it, still on the step)', await page.isVisible('#newPasswordForm') &&
    await page.$eval('#newPasswordInput', input => input.validity.tooShort || !input.checkValidity()));
  await page.fill('#newPasswordInput', 'רונית סיסמה ארוכה 2027');
  await page.fill('#newPasswordRepeatInput', 'רונית סיסמה ארוכה 2027');
  await page.click('#newPasswordButton');
  await page.waitForSelector('#applicationView:not([hidden])');
  check('admin reaches the timetable', true);
  check('admin sees the users button', await page.isVisible('#usersButton'));
  check('admin sees the edit schedule button', await page.isVisible('#editScheduleButton'));

  // ── Admin: users screen ──
  await page.click('#usersButton');
  await page.waitForSelector('#usersTable');
  await page.fill('.new-user-form input >> nth=0', 'dana.t');
  await page.fill('.new-user-form input >> nth=1', 'דנה (מורה לדוגמה)');
  await page.fill('.new-user-form input >> nth=2', 'dana@example.org');
  await page.click('.new-user-form button[type=submit]');
  await page.waitForSelector('#temporaryPasswordValue');
  const teacherTemporaryPassword = (await page.textContent('#temporaryPasswordValue')).trim();
  check('temporary password shown once (12 characters)', teacherTemporaryPassword.length === 12);
  await page.screenshot({ path: OUTPUT + '/3-temporary-password.png' });
  await page.click('#formDialog .dialog-actions button');
  check('temporary password is gone after closing', !(await page.content()).includes(teacherTemporaryPassword));
  await page.waitForFunction(() => document.querySelectorAll('#activityLogTable tbody tr').length > 2);
  check('new user listed', (await page.textContent('#usersTable')).includes('dana.t'));
  check('activity log shows the new user', (await page.textContent('#activityLogTable')).includes('יצירת משתמש'));
  check('own row has no block button', !(await page.$$eval('#usersTable tr[data-username=admin] button', buttons => buttons.map(b => b.textContent))).includes('חסימה'));
  await page.screenshot({ path: OUTPUT + '/4-users-screen.png', fullPage: true });

  // ── Teacher: first login and what a teacher sees ──
  await page.click('#logoutButton');
  await page.waitForSelector('#loginView:not([hidden])');
  await page.fill('#usernameInput', 'dana.t');
  await page.fill('#passwordInput', teacherTemporaryPassword);
  await page.click('#loginButton');
  await page.waitForSelector('#codeForm:not([hidden])');
  await page.fill('#codeInput', environment.lastCodeFor('dana@example.org'));
  await page.click('#codeButton');
  await page.waitForSelector('#newPasswordForm:not([hidden])');
  await page.fill('#newPasswordInput', 'גן של פרחים בחורף 7');
  await page.fill('#newPasswordRepeatInput', 'גן של פרחים בחורף 7');
  await page.click('#newPasswordButton');
  await page.waitForSelector('#applicationView:not([hidden])');
  check('teacher does not see the users button', !(await page.isVisible('#usersButton')));
  check('teacher does not see the edit schedule button', !(await page.isVisible('#editScheduleButton')));
  await page.screenshot({ path: OUTPUT + '/5-teacher-timetable.png' });

  await page.click('#manageButton');
  await page.waitForSelector('#manageStudentsTab:not([hidden]) form');
  const manageText = await page.textContent('#manageStudentsTab');
  check('teacher manage screen has no class or lesson management', !manageText.includes('שיעורים מיוחדים ושעות') && !(await page.$('#lessonCatalogCard')));
  check('teacher sees no delete buttons for students', (await page.$$('#manageStudentsTab button.danger')).length === 0);
  await page.fill('#manageStudentsTab input[type=text]', 'תלמיד לדוגמה חדש');
  await page.click('#manageStudentsTab form button[type=submit]');
  await page.waitForFunction(() => document.getElementById('manageStudentsTab').textContent.includes('תלמיד לדוגמה חדש'));
  check('teacher can add a student', true);
  await page.screenshot({ path: OUTPUT + '/6-teacher-manage.png' });

  // ── Teacher changes own password from the name button ──
  await page.click('#teacherNameLabel');
  await page.waitForSelector('#formDialog:not([hidden])');
  const inputs = await page.$$('#formDialog input');
  await inputs[0].fill('גן של פרחים בחורף 7');
  await inputs[1].fill('ים כחול וחול לבן 8');
  await inputs[2].fill('ים כחול וחול לבן 8');
  await page.click('#formDialog button[type=submit]');
  await page.waitForSelector('#formDialog', { state: 'hidden' });
  await page.click('#refreshButton');
  await page.waitForTimeout(300);
  check('session keeps working after changing own password', await page.isVisible('#applicationView'));

  // ── Admin blocks the teacher: the teacher's next action logs out ──
  const adminSession = environment.fullLogin('admin', 'רונית סיסמה ארוכה 2027', 'admin@example.org');
  environment.post('setUserBlocked', adminSession.data.sessionToken, 'dana.t', true);
  await page.click('#refreshButton');
  await page.waitForSelector('#loginView:not([hidden])');
  check('blocked teacher is sent back to the login screen', (await page.textContent('#loginMessage')).includes('החיבור הסתיים'));

  check('page never calls google.script.run', !(await page.content()).includes('google.script.run'));
  await browser.close();

  for (const result of results) console.log((result.passed ? '  ✓ ' : '  ✗ ') + result.name);
  const passed = results.filter(r => r.passed).length;
  console.log('\n' + passed + ' / ' + results.length + ' passed');
  process.exitCode = passed === results.length ? 0 : 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
