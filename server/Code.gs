/**
 * מערכת שיבוץ לשיעורים מיוחדים — צד השרת (Google Apps Script)
 *
 * המידע נשמר בגיליון שהסקריפט מחובר אליו.
 * המורים נכנסים עם שם משתמש וסיסמה משלהם — הם לא צריכים חשבון גוגל.
 * כלל השיבוץ: כל תלמיד יכול להיות משובץ לשיעור מיוחד אחד בלבד בכל משבצת זמן.
 */

const SHEET_NAMES = {
  settings: 'Settings',
  teachers: 'Teachers',
  classes: 'Classes',
  students: 'Students',
  timeSlots: 'TimeSlots',
  classSchedule: 'ClassSchedule',
  specialLessons: 'SpecialLessons',
  assignments: 'Assignments',
  lessonCatalog: 'LessonCatalog'
};

const SHEET_HEADERS = {
  Settings: ['Key', 'Value'],
  Teachers: ['Username', 'DisplayName', 'PasswordHash', 'PasswordSalt'],
  Classes: ['ClassId', 'ClassName'],
  Students: ['StudentId', 'StudentName', 'ClassId', 'AddedBy', 'AddedAt'],
  TimeSlots: ['TimeSlotId', 'DayName', 'PeriodNumber', 'StartTime', 'EndTime'],
  ClassSchedule: ['ClassId', 'TimeSlotId', 'Subject', 'TeacherName'],
  SpecialLessons: ['SpecialLessonId', 'LessonName', 'TimeSlotId', 'TeacherName', 'Room'],
  Assignments: ['StudentId', 'SpecialLessonId', 'TimeSlotId', 'AssignedBy', 'AssignedAt'],
  // רשימת השיעורים המיוחדים. כל שיעור מוגדר פעם אחת, ואז אפשר לשים אותו בכמה שעות (בלשונית SpecialLessons).
  LessonCatalog: ['LessonName', 'TeacherName', 'Room']
};

const DAY_NAMES = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי'];
const DEFAULT_PERIODS_PER_DAY = 8;
const SESSION_DURATION_SECONDS = 6 * 60 * 60; // המקסימום ש-CacheService מאפשר
const MAXIMUM_FAILED_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCKOUT_SECONDS = 10 * 60;
const LOCK_WAIT_MILLISECONDS = 20000;
const SESSION_EXPIRED_MARKER = 'SESSION_EXPIRED';

// ───────────────────────────── כניסה לאתר ותפריט בגיליון ─────────────────────────────

// אבטחה: לא מגישים כאן דף HTML. כל דף שגוגל מגיש עבור הסקריפט יכול לקרוא לכל פונקציה בשרת
// (google.script.run) בלי להתחבר. הממשק מתארח ב-GitHub Pages ומדבר עם השרת רק דרך doPost.
const SITE_ADDRESS = 'https://danosy.github.io/teachers-timetable/';

function doGet() {
  return ContentService.createTextOutput('מערכת שיבוץ השיעורים נמצאת בכתובת: ' + SITE_ADDRESS)
    .setMimeType(ContentService.MimeType.TEXT);
}

/**
 * כניסה לממשק שמתארח מחוץ לגוגל (למשל GitHub Pages).
 * הדפדפן שולח בקשה בלי חשבונות הגוגל של המשתמש, ולכן אין בעיה כשמחוברים לכמה חשבונות.
 * גוף הבקשה: {"action": "login", "args": [...]}  תשובה: {"ok": true, "data": ...} או {"ok": false, "error": "..."}
 */
const API_ACTIONS = {
  login: (...args) => login(...args),
  logout: (...args) => logout(...args),
  getInitialData: (...args) => getInitialData(...args),
  addStudent: (...args) => addStudent(...args),
  removeStudent: (...args) => removeStudent(...args),
  assignStudentToLesson: (...args) => assignStudentToLesson(...args),
  removeAssignment: (...args) => removeAssignment(...args),
  setStudentSlotLesson: (...args) => setStudentSlotLesson(...args),
  saveClassSchedule: (...args) => saveClassSchedule(...args),
  addClass: (...args) => addClass(...args),
  renameClass: (...args) => renameClass(...args),
  removeClass: (...args) => removeClass(...args),
  addCatalogLesson: (...args) => addCatalogLesson(...args),
  removeCatalogLesson: (...args) => removeCatalogLesson(...args),
  addLessonToTimeSlot: (...args) => addLessonToTimeSlot(...args),
  removeLessonFromTimeSlot: (...args) => removeLessonFromTimeSlot(...args)
};

function doPost(event) {
  let response;
  try {
    const request = JSON.parse(event && event.postData ? event.postData.contents : '{}');
    const action = API_ACTIONS.hasOwnProperty(request.action) ? API_ACTIONS[request.action] : null;
    if (!action) {
      throw new Error('פעולה לא מוכרת.');
    }
    response = { ok: true, data: action(...(Array.isArray(request.args) ? request.args : [])) };
  } catch (error) {
    response = { ok: false, error: error && error.message ? error.message : String(error) };
  }
  return ContentService.createTextOutput(JSON.stringify(response)).setMimeType(ContentService.MimeType.JSON);
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('מערכת שעות')
    .addItem('הקמת הגיליון (פעם ראשונה)', 'setupSpreadsheet')
    .addItem('הוספת מורה / איפוס סיסמה', 'promptSetTeacherPassword')
    .addSeparator()
    .addItem('הוספת נתוני דוגמה (לבדיקה בלבד)', 'addSampleData')
    .addItem('הקמה מהירה לבדיקה (מורה + נתוני דוגמה)', 'quickTestSetup')
    .addItem('איפוס לנתוני דוגמה: כיתה אחת (כיתת שיבולת)', 'resetToSampleData')
    .addToUi();
}

// ───────────────────────────── גישה לגיליון ─────────────────────────────

function getSpreadsheet() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function getOrCreateSheet(sheetName) {
  const spreadsheet = getSpreadsheet();
  return spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);
}

function getExistingSheet(sheetName) {
  const sheet = getSpreadsheet().getSheetByName(sheetName);
  if (!sheet && sheetName === SHEET_NAMES.lessonCatalog) {
    // לשונית שנוספה אחרי ההקמה: יוצרים אותה בפעם הראשונה שצריך
    const newSheet = getSpreadsheet().insertSheet(sheetName);
    const headers = SHEET_HEADERS[sheetName];
    newSheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    newSheet.setFrozenRows(1);
    noteTableWrite(sheetName);
    return newSheet;
  }
  if (!sheet) {
    throw new Error('הלשונית "' + sheetName + '" לא קיימת. יש להריץ "הקמת הגיליון" מהתפריט.');
  }
  return sheet;
}

// ───────────────────────────── עותק מהיר של הלשוניות ─────────────────────────────
// קריאת לשונית מהגיליון לוקחת 0.2–0.4 שניות. לכן שומרים עותק של כל לשונית ב-CacheService (גישה מהירה),
// תחת "מספר גרסה" של הלשונית. כל כתיבה של המערכת מעלה את הגרסה אחרי שהנתונים נשמרו (וכך העותק הישן
// לא משמש יותר), וכך גם עריכה ידנית של תא בגיליון (onEdit). עותק נשמר לכל היותר 15 דקות, למקרה של
// שינוי ידני ש-onEdit לא מדווח עליו (למשל מחיקת שורה שלמה).

const TABLE_CACHE_SECONDS = 15 * 60;
const tableValuesInThisRequest = {};
const tablesChangedInThisRequest = new Set();
let scriptLockDepth = 0;

function tableGenerationKey(sheetName) {
  return 'tablegen_' + sheetName;
}

function newTableGeneration() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** תאריכים לא עוברים JSON כמו שהם, לכן שומרים אותם כמספר ומחזירים לתאריך בקריאה. */
function packCells(values) {
  return values.map(row => row.map(cell => (cell instanceof Date ? { d: cell.getTime() } : cell)));
}

