// הממשק (Index.html) שמור כאן כמחרוזת, כי עורך ה-HTML של גוגל משנה תגיות בזמן הדבקה.
// כדי לשנות את הממשק: עורכים את Index.html ומחליפים את כל מה שבין הגרשיים ההפוכים.
function getPageHtml() {
return PAGE_HTML;
}

const PAGE_HTML = String.raw`<!DOCTYPE html>
<html dir="rtl" lang="he">
<head>
  <base target="_top">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>מערכת שיבוץ שיעורים</title>
  <style>
    :root {
      --color-background: #f4f6f9;
      --color-surface: #ffffff;
      --color-border: #d9dee7;
      --color-text: #1f2933;
      --color-muted: #6b7684;
      --color-primary: #2463eb;
      --color-primary-dark: #1b4fc0;
      --color-special: #fff4d6;
      --color-special-border: #e8b931;
      --color-danger: #c62828;
      --color-success: #2e7d32;
      --color-disabled: #eef0f3;
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    body {
      margin: 0;
      font-family: "Segoe UI", Arial, sans-serif;
      background: var(--color-background);
      color: var(--color-text);
      font-size: 15px;
      text-align: right;
    }
    h1 { font-size: 22px; margin: 0 0 16px; }
    h2 { font-size: 18px; margin: 0 0 12px; }
    h3 { font-size: 15px; margin: 0 0 8px; }
    button, select, input {
      font: inherit;
      border-radius: 6px;
      border: 1px solid var(--color-border);
      padding: 7px 12px;
    }
    button {
      background: var(--color-primary);
      border-color: var(--color-primary);
      color: #ffffff;
      cursor: pointer;
    }
    button:hover:not(:disabled) { background: var(--color-primary-dark); }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    button.secondary { background: var(--color-surface); color: var(--color-text); border-color: var(--color-border); }
    button.secondary:hover:not(:disabled) { background: var(--color-disabled); }
    button.danger { background: var(--color-surface); color: var(--color-danger); border-color: var(--color-danger); padding: 3px 9px; font-size: 13px; }
    button.danger:hover:not(:disabled) { background: #fdecec; }
    button.small { padding: 3px 10px; font-size: 13px; }
    select, input { background: var(--color-surface); color: var(--color-text); }
    label { display: block; margin-bottom: 12px; }
    label > input, label > select { display: block; width: 100%; margin-top: 4px; }

    .card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 10px; padding: 18px; }
    .login-card { max-width: 380px; margin: 60px auto; }
    .error { color: var(--color-danger); min-height: 20px; margin: 8px 0 0; }

    .top-bar {
      display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
      background: var(--color-surface); border-bottom: 1px solid var(--color-border); padding: 10px 18px;
    }
    .top-bar .title { font-weight: 700; font-size: 17px; }
    .top-bar .spacer { flex: 1; }
    .top-bar .teacher-name { color: var(--color-muted); }

    .banner { background: #fdecec; color: var(--color-danger); padding: 8px 18px; border-bottom: 1px solid #f3c1c1; }
    .tabs { display: flex; gap: 4px; padding: 12px 18px 0; flex-wrap: wrap; }
    .tabs button { background: transparent; color: var(--color-muted); border: none; border-bottom: 3px solid transparent; border-radius: 0; padding: 8px 14px; }
    .tabs button:hover { background: transparent; color: var(--color-text); }
    .tabs button.active { color: var(--color-primary); border-bottom-color: var(--color-primary); font-weight: 600; }

    main { padding: 16px 18px 40px; }
    .status { margin: 12px 18px 0; padding: 9px 14px; border-radius: 6px; }
    .status.success { background: #e7f5e8; color: var(--color-success); }
    .status.error { background: #fdecec; color: var(--color-danger); }

    .toolbar { display: flex; gap: 10px; align-items: flex-end; flex-wrap: wrap; margin-bottom: 14px; }
    .toolbar label { margin: 0; min-width: 180px; }
    .columns { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 800px) { .columns { grid-template-columns: 1fr; } }

    .list { list-style: none; margin: 0; padding: 0; }
    .list li { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 4px; border-bottom: 1px solid var(--color-disabled); }
    .list li:last-child { border-bottom: none; }
    .list .secondary-text { color: var(--color-muted); font-size: 13px; }
    .list li.unavailable { color: var(--color-muted); }
    .badge { font-size: 12px; padding: 2px 8px; border-radius: 10px; background: var(--color-disabled); color: var(--color-muted); white-space: nowrap; }
    .badge.here { background: #e7f5e8; color: var(--color-success); }
    .empty { color: var(--color-muted); padding: 8px 4px; }
    .summary { color: var(--color-muted); margin: 0 0 12px; }

    .timetable-wrapper { overflow-x: auto; }
    table.timetable { border-collapse: collapse; width: 100%; min-width: 640px; background: var(--color-surface); table-layout: fixed; }
    table.timetable th, table.timetable td { border: 1px solid var(--color-border); padding: 6px; vertical-align: top; font-size: 13px; }
    table.timetable th { background: var(--color-disabled); font-weight: 600; text-align: center; }
    table.timetable th.period-header { width: 78px; }
    table.timetable td.no-slot { background: #fafbfc; }
    .period-time { display: block; font-weight: 400; color: var(--color-muted); font-size: 11px; }
    .regular-lesson { color: var(--color-text); }
    .regular-lesson.replaced { text-decoration: line-through; color: var(--color-muted); font-size: 12px; }
    .special-lesson { background: var(--color-special); border: 1px solid var(--color-special-border); border-radius: 5px; padding: 4px 6px; margin-top: 4px; }
    .special-lesson strong { display: block; }
    .special-lesson .actions { margin-top: 4px; }
    .cell-select { width: 100%; margin-top: 4px; font-size: 12px; padding: 3px; }
    .special-count { display: block; margin-top: 4px; font-size: 12px; color: #8a6a00; }

    .print-only { display: none; }
    .busy-overlay { position: fixed; inset: 0; background: rgba(255,255,255,0.45); display: flex; align-items: center; justify-content: center; z-index: 10; }
    .busy-overlay span { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 8px; padding: 10px 18px; }

    @media print {
      body { background: #ffffff; }
      .no-print { display: none !important; }
      .print-only { display: block; }
      main { padding: 0; }
      .card { border: none; padding: 0; }
      table.timetable { min-width: 0; }
      .columns { display: block; }
    }
  </style>
</head>
<body>

  <section id="loginView" class="card login-card">
    <h1>מערכת שיבוץ שיעורים</h1>
    <form id="loginForm">
      <label>שם משתמש
        <input id="usernameInput" autocomplete="username" required>
      </label>
      <label>סיסמה
        <input id="passwordInput" type="password" autocomplete="current-password" required>
      </label>
      <button type="submit" id="loginButton">כניסה</button>
      <p id="loginMessage" class="error"></p>
    </form>
  </section>

  <div id="applicationView" hidden>
    <header class="top-bar no-print">
      <span class="title">מערכת שיבוץ שיעורים</span>
      <span class="spacer"></span>
      <span id="teacherNameLabel" class="teacher-name"></span>
      <button id="refreshButton" class="secondary small" type="button">רענון</button>
      <button id="logoutButton" class="secondary small" type="button">יציאה</button>
    </header>
    <div id="closedBanner" class="banner no-print" hidden>השיבוץ סגור כרגע. אפשר רק לצפות.</div>
    <nav class="tabs no-print" id="tabBar">
      <button type="button" data-tab="lessonTab" class="active">שיבוץ לפי שיעור</button>
      <button type="button" data-tab="studentTab">שיבוץ לפי תלמיד</button>
      <button type="button" data-tab="classTab">מערכת כיתתית</button>
      <button type="button" data-tab="manageStudentsTab">ניהול תלמידים</button>
    </nav>
    <div id="statusMessage" class="status no-print" hidden></div>
    <main>
      <section id="lessonTab" class="tab-panel"></section>
      <section id="studentTab" class="tab-panel" hidden></section>
      <section id="classTab" class="tab-panel" hidden></section>
      <section id="manageStudentsTab" class="tab-panel" hidden></section>
    </main>
  </div>

  <div id="busyOverlay" class="busy-overlay no-print" hidden><span>רגע…</span></div>

<script>
  const DAY_ORDER = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const SESSION_STORAGE_KEY = 'timetableSessionToken';
  const ALL_CLASSES_VALUE = '__all__';

  let sessionToken = null;
  let applicationData = null;
  let indexes = null;
  let activeTabId = 'lessonTab';
  let statusTimer = null;

  const selection = {
    lessonId: '',
    lessonClassFilter: ALL_CLASSES_VALUE,
    lessonNameFilter: '',
    studentClassId: '',
    studentId: '',
    timetableClassId: '',
    manageClassId: ''
  };

  // ─────────────── עזרים כלליים ───────────────

  function element(tagName, properties, children) {
    const node = document.createElement(tagName);
    Object.entries(properties || {}).forEach(([key, value]) => {
      if (value === undefined || value === null || value === false) {
        return;
      }
      if (key === 'className') {
        node.className = value;
      } else if (key === 'text') {
        node.textContent = value;
      } else if (key.startsWith('on') && typeof value === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (key === 'disabled' || key === 'selected' || key === 'hidden') {
        node[key] = Boolean(value);
      } else if (key === 'value') {
        node.value = value;
      } else {
        node.setAttribute(key, value);
      }
    });
    const childList = Array.isArray(children) ? children : [children];
    childList.forEach(child => {
      if (child === null || child === undefined || child === false) {
        return;
      }
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    });
    return node;
  }

  function compareHebrew(first, second) {
    return String(first).localeCompare(String(second), 'he');
  }

  function readStoredToken() {
    try { return window.sessionStorage.getItem(SESSION_STORAGE_KEY); } catch (error) { return null; }
  }

  function storeToken(token) {
    try {
      if (token) { window.sessionStorage.setItem(SESSION_STORAGE_KEY, token); }
      else { window.sessionStorage.removeItem(SESSION_STORAGE_KEY); }
    } catch (error) { /* אחסון בדפדפן לא זמין — ממשיכים בלי */ }
  }

  // כתובת השרת (Apps Script). משמשת כשהדף מתארח מחוץ לגוגל.
  const API_URL = 'https://script.google.com/macros/s/AKfycbymgjTRo7iOJHNDQDveLg9R0ZqGmqDgYFI1y6GMTZS_99zg70F6D56KES63ZXQUWJe45Q/exec';

  function callServer(functionName, ...functionArguments) {
    // בתוך גוגל: הדרך הרגילה
    if (window.google && google.script && google.script.run) {
      return new Promise((resolve, reject) => {
        google.script.run
          .withSuccessHandler(resolve)
          .withFailureHandler(reject)[functionName](...functionArguments);
      });
    }
    // מחוץ לגוגל: בקשה ישירה. text/plain כדי שהדפדפן לא ישלח בקשת בדיקה מקדימה שגוגל לא עונה עליה.
    return fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: functionName, args: functionArguments })
    })
      .catch(() => { throw new Error('אין חיבור לשרת. בדקו את החיבור לאינטרנט ונסו שוב.'); })
      .then(response => {
        if (!response.ok) { throw new Error('השרת לא זמין כרגע (' + response.status + '). נסו שוב בעוד רגע.'); }
        return response.json().catch(() => { throw new Error('התקבלה תשובה לא תקינה מהשרת.'); });
      })
      .then(result => {
        if (!result.ok) { throw new Error(result.error); }
        return result.data;
      });
  }

  function errorText(error) {
    const rawMessage = error && error.message ? error.message : String(error);
    return rawMessage.replace(/^(Exception|Error):\s*/i, '').replace(/^SESSION_EXPIRED:\s*/, '');
  }

  function isSessionExpired(error) {
    const rawMessage = error && error.message ? error.message : String(error);
    return rawMessage.indexOf('SESSION_EXPIRED') !== -1;
  }

  function setBusy(isBusy) {
    document.getElementById('busyOverlay').hidden = !isBusy;
  }

  function showStatus(message, kind) {
    const statusElement = document.getElementById('statusMessage');
    clearTimeout(statusTimer);
    statusElement.textContent = message;
    statusElement.className = 'status no-print ' + kind;
    statusElement.hidden = false;
    statusTimer = setTimeout(() => { statusElement.hidden = true; }, kind === 'error' ? 9000 : 3500);
  }

  // ─────────────── התחברות ───────────────

  async function handleLoginSubmit(event) {
    event.preventDefault();
    const loginMessage = document.getElementById('loginMessage');
    const loginButton = document.getElementById('loginButton');
    loginMessage.textContent = '';
    loginButton.disabled = true;
    try {
      const loginResult = await callServer(
        'login',
        document.getElementById('usernameInput').value,
        document.getElementById('passwordInput').value
      );
      sessionToken = loginResult.sessionToken;
      storeToken(sessionToken);
      document.getElementById('passwordInput').value = '';
      await loadData();
    } catch (error) {
      loginMessage.textContent = errorText(error);
    } finally {
      loginButton.disabled = false;
    }
  }

  function showLogin(message) {
    sessionToken = null;
    applicationData = null;
    storeToken(null);
    document.getElementById('applicationView').hidden = true;
    document.getElementById('loginView').hidden = false;
    document.getElementById('loginMessage').textContent = message || '';
  }

  async function handleLogout() {
    const tokenToRemove = sessionToken;
    showLogin('');
    if (tokenToRemove) {
      try { await callServer('logout', tokenToRemove); } catch (error) { /* לא קריטי */ }
    }
  }

  async function loadData() {
    setBusy(true);
    try {
      const data = await callServer('getInitialData', sessionToken);
      applyData(data);
      document.getElementById('loginView').hidden = true;
      document.getElementById('applicationView').hidden = false;
    } catch (error) {
      if (isSessionExpired(error)) {
        showLogin('החיבור הסתיים. יש להתחבר מחדש.');
      } else {
        showLogin(errorText(error));
      }
    } finally {
      setBusy(false);
    }
  }

  async function runAction(functionName, functionArguments, successMessage) {
    setBusy(true);
    try {
      const data = await callServer(functionName, sessionToken, ...functionArguments);
      applyData(data);
      if (successMessage) {
        showStatus(successMessage, 'success');
      }
      return true;
    } catch (error) {
      if (isSessionExpired(error)) {
        showLogin('החיבור הסתיים. יש להתחבר מחדש.');
      } else {
        showStatus(errorText(error), 'error');
        // ייתכן שמורה אחר שינה משהו בינתיים — מרעננים את הנתונים בשקט
        try { applyData(await callServer('getInitialData', sessionToken)); } catch (refreshError) { /* מתעלמים */ }
      }
      return false;
    } finally {
      setBusy(false);
    }
  }

  // ─────────────── עיבוד נתונים ───────────────

  function applyData(data) {
    applicationData = data;
    indexes = buildIndexes(data);
    ensureValidSelection();
    document.getElementById('teacherNameLabel').textContent = data.teacher.displayName;
    document.getElementById('closedBanner').hidden = data.assignmentOpen;
    renderActiveTab();
  }

  function buildIndexes(data) {
    const classById = new Map(data.classes.map(classRecord => [classRecord.classId, classRecord]));
    const studentById = new Map(data.students.map(student => [student.studentId, student]));
    const timeSlotById = new Map(data.timeSlots.map(timeSlot => [timeSlot.timeSlotId, timeSlot]));
    const specialLessonById = new Map(data.specialLessons.map(lesson => [lesson.specialLessonId, lesson]));

    const specialLessonsByTimeSlot = new Map();
    data.specialLessons.forEach(lesson => {
      if (!specialLessonsByTimeSlot.has(lesson.timeSlotId)) {
        specialLessonsByTimeSlot.set(lesson.timeSlotId, []);
      }
      specialLessonsByTimeSlot.get(lesson.timeSlotId).push(lesson);
    });

    const assignmentByStudentAndTimeSlot = new Map();
    const assignmentsByLesson = new Map();
    data.assignments.forEach(assignment => {
      assignmentByStudentAndTimeSlot.set(assignment.studentId + '|' + assignment.timeSlotId, assignment);
      if (!assignmentsByLesson.has(assignment.specialLessonId)) {
        assignmentsByLesson.set(assignment.specialLessonId, []);
      }
      assignmentsByLesson.get(assignment.specialLessonId).push(assignment);
    });

    const regularLessonByClassAndTimeSlot = new Map(
      data.classSchedule.map(entry => [entry.classId + '|' + entry.timeSlotId, entry])
    );

    const timeSlotByDayAndPeriod = new Map();
    const dayNames = new Set();
    const periodNumbers = new Set();
    data.timeSlots.forEach(timeSlot => {
      timeSlotByDayAndPeriod.set(timeSlot.dayName + '|' + timeSlot.periodNumber, timeSlot);
      dayNames.add(timeSlot.dayName);
      periodNumbers.add(timeSlot.periodNumber);
    });
    const orderedDayNames = Array.from(dayNames).sort((first, second) => {
      const firstPosition = DAY_ORDER.indexOf(first) === -1 ? 99 : DAY_ORDER.indexOf(first);
      const secondPosition = DAY_ORDER.indexOf(second) === -1 ? 99 : DAY_ORDER.indexOf(second);
      return firstPosition - secondPosition;
    });
    const orderedPeriodNumbers = Array.from(periodNumbers).sort((first, second) => first - second);

    const studentsByClass = new Map();
    data.students.forEach(student => {
      if (!studentsByClass.has(student.classId)) {
        studentsByClass.set(student.classId, []);
      }
      studentsByClass.get(student.classId).push(student);
    });
    studentsByClass.forEach(students => students.sort((first, second) => compareHebrew(first.studentName, second.studentName)));

    return {
      classById, studentById, timeSlotById, specialLessonById, specialLessonsByTimeSlot,
      assignmentByStudentAndTimeSlot, assignmentsByLesson, regularLessonByClassAndTimeSlot,
      timeSlotByDayAndPeriod, orderedDayNames, orderedPeriodNumbers, studentsByClass
    };
  }

  function sortedSpecialLessons() {
    return applicationData.specialLessons.slice().sort((first, second) => {
      const firstSlot = indexes.timeSlotById.get(first.timeSlotId);
      const secondSlot = indexes.timeSlotById.get(second.timeSlotId);
      const firstDay = firstSlot ? DAY_ORDER.indexOf(firstSlot.dayName) : 99;
      const secondDay = secondSlot ? DAY_ORDER.indexOf(secondSlot.dayName) : 99;
      if (firstDay !== secondDay) { return firstDay - secondDay; }
      const firstPeriod = firstSlot ? firstSlot.periodNumber : 99;
      const secondPeriod = secondSlot ? secondSlot.periodNumber : 99;
      if (firstPeriod !== secondPeriod) { return firstPeriod - secondPeriod; }
      return compareHebrew(first.lessonName, second.lessonName);
    });
  }

  function ensureValidSelection() {
    const firstClassId = applicationData.classes.length > 0 ? applicationData.classes[0].classId : '';
    if (!indexes.specialLessonById.has(selection.lessonId)) {
      const lessons = sortedSpecialLessons();
      selection.lessonId = lessons.length > 0 ? lessons[0].specialLessonId : '';
    }
    if (selection.lessonClassFilter !== ALL_CLASSES_VALUE && !indexes.classById.has(selection.lessonClassFilter)) {
      selection.lessonClassFilter = ALL_CLASSES_VALUE;
    }
    if (!indexes.classById.has(selection.studentClassId)) { selection.studentClassId = firstClassId; }
    const studentsInClass = indexes.studentsByClass.get(selection.studentClassId) || [];
    if (!studentsInClass.some(student => student.studentId === selection.studentId)) {
      selection.studentId = studentsInClass.length > 0 ? studentsInClass[0].studentId : '';
    }
    if (!indexes.classById.has(selection.timetableClassId)) { selection.timetableClassId = firstClassId; }
    if (!indexes.classById.has(selection.manageClassId)) { selection.manageClassId = firstClassId; }
  }

  function timeSlotLabel(timeSlotId) {
    const timeSlot = indexes.timeSlotById.get(timeSlotId);
    if (!timeSlot) { return 'משבצת לא מוגדרת'; }
    const timeRange = timeSlot.startTime ? ' (' + timeSlot.startTime + (timeSlot.endTime ? '–' + timeSlot.endTime : '') + ')' : '';
    return 'יום ' + timeSlot.dayName + ', שעה ' + timeSlot.periodNumber + timeRange;
  }

  function className(classId) {
    const classRecord = indexes.classById.get(classId);
    return classRecord ? classRecord.className : classId;
  }

  function lessonDetails(lesson) {
    return [lesson.teacherName, lesson.room].filter(Boolean).join(' · ');
  }

  function classSelect(selectedClassId, onChange, includeAllOption) {
    const options = [];
    if (includeAllOption) {
      options.push(element('option', { value: ALL_CLASSES_VALUE, text: 'כל הכיתות', selected: selectedClassId === ALL_CLASSES_VALUE }));
    }
    applicationData.classes.forEach(classRecord => {
      options.push(element('option', { value: classRecord.classId, text: classRecord.className, selected: classRecord.classId === selectedClassId }));
    });
    return element('select', { onChange: event => onChange(event.target.value) }, options);
  }

  // ─────────────── טבלת מערכת שבועית ───────────────

  function buildWeeklyTable(renderCell) {
    if (indexes.orderedDayNames.length === 0) {
      return element('p', { className: 'empty', text: 'עדיין לא הוגדרו משבצות זמן בלשונית TimeSlots.' });
    }
    const headerRow = element('tr', {}, [
      element('th', { className: 'period-header', text: 'שעה' }),
      ...indexes.orderedDayNames.map(dayName => element('th', { text: dayName }))
    ]);
    const bodyRows = indexes.orderedPeriodNumbers.map(periodNumber => {
      const anyTimeSlotInRow = indexes.orderedDayNames
        .map(dayName => indexes.timeSlotByDayAndPeriod.get(dayName + '|' + periodNumber))
        .find(Boolean);
      const periodTime = anyTimeSlotInRow && anyTimeSlotInRow.startTime
        ? element('span', { className: 'period-time', text: anyTimeSlotInRow.startTime + (anyTimeSlotInRow.endTime ? '–' + anyTimeSlotInRow.endTime : '') })
        : null;
      return element('tr', {}, [
        element('th', { className: 'period-header' }, [String(periodNumber), periodTime]),
        ...indexes.orderedDayNames.map(dayName => {
          const timeSlot = indexes.timeSlotByDayAndPeriod.get(dayName + '|' + periodNumber);
          if (!timeSlot) {
            return element('td', { className: 'no-slot' });
          }
          return element('td', {}, renderCell(timeSlot));
        })
      ]);
    });
    return element('div', { className: 'timetable-wrapper' }, element('table', { className: 'timetable' }, [
      element('thead', {}, headerRow),
      element('tbody', {}, bodyRows)
    ]));
  }

  // ─────────────── לשונית: שיבוץ לפי שיעור ───────────────

  function renderLessonTab() {
    const container = document.getElementById('lessonTab');
    container.replaceChildren();
    const lessons = sortedSpecialLessons();
    if (lessons.length === 0) {
      container.append(element('div', { className: 'card' }, [
        element('h2', { text: 'שיבוץ לפי שיעור' }),
        element('p', { className: 'empty', text: 'עדיין לא הוגדרו שיעורים מיוחדים בלשונית SpecialLessons.' })
      ]));
      return;
    }

    const lesson = indexes.specialLessonById.get(selection.lessonId);
    const assignedStudents = (indexes.assignmentsByLesson.get(lesson.specialLessonId) || [])
      .map(assignment => ({ assignment, student: indexes.studentById.get(assignment.studentId) }))
      .filter(entry => entry.student)
      .sort((first, second) => {
        const classComparison = compareHebrew(className(first.student.classId), className(second.student.classId));
        return classComparison !== 0 ? classComparison : compareHebrew(first.student.studentName, second.student.studentName);
      });

    const lessonPicker = element('label', {}, ['שיעור מיוחד',
      element('select', { onChange: event => { selection.lessonId = event.target.value; renderLessonTab(); } },
        lessons.map(item => element('option', {
          value: item.specialLessonId,
          text: item.lessonName + ' — ' + timeSlotLabel(item.timeSlotId),
          selected: item.specialLessonId === lesson.specialLessonId
        })))
    ]);

    const printButton = element('button', { type: 'button', className: 'secondary', text: 'הדפסת רשימה', onClick: () => window.print() });

    const assignedList = assignedStudents.length === 0
      ? element('p', { className: 'empty', text: 'עדיין אין תלמידים משובצים לשיעור הזה.' })
      : element('ul', { className: 'list' }, assignedStudents.map(({ assignment, student }) => element('li', {}, [
          element('span', {}, [student.studentName, ' ', element('span', { className: 'secondary-text', text: className(student.classId) })]),
          element('button', {
            type: 'button', className: 'danger no-print', text: 'הסרה', disabled: !applicationData.assignmentOpen,
            onClick: () => runAction('removeAssignment', [student.studentId, lesson.specialLessonId], student.studentName + ' הוסר/ה מ"' + lesson.lessonName + '".')
          })
        ])));

    const assignedCard = element('div', { className: 'card' }, [
      element('h2', { text: lesson.lessonName }),
      element('p', { className: 'summary' }, [timeSlotLabel(lesson.timeSlotId), lessonDetails(lesson) ? ' · ' + lessonDetails(lesson) : '', ' · ', assignedStudents.length + ' משובצים']),
      assignedList
    ]);

    container.append(
      element('div', { className: 'toolbar no-print' }, [lessonPicker, printButton]),
      element('div', { className: 'columns' }, [assignedCard, buildCandidateCard(lesson)])
    );
  }

  function buildCandidateCard(lesson) {
    const filterToolbar = element('div', { className: 'toolbar' }, [
      element('label', {}, ['כיתה', classSelect(selection.lessonClassFilter, value => { selection.lessonClassFilter = value; renderLessonTab(); }, true)]),
      element('label', {}, ['חיפוש שם', element('input', {
        type: 'search', value: selection.lessonNameFilter, placeholder: 'הקלידו שם…',
        onInput: event => { selection.lessonNameFilter = event.target.value; updateCandidateList(lesson); }
      })])
    ]);
    return element('div', { className: 'card no-print' }, [
      element('h2', { text: 'הוספת תלמידים' }),
      filterToolbar,
      element('div', { id: 'candidateListContainer' }, buildCandidateList(lesson))
    ]);
  }

  function updateCandidateList(lesson) {
    document.getElementById('candidateListContainer').replaceChildren(buildCandidateList(lesson));
  }

  function buildCandidateList(lesson) {
    const nameFilter = selection.lessonNameFilter.trim();
    const classIds = selection.lessonClassFilter === ALL_CLASSES_VALUE
      ? applicationData.classes.map(classRecord => classRecord.classId)
      : [selection.lessonClassFilter];
    const candidates = [];
    classIds.forEach(classId => {
      (indexes.studentsByClass.get(classId) || []).forEach(student => {
        if (nameFilter === '' || student.studentName.indexOf(nameFilter) !== -1) {
          candidates.push(student);
        }
      });
    });
    if (candidates.length === 0) {
      return element('p', { className: 'empty', text: 'לא נמצאו תלמידים.' });
    }
    return element('ul', { className: 'list' }, candidates.map(student => {
      const existingAssignment = indexes.assignmentByStudentAndTimeSlot.get(student.studentId + '|' + lesson.timeSlotId);
      const studentLabel = element('span', {}, [student.studentName, ' ', element('span', { className: 'secondary-text', text: className(student.classId) })]);
      if (existingAssignment && existingAssignment.specialLessonId === lesson.specialLessonId) {
        return element('li', {}, [studentLabel, element('span', { className: 'badge here', text: 'משובץ/ת כאן' })]);
      }
      if (existingAssignment) {
        const otherLesson = indexes.specialLessonById.get(existingAssignment.specialLessonId);
        return element('li', { className: 'unavailable' }, [studentLabel, element('span', { className: 'badge', text: 'כבר ב"' + (otherLesson ? otherLesson.lessonName : '') + '"' })]);
      }
      return element('li', {}, [studentLabel, element('button', {
        type: 'button', className: 'small', text: 'שיבוץ', disabled: !applicationData.assignmentOpen,
        onClick: () => runAction('assignStudentToLesson', [student.studentId, lesson.specialLessonId], student.studentName + ' שובץ/ה ל"' + lesson.lessonName + '".')
      })]);
    }));
  }

  // ─────────────── לשונית: שיבוץ לפי תלמיד ───────────────

  function renderStudentTab() {
    const container = document.getElementById('studentTab');
    container.replaceChildren();
    if (applicationData.classes.length === 0) {
      container.append(element('p', { className: 'empty', text: 'עדיין לא הוגדרו כיתות בלשונית Classes.' }));
      return;
    }
    const studentsInClass = indexes.studentsByClass.get(selection.studentClassId) || [];
    const toolbar = element('div', { className: 'toolbar no-print' }, [
      element('label', {}, ['כיתה', classSelect(selection.studentClassId, value => {
        selection.studentClassId = value;
        const students = indexes.studentsByClass.get(value) || [];
        selection.studentId = students.length > 0 ? students[0].studentId : '';
        renderStudentTab();
      }, false)]),
      element('label', {}, ['תלמיד/ה', element('select', {
        disabled: studentsInClass.length === 0,
        onChange: event => { selection.studentId = event.target.value; renderStudentTab(); }
      }, studentsInClass.map(student => element('option', { value: student.studentId, text: student.studentName, selected: student.studentId === selection.studentId })))]),
      element('button', { type: 'button', className: 'secondary', text: 'הדפסה', onClick: () => window.print(), disabled: studentsInClass.length === 0 })
    ]);
    container.append(toolbar);

    const student = indexes.studentById.get(selection.studentId);
    if (!student) {
      container.append(element('p', { className: 'empty', text: 'אין תלמידים בכיתה הזו. אפשר להוסיף בלשונית "ניהול תלמידים".' }));
      return;
    }

    container.append(element('h2', {}, ['המערכת של ', student.studentName, ' — ', className(student.classId)]));
    container.append(buildWeeklyTable(timeSlot => buildStudentCell(student, timeSlot)));
  }

  function buildStudentCell(student, timeSlot) {
    const regularLesson = indexes.regularLessonByClassAndTimeSlot.get(student.classId + '|' + timeSlot.timeSlotId);
    const assignment = indexes.assignmentByStudentAndTimeSlot.get(student.studentId + '|' + timeSlot.timeSlotId);
    const lessonsInSlot = indexes.specialLessonsByTimeSlot.get(timeSlot.timeSlotId) || [];
    const cellContent = [];

    if (regularLesson && regularLesson.subject) {
      cellContent.push(element('div', { className: 'regular-lesson' + (assignment ? ' replaced' : ''), text: regularLesson.subject }));
    }

    if (assignment) {
      const lesson = indexes.specialLessonById.get(assignment.specialLessonId);
      cellContent.push(element('div', { className: 'special-lesson' }, [
        element('strong', { text: lesson.lessonName }),
        lessonDetails(lesson) ? element('span', { className: 'secondary-text', text: lessonDetails(lesson) }) : null,
        element('div', { className: 'actions no-print' }, element('button', {
          type: 'button', className: 'danger', text: 'הסרה', disabled: !applicationData.assignmentOpen,
          onClick: () => runAction('removeAssignment', [student.studentId, lesson.specialLessonId], student.studentName + ' הוסר/ה מ"' + lesson.lessonName + '".')
        }))
      ]));
    } else if (lessonsInSlot.length > 0 && applicationData.assignmentOpen) {
      cellContent.push(element('select', {
        className: 'cell-select no-print',
        onChange: event => {
          const chosenLessonId = event.target.value;
          if (!chosenLessonId) { return; }
          const chosenLesson = indexes.specialLessonById.get(chosenLessonId);
          runAction('assignStudentToLesson', [student.studentId, chosenLessonId], student.studentName + ' שובץ/ה ל"' + chosenLesson.lessonName + '".');
        }
      }, [
        element('option', { value: '', text: 'שיבוץ לשיעור מיוחד…' }),
        ...lessonsInSlot.map(lesson => element('option', { value: lesson.specialLessonId, text: lesson.lessonName }))
      ]));
    }
    return cellContent;
  }

  // ─────────────── לשונית: מערכת כיתתית ───────────────

  function renderClassTab() {
    const container = document.getElementById('classTab');
    container.replaceChildren();
    if (applicationData.classes.length === 0) {
      container.append(element('p', { className: 'empty', text: 'עדיין לא הוגדרו כיתות בלשונית Classes.' }));
      return;
    }
    container.append(element('div', { className: 'toolbar no-print' }, [
      element('label', {}, ['כיתה', classSelect(selection.timetableClassId, value => { selection.timetableClassId = value; renderClassTab(); }, false)]),
      element('button', { type: 'button', className: 'secondary', text: 'הדפסה', onClick: () => window.print() })
    ]));
    container.append(element('h2', {}, ['מערכת שעות — ', className(selection.timetableClassId)]));

    const studentsInClass = indexes.studentsByClass.get(selection.timetableClassId) || [];
    container.append(buildWeeklyTable(timeSlot => {
      const regularLesson = indexes.regularLessonByClassAndTimeSlot.get(selection.timetableClassId + '|' + timeSlot.timeSlotId);
      const cellContent = [];
      if (regularLesson && regularLesson.subject) {
        cellContent.push(element('div', { className: 'regular-lesson' }, [
          regularLesson.subject,
          regularLesson.teacherName ? element('span', { className: 'secondary-text', text: ' · ' + regularLesson.teacherName }) : null
        ]));
      }
      const studentsInSpecialLessons = studentsInClass.filter(student =>
        indexes.assignmentByStudentAndTimeSlot.has(student.studentId + '|' + timeSlot.timeSlotId));
      if (studentsInSpecialLessons.length > 0) {
        cellContent.push(element('span', {
          className: 'special-count',
          text: studentsInSpecialLessons.length + ' תלמידים בשיעור מיוחד',
          title: studentsInSpecialLessons.map(student => student.studentName).join(', ')
        }));
      }
      return cellContent;
    }));
  }

  // ─────────────── לשונית: ניהול תלמידים ───────────────

  function renderManageStudentsTab() {
    const container = document.getElementById('manageStudentsTab');
    container.replaceChildren();
    if (applicationData.classes.length === 0) {
      container.append(element('p', { className: 'empty', text: 'עדיין לא הוגדרו כיתות בלשונית Classes.' }));
      return;
    }

    const nameInput = element('input', { type: 'text', placeholder: 'שם מלא', required: 'required' });
    const classChoice = classSelect(selection.manageClassId, value => { selection.manageClassId = value; renderManageStudentsTab(); }, false);
    const addForm = element('form', {
      className: 'toolbar',
      onSubmit: async event => {
        event.preventDefault();
        const studentName = nameInput.value.trim();
        if (studentName === '') { return; }
        const succeeded = await runAction('addStudent', [studentName, selection.manageClassId], studentName + ' נוסף/ה לכיתה.');
        if (succeeded) {
          const refreshedInput = document.querySelector('#manageStudentsTab input[type=text]');
          if (refreshedInput) { refreshedInput.focus(); }
        }
      }
    }, [
      element('label', {}, ['כיתה', classChoice]),
      element('label', {}, ['שם התלמיד/ה', nameInput]),
      element('button', { type: 'submit', text: 'הוספה' })
    ]);

    const studentsInClass = indexes.studentsByClass.get(selection.manageClassId) || [];
    const studentList = studentsInClass.length === 0
      ? element('p', { className: 'empty', text: 'אין עדיין תלמידים בכיתה הזו.' })
      : element('ul', { className: 'list' }, studentsInClass.map(student => {
          const assignmentCount = applicationData.assignments.filter(assignment => assignment.studentId === student.studentId).length;
          return element('li', {}, [
            element('span', {}, [student.studentName, assignmentCount > 0 ? element('span', { className: 'secondary-text', text: ' · ' + assignmentCount + ' שיבוצים' }) : null]),
            element('button', {
              type: 'button', className: 'danger', text: 'מחיקה',
              onClick: () => {
                const warning = assignmentCount > 0 ? '\nגם ' + assignmentCount + ' השיבוצים שלו/ה יימחקו.' : '';
                if (window.confirm('למחוק את ' + student.studentName + ' מהמערכת?' + warning)) {
                  runAction('removeStudent', [student.studentId], student.studentName + ' נמחק/ה.');
                }
              }
            })
          ]);
        }));

    container.append(element('div', { className: 'card' }, [
      element('h2', { text: 'הוספת תלמיד/ה' }),
      addForm,
      element('h3', {}, ['תלמידי ', className(selection.manageClassId), ' (', String(studentsInClass.length), ')']),
      studentList
    ]));
  }

  // ─────────────── ניווט ───────────────

  function renderActiveTab() {
    if (!applicationData) { return; }
    document.querySelectorAll('.tab-panel').forEach(panel => { panel.hidden = panel.id !== activeTabId; });
    document.querySelectorAll('#tabBar button').forEach(button => {
      button.classList.toggle('active', button.dataset.tab === activeTabId);
    });
    if (activeTabId === 'lessonTab') { renderLessonTab(); }
    if (activeTabId === 'studentTab') { renderStudentTab(); }
    if (activeTabId === 'classTab') { renderClassTab(); }
    if (activeTabId === 'manageStudentsTab') { renderManageStudentsTab(); }
  }

  document.getElementById('tabBar').addEventListener('click', event => {
    const tabButton = event.target.closest('button[data-tab]');
    if (!tabButton) { return; }
    activeTabId = tabButton.dataset.tab;
    renderActiveTab();
  });
  document.getElementById('loginForm').addEventListener('submit', handleLoginSubmit);
  document.getElementById('logoutButton').addEventListener('click', handleLogout);
  document.getElementById('refreshButton').addEventListener('click', () => runAction('getInitialData', [], 'הנתונים עודכנו.'));

  // אם יש חיבור שמור מהביקור הקודם באותה לשונית — ממשיכים ממנו
  (function startApplication() {
    const storedToken = readStoredToken();
    if (storedToken) {
      sessionToken = storedToken;
      loadData();
    }
  })();
</script>
</body>
</html>
`;