function unpackCells(values) {
  return values.map(row => row.map(cell => (cell && typeof cell === 'object' && 'd' in cell ? new Date(cell.d) : cell)));
}

/** הגרסאות הנוכחיות של כמה לשוניות. לשונית בלי גרסה מקבלת גרסה חדשה (כך עותק ישן לא יתאים לעולם). */
function readTableGenerations(sheetNames) {
  const cache = CacheService.getScriptCache();
  const found = cache.getAll(sheetNames.map(tableGenerationKey));
  const generations = {};
  const created = {};
  sheetNames.forEach(sheetName => {
    const key = tableGenerationKey(sheetName);
    generations[sheetName] = found[key] || (created[key] = newTableGeneration());
  });
  if (Object.keys(created).length > 0) {
    cache.putAll(created, 21600);
  }
  return generations;
}

/** טוען מראש כמה לשוניות מהעותק המהיר, בשתי פניות במקום פנייה לכל לשונית. */
function preloadTables(sheetNames) {
  const wanted = sheetNames.filter(sheetName => !tableValuesInThisRequest[sheetName] && !tablesChangedInThisRequest.has(sheetName));
  if (wanted.length === 0) {
    return;
  }
  const generations = readTableGenerations(wanted);
  const keys = wanted.map(sheetName => 'table_' + sheetName + '_' + generations[sheetName]);
  const found = CacheService.getScriptCache().getAll(keys);
  wanted.forEach((sheetName, index) => {
    if (found[keys[index]]) {
      tableValuesInThisRequest[sheetName] = unpackCells(JSON.parse(found[keys[index]]));
    }
  });
}

function readSheetValues(sheetName) {
  if (tableValuesInThisRequest[sheetName]) {
    return tableValuesInThisRequest[sheetName];
  }
  const changedHere = tablesChangedInThisRequest.has(sheetName);
  const cache = CacheService.getScriptCache();
  let key = null;
  if (!changedHere) {
    key = 'table_' + sheetName + '_' + readTableGenerations([sheetName])[sheetName];
    const cached = cache.get(key);
    if (cached) {
      return (tableValuesInThisRequest[sheetName] = unpackCells(JSON.parse(cached)));
    }
  }
  const values = getExistingSheet(sheetName).getDataRange().getValues();
  if (key) {
    const text = JSON.stringify(packCells(values));
    if (text.length < 90000) {
      cache.put(key, text, TABLE_CACHE_SECONDS);
    }
  }
  return (tableValuesInThisRequest[sheetName] = values);
}

/** לקרוא אחרי כל כתיבה ללשונית. בתוך נעילה הגרסה עולה בסוף הפעולה; מחוץ לנעילה (תפריט) מיד. */
function noteTableWrite(sheetName) {
  delete tableValuesInThisRequest[sheetName];
  tablesChangedInThisRequest.add(sheetName);
  if (scriptLockDepth === 0) {
    commitTableChanges();
  }
}

/** שומר את כל הכתיבות לגיליון, ורק אז מעלה את הגרסה של הלשוניות שהשתנו. */
function commitTableChanges() {
  if (tablesChangedInThisRequest.size === 0) {
    return;
  }
  SpreadsheetApp.flush();
  const generations = {};
  tablesChangedInThisRequest.forEach(sheetName => { generations[tableGenerationKey(sheetName)] = newTableGeneration(); });
  CacheService.getScriptCache().putAll(generations, 21600);
  tablesChangedInThisRequest.clear();
}

/** טריגר פשוט: עריכה ידנית של תא בגיליון מבטלת את העותק המהיר של הלשונית. */
function onEdit(e) {
  try {
    const sheetName = e && e.range ? e.range.getSheet().getName() : null;
    if (sheetName) {
      CacheService.getScriptCache().put(tableGenerationKey(sheetName), newTableGeneration(), 21600);
    }
  } catch (error) {
    // לא מפריעים לעריכה בגיליון
  }
}

/** קורא לשונית ומחזיר רשימת אובייקטים לפי שורת הכותרות. כל אובייקט כולל גם rowNumber. */
function readTable(sheetName) {
  const values = readSheetValues(sheetName);
  if (values.length < 2) {
    return [];
  }
  const headers = values[0].map(header => String(header).trim());
  const records = [];
  for (let rowIndex = 1; rowIndex < values.length; rowIndex++) {
    const rowValues = values[rowIndex];
    const isEmptyRow = rowValues.every(cell => cell === '' || cell === null);
    if (isEmptyRow) {
      continue;
    }
    const record = { rowNumber: rowIndex + 1 };
    headers.forEach((header, columnIndex) => {
      record[header] = rowValues[columnIndex];
    });
    records.push(record);
  }
  return records;
}

function appendRecord(sheetName, record) {
  const headers = SHEET_HEADERS[sheetName];
  const rowValues = headers.map(header => (record[header] === undefined ? '' : record[header]));
  getExistingSheet(sheetName).appendRow(rowValues);
  noteTableWrite(sheetName);
}

function appendRecords(sheetName, records) {
  if (records.length === 0) {
    return;
  }
  const headers = SHEET_HEADERS[sheetName];
  const sheet = getExistingSheet(sheetName);
  const rows = records.map(record => headers.map(header => (record[header] === undefined ? '' : record[header])));
  sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, headers.length).setValues(rows);
  noteTableWrite(sheetName);
}

/** מוחק שורות מהסוף להתחלה, כדי שמספרי השורות לא יזוזו באמצע. */
function deleteRows(sheetName, rowNumbers) {
  const sheet = getExistingSheet(sheetName);
  rowNumbers
    .slice()
    .sort((first, second) => second - first)
    .forEach(rowNumber => sheet.deleteRow(rowNumber));
  noteTableWrite(sheetName);
}

function normalizeId(value) {
  return String(value === null || value === undefined ? '' : value).trim();
}

let cachedTimeZone = null;
/** אזור הזמן של הגיליון, נקרא פעם אחת בכל בקשה (כל קריאה לגוגל עולה זמן). */
function spreadsheetTimeZone() {
  if (!cachedTimeZone) {
    cachedTimeZone = getSpreadsheet().getSpreadsheetTimeZone();
  }
  return cachedTimeZone;
}

function formatTimeValue(value) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, spreadsheetTimeZone(), 'HH:mm');
  }
  return normalizeId(value);
}

function formatDateTimeValue(value) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, spreadsheetTimeZone(), 'dd/MM/yyyy HH:mm');
  }
  return normalizeId(value);
}

function currentDateTimeText() {
  return Utilities.formatDate(new Date(), spreadsheetTimeZone(), 'dd/MM/yyyy HH:mm');
}

function readSettings() {
  const settings = {};
  readTable(SHEET_NAMES.settings).forEach(row => {
    settings[normalizeId(row.Key)] = row.Value;
  });
  return settings;
}

function isAssignmentOpen() {
  const value = readSettings().AssignmentOpen;
  if (value === undefined || value === '') {
    return true;
  }
  if (value === true) {
    return true;
  }
  return ['true', 'כן', 'yes', '1'].includes(String(value).trim().toLowerCase());
}

/**
 * שעות שאי אפשר לשים בהן שיעור מיוחד ולא לשבץ אליהן (בכל יום). ברירת מחדל: 1,2 (השיעור הראשי).
 * אפשר לשנות בלשונית Settings, במפתח LockedPeriods (למשל "1,2" או ריק כדי לפתוח הכול).
 */
function readLockedPeriodNumbers() {
  const value = readSettings().LockedPeriods;
  const text = value === undefined ? '1,2' : String(value);
  return text.split(/[,\s]+/).map(part => parseInt(part, 10)).filter(number => number > 0);
}

/** זורק שגיאה אם השעה נעולה לשיעורים מיוחדים. */
function assertTimeSlotNotLocked(timeSlotId) {
  const timeSlot = readTable(SHEET_NAMES.timeSlots).find(row => normalizeId(row.TimeSlotId) === normalizeId(timeSlotId));
  if (timeSlot && readLockedPeriodNumbers().indexOf(Number(timeSlot.PeriodNumber)) !== -1) {
    throw new Error('בשעה ' + normalizeId(timeSlot.PeriodNumber) + ' (השיעור הראשי) אי אפשר לשבץ לשיעורים מיוחדים.');
  }
}

/** מריץ פעולה תחת נעילה, כדי ששני מורים לא ישבצו את אותו תלמיד באותו רגע. */
function withScriptLock(action) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(LOCK_WAIT_MILLISECONDS)) {
    throw new Error('המערכת עמוסה כרגע. נסו שוב בעוד כמה שניות.');
  }
  scriptLockDepth++;
  try {
    const result = action();
    SpreadsheetApp.flush();
    return result;
  } finally {
    scriptLockDepth--;
    try {
      commitTableChanges();
    } finally {
      lock.releaseLock();
    }
  }
}

// ───────────────────────────── הקמת הגיליון ─────────────────────────────

function setupSpreadsheet() {
  Object.keys(SHEET_HEADERS).forEach(sheetName => {
    const sheet = getOrCreateSheet(sheetName);
    if (sheet.getLastRow() === 0) {
      const headers = SHEET_HEADERS[sheetName];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    noteTableWrite(sheetName);
  });

  // עמודות טקסט, כדי שגוגל לא יהפוך שעות, מזהים וסיסמאות מוצפנות למספרים או תאריכים
  getExistingSheet(SHEET_NAMES.timeSlots).getRange('A:E').setNumberFormat('@');
  getExistingSheet(SHEET_NAMES.teachers).getRange('A:D').setNumberFormat('@');
  getExistingSheet(SHEET_NAMES.classes).getRange('A:A').setNumberFormat('@');
  getExistingSheet(SHEET_NAMES.students).getRange('A:E').setNumberFormat('@');
  getExistingSheet(SHEET_NAMES.classSchedule).getRange('A:B').setNumberFormat('@');
  getExistingSheet(SHEET_NAMES.specialLessons).getRange('A:C').setNumberFormat('@');
  getExistingSheet(SHEET_NAMES.assignments).getRange('A:E').setNumberFormat('@');

  if (readTable(SHEET_NAMES.settings).length === 0) {
    appendRecords(SHEET_NAMES.settings, [
      { Key: 'SchoolYear', Value: String(new Date().getFullYear()) },
      { Key: 'AssignmentOpen', Value: 'כן' },
      { Key: 'LockedPeriods', Value: '1,2' }
    ]);
  }

  if (readTable(SHEET_NAMES.timeSlots).length === 0) {
    const timeSlotRecords = [];
    DAY_NAMES.forEach((dayName, dayIndex) => {
      for (let periodNumber = 1; periodNumber <= DEFAULT_PERIODS_PER_DAY; periodNumber++) {
        timeSlotRecords.push({
          TimeSlotId: buildTimeSlotId(dayIndex + 1, periodNumber),
          DayName: dayName,
          PeriodNumber: String(periodNumber),
          StartTime: '',
          EndTime: ''
        });
      }
    });
    appendRecords(SHEET_NAMES.timeSlots, timeSlotRecords);
  }

  showMessage('הגיליון מוכן. השלב הבא: "הוספת מורה / איפוס סיסמה" מהתפריט.');
}

function buildTimeSlotId(dayNumber, periodNumber) {
  return 'day' + dayNumber + '-period' + periodNumber;
}

function showMessage(message) {
  try {
    SpreadsheetApp.getUi().alert(message);
  } catch (error) {
    Logger.log(message);
  }
}

// ───────────────────────────── מורים וסיסמאות ─────────────────────────────

function hashPassword(password, salt) {
  const digestBytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + password,
    Utilities.Charset.UTF_8
  );
  const hexText = digestBytes.map(byte => ('0' + (byte & 0xff).toString(16)).slice(-2)).join('');
  return 'sha256:' + hexText;
}

function promptSetTeacherPassword() {
  const userInterface = SpreadsheetApp.getUi();
  const usernameResponse = userInterface.prompt(
    'הוספת מורה / איפוס סיסמה',
    'שם משתמש (אותיות באנגלית, ספרות, נקודה או מקף — לפחות 3 תווים):',
    userInterface.ButtonSet.OK_CANCEL
  );
  if (usernameResponse.getSelectedButton() !== userInterface.Button.OK) {
    return;
  }
  const username = usernameResponse.getResponseText().trim();

  const existingTeacher = findTeacher(username);
  let displayName = existingTeacher ? normalizeId(existingTeacher.DisplayName) : '';
  if (!existingTeacher) {
    const displayNameResponse = userInterface.prompt(
      'מורה חדש',
      'שם מלא להצגה (למשל: רונית כהן):',
      userInterface.ButtonSet.OK_CANCEL
    );
    if (displayNameResponse.getSelectedButton() !== userInterface.Button.OK) {
      return;
    }
    displayName = displayNameResponse.getResponseText().trim();
  }

  const passwordResponse = userInterface.prompt(
    existingTeacher ? 'איפוס סיסמה ל-' + username : 'סיסמה למורה החדש',
    'סיסמה (לפחות 6 תווים):',
    userInterface.ButtonSet.OK_CANCEL
  );
  if (passwordResponse.getSelectedButton() !== userInterface.Button.OK) {
    return;
  }

  try {
    saveTeacherCredentials(username, displayName, passwordResponse.getResponseText());
    userInterface.alert(existingTeacher ? 'הסיסמה עודכנה.' : 'המורה נוסף בהצלחה.');
  } catch (error) {
    userInterface.alert(error.message);
  }
}

function findTeacher(username) {
  const normalizedUsername = normalizeId(username).toLowerCase();
  return readTable(SHEET_NAMES.teachers).find(
    teacher => normalizeId(teacher.Username).toLowerCase() === normalizedUsername
  );
}

/** שומר מורה חדש או מעדכן סיסמה למורה קיים. */
function saveTeacherCredentials(username, displayName, password) {
  const trimmedUsername = normalizeId(username);
  if (!/^[A-Za-z0-9._-]{3,}$/.test(trimmedUsername)) {
    throw new Error('שם המשתמש יכול להכיל רק אותיות באנגלית, ספרות, נקודה, קו תחתון או מקף, ולפחות 3 תווים.');
  }
  if (!password || String(password).length < 6) {
    throw new Error('הסיסמה צריכה להיות באורך 6 תווים לפחות.');
  }
  const passwordSalt = Utilities.getUuid();
  const passwordHash = hashPassword(String(password), passwordSalt);

  withScriptLock(() => {
    const existingTeacher = findTeacher(trimmedUsername);
    if (existingTeacher) {
      const headers = SHEET_HEADERS[SHEET_NAMES.teachers];
      const hashColumn = headers.indexOf('PasswordHash') + 1;
      getExistingSheet(SHEET_NAMES.teachers)
        .getRange(existingTeacher.rowNumber, hashColumn, 1, 2)
        .setValues([[passwordHash, passwordSalt]]);
      noteTableWrite(SHEET_NAMES.teachers);
    } else {
      appendRecord(SHEET_NAMES.teachers, {
        Username: trimmedUsername,
        DisplayName: normalizeId(displayName) || trimmedUsername,
        PasswordHash: passwordHash,
        PasswordSalt: passwordSalt
      });
    }
  });
  CacheService.getScriptCache().remove(failedLoginCacheKey(trimmedUsername));
}

// ───────────────────────────── התחברות ─────────────────────────────

function failedLoginCacheKey(username) {
  return 'failedLogins_' + normalizeId(username).toLowerCase();
}

function login(username, password) {
  const cache = CacheService.getScriptCache();
  const attemptsKey = failedLoginCacheKey(username);
  const failedAttempts = Number(cache.get(attemptsKey) || 0);
  if (failedAttempts >= MAXIMUM_FAILED_LOGIN_ATTEMPTS) {
    throw new Error('יותר מדי ניסיונות כניסה שגויים. נסו שוב בעוד 10 דקות.');
  }

  const teacher = findTeacher(username);
  const isPasswordCorrect =
    teacher &&
    normalizeId(teacher.PasswordHash) !== '' &&
    hashPassword(String(password || ''), normalizeId(teacher.PasswordSalt)) === normalizeId(teacher.PasswordHash);

  if (!isPasswordCorrect) {
    cache.put(attemptsKey, String(failedAttempts + 1), LOGIN_LOCKOUT_SECONDS);
    throw new Error('שם משתמש או סיסמה שגויים.');
  }

  cache.remove(attemptsKey);
  const sessionToken = Utilities.getUuid();
  const sessionTeacher = {
    username: normalizeId(teacher.Username),
    displayName: normalizeId(teacher.DisplayName) || normalizeId(teacher.Username)
  };
  cache.put('session_' + sessionToken, JSON.stringify(sessionTeacher), SESSION_DURATION_SECONDS);
  // הנתונים נשלחים כבר עם הכניסה, כדי לחסוך בקשה נוספת לשרת
  return { sessionToken: sessionToken, teacher: sessionTeacher, data: buildClientData(sessionTeacher) };
}

function logout(sessionToken) {
  CacheService.getScriptCache().remove('session_' + normalizeId(sessionToken));
  return true;
}

function requireSession(sessionToken) {
  const cachedValue = sessionToken ? CacheService.getScriptCache().get('session_' + normalizeId(sessionToken)) : null;
  if (!cachedValue) {
    throw new Error(SESSION_EXPIRED_MARKER + ': החיבור הסתיים. יש להתחבר מחדש.');
  }
  return JSON.parse(cachedValue);
}

// ───────────────────────────── נתונים לממשק ─────────────────────────────

function getInitialData(sessionToken) {
  const teacher = requireSession(sessionToken);
  return buildClientData(teacher);
}

// לעדכן יחד עם APP_VERSION בדף (index.html) בכל פרסום
const APP_VERSION = '33';

function buildClientData(teacher) {
  preloadTables([SHEET_NAMES.settings, SHEET_NAMES.classes, SHEET_NAMES.students, SHEET_NAMES.timeSlots,
    SHEET_NAMES.classSchedule, SHEET_NAMES.specialLessons, SHEET_NAMES.assignments, SHEET_NAMES.lessonCatalog]);
  const specialLessons = readTable(SHEET_NAMES.specialLessons)
    .filter(row => normalizeId(row.SpecialLessonId) !== '')
    .map(row => ({
      specialLessonId: normalizeId(row.SpecialLessonId),
      lessonName: normalizeId(row.LessonName),
      timeSlotId: normalizeId(row.TimeSlotId),
      teacherName: normalizeId(row.TeacherName),
      room: normalizeId(row.Room)
    }));
  const timeSlotByLessonId = new Map(specialLessons.map(lesson => [lesson.specialLessonId, lesson.timeSlotId]));

  return {
    lessonCatalog: readLessonCatalog(specialLessons.map(lesson => ({
      LessonName: lesson.lessonName, TeacherName: lesson.teacherName, Room: lesson.room
    }))),
    teacher: teacher,
    appVersion: APP_VERSION,
    assignmentOpen: isAssignmentOpen(),
    lockedPeriodNumbers: readLockedPeriodNumbers(),
    classes: readTable(SHEET_NAMES.classes)
      .filter(row => normalizeId(row.ClassId) !== '')
      .map(row => ({
        classId: normalizeId(row.ClassId),
        className: normalizeId(row.ClassName) || normalizeId(row.ClassId)
      })),
    students: readTable(SHEET_NAMES.students)
      .filter(row => normalizeId(row.StudentId) !== '')
      .map(row => ({
        studentId: normalizeId(row.StudentId),
        studentName: normalizeId(row.StudentName),
        classId: normalizeId(row.ClassId)
      })),
    timeSlots: readTable(SHEET_NAMES.timeSlots)
      .filter(row => normalizeId(row.TimeSlotId) !== '')
      .map(row => ({
        timeSlotId: normalizeId(row.TimeSlotId),
        dayName: normalizeId(row.DayName),
        periodNumber: Number(row.PeriodNumber),
        startTime: formatTimeValue(row.StartTime),
        endTime: formatTimeValue(row.EndTime)
      })),
    classSchedule: readTable(SHEET_NAMES.classSchedule)
      .filter(row => normalizeId(row.ClassId) !== '' && normalizeId(row.TimeSlotId) !== '')
      .map(row => ({
        classId: normalizeId(row.ClassId),
        timeSlotId: normalizeId(row.TimeSlotId),
        subject: normalizeId(row.Subject),
        teacherName: normalizeId(row.TeacherName)
      })),
    specialLessons: specialLessons,
    assignments: toClientAssignments(readTable(SHEET_NAMES.assignments), timeSlotByLessonId)
  };
}

/** ממיר שורות מהלשונית Assignments לצורה שהממשק מקבל. */
function toClientAssignments(rows, timeSlotByLessonId) {
  return rows
    .filter(row => timeSlotByLessonId.has(normalizeId(row.SpecialLessonId)))
    .map(row => ({
      studentId: normalizeId(row.StudentId),
      specialLessonId: normalizeId(row.SpecialLessonId),
      // המשבצת נלקחת תמיד מהשיעור עצמו, גם אם שעת השיעור שונתה בגיליון
      timeSlotId: timeSlotByLessonId.get(normalizeId(row.SpecialLessonId)),
      assignedBy: normalizeId(row.AssignedBy),
      assignedAt: formatDateTimeValue(row.AssignedAt)
    }));
}

// ───────────────────────────── פעולות של מורים ─────────────────────────────

function addStudent(sessionToken, studentName, classId) {
  const teacher = requireSession(sessionToken);
  const trimmedName = normalizeId(studentName).replace(/\s+/g, ' ');
  const normalizedClassId = normalizeId(classId);
  if (trimmedName === '') {
    throw new Error('יש להזין שם תלמיד.');
  }

  withScriptLock(() => {
    const classRecord = readTable(SHEET_NAMES.classes).find(row => normalizeId(row.ClassId) === normalizedClassId);
    if (!classRecord) {
      throw new Error('הכיתה שנבחרה לא קיימת.');
    }
    const students = readTable(SHEET_NAMES.students);
    const duplicateStudent = students.find(
      row => normalizeId(row.ClassId) === normalizedClassId && normalizeId(row.StudentName) === trimmedName
    );
    if (duplicateStudent) {
      throw new Error('כבר יש תלמיד בשם "' + trimmedName + '" בכיתה הזו.');
    }
    const highestStudentNumber = students.reduce((highest, row) => {
      const studentNumber = parseInt(normalizeId(row.StudentId).replace(/\D/g, ''), 10);
      return Number.isFinite(studentNumber) && studentNumber > highest ? studentNumber : highest;
    }, 0);
    appendRecord(SHEET_NAMES.students, {
      StudentId: 'S' + (highestStudentNumber + 1),
      StudentName: trimmedName,
      ClassId: normalizedClassId,
      AddedBy: teacher.displayName,
      AddedAt: currentDateTimeText()
    });
  });
  return buildClientData(teacher);
}

function removeStudent(sessionToken, studentId) {
  const teacher = requireSession(sessionToken);
  const normalizedStudentId = normalizeId(studentId);

  withScriptLock(() => {
    const student = readTable(SHEET_NAMES.students).find(row => normalizeId(row.StudentId) === normalizedStudentId);
    if (!student) {
      throw new Error('התלמיד לא נמצא. ייתכן שמורה אחר כבר הסיר אותו.');
    }
    const assignmentRowNumbers = readTable(SHEET_NAMES.assignments)
      .filter(row => normalizeId(row.StudentId) === normalizedStudentId)
      .map(row => row.rowNumber);
    deleteRows(SHEET_NAMES.assignments, assignmentRowNumbers);
    deleteRows(SHEET_NAMES.students, [student.rowNumber]);
  });
  return buildClientData(teacher);
}

/**
 * כלל: בשבוע אחד תלמיד/ה יכול/ה לפספס כל מקצוע רגיל רק פעם אחת.
 * שיעור מיוחד בשעה targetTimeSlotId מחליף את המקצוע הרגיל של הכיתה בשעה הזו. אם התלמיד/ה כבר משובץ/ת
 * לשיעור מיוחד אחר שמחליף את אותו מקצוע (בשעה אחרת), זורק שגיאה שמסבירה מה כבר הוחלף.
 * שעה בלי שיעור רגיל לא מפספסת כלום, ולכן תמיד מותרת.
 */
function assertSubjectNotMissedTwice(student, targetTimeSlotId, assignmentRows, lessonById) {
  const classId = normalizeId(student.ClassId);
  const subjectKey = subject => normalizeId(subject).replace(/\s+/g, ' ').toLowerCase();
  const subjectByTimeSlot = new Map(readTable(SHEET_NAMES.classSchedule)
    .filter(row => normalizeId(row.ClassId) === classId)
    .map(row => [normalizeId(row.TimeSlotId), normalizeId(row.Subject).replace(/\s+/g, ' ')]));
  const targetSubject = subjectByTimeSlot.get(targetTimeSlotId) || '';
  if (targetSubject === '') {
    return;
  }
  const studentId = normalizeId(student.StudentId);
  const clash = assignmentRows
    .filter(row => normalizeId(row.StudentId) === studentId)
    .map(row => lessonById.get(normalizeId(row.SpecialLessonId)))
    .find(lesson => lesson &&
      normalizeId(lesson.TimeSlotId) !== targetTimeSlotId &&
      subjectKey(subjectByTimeSlot.get(normalizeId(lesson.TimeSlotId)) || '') === subjectKey(targetSubject));
  if (clash) {
    const timeSlot = readTable(SHEET_NAMES.timeSlots).find(row => normalizeId(row.TimeSlotId) === normalizeId(clash.TimeSlotId));
    const when = timeSlot ? 'ביום ' + normalizeId(timeSlot.DayName) + ', שעה ' + normalizeId(timeSlot.PeriodNumber) : 'בשעה אחרת';
    throw new Error(
      normalizeId(student.StudentName) + ' כבר מפספס/ת ' + targetSubject + ' השבוע: ' + when +
      ' (בשביל "' + normalizeId(clash.LessonName) + '"). אפשר לפספס כל מקצוע רק פעם אחת בשבוע.'
    );
  }
}

function assignStudentToLesson(sessionToken, studentId, specialLessonId) {
  const teacher = requireSession(sessionToken);
  const normalizedStudentId = normalizeId(studentId);
  const normalizedLessonId = normalizeId(specialLessonId);

  withScriptLock(() => {
    if (!isAssignmentOpen()) {
      throw new Error('השיבוץ סגור כרגע. אפשר רק לצפות.');
    }
    const student = readTable(SHEET_NAMES.students).find(row => normalizeId(row.StudentId) === normalizedStudentId);
    if (!student) {
      throw new Error('התלמיד לא נמצא. ייתכן שהוא הוסר.');
    }
    const specialLessons = readTable(SHEET_NAMES.specialLessons);
    const lesson = specialLessons.find(row => normalizeId(row.SpecialLessonId) === normalizedLessonId);
    if (!lesson) {
      throw new Error('השיעור המיוחד לא נמצא.');
    }

    const lessonById = new Map(specialLessons.map(row => [normalizeId(row.SpecialLessonId), row]));
    const targetTimeSlotId = normalizeId(lesson.TimeSlotId);
    const conflictingAssignment = readTable(SHEET_NAMES.assignments).find(row => {
      const assignedLesson = lessonById.get(normalizeId(row.SpecialLessonId));
      return (
        normalizeId(row.StudentId) === normalizedStudentId &&
        assignedLesson &&
        normalizeId(assignedLesson.TimeSlotId) === targetTimeSlotId
      );
    });

    if (conflictingAssignment) {
      const conflictingLessonId = normalizeId(conflictingAssignment.SpecialLessonId);
      if (conflictingLessonId === normalizedLessonId) {
        throw new Error(normalizeId(student.StudentName) + ' כבר משובץ/ת לשיעור הזה.');
      }
      const conflictingLessonName = normalizeId(lessonById.get(conflictingLessonId).LessonName);
      throw new Error(
        normalizeId(student.StudentName) + ' כבר משובץ/ת ל"' + conflictingLessonName +
        '" באותה שעה. יש להסיר את השיבוץ הקיים לפני שמשבצים לשיעור אחר.'
      );
    }
    assertTimeSlotNotLocked(targetTimeSlotId);
    assertSubjectNotMissedTwice(student, targetTimeSlotId, readTable(SHEET_NAMES.assignments), lessonById);

    appendRecord(SHEET_NAMES.assignments, {
      StudentId: normalizedStudentId,
      SpecialLessonId: normalizedLessonId,
      TimeSlotId: targetTimeSlotId,
      AssignedBy: teacher.displayName,
      AssignedAt: currentDateTimeText()
    });
  });
  return buildClientData(teacher);
}

function removeAssignment(sessionToken, studentId, specialLessonId) {
  const teacher = requireSession(sessionToken);
  const normalizedStudentId = normalizeId(studentId);
  const normalizedLessonId = normalizeId(specialLessonId);

  withScriptLock(() => {
    if (!isAssignmentOpen()) {
      throw new Error('השיבוץ סגור כרגע. אפשר רק לצפות.');
    }
    const matchingRowNumbers = readTable(SHEET_NAMES.assignments)
      .filter(row => normalizeId(row.StudentId) === normalizedStudentId && normalizeId(row.SpecialLessonId) === normalizedLessonId)
      .map(row => row.rowNumber);
    deleteRows(SHEET_NAMES.assignments, matchingRowNumbers);
  });
  return buildClientData(teacher);
}

/**
 * קובע מה התלמיד לומד במשבצת זמן אחת, בפעולה אחת:
 * specialLessonId ריק = חזרה לשיעור הרגיל של הכיתה; אחרת = שיעור מיוחד באותה משבצת (מחליף שיעור מיוחד קודם, אם היה).
 */
function setStudentSlotLesson(sessionToken, studentId, timeSlotId, specialLessonId) {
  const teacher = requireSession(sessionToken);
  const normalizedStudentId = normalizeId(studentId);
  const normalizedTimeSlotId = normalizeId(timeSlotId);
  const normalizedLessonId = normalizeId(specialLessonId);

  return withScriptLock(() => {
    preloadTables([SHEET_NAMES.settings, SHEET_NAMES.students, SHEET_NAMES.specialLessons, SHEET_NAMES.assignments,
      SHEET_NAMES.classSchedule, SHEET_NAMES.timeSlots]);
    if (!isAssignmentOpen()) {
      throw new Error('השיבוץ סגור כרגע. אפשר רק לצפות.');
    }
    const student = readTable(SHEET_NAMES.students).find(row => normalizeId(row.StudentId) === normalizedStudentId);
    if (!student) {
      throw new Error('התלמיד לא נמצא. ייתכן שהוא הוסר.');
    }
    const specialLessons = readTable(SHEET_NAMES.specialLessons);
    const lessonById = new Map(specialLessons.map(row => [normalizeId(row.SpecialLessonId), row]));
    if (normalizedLessonId !== '') {
      const lesson = lessonById.get(normalizedLessonId);
      if (!lesson) {
        throw new Error('השיעור המיוחד לא נמצא. ייתכן שהוא הוסר.');
      }
      if (normalizeId(lesson.TimeSlotId) !== normalizedTimeSlotId) {
        throw new Error('השיעור "' + normalizeId(lesson.LessonName) + '" לא מתקיים בשעה הזו.');
      }
    }

    const assignmentRows = readTable(SHEET_NAMES.assignments);
    const rowsInSlot = assignmentRows.filter(row => {
      const assignedLesson = lessonById.get(normalizeId(row.SpecialLessonId));
      return normalizeId(row.StudentId) === normalizedStudentId &&
        assignedLesson && normalizeId(assignedLesson.TimeSlotId) === normalizedTimeSlotId;
    });
    const alreadyThere = rowsInSlot.length === 1 && normalizeId(rowsInSlot[0].SpecialLessonId) === normalizedLessonId;
    let remainingRows = assignmentRows;
    if (!alreadyThere && normalizedLessonId !== '') {
      assertTimeSlotNotLocked(normalizedTimeSlotId);
      assertSubjectNotMissedTwice(student, normalizedTimeSlotId, assignmentRows, lessonById);
    }
    if (!alreadyThere) {
      deleteRows(SHEET_NAMES.assignments, rowsInSlot.map(row => row.rowNumber));
      remainingRows = assignmentRows.filter(row => rowsInSlot.indexOf(row) === -1);
      if (normalizedLessonId !== '') {
        const newRecord = {
          StudentId: normalizedStudentId,
          SpecialLessonId: normalizedLessonId,
          TimeSlotId: normalizedTimeSlotId,
          AssignedBy: teacher.displayName,
          AssignedAt: currentDateTimeText()
        };
        appendRecord(SHEET_NAMES.assignments, newRecord);
        remainingRows = remainingRows.concat([newRecord]);
      }
    }
    // תשובה קלה: רק רשימת השיבוצים המעודכנת, בלי לקרוא שוב את כל הגיליון
    const timeSlotByLessonId = new Map(specialLessons
      .filter(row => normalizeId(row.SpecialLessonId) !== '')
      .map(row => [normalizeId(row.SpecialLessonId), normalizeId(row.TimeSlotId)]));
    return { assignmentOpen: true, assignments: toClientAssignments(remainingRows, timeSlotByLessonId) };
  });
}


// ───────────────────────────── כיתות ─────────────────────────────

const MAXIMUM_CLASS_NAME_LENGTH = 40;

/** כותב מחדש את כל שורות הנתונים של לשונית, בבת אחת. records: אובייקטים לפי שמות העמודות. */
function replaceTableRows(sheetName, records) {
  const headers = SHEET_HEADERS[sheetName];
  const sheet = getExistingSheet(sheetName);
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, headers.length).clearContent();
  }
  if (records.length > 0) {
    sheet.getRange(2, 1, records.length, headers.length)
      .setValues(records.map(record => headers.map(header => (record[header] === undefined ? '' : record[header]))));
  }
  noteTableWrite(sheetName);
}

function cleanClassName(className) {
  const trimmedName = normalizeId(className).replace(/\s+/g, ' ');
  if (trimmedName === '') {
    throw new Error('יש לכתוב שם לכיתה.');
  }
  if (trimmedName.length > MAXIMUM_CLASS_NAME_LENGTH) {
    throw new Error('שם הכיתה ארוך מדי (עד ' + MAXIMUM_CLASS_NAME_LENGTH + ' תווים).');
  }
  return trimmedName;
}

function assertClassNameFree(classes, className, exceptClassId) {
  const taken = classes.some(row =>
    normalizeId(row.ClassId) !== exceptClassId && normalizeId(row.ClassName).replace(/\s+/g, ' ') === className);
  if (taken) {
    throw new Error('כבר יש כיתה בשם "' + className + '".');
  }
}

function addClass(sessionToken, className) {
  const teacher = requireSession(sessionToken);
  const cleanName = cleanClassName(className);
  return withScriptLock(() => {
    const classes = readTable(SHEET_NAMES.classes);
    assertClassNameFree(classes, cleanName, null);
    const existingIds = new Set(classes.map(row => normalizeId(row.ClassId)));
    let classId;
    do {
      classId = 'C' + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    } while (existingIds.has(classId));
    appendRecord(SHEET_NAMES.classes, { ClassId: classId, ClassName: cleanName });
    return buildClientData(teacher);
  });
}

function renameClass(sessionToken, classId, newName) {
  const teacher = requireSession(sessionToken);
  const normalizedClassId = normalizeId(classId);
  const cleanName = cleanClassName(newName);
  return withScriptLock(() => {
    const classes = readTable(SHEET_NAMES.classes);
    const classRecord = classes.find(row => normalizeId(row.ClassId) === normalizedClassId);
    if (!classRecord) {
      throw new Error('הכיתה לא נמצאה. ייתכן שהיא הוסרה.');
    }
    assertClassNameFree(classes, cleanName, normalizedClassId);
    const nameColumn = SHEET_HEADERS[SHEET_NAMES.classes].indexOf('ClassName') + 1;
    getExistingSheet(SHEET_NAMES.classes).getRange(classRecord.rowNumber, nameColumn).setValue(cleanName);
    noteTableWrite(SHEET_NAMES.classes);
    return buildClientData(teacher);
  });
}

/** מוחק כיתה, ואיתה את התלמידים שלה, את השיבוצים שלהם ואת המערכת שלה. */
function removeClass(sessionToken, classId) {
  const teacher = requireSession(sessionToken);
  const normalizedClassId = normalizeId(classId);
  return withScriptLock(() => {
    const classes = readTable(SHEET_NAMES.classes);
    if (!classes.some(row => normalizeId(row.ClassId) === normalizedClassId)) {
      throw new Error('הכיתה לא נמצאה. ייתכן שהיא כבר הוסרה.');
    }
    const students = readTable(SHEET_NAMES.students);
    const removedStudentIds = new Set(students
      .filter(row => normalizeId(row.ClassId) === normalizedClassId)
      .map(row => normalizeId(row.StudentId)));
    replaceTableRows(SHEET_NAMES.assignments,
      readTable(SHEET_NAMES.assignments).filter(row => !removedStudentIds.has(normalizeId(row.StudentId))));
    replaceTableRows(SHEET_NAMES.classSchedule,
      readTable(SHEET_NAMES.classSchedule).filter(row => normalizeId(row.ClassId) !== normalizedClassId));
    replaceTableRows(SHEET_NAMES.students,
      students.filter(row => normalizeId(row.ClassId) !== normalizedClassId));
    replaceTableRows(SHEET_NAMES.classes,
      classes.filter(row => normalizeId(row.ClassId) !== normalizedClassId));
    return buildClientData(teacher);
  });
}

// ───────────────────────────── שיעורים מיוחדים ─────────────────────────────

const MAXIMUM_LESSON_TEXT_LENGTH = 40;

function lessonNameKey(name) {
  return normalizeId(name).replace(/\s+/g, ' ').toLowerCase();
}

function cleanLessonText(value, fieldLabel, required) {
  const text = normalizeId(value).replace(/\s+/g, ' ');
  if (required && text === '') {
    throw new Error('יש לכתוב ' + fieldLabel + '.');
  }
  if (text.length > MAXIMUM_LESSON_TEXT_LENGTH) {
    throw new Error(fieldLabel + ' ארוך מדי (עד ' + MAXIMUM_LESSON_TEXT_LENGTH + ' תווים).');
  }
  return text;
}

/**
 * רשימת השיעורים המיוחדים: מה שבלשונית LessonCatalog, ועוד כל שיעור שכבר נמצא במערכת ועוד לא ברשימה
 * (למשל שיעורים שנוספו ישירות בגיליון). ממוין לפי שם.
 */
function readLessonCatalog(scheduledLessonRows) {
  const byKey = new Map();
  readTable(SHEET_NAMES.lessonCatalog).concat(scheduledLessonRows).forEach(row => {
    const name = normalizeId(row.LessonName).replace(/\s+/g, ' ');
    if (name !== '' && !byKey.has(lessonNameKey(name))) {
      byKey.set(lessonNameKey(name), { lessonName: name, teacherName: normalizeId(row.TeacherName), room: normalizeId(row.Room) });
    }
  });
  return Array.from(byKey.values()).sort((first, second) => first.lessonName.localeCompare(second.lessonName, 'he'));
}

function readScheduledLessonRows() {
  return readTable(SHEET_NAMES.specialLessons).filter(row => normalizeId(row.SpecialLessonId) !== '');
}

function addCatalogLesson(sessionToken, lessonName, teacherName, room) {
  const teacher = requireSession(sessionToken);
  const cleanName = cleanLessonText(lessonName, 'שם לשיעור', true);
  const cleanTeacher = cleanLessonText(teacherName, 'שם המורה', false);
  const cleanRoom = cleanLessonText(room, 'שם החדר', false);
  return withScriptLock(() => {
    const exists = readLessonCatalog(readScheduledLessonRows()).some(entry => lessonNameKey(entry.lessonName) === lessonNameKey(cleanName));
    if (exists) {
      throw new Error('כבר יש שיעור מיוחד בשם "' + cleanName + '".');
    }
    appendRecord(SHEET_NAMES.lessonCatalog, { LessonName: cleanName, TeacherName: cleanTeacher, Room: cleanRoom });
    return buildClientData(teacher);
  });
}

/** מוחק שיעור מהרשימה, ואיתו את כל השעות שבהן הוא מתקיים ואת השיבוצים אליו. */
function removeCatalogLesson(sessionToken, lessonName) {
  const teacher = requireSession(sessionToken);
  const key = lessonNameKey(lessonName);
  return withScriptLock(() => {
    const catalogRows = readTable(SHEET_NAMES.lessonCatalog);
    const scheduledRows = readScheduledLessonRows();
    const removedLessonIds = new Set(scheduledRows
      .filter(row => lessonNameKey(row.LessonName) === key)
      .map(row => normalizeId(row.SpecialLessonId)));
    const inCatalog = catalogRows.some(row => lessonNameKey(row.LessonName) === key);
    if (!inCatalog && removedLessonIds.size === 0) {
      throw new Error('השיעור לא נמצא. ייתכן שהוא כבר נמחק.');
    }
    if (removedLessonIds.size > 0) {
      replaceTableRows(SHEET_NAMES.assignments,
        readTable(SHEET_NAMES.assignments).filter(row => !removedLessonIds.has(normalizeId(row.SpecialLessonId))));
      replaceTableRows(SHEET_NAMES.specialLessons,
        scheduledRows.filter(row => !removedLessonIds.has(normalizeId(row.SpecialLessonId))));
    }
    if (inCatalog) {
      replaceTableRows(SHEET_NAMES.lessonCatalog, catalogRows.filter(row => lessonNameKey(row.LessonName) !== key));
    }
    return buildClientData(teacher);
  });
}

/** שם שיעור מהרשימה בשעה מסוימת (לכל הכיתות). */
function addLessonToTimeSlot(sessionToken, lessonName, timeSlotId) {
  const teacher = requireSession(sessionToken);
  const key = lessonNameKey(lessonName);
  const normalizedTimeSlotId = normalizeId(timeSlotId);
  return withScriptLock(() => {
    const timeSlotKnown = readTable(SHEET_NAMES.timeSlots).some(row => normalizeId(row.TimeSlotId) === normalizedTimeSlotId);
    if (!timeSlotKnown) {
      throw new Error('משבצת זמן לא מוכרת: ' + normalizedTimeSlotId);
    }
    assertTimeSlotNotLocked(normalizedTimeSlotId);
    const scheduledRows = readScheduledLessonRows();
    const catalogEntry = readLessonCatalog(scheduledRows).find(entry => lessonNameKey(entry.lessonName) === key);
    if (!catalogEntry) {
      throw new Error('השיעור לא נמצא ברשימת השיעורים המיוחדים.');
    }
    const alreadyThere = scheduledRows.some(row =>
      lessonNameKey(row.LessonName) === key && normalizeId(row.TimeSlotId) === normalizedTimeSlotId);
    if (alreadyThere) {
      throw new Error('"' + catalogEntry.lessonName + '" כבר מתקיים בשעה הזו.');
    }
    const existingIds = new Set(scheduledRows.map(row => normalizeId(row.SpecialLessonId)));
    let lessonId;
    do {
      lessonId = 'L' + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    } while (existingIds.has(lessonId));
    appendRecord(SHEET_NAMES.specialLessons, {
      SpecialLessonId: lessonId, LessonName: catalogEntry.lessonName, TimeSlotId: normalizedTimeSlotId,
      TeacherName: catalogEntry.teacherName, Room: catalogEntry.room
    });
    return buildClientData(teacher);
  });
}

/** מוריד שיעור משעה אחת. התלמידים שהיו משובצים אליו חוזרים לשיעור הרגיל. */
function removeLessonFromTimeSlot(sessionToken, specialLessonId) {
  const teacher = requireSession(sessionToken);
  const normalizedLessonId = normalizeId(specialLessonId);
  return withScriptLock(() => {
    const scheduledRows = readScheduledLessonRows();
    if (!scheduledRows.some(row => normalizeId(row.SpecialLessonId) === normalizedLessonId)) {
      throw new Error('השיעור כבר לא נמצא בשעה הזו.');
    }
    replaceTableRows(SHEET_NAMES.assignments,
      readTable(SHEET_NAMES.assignments).filter(row => normalizeId(row.SpecialLessonId) !== normalizedLessonId));
    replaceTableRows(SHEET_NAMES.specialLessons,
      scheduledRows.filter(row => normalizeId(row.SpecialLessonId) !== normalizedLessonId));
    return buildClientData(teacher);
  });
}

const MAXIMUM_SUBJECT_LENGTH = 40;

/**
 * מחזיר הודעת שגיאה אם ביום כלשהו יש שעה ריקה בין שני שיעורים, אחרת מחרוזת ריקה.
 * filledTimeSlotIds: קבוצת המשבצות שיש בהן שיעור. timeSlots: כל משבצות הזמן.
 */
function findScheduleGap(filledTimeSlotIds, timeSlots) {
  const periodsByDay = new Map();
  timeSlots.forEach(timeSlot => {
    if (!periodsByDay.has(timeSlot.dayName)) {
      periodsByDay.set(timeSlot.dayName, []);
    }
    periodsByDay.get(timeSlot.dayName).push(timeSlot);
  });
  const problems = [];
  periodsByDay.forEach((slotsOfDay, dayName) => {
    slotsOfDay.sort((first, second) => first.periodNumber - second.periodNumber);
    const filledPositions = [];
    slotsOfDay.forEach((timeSlot, position) => {
      if (filledTimeSlotIds.has(timeSlot.timeSlotId)) {
        filledPositions.push(position);
      }
    });
    if (filledPositions.length < 2) {
      return;
    }
    for (let position = filledPositions[0] + 1; position < filledPositions[filledPositions.length - 1]; position++) {
      if (!filledTimeSlotIds.has(slotsOfDay[position].timeSlotId)) {
        problems.push('יום ' + dayName + ', שעה ' + slotsOfDay[position].periodNumber);
      }
    }
  });
  return problems.length === 0 ? '' : 'אי אפשר להשאיר שעה ריקה בין שני שיעורים: ' + problems.join('; ') + '.';
}

/**
 * מחליף את כל המערכת הרגילה של כיתה אחת.
 * entries: [{ timeSlotId, subject, teacherName }] — רק משבצות שיש בהן שיעור.
 */
function saveClassSchedule(sessionToken, classId, entries) {
  const teacher = requireSession(sessionToken);
  const normalizedClassId = normalizeId(classId);
  if (!Array.isArray(entries)) {
    throw new Error('המערכת שנשלחה לא תקינה.');
  }

  return withScriptLock(() => {
    const classRecord = readTable(SHEET_NAMES.classes).find(row => normalizeId(row.ClassId) === normalizedClassId);
    if (!classRecord) {
      throw new Error('הכיתה לא נמצאה. ייתכן שהיא הוסרה.');
    }
    const timeSlots = readTable(SHEET_NAMES.timeSlots)
      .filter(row => normalizeId(row.TimeSlotId) !== '')
      .map(row => ({ timeSlotId: normalizeId(row.TimeSlotId), dayName: normalizeId(row.DayName), periodNumber: Number(row.PeriodNumber) }));
    const knownTimeSlotIds = new Set(timeSlots.map(timeSlot => timeSlot.timeSlotId));

    const newRecords = [];
    const filledTimeSlotIds = new Set();
    entries.forEach(entry => {
      const timeSlotId = normalizeId(entry && entry.timeSlotId);
      const subject = normalizeId(entry && entry.subject).replace(/\s+/g, ' ');
      const teacherName = normalizeId(entry && entry.teacherName).replace(/\s+/g, ' ');
      if (subject === '') {
        return;
      }
      if (!knownTimeSlotIds.has(timeSlotId)) {
        throw new Error('משבצת זמן לא מוכרת: ' + timeSlotId);
      }
      if (filledTimeSlotIds.has(timeSlotId)) {
        throw new Error('נשלחו שני שיעורים לאותה שעה.');
      }
      if (subject.length > MAXIMUM_SUBJECT_LENGTH || teacherName.length > MAXIMUM_SUBJECT_LENGTH) {
        throw new Error('שם שיעור או מורה ארוך מדי (עד ' + MAXIMUM_SUBJECT_LENGTH + ' תווים).');
      }
      filledTimeSlotIds.add(timeSlotId);
      newRecords.push({ ClassId: normalizedClassId, TimeSlotId: timeSlotId, Subject: subject, TeacherName: teacherName });
    });

    const gapMessage = findScheduleGap(filledTimeSlotIds, timeSlots);
    if (gapMessage !== '') {
      throw new Error(gapMessage);
    }

    // כותבים את הלשונית מחדש בבת אחת: שורות של כיתות אחרות נשארות, שורות הכיתה הזו מוחלפות
    const headers = SHEET_HEADERS[SHEET_NAMES.classSchedule];
    const sheet = getExistingSheet(SHEET_NAMES.classSchedule);
    const keptRows = readTable(SHEET_NAMES.classSchedule)
      .filter(row => normalizeId(row.ClassId) !== normalizedClassId && normalizeId(row.ClassId) !== '')
      .map(row => headers.map(header => (row[header] === undefined ? '' : row[header])));
    const newRows = newRecords.map(record => headers.map(header => record[header]));
    const allRows = keptRows.concat(newRows);
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, headers.length).clearContent();
    }
    if (allRows.length > 0) {
      sheet.getRange(2, 1, allRows.length, headers.length).setValues(allRows);
    }
    noteTableWrite(SHEET_NAMES.classSchedule);
    return buildClientData(teacher);
  });
}

// ───────────────────────────── נתוני דוגמה ─────────────────────────────

function addSampleData() {
  if (readTable(SHEET_NAMES.classes).length > 0) {
    showMessage('כבר יש כיתות בגיליון, לכן נתוני הדוגמה לא נוספו.');
    return;
  }

  appendRecords(SHEET_NAMES.classes, [
    { ClassId: 'shibolet', ClassName: 'כיתת שיבולת' }
  ]);

  const sampleStudentNames = {
    'shibolet': ['נועה לוי', 'איתי כהן', 'מאיה פרץ', 'יונתן ביטון', 'תמר אברהם', 'עומר דהן']
  };
  const studentRecords = [];
  Object.keys(sampleStudentNames).forEach(classId => {
    sampleStudentNames[classId].forEach(studentName => {
      studentRecords.push({
        StudentId: 'S' + (studentRecords.length + 1),
        StudentName: studentName,
        ClassId: classId,
        AddedBy: 'נתוני דוגמה',
        AddedAt: currentDateTimeText()
      });
    });
  });
  appendRecords(SHEET_NAMES.students, studentRecords);

  const subjects = ['מתמטיקה', 'אנגלית', 'עברית', 'מדעים', 'היסטוריה', 'תנ״ך', 'חינוך גופני', 'גאוגרפיה'];
  const scheduleRecords = [];
  Object.keys(sampleStudentNames).forEach((classId, classIndex) => {
    DAY_NAMES.forEach((dayName, dayIndex) => {
      const periodsThisDay = dayName === 'שישי' ? 4 : 6;
      for (let periodNumber = 1; periodNumber <= periodsThisDay; periodNumber++) {
        scheduleRecords.push({
          ClassId: classId,
          TimeSlotId: buildTimeSlotId(dayIndex + 1, periodNumber),
          Subject: subjects[(dayIndex + periodNumber + classIndex) % subjects.length],
          TeacherName: ''
        });
      }
    });
  });
  appendRecords(SHEET_NAMES.classSchedule, scheduleRecords);

  appendRecords(SHEET_NAMES.specialLessons, [
    { SpecialLessonId: 'L1', LessonName: 'רובוטיקה', TimeSlotId: buildTimeSlotId(1, 3), TeacherName: 'דני', Room: 'מעבדה' },
    { SpecialLessonId: 'L2', LessonName: 'אמנות', TimeSlotId: buildTimeSlotId(1, 3), TeacherName: 'רונית', Room: 'חדר אמנות' },
    { SpecialLessonId: 'L3', LessonName: 'מקהלה', TimeSlotId: buildTimeSlotId(3, 5), TeacherName: 'מיכל', Room: 'אולם' },
    { SpecialLessonId: 'L4', LessonName: 'שחמט', TimeSlotId: buildTimeSlotId(5, 4), TeacherName: 'אבי', Room: 'ספרייה' }
  ]);

  showMessage('נתוני הדוגמה נוספו.');
}

/**
 * מוחק את כל הכיתות, התלמידים, המערכות, השיעורים המיוחדים והשיבוצים, ומוסיף מחדש נתוני דוגמה של כיתה אחת.
 * מורים והגדרות נשארים. שואל לפני שמוחק.
 */
function resetToSampleData() {
  const ui = SpreadsheetApp.getUi();
  const answer = ui.alert(
    'איפוס לנתוני דוגמה',
    'כל הכיתות, התלמידים, המערכות, השיעורים המיוחדים והשיבוצים יימחקו, ובמקומם תיווצר כיתה אחת לדוגמה: כיתת שיבולת.\nהמורים והסיסמאות נשארים.\n\nלהמשיך?',
    ui.ButtonSet.YES_NO
  );
  if (answer !== ui.Button.YES) {
    return;
  }
  withScriptLock(() => {
    [SHEET_NAMES.classes, SHEET_NAMES.students, SHEET_NAMES.classSchedule, SHEET_NAMES.specialLessons, SHEET_NAMES.assignments, SHEET_NAMES.lessonCatalog]
      .forEach(sheetName => {
        const sheet = getExistingSheet(sheetName);
        const lastRow = sheet.getLastRow();
        if (lastRow > 1) {
          sheet.getRange(2, 1, lastRow - 1, SHEET_HEADERS[sheetName].length).clearContent();
        }
        noteTableWrite(sheetName);
      });
    addSampleData();
  });
}

/** לבדיקה: יוצר מורה בשם test עם סיסמה אקראית ומוסיף נתוני דוגמה, בלחיצה אחת. */
function quickTestSetup() {
  const password = Utilities.getUuid().replace(/-/g, '').slice(0, 8);
  saveTeacherCredentials('test', 'מורה לבדיקה', password);
  addSampleData();
  showMessage('נוצר מורה לבדיקה.\nשם משתמש: test\nסיסמה: ' + password + '\n\nכדאי לרשום את הסיסמה עכשיו.');
}
