/**
 * מערכת שיבוץ לשיעורים מיוחדים — צד השרת (Google Apps Script)
 *
 * המידע נשמר בגיליון שהסקריפט מחובר אליו.
 * המשתמשים נכנסים עם שם משתמש, סיסמה וקוד שנשלח באימייל — הם לא צריכים חשבון גוגל.
 * כלל השיבוץ: כל תלמיד יכול להיות משובץ לשיעור מיוחד אחד בלבד בכל משבצת זמן.
 *
 * אבטחה:
 * - כל פונקציה שהשם שלה לא נגמר ב-"_" אפשר להפעיל מבחוץ. לכן כל הפונקציות הפנימיות נגמרות ב-"_".
 *   הפונקציות הציבוריות: doGet, doPost, onOpen, onEdit ופעולות התפריט בגיליון (שמסרבות לפעול מחוץ לגיליון).
 * - כל פעולה שהאתר שולח עוברת ב-doPost, שבודק את החיבור ואת התפקיד לפני הכול (חוץ משלבי הכניסה).
 * - בגיליון נשמרים רק שמות תלמידים וכיתות. בלי מספרי זהות, טלפונים, כתובות או מידע רפואי.
 */

const SHEET_NAMES = {
  settings: 'Settings',
  // הלשונית נשארת בשם Teachers כדי שהמשתמשים הקיימים יישמרו; היא מחזיקה את כל המשתמשים (מורים ומנהלים)
  users: 'Teachers',
  classes: 'Classes',
  students: 'Students',
  timeSlots: 'TimeSlots',
  classSchedule: 'ClassSchedule',
  specialLessons: 'SpecialLessons',
  assignments: 'Assignments',
  lessonCatalog: 'LessonCatalog',
  activityLog: 'ActivityLog'
};

const SHEET_HEADERS = {
  Settings: ['Key', 'Value'],
  Teachers: ['Username', 'DisplayName', 'PasswordHash', 'PasswordSalt', 'Email', 'Role', 'Status',
    'MustChangePassword', 'CredentialVersion', 'CreatedAt', 'LastLoginAt'],
  Classes: ['ClassId', 'ClassName'],
  Students: ['StudentId', 'StudentName', 'ClassId', 'AddedBy', 'AddedAt'],
  TimeSlots: ['TimeSlotId', 'DayName', 'PeriodNumber', 'StartTime', 'EndTime'],
  ClassSchedule: ['ClassId', 'TimeSlotId', 'Subject', 'TeacherName'],
  SpecialLessons: ['SpecialLessonId', 'LessonName', 'TimeSlotId', 'TeacherName', 'Room'],
  Assignments: ['StudentId', 'SpecialLessonId', 'TimeSlotId', 'AssignedBy', 'AssignedAt'],
  // רשימת השיעורים המיוחדים. כל שיעור מוגדר פעם אחת, ואז אפשר לשים אותו בכמה שעות (בלשונית SpecialLessons).
  LessonCatalog: ['LessonName', 'TeacherName', 'Room'],
  // יומן פעילות: מי עשה מה ומתי. בלי סיסמאות ובלי קודים.
  ActivityLog: ['Time', 'Username', 'Action', 'Details']
};

// לשוניות שנוספו בגרסאות מאוחרות: נוצרות לבד בפעם הראשונה שצריך אותן
const SHEETS_CREATED_ON_DEMAND = ['LessonCatalog', 'ActivityLog'];

const DAY_NAMES = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי'];
const DEFAULT_PERIODS_PER_DAY = 8;
const LOCK_WAIT_MILLISECONDS = 20000;
const SESSION_EXPIRED_MARKER = 'SESSION_EXPIRED';

// ───────────────────────────── אבטחה: הגדרות ─────────────────────────────

const ROLE_TEACHER = 'teacher';
const ROLE_ADMINISTRATOR = 'admin';
const ROLE_LABELS = { teacher: 'מורה', admin: 'מנהל' };
const USER_STATUS_ACTIVE = 'active';
const USER_STATUS_BLOCKED = 'blocked';

const MINIMUM_PASSWORD_LENGTH = 10;
const MAXIMUM_PASSWORD_LENGTH = 200;
const PASSWORD_HASH_ITERATIONS = 200000;
const PASSWORD_HASH_PREFIX = 'pbkdf2-sha256';
const PASSWORD_SALT_BYTES = 16;
const TEMPORARY_PASSWORD_LENGTH = 12;
const PASSWORD_PEPPER_PROPERTY = 'PASSWORD_PEPPER';

const MAXIMUM_FAILED_ATTEMPTS = 5;
const LOCKOUT_MILLISECONDS = 15 * 60 * 1000;
const LOGIN_ATTEMPTS_PROPERTY_PREFIX = 'loginAttempts_';

const LOGIN_CODE_DIGITS = 6;
const LOGIN_CODE_VALID_MILLISECONDS = 10 * 60 * 1000;
const LOGIN_CODE_RESEND_WAIT_MILLISECONDS = 60 * 1000;
const MAXIMUM_CODES_PER_LOGIN = 5;
const PENDING_STEP_CACHE_SECONDS = 15 * 60;

const SESSION_IDLE_MILLISECONDS = 30 * 60 * 1000;
const SESSION_MAXIMUM_MILLISECONDS = 6 * 60 * 60 * 1000;

const MAXIMUM_USERNAME_LENGTH = 30;
const MAXIMUM_FULL_NAME_LENGTH = 60;
const MAXIMUM_EMAIL_LENGTH = 120;
const ACTIVITY_LOG_ROWS_SHOWN = 300;

const WRONG_CREDENTIALS_MESSAGE = 'שם משתמש או סיסמה שגויים.';
const LOCKED_MESSAGE = 'יותר מדי ניסיונות שגויים. החשבון נעול ל-15 דקות. אפשר לנסות שוב אחר כך, או לפנות למנהל המערכת.';
const NO_PERMISSION_MESSAGE = 'אין לך הרשאה לפעולה הזו.';

// ───────────────────────────── כניסה לאתר ותפריט בגיליון ─────────────────────────────

// אבטחה: לא מגישים כאן דף HTML. כל דף שגוגל מגיש עבור הסקריפט יכול לקרוא לכל פונקציה בשרת
// (google.script.run) בלי להתחבר. הממשק מתארח ב-GitHub Pages ומדבר עם השרת רק דרך doPost.
const SITE_ADDRESS = 'https://danosy.github.io/teachers-timetable/';

function doGet() {
  return ContentService.createTextOutput('מערכת שיבוץ השיעורים נמצאת בכתובת: ' + SITE_ADDRESS)
    .setMimeType(ContentService.MimeType.TEXT);
}

/**
 * כל הפעולות שהאתר יכול לבקש. requiredRole: null = שלב כניסה (בלי חיבור);
 * 'teacher' = כל משתמש מחובר (מורה או מנהל); 'admin' = מנהל בלבד.
 * doPost בודק את החיבור ואת התפקיד לפני שהוא מפעיל את הפעולה, ומעביר לה את המשתמש המחובר.
 */
const API_ACTIONS = {
  login: { requiredRole: null, handler: (username, password) => login_(username, password) },
  verifyLoginCode: { requiredRole: null, handler: (loginToken, code) => verifyLoginCode_(loginToken, code) },
  resendLoginCode: { requiredRole: null, handler: loginToken => resendLoginCode_(loginToken) },
  completePasswordChange: { requiredRole: null, handler: (passwordChangeToken, newPassword) => completePasswordChange_(passwordChangeToken, newPassword) },
  logout: { requiredRole: null, handler: sessionToken => logout_(sessionToken) },

  getInitialData: { requiredRole: ROLE_TEACHER, handler: user => getInitialData_(user) },
  changeOwnPassword: { requiredRole: ROLE_TEACHER, handler: (user, currentPassword, newPassword) => changeOwnPassword_(user, currentPassword, newPassword) },
  addStudent: { requiredRole: ROLE_TEACHER, handler: (user, studentName, classId) => addStudent_(user, studentName, classId) },
  assignStudentToLesson: { requiredRole: ROLE_TEACHER, handler: (user, studentId, specialLessonId) => assignStudentToLesson_(user, studentId, specialLessonId) },
  removeAssignment: { requiredRole: ROLE_TEACHER, handler: (user, studentId, specialLessonId) => removeAssignment_(user, studentId, specialLessonId) },
  setStudentSlotLesson: { requiredRole: ROLE_TEACHER, handler: (user, studentId, timeSlotId, specialLessonId) => setStudentSlotLesson_(user, studentId, timeSlotId, specialLessonId) },

  removeStudent: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, studentId) => removeStudent_(user, studentId) },
  saveClassSchedule: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, classId, entries) => saveClassSchedule_(user, classId, entries) },
  addClass: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, className) => addClass_(user, className) },
  renameClass: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, classId, newName) => renameClass_(user, classId, newName) },
  removeClass: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, classId) => removeClass_(user, classId) },
  addCatalogLesson: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, lessonName, teacherName, room) => addCatalogLesson_(user, lessonName, teacherName, room) },
  removeCatalogLesson: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, lessonName) => removeCatalogLesson_(user, lessonName) },
  addLessonToTimeSlot: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, lessonName, timeSlotId) => addLessonToTimeSlot_(user, lessonName, timeSlotId) },
  removeLessonFromTimeSlot: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, specialLessonId) => removeLessonFromTimeSlot_(user, specialLessonId) },
  listUsers: { requiredRole: ROLE_ADMINISTRATOR, handler: user => listUsers_(user) },
  createUser: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, details) => createUser_(user, details) },
  updateUser: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, username, details) => updateUser_(user, username, details) },
  setUserBlocked: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, username, blocked) => setUserBlocked_(user, username, blocked) },
  resetUserPassword: { requiredRole: ROLE_ADMINISTRATOR, handler: (user, username) => resetUserPassword_(user, username) },
  getActivityLog: { requiredRole: ROLE_ADMINISTRATOR, handler: user => getActivityLog_(user) }
};

const MAXIMUM_REQUEST_LENGTH = 200000;
const GENERIC_ERROR_MESSAGE = 'אירעה שגיאה בשרת. נסו שוב בעוד רגע.';

/**
 * הכניסה היחידה של האתר לשרת. גוף הבקשה: {"action": "login", "args": [...]}.
 * תשובה: {"ok": true, "data": ...} או {"ok": false, "error": "..."}.
 */
function doPost(event) {
  let response;
  try {
    const requestText = event && event.postData ? String(event.postData.contents || '') : '';
    if (requestText.length > MAXIMUM_REQUEST_LENGTH) {
      throw userError_('הבקשה גדולה מדי.');
    }
    const request = JSON.parse(requestText || '{}');
    const actionName = request && typeof request.action === 'string' ? request.action : '';
    const definition = Object.prototype.hasOwnProperty.call(API_ACTIONS, actionName) ? API_ACTIONS[actionName] : null;
    if (!definition) {
      throw userError_('פעולה לא מוכרת.');
    }
    const args = Array.isArray(request.args) ? request.args : [];
    let data;
    if (definition.requiredRole) {
      const sessionUser = requireSession_(args[0], definition.requiredRole, actionName);
      data = definition.handler(sessionUser, ...args.slice(1));
    } else {
      data = definition.handler(...args);
    }
    response = { ok: true, data: data };
  } catch (error) {
    response = { ok: false, error: publicErrorMessage_(error) };
  }
  return ContentService.createTextOutput(JSON.stringify(response)).setMimeType(ContentService.MimeType.JSON);
}

/** הודעות שכתבנו למשתמש (בעברית) עוברות כמו שהן; שגיאות טכניות לא נחשפות לאתר. */
function publicErrorMessage_(error) {
  const message = error && error.message ? String(error.message) : String(error);
  if ((error && error.isUserFacing) || /[\u0590-\u05FF]/.test(message)) {
    return message;
  }
  console.error('Server error: ' + message);
  return GENERIC_ERROR_MESSAGE;
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('מערכת שעות')
    .addItem('הקמת הגיליון (פעם ראשונה)', 'setupSpreadsheet')
    .addItem('יצירת מנהל / איפוס מנהל', 'createOrResetAdministrator')
    .addSeparator()
    .addItem('הוספת נתוני דוגמה (לבדיקה בלבד)', 'addSampleData')
    .addItem('איפוס לנתוני דוגמה: כיתה אחת (כיתת שיבולת)', 'resetToSampleData')
    .addToUi();
}

/**
 * פעולות התפריט ציבוריות (כדי שהתפריט יוכל להפעיל אותן), ולכן הן בודקות שהן רצות מתוך הגיליון:
 * יש ממשק גיליון פתוח ויש משתמש גוגל מחובר. מהאתר (doPost) או מבחוץ אין אף אחד מהם.
 */
function assertRunFromSpreadsheetMenu_() {
  let userInterface = null;
  try {
    userInterface = SpreadsheetApp.getUi();
  } catch (error) {
    userInterface = null;
  }
  let activeUserEmail = '';
  try {
    activeUserEmail = normalizeId_(Session.getActiveUser().getEmail());
  } catch (error) {
    activeUserEmail = '';
  }
  if (!userInterface || activeUserEmail === '') {
    throw new Error('Menu actions can only run from the spreadsheet menu.');
  }
  return userInterface;
}

/** תפריט: יצירת מנהל או איפוס מנהל קיים (לכניסה הראשונה, או כשמנהל ננעל או שכח סיסמה). */
function createOrResetAdministrator() {
  const userInterface = assertRunFromSpreadsheetMenu_();
  ensureSheetColumns_(SHEET_NAMES.users);
  getExistingSheet_(SHEET_NAMES.activityLog);

  const usernameResponse = userInterface.prompt('יצירת מנהל / איפוס מנהל',
    'שם משתמש (אותיות באנגלית, ספרות, נקודה או מקף, 3 עד 30 תווים).\nאם המשתמש קיים, הוא יהפוך למנהל ויקבל סיסמה זמנית חדשה.',
    userInterface.ButtonSet.OK_CANCEL);
  if (usernameResponse.getSelectedButton() !== userInterface.Button.OK) {
    return;
  }
  try {
    const username = cleanUsername_(usernameResponse.getResponseText());
    const existingUser = findUser_(username);
    const fullNameResponse = userInterface.prompt('שם מלא',
      'שם מלא להצגה' + (existingUser ? ' (ריק = להשאיר "' + userDisplayName_(existingUser) + '")' : '') + ':',
      userInterface.ButtonSet.OK_CANCEL);
    if (fullNameResponse.getSelectedButton() !== userInterface.Button.OK) {
      return;
    }
    const typedFullName = normalizeId_(fullNameResponse.getResponseText());
    const fullName = cleanFullName_(typedFullName === '' && existingUser ? userDisplayName_(existingUser) : typedFullName);
    const emailResponse = userInterface.prompt('אימייל',
      'כתובת אימייל לקבלת קוד הכניסה' + (existingUser && normalizeId_(existingUser.Email) ? ' (ריק = להשאיר ' + normalizeId_(existingUser.Email) + ')' : '') + ':',
      userInterface.ButtonSet.OK_CANCEL);
    if (emailResponse.getSelectedButton() !== userInterface.Button.OK) {
      return;
    }
    const typedEmail = normalizeId_(emailResponse.getResponseText());
    const email = cleanEmail_(typedEmail === '' && existingUser ? existingUser.Email : typedEmail);

    getPasswordPepper_();
    const temporaryPassword = generateTemporaryPassword_();
    const credentials = createPasswordCredentials_(temporaryPassword);
    withScriptLock_(() => {
      const user = findUser_(username);
      const fields = {
        DisplayName: fullName, Email: email, Role: ROLE_ADMINISTRATOR, Status: USER_STATUS_ACTIVE,
        PasswordHash: credentials.PasswordHash, PasswordSalt: credentials.PasswordSalt, MustChangePassword: 'true'
      };
      if (user) {
        fields.CredentialVersion = String(userCredentialVersion_(user) + 1);
        updateUserFields_(user, fields);
      } else {
        fields.Username = username;
        fields.CredentialVersion = '1';
        fields.CreatedAt = currentDateTimeText_();
        appendUser_(fields);
      }
    });
    clearLoginAttempts_(username);
    writeActivityLog_('(גיליון) ' + normalizeId_(Session.getActiveUser().getEmail()),
      existingUser ? 'איפוס מנהל מהגיליון' : 'יצירת מנהל מהגיליון', username);
    userInterface.alert('המנהל מוכן',
      'שם משתמש: ' + username + '\nסיסמה זמנית: ' + temporaryPassword + '\n\n' +
      'הסיסמה מוצגת עכשיו בלבד ולא נשמרת בשום מקום. בכניסה הראשונה יישלח קוד ל-' + email +
      ', ואחר כך צריך לבחור סיסמה חדשה (לפחות ' + MINIMUM_PASSWORD_LENGTH + ' תווים).',
      userInterface.ButtonSet.OK);
  } catch (error) {
    userInterface.alert(error && error.message ? error.message : String(error));
  }
}

// ───────────────────────────── גישה לגיליון ─────────────────────────────

function getSpreadsheet_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function getOrCreateSheet_(sheetName) {
  const spreadsheet = getSpreadsheet_();
  return spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);
}

function getExistingSheet_(sheetName) {
  const sheet = getSpreadsheet_().getSheetByName(sheetName);
  if (!sheet && SHEETS_CREATED_ON_DEMAND.indexOf(sheetName) !== -1) {
    // לשונית שנוספה אחרי ההקמה: יוצרים אותה בפעם הראשונה שצריך
    const newSheet = getSpreadsheet_().insertSheet(sheetName);
    const headers = SHEET_HEADERS[sheetName];
    newSheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    newSheet.setFrozenRows(1);
    noteTableWrite_(sheetName);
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

function tableGenerationKey_(sheetName) {
  return 'tablegen_' + sheetName;
}

function newTableGeneration_() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** תאריכים לא עוברים JSON כמו שהם, לכן שומרים אותם כמספר ומחזירים לתאריך בקריאה. */
function packCells_(values) {
  return values.map(row => row.map(cell => (cell instanceof Date ? { d: cell.getTime() } : cell)));
}

function unpackCells_(values) {
  return values.map(row => row.map(cell => (cell && typeof cell === 'object' && 'd' in cell ? new Date(cell.d) : cell)));
}

/** הגרסאות הנוכחיות של כמה לשוניות. לשונית בלי גרסה מקבלת גרסה חדשה (כך עותק ישן לא יתאים לעולם). */
function readTableGenerations_(sheetNames) {
  const cache = CacheService.getScriptCache();
  const found = cache.getAll(sheetNames.map(tableGenerationKey_));
  const generations = {};
  const created = {};
  sheetNames.forEach(sheetName => {
    const key = tableGenerationKey_(sheetName);
    generations[sheetName] = found[key] || (created[key] = newTableGeneration_());
  });
  if (Object.keys(created).length > 0) {
    cache.putAll(created, 21600);
  }
  return generations;
}

/** טוען מראש כמה לשוניות מהעותק המהיר, בשתי פניות במקום פנייה לכל לשונית. */
function preloadTables_(sheetNames) {
  const wanted = sheetNames.filter(sheetName => !tableValuesInThisRequest[sheetName] && !tablesChangedInThisRequest.has(sheetName));
  if (wanted.length === 0) {
    return;
  }
  const generations = readTableGenerations_(wanted);
  const keys = wanted.map(sheetName => 'table_' + sheetName + '_' + generations[sheetName]);
  const found = CacheService.getScriptCache().getAll(keys);
  wanted.forEach((sheetName, index) => {
    if (found[keys[index]]) {
      tableValuesInThisRequest[sheetName] = unpackCells_(JSON.parse(found[keys[index]]));
    }
  });
}

function readSheetValues_(sheetName) {
  if (tableValuesInThisRequest[sheetName]) {
    return tableValuesInThisRequest[sheetName];
  }
  const changedHere = tablesChangedInThisRequest.has(sheetName);
  const cache = CacheService.getScriptCache();
  let key = null;
  if (!changedHere) {
    key = 'table_' + sheetName + '_' + readTableGenerations_([sheetName])[sheetName];
    const cached = cache.get(key);
    if (cached) {
      return (tableValuesInThisRequest[sheetName] = unpackCells_(JSON.parse(cached)));
    }
  }
  const values = getExistingSheet_(sheetName).getDataRange().getValues();
  if (key) {
    const text = JSON.stringify(packCells_(values));
    if (text.length < 90000) {
      cache.put(key, text, TABLE_CACHE_SECONDS);
    }
  }
  return (tableValuesInThisRequest[sheetName] = values);
}

/** לקרוא אחרי כל כתיבה ללשונית. בתוך נעילה הגרסה עולה בסוף הפעולה; מחוץ לנעילה (תפריט) מיד. */
function noteTableWrite_(sheetName) {
  delete tableValuesInThisRequest[sheetName];
  tablesChangedInThisRequest.add(sheetName);
  if (scriptLockDepth === 0) {
    commitTableChanges_();
  }
}

/** שומר את כל הכתיבות לגיליון, ורק אז מעלה את הגרסה של הלשוניות שהשתנו. */
function commitTableChanges_() {
  if (tablesChangedInThisRequest.size === 0) {
    return;
  }
  SpreadsheetApp.flush();
  const generations = {};
  tablesChangedInThisRequest.forEach(sheetName => { generations[tableGenerationKey_(sheetName)] = newTableGeneration_(); });
  CacheService.getScriptCache().putAll(generations, 21600);
  tablesChangedInThisRequest.clear();
}

/** טריגר פשוט: עריכה ידנית של תא בגיליון מבטלת את העותק המהיר של הלשונית. */
function onEdit(e) {
  try {
    const sheetName = e && e.range ? e.range.getSheet().getName() : null;
    if (sheetName) {
      CacheService.getScriptCache().put(tableGenerationKey_(sheetName), newTableGeneration_(), 21600);
    }
  } catch (error) {
    // לא מפריעים לעריכה בגיליון
  }
}

/** קורא לשונית ומחזיר רשימת אובייקטים לפי שורת הכותרות. כל אובייקט כולל גם rowNumber. */
function readTable_(sheetName) {
  const values = readSheetValues_(sheetName);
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

function appendRecord_(sheetName, record) {
  const headers = SHEET_HEADERS[sheetName];
  const rowValues = headers.map(header => sanitizeCellValue_(record[header] === undefined ? '' : record[header]));
  getExistingSheet_(sheetName).appendRow(rowValues);
  noteTableWrite_(sheetName);
}

function appendRecords_(sheetName, records) {
  if (records.length === 0) {
    return;
  }
  const headers = SHEET_HEADERS[sheetName];
  const sheet = getExistingSheet_(sheetName);
  const rows = records.map(record => headers.map(header => sanitizeCellValue_(record[header] === undefined ? '' : record[header])));
  sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, headers.length).setValues(rows);
  noteTableWrite_(sheetName);
}

/** מוחק שורות מהסוף להתחלה, כדי שמספרי השורות לא יזוזו באמצע. */
function deleteRows_(sheetName, rowNumbers) {
  const sheet = getExistingSheet_(sheetName);
  rowNumbers
    .slice()
    .sort((first, second) => second - first)
    .forEach(rowNumber => sheet.deleteRow(rowNumber));
  noteTableWrite_(sheetName);
}

function normalizeId_(value) {
  return String(value === null || value === undefined ? '' : value).trim();
}

let cachedTimeZone = null;
/** אזור הזמן של הגיליון, נקרא פעם אחת בכל בקשה (כל קריאה לגוגל עולה זמן). */
function spreadsheetTimeZone_() {
  if (!cachedTimeZone) {
    cachedTimeZone = getSpreadsheet_().getSpreadsheetTimeZone();
  }
  return cachedTimeZone;
}

function formatTimeValue_(value) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, spreadsheetTimeZone_(), 'HH:mm');
  }
  return normalizeId_(value);
}

function formatDateTimeValue_(value) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, spreadsheetTimeZone_(), 'dd/MM/yyyy HH:mm');
  }
  return normalizeId_(value);
}

function currentDateTimeText_() {
  return Utilities.formatDate(new Date(), spreadsheetTimeZone_(), 'dd/MM/yyyy HH:mm');
}

function readSettings_() {
  const settings = {};
  readTable_(SHEET_NAMES.settings).forEach(row => {
    settings[normalizeId_(row.Key)] = row.Value;
  });
  return settings;
}

function isAssignmentOpen_() {
  const value = readSettings_().AssignmentOpen;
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
function readLockedPeriodNumbers_() {
  const value = readSettings_().LockedPeriods;
  const text = value === undefined ? '1,2' : String(value);
  return text.split(/[,\s]+/).map(part => parseInt(part, 10)).filter(number => number > 0);
}

/** זורק שגיאה אם השעה נעולה לשיעורים מיוחדים. */
function assertTimeSlotNotLocked_(timeSlotId) {
  const timeSlot = readTable_(SHEET_NAMES.timeSlots).find(row => normalizeId_(row.TimeSlotId) === normalizeId_(timeSlotId));
  if (timeSlot && readLockedPeriodNumbers_().indexOf(Number(timeSlot.PeriodNumber)) !== -1) {
    throw new Error('בשעה ' + normalizeId_(timeSlot.PeriodNumber) + ' (השיעור הראשי) אי אפשר לשבץ לשיעורים מיוחדים.');
  }
}

/** מריץ פעולה תחת נעילה, כדי ששני מורים לא ישבצו את אותו תלמיד באותו רגע. */
function withScriptLock_(action) {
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
      commitTableChanges_();
    } finally {
      lock.releaseLock();
    }
  }
}

// ───────────────────────────── הקמת הגיליון ─────────────────────────────

function setupSpreadsheet() {
  assertRunFromSpreadsheetMenu_();
  setupSpreadsheet_();
}

function setupSpreadsheet_() {
  Object.keys(SHEET_HEADERS).forEach(sheetName => {
    const sheet = getOrCreateSheet_(sheetName);
    if (sheet.getLastRow() === 0) {
      const headers = SHEET_HEADERS[sheetName];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    noteTableWrite_(sheetName);
  });

  // עמודות טקסט, כדי שגוגל לא יהפוך שעות, מזהים וסיסמאות מוצפנות למספרים או תאריכים
  getExistingSheet_(SHEET_NAMES.timeSlots).getRange('A:E').setNumberFormat('@');
  getExistingSheet_(SHEET_NAMES.users).getRange('A:K').setNumberFormat('@');
  getExistingSheet_(SHEET_NAMES.classes).getRange('A:A').setNumberFormat('@');
  getExistingSheet_(SHEET_NAMES.students).getRange('A:E').setNumberFormat('@');
  getExistingSheet_(SHEET_NAMES.classSchedule).getRange('A:B').setNumberFormat('@');
  getExistingSheet_(SHEET_NAMES.specialLessons).getRange('A:C').setNumberFormat('@');
  getExistingSheet_(SHEET_NAMES.assignments).getRange('A:E').setNumberFormat('@');

  if (readTable_(SHEET_NAMES.settings).length === 0) {
    appendRecords_(SHEET_NAMES.settings, [
      { Key: 'SchoolYear', Value: String(new Date().getFullYear()) },
      { Key: 'AssignmentOpen', Value: 'כן' },
      { Key: 'LockedPeriods', Value: '1,2' }
    ]);
  }

  if (readTable_(SHEET_NAMES.timeSlots).length === 0) {
    const timeSlotRecords = [];
    DAY_NAMES.forEach((dayName, dayIndex) => {
      for (let periodNumber = 1; periodNumber <= DEFAULT_PERIODS_PER_DAY; periodNumber++) {
        timeSlotRecords.push({
          TimeSlotId: buildTimeSlotId_(dayIndex + 1, periodNumber),
          DayName: dayName,
          PeriodNumber: String(periodNumber),
          StartTime: '',
          EndTime: ''
        });
      }
    });
    appendRecords_(SHEET_NAMES.timeSlots, timeSlotRecords);
  }

  ensureSheetColumns_(SHEET_NAMES.users);
  showMessage_('הגיליון מוכן. השלב הבא: "יצירת מנהל / איפוס מנהל" מהתפריט.');
}

function buildTimeSlotId_(dayNumber, periodNumber) {
  return 'day' + dayNumber + '-period' + periodNumber;
}

function showMessage_(message) {
  try {
    SpreadsheetApp.getUi().alert(message);
  } catch (error) {
    Logger.log(message);
  }
}

/** שגיאה שמותר להציג למשתמש כמו שהיא. */
function userError_(message) {
  const error = new Error(message);
  error.isUserFacing = true;
  return error;
}

// ───────────────────────────── אבטחה: SHA-256, HMAC ו-PBKDF2 ─────────────────────────────
// ב-Apps Script אין PBKDF2 מובנה, וקריאה ל-Utilities בכל סבב איטית מאוד. לכן החישוב כתוב כאן ב-JavaScript.
// הבדיקות משוות את התוצאה ל-PBKDF2 של Node.js.

const SHA256_ROUND_CONSTANTS = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
].map(constant => constant | 0);
const SHA256_INITIAL_STATE = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
].map(word => word | 0);

/** מעבד בלוק אחד של 64 בתים. state: 8 מילים (משתנה במקום). words: 64 מילים, 16 הראשונות הן הבלוק. */
function sha256CompressBlock_(state, words) {
  for (let index = 16; index < 64; index++) {
    const before15 = words[index - 15];
    const before2 = words[index - 2];
    const smallSigma0 = ((before15 >>> 7) | (before15 << 25)) ^ ((before15 >>> 18) | (before15 << 14)) ^ (before15 >>> 3);
    const smallSigma1 = ((before2 >>> 17) | (before2 << 15)) ^ ((before2 >>> 19) | (before2 << 13)) ^ (before2 >>> 10);
    words[index] = (words[index - 16] + smallSigma0 + words[index - 7] + smallSigma1) | 0;
  }
  let a = state[0], b = state[1], c = state[2], d = state[3], e = state[4], f = state[5], g = state[6], h = state[7];
  for (let index = 0; index < 64; index++) {
    const bigSigma1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
    const choose = (e & f) ^ (~e & g);
    const temporary1 = (h + bigSigma1 + choose + SHA256_ROUND_CONSTANTS[index] + words[index]) | 0;
    const bigSigma0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
    const majority = (a & b) ^ (a & c) ^ (b & c);
    const temporary2 = (bigSigma0 + majority) | 0;
    h = g; g = f; f = e; e = (d + temporary1) | 0;
    d = c; c = b; b = a; a = (temporary1 + temporary2) | 0;
  }
  state[0] = (state[0] + a) | 0; state[1] = (state[1] + b) | 0; state[2] = (state[2] + c) | 0; state[3] = (state[3] + d) | 0;
  state[4] = (state[4] + e) | 0; state[5] = (state[5] + f) | 0; state[6] = (state[6] + g) | 0; state[7] = (state[7] + h) | 0;
}

/** SHA-256 של רצף בתים, החל ממצב נתון (למשל אחרי בלוק מפתח של HMAC). bytesAlreadyHashed: כמה בתים כבר עובדו לתוך המצב. */
function sha256FromState_(initialState, bytesAlreadyHashed, messageBytes) {
  const state = initialState.slice();
  const totalLength = bytesAlreadyHashed + messageBytes.length;
  const paddedLength = Math.ceil((messageBytes.length + 9) / 64) * 64;
  const padded = new Array(paddedLength).fill(0);
  for (let index = 0; index < messageBytes.length; index++) {
    padded[index] = messageBytes[index] & 0xff;
  }
  padded[messageBytes.length] = 0x80;
  const totalBits = totalLength * 8;
  padded[paddedLength - 4] = (totalBits >>> 24) & 0xff;
  padded[paddedLength - 3] = (totalBits >>> 16) & 0xff;
  padded[paddedLength - 2] = (totalBits >>> 8) & 0xff;
  padded[paddedLength - 1] = totalBits & 0xff;
  padded[paddedLength - 5] = Math.floor(totalBits / 0x100000000) & 0xff;
  const words = new Array(64).fill(0);
  for (let offset = 0; offset < paddedLength; offset += 64) {
    for (let index = 0; index < 16; index++) {
      words[index] = (padded[offset + index * 4] << 24) | (padded[offset + index * 4 + 1] << 16) |
        (padded[offset + index * 4 + 2] << 8) | padded[offset + index * 4 + 3];
    }
    sha256CompressBlock_(state, words);
  }
  return state;
}

function wordsToBytes_(words) {
  const bytes = [];
  words.forEach(word => bytes.push((word >>> 24) & 0xff, (word >>> 16) & 0xff, (word >>> 8) & 0xff, word & 0xff));
  return bytes;
}

function sha256Bytes_(messageBytes) {
  return wordsToBytes_(sha256FromState_(SHA256_INITIAL_STATE, 0, messageBytes));
}

/** מצבי הפנים והחוץ של HMAC-SHA256 אחרי בלוק המפתח (מחושבים פעם אחת לכל מפתח). */
function hmacSha256KeyStates_(keyBytes) {
  let key = keyBytes.length > 64 ? sha256Bytes_(keyBytes) : keyBytes.slice();
  while (key.length < 64) {
    key.push(0);
  }
  const words = new Array(64).fill(0);
  const innerState = SHA256_INITIAL_STATE.slice();
  for (let index = 0; index < 16; index++) {
    words[index] = ((key[index * 4] ^ 0x36) << 24) | ((key[index * 4 + 1] ^ 0x36) << 16) |
      ((key[index * 4 + 2] ^ 0x36) << 8) | (key[index * 4 + 3] ^ 0x36);
  }
  sha256CompressBlock_(innerState, words);
  const outerState = SHA256_INITIAL_STATE.slice();
  for (let index = 0; index < 16; index++) {
    words[index] = ((key[index * 4] ^ 0x5c) << 24) | ((key[index * 4 + 1] ^ 0x5c) << 16) |
      ((key[index * 4 + 2] ^ 0x5c) << 8) | (key[index * 4 + 3] ^ 0x5c);
  }
  sha256CompressBlock_(outerState, words);
  return { innerState: innerState, outerState: outerState };
}

function hmacSha256_(keyBytes, messageBytes) {
  const keyStates = hmacSha256KeyStates_(keyBytes);
  const innerDigest = wordsToBytes_(sha256FromState_(keyStates.innerState, 64, messageBytes));
  return wordsToBytes_(sha256FromState_(keyStates.outerState, 64, innerDigest));
}

/** PBKDF2-HMAC-SHA256 עם פלט של 32 בתים. */
function pbkdf2Sha256_(passwordBytes, saltBytes, iterations) {
  const keyStates = hmacSha256KeyStates_(passwordBytes);
  const innerState = keyStates.innerState;
  const outerState = keyStates.outerState;
  // U1 = HMAC(סיסמה, מלח || 00000001)
  const firstInner = sha256FromState_(innerState, 64, saltBytes.concat([0, 0, 0, 1]));
  let current = sha256FromState_(outerState, 64, wordsToBytes_(firstInner));
  const result = current.slice();
  const words = new Array(64).fill(0);
  const state = new Array(8);
  // כל סבב נוסף: הודעה של 32 בתים = בלוק אחד לפנים ובלוק אחד לחוץ
  for (let round = 1; round < iterations; round++) {
    for (let index = 0; index < 8; index++) { words[index] = current[index]; state[index] = innerState[index]; }
    words[8] = 0x80000000 | 0;
    for (let index = 9; index < 15; index++) { words[index] = 0; }
    words[15] = 768;
    sha256CompressBlock_(state, words);
    for (let index = 0; index < 8; index++) { words[index] = state[index]; state[index] = outerState[index]; }
    words[8] = 0x80000000 | 0;
    for (let index = 9; index < 15; index++) { words[index] = 0; }
    words[15] = 768;
    sha256CompressBlock_(state, words);
    current = state.slice();
    for (let index = 0; index < 8; index++) { result[index] ^= current[index]; }
  }
  return wordsToBytes_(result);
}

function textToUtf8Bytes_(text) {
  const encoded = unescape(encodeURIComponent(String(text)));
  const bytes = new Array(encoded.length);
  for (let index = 0; index < encoded.length; index++) {
    bytes[index] = encoded.charCodeAt(index);
  }
  return bytes;
}

function bytesToHex_(bytes) {
  return bytes.map(byte => ('0' + (byte & 0xff).toString(16)).slice(-2)).join('');
}

function hexToBytes_(hexText) {
  const bytes = [];
  for (let index = 0; index + 1 < hexText.length; index += 2) {
    bytes.push(parseInt(hexText.substr(index, 2), 16));
  }
  return bytes;
}

/** משווה שתי מחרוזות בזמן שלא תלוי במקום ההבדל הראשון. */
function constantTimeEquals_(first, second) {
  const firstText = String(first);
  const secondText = String(second);
  let difference = firstText.length ^ secondText.length;
  const length = Math.max(firstText.length, secondText.length);
  for (let index = 0; index < length; index++) {
    difference |= (firstText.charCodeAt(index) || 0) ^ (secondText.charCodeAt(index) || 0);
  }
  return difference === 0;
}

// ───────────────────────────── אבטחה: אקראיות, סוד וסיסמאות ─────────────────────────────

/** בתים אקראיים. Utilities.getUuid יוצר UUID מגרסה 4 (מחולל אקראי מאובטח); מדלגים על הספרות הקבועות שבו. */
function randomBytes_(count) {
  let hexText = '';
  while (hexText.length < count * 2) {
    const uuidHex = Utilities.getUuid().replace(/-/g, '');
    hexText += uuidHex.slice(0, 12) + uuidHex.slice(13, 16) + uuidHex.slice(17);
  }
  return hexToBytes_(hexText.slice(0, count * 2));
}

function randomToken_() {
  return bytesToHex_(randomBytes_(32));
}

/** מספר אקראי שלם בין 0 ל-(limit-1), בלי הטיה. */
function randomInteger_(limit) {
  const maximumAccepted = Math.floor(65536 / limit) * limit;
  while (true) {
    const bytes = randomBytes_(2);
    const value = bytes[0] * 256 + bytes[1];
    if (value < maximumAccepted) {
      return value % limit;
    }
  }
}

function randomLoginCode_() {
  let code = '';
  for (let index = 0; index < LOGIN_CODE_DIGITS; index++) {
    code += String(randomInteger_(10));
  }
  return code;
}

/** סיסמה זמנית קריאה: בלי תווים שקל להתבלבל ביניהם (0/O, 1/l/I). */
function generateTemporaryPassword_() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let password = '';
  for (let index = 0; index < TEMPORARY_PASSWORD_LENGTH; index++) {
    password += alphabet.charAt(randomInteger_(alphabet.length));
  }
  return password;
}

/** סוד שנשמר ב-Script Properties (לא בגיליון) ומצטרף לכל סיסמה וקוד. נוצר בפעם הראשונה שצריך. */
function getPasswordPepper_() {
  const properties = PropertiesService.getScriptProperties();
  let pepper = properties.getProperty(PASSWORD_PEPPER_PROPERTY);
  if (!pepper) {
    pepper = bytesToHex_(randomBytes_(32));
    properties.setProperty(PASSWORD_PEPPER_PROPERTY, pepper);
  }
  return pepper;
}

function hmacWithPepperHex_(text) {
  return bytesToHex_(hmacSha256_(hexToBytes_(getPasswordPepper_()), textToUtf8Bytes_(text)));
}

/** מחשב את הגיבוב של סיסמה: HMAC(סוד, PBKDF2(סיסמה, מלח, 200,000)). */
function computePasswordHash_(password, saltHex, iterations) {
  const derivedBytes = pbkdf2Sha256_(textToUtf8Bytes_(password), hexToBytes_(saltHex), iterations);
  const pepperedBytes = hmacSha256_(hexToBytes_(getPasswordPepper_()), derivedBytes);
  return PASSWORD_HASH_PREFIX + '$' + iterations + '$' + bytesToHex_(pepperedBytes);
}

function createPasswordCredentials_(password) {
  const saltHex = bytesToHex_(randomBytes_(PASSWORD_SALT_BYTES));
  return { PasswordSalt: saltHex, PasswordHash: computePasswordHash_(password, saltHex, PASSWORD_HASH_ITERATIONS) };
}

/** בודק סיסמה מול המשתמש. בלי משתמש מחשבים בכל זאת, כדי שהזמן לא יגלה אם שם המשתמש קיים. */
function verifyPassword_(password, user) {
  const storedHash = user ? normalizeId_(user.PasswordHash) : '';
  const storedSalt = user ? normalizeId_(user.PasswordSalt) : '';
  const parts = storedHash.split('$');
  const hasModernHash = parts.length === 3 && parts[0] === PASSWORD_HASH_PREFIX && /^[0-9a-f]{32}$/.test(storedSalt);
  const iterations = hasModernHash ? Math.max(PASSWORD_HASH_ITERATIONS, parseInt(parts[1], 10) || 0) : PASSWORD_HASH_ITERATIONS;
  const computedHash = computePasswordHash_(String(password || '').slice(0, MAXIMUM_PASSWORD_LENGTH),
    hasModernHash ? storedSalt : '00000000000000000000000000000000', iterations);
  return hasModernHash && constantTimeEquals_(computedHash, storedHash);
}

/** זורק שגיאה אם הסיסמה החדשה לא עומדת בכללים. */
function assertPasswordAcceptable_(password, username) {
  const text = String(password === null || password === undefined ? '' : password);
  if (text.length < MINIMUM_PASSWORD_LENGTH) {
    throw userError_('הסיסמה צריכה להיות באורך ' + MINIMUM_PASSWORD_LENGTH + ' תווים לפחות.');
  }
  if (text.length > MAXIMUM_PASSWORD_LENGTH) {
    throw userError_('הסיסמה ארוכה מדי.');
  }
  if (/^(.)\1+$/.test(text)) {
    throw userError_('הסיסמה לא יכולה להיות תו אחד שחוזר על עצמו.');
  }
  if (username && text.toLowerCase().indexOf(normalizeId_(username).toLowerCase()) !== -1) {
    throw userError_('הסיסמה לא יכולה לכלול את שם המשתמש.');
  }
}

// ───────────────────────────── אבטחה: משתמשים ─────────────────────────────

function normalizeUsername_(username) {
  return normalizeId_(username).toLowerCase().slice(0, 80);
}

function findUser_(username) {
  const normalizedUsername = normalizeUsername_(username);
  if (normalizedUsername === '') {
    return null;
  }
  return readTable_(SHEET_NAMES.users).find(row => normalizeUsername_(row.Username) === normalizedUsername) || null;
}

function userRole_(user) {
  return normalizeId_(user.Role) === ROLE_ADMINISTRATOR ? ROLE_ADMINISTRATOR : ROLE_TEACHER;
}

function userIsActive_(user) {
  return normalizeId_(user.Status) !== USER_STATUS_BLOCKED;
}

function userCredentialVersion_(user) {
  return Number(user.CredentialVersion) || 0;
}

function userMustChangePassword_(user) {
  return ['true', 'yes', 'כן', '1'].indexOf(normalizeId_(user.MustChangePassword).toLowerCase()) !== -1 || user.MustChangePassword === true;
}

function userHasModernPassword_(user) {
  return normalizeId_(user.PasswordHash).indexOf(PASSWORD_HASH_PREFIX + '$') === 0;
}

function userDisplayName_(user) {
  return normalizeId_(user.DisplayName) || normalizeId_(user.Username);
}

/** מה שהממשק מקבל על המשתמש המחובר. */
function toSessionUser_(user) {
  return { username: normalizeId_(user.Username), displayName: userDisplayName_(user), role: userRole_(user) };
}

/** מוסיף לגיליון עמודות שנוספו בגרסה חדשה (למשל Email ו-Role ב-Teachers), בלי לגעת בנתונים הקיימים. */
function ensureSheetColumns_(sheetName) {
  const sheet = getExistingSheet_(sheetName);
  const expectedHeaders = SHEET_HEADERS[sheetName];
  const lastColumn = Math.max(sheet.getLastColumn(), 1);
  const currentHeaders = sheet.getRange(1, 1, 1, lastColumn).getValues()[0].map(header => normalizeId_(header));
  const missingHeaders = expectedHeaders.filter(header => currentHeaders.indexOf(header) === -1);
  if (missingHeaders.length > 0) {
    const firstEmptyColumn = currentHeaders.filter(header => header !== '').length + 1;
    sheet.getRange(1, firstEmptyColumn, 1, missingHeaders.length).setValues([missingHeaders]).setFontWeight('bold');
    noteTableWrite_(sheetName);
  }
  if (sheetName === SHEET_NAMES.users) {
    sheet.getRange(1, 1, sheet.getMaxRows(), SHEET_HEADERS[sheetName].length).setNumberFormat('@');
  }
}

/** מעדכן שדות של משתמש קיים (לפי שמות העמודות בגיליון). */
function updateUserFields_(user, changes) {
  ensureSheetColumns_(SHEET_NAMES.users);
  const sheet = getExistingSheet_(SHEET_NAMES.users);
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(header => normalizeId_(header));
  const rowValues = sheet.getRange(user.rowNumber, 1, 1, headers.length).getValues()[0];
  Object.keys(changes).forEach(field => {
    const columnIndex = headers.indexOf(field);
    if (columnIndex !== -1) {
      rowValues[columnIndex] = sanitizeCellValue_(changes[field]);
    }
  });
  sheet.getRange(user.rowNumber, 1, 1, headers.length).setValues([rowValues]);
  noteTableWrite_(SHEET_NAMES.users);
}

function appendUser_(record) {
  ensureSheetColumns_(SHEET_NAMES.users);
  const sheet = getExistingSheet_(SHEET_NAMES.users);
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(header => normalizeId_(header));
  sheet.appendRow(headers.map(header => sanitizeCellValue_(record[header] === undefined ? '' : record[header])));
  noteTableWrite_(SHEET_NAMES.users);
}

function cleanUsername_(username) {
  const text = normalizeUsername_(username);
  if (!/^[a-z0-9._-]{3,30}$/.test(text)) {
    throw userError_('שם המשתמש: 3 עד ' + MAXIMUM_USERNAME_LENGTH + ' תווים, רק אותיות באנגלית, ספרות, נקודה, קו תחתון או מקף.');
  }
  return text;
}

function cleanFullName_(fullName) {
  const text = normalizeId_(fullName).replace(/\s+/g, ' ');
  if (text === '') {
    throw userError_('יש לכתוב שם מלא.');
  }
  if (text.length > MAXIMUM_FULL_NAME_LENGTH) {
    throw userError_('השם המלא ארוך מדי (עד ' + MAXIMUM_FULL_NAME_LENGTH + ' תווים).');
  }
  return text;
}

function cleanEmail_(email) {
  const text = normalizeId_(email).toLowerCase();
  if (text.length > MAXIMUM_EMAIL_LENGTH || !/^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/.test(text)) {
    throw userError_('כתובת האימייל לא תקינה.');
  }
  return text;
}

function cleanRole_(role) {
  const text = normalizeId_(role);
  if (text !== ROLE_TEACHER && text !== ROLE_ADMINISTRATOR) {
    throw userError_('תפקיד לא מוכר.');
  }
  return text;
}

/** "y***@gmail.com": מספיק כדי לזהות לאן נשלח הקוד, בלי לחשוף את כל הכתובת. */
function maskEmail_(email) {
  const parts = normalizeId_(email).split('@');
  if (parts.length !== 2) {
    return '';
  }
  return parts[0].charAt(0) + '***@' + parts[1];
}

// ───────────────────────────── אבטחה: ניסיונות שגויים ונעילה ─────────────────────────────
// נשמר ב-Script Properties (לא במטמון שעלול להימחק), לפי שם המשתמש שהוקלד: גם לשם שלא קיים,
// כדי שהתגובה לשם לא קיים תהיה זהה לתגובה לסיסמה שגויה.

function loginAttemptsKey_(username) {
  return LOGIN_ATTEMPTS_PROPERTY_PREFIX + bytesToHex_(sha256Bytes_(textToUtf8Bytes_(normalizeUsername_(username)))).slice(0, 40);
}

function readLoginAttempts_(username) {
  const text = PropertiesService.getScriptProperties().getProperty(loginAttemptsKey_(username));
  const state = text ? JSON.parse(text) : {};
  return {
    passwordFailures: Number(state.passwordFailures) || 0,
    codeFailures: Number(state.codeFailures) || 0,
    lockedUntil: Number(state.lockedUntil) || 0
  };
}

function writeLoginAttempts_(username, state) {
  const properties = PropertiesService.getScriptProperties();
  if (!state.passwordFailures && !state.codeFailures && !(state.lockedUntil > Date.now())) {
    properties.deleteProperty(loginAttemptsKey_(username));
  } else {
    properties.setProperty(loginAttemptsKey_(username), JSON.stringify(state));
  }
}

function isLockedOut_(state) {
  return state.lockedUntil > Date.now();
}

/**
 * שומר מקום לניסיון אחד לפני הבדיקה (בתוך נעילה), כדי שבקשות במקביל לא יעקפו את המגבלה.
 * kind: 'password' או 'code'. זורק שגיאת נעילה אם המשתמש נעול.
 */
function reserveLoginAttempt_(username, kind) {
  return withScriptLock_(() => {
    const state = readLoginAttempts_(username);
    if (state.lockedUntil && !isLockedOut_(state)) {
      state.lockedUntil = 0;
      state.passwordFailures = 0;
      state.codeFailures = 0;
    }
    const field = kind === 'code' ? 'codeFailures' : 'passwordFailures';
    if (isLockedOut_(state) || state[field] >= MAXIMUM_FAILED_ATTEMPTS) {
      throw userError_(LOCKED_MESSAGE);
    }
    state[field] += 1;
    writeLoginAttempts_(username, state);
    return state;
  });
}

/** אחרי בדיקה: הצלחה מבטלת את הניסיון ששמרנו; כישלון משאיר אותו, ובניסיון החמישי נועל ל-15 דקות. */
function finishLoginAttempt_(username, kind, succeeded) {
  return withScriptLock_(() => {
    const state = readLoginAttempts_(username);
    const field = kind === 'code' ? 'codeFailures' : 'passwordFailures';
    let lockedNow = false;
    if (succeeded) {
      state[field] = 0;
      if (kind === 'code') {
        state.passwordFailures = 0;
      }
    } else if (state[field] >= MAXIMUM_FAILED_ATTEMPTS) {
      state.lockedUntil = Date.now() + LOCKOUT_MILLISECONDS;
      state.passwordFailures = 0;
      state.codeFailures = 0;
      lockedNow = true;
    }
    writeLoginAttempts_(username, state);
    return lockedNow;
  });
}

function clearLoginAttempts_(username) {
  PropertiesService.getScriptProperties().deleteProperty(loginAttemptsKey_(username));
}

// ───────────────────────────── אבטחה: כניסה בשני שלבים ─────────────────────────────

function cacheKeyForToken_(prefix, token) {
  return prefix + bytesToHex_(sha256Bytes_(textToUtf8Bytes_(normalizeId_(token))));
}

function hashLoginCode_(loginToken, code) {
  return hmacWithPepperHex_('login-code:' + loginToken + ':' + code);
}

function sendLoginCodeEmail_(user, code) {
  if (MailApp.getRemainingDailyQuota() < 1) {
    throw userError_('אי אפשר לשלוח קוד כרגע (נגמרה מכסת האימיילים היומית). נסו שוב מחר או פנו למנהל המערכת.');
  }
  const minutes = LOGIN_CODE_VALID_MILLISECONDS / 60000;
  const plainBody = 'שלום ' + userDisplayName_(user) + ',\n\n' +
    'קוד הכניסה שלך למערכת שיבוץ השיעורים: ' + code + '\n\n' +
    'הקוד תקף ל-' + minutes + ' דקות, ואפשר להשתמש בו פעם אחת בלבד.\n' +
    'אם לא ניסית להיכנס למערכת, אל תמסור/י את הקוד לאף אחד ועדכן/י את מנהל המערכת.';
  const htmlBody = '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;color:#222">' +
    '<p>שלום ' + escapeHtml_(userDisplayName_(user)) + ',</p>' +
    '<p>קוד הכניסה שלך למערכת שיבוץ השיעורים:</p>' +
    '<p style="font-size:30px;font-weight:bold;letter-spacing:6px;direction:ltr;text-align:right">' + code + '</p>' +
    '<p>הקוד תקף ל-' + minutes + ' דקות, ואפשר להשתמש בו פעם אחת בלבד.</p>' +
    '<p style="color:#666">אם לא ניסית להיכנס למערכת, אל תמסור/י את הקוד לאף אחד ועדכן/י את מנהל המערכת.</p></div>';
  MailApp.sendEmail({
    to: normalizeId_(user.Email),
    subject: 'קוד כניסה למערכת שיבוץ השיעורים',
    body: plainBody,
    htmlBody: htmlBody,
    name: 'מערכת שיבוץ שיעורים'
  });
}

function escapeHtml_(text) {
  return String(text).replace(/[&<>"']/g, character =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

/** שלב 1: שם משתמש וסיסמה. אם נכונים, נשלח קוד באימייל. אף פעם לא מחזיר את הקוד. */
function login_(username, password) {
  const typedUsername = normalizeUsername_(username);
  if (typedUsername === '' || String(password || '') === '') {
    throw userError_('יש להזין שם משתמש וסיסמה.');
  }
  reserveLoginAttempt_(typedUsername, 'password');
  const user = findUser_(typedUsername);
  const passwordCorrect = verifyPassword_(password, user);
  const allowed = passwordCorrect && user && userIsActive_(user);
  const lockedNow = finishLoginAttempt_(typedUsername, 'password', allowed);
  if (!allowed) {
    const reason = !user ? 'שם משתמש לא קיים' : !passwordCorrect ? 'סיסמה שגויה' : 'משתמש חסום';
    writeActivityLog_(typedUsername, 'כניסה נכשלה', reason + (lockedNow ? '. החשבון ננעל ל-15 דקות' : ''));
    throw userError_(lockedNow ? LOCKED_MESSAGE : WRONG_CREDENTIALS_MESSAGE);
  }
  if (normalizeId_(user.Email) === '') {
    writeActivityLog_(typedUsername, 'כניסה נכשלה', 'אין כתובת אימייל לקבלת קוד');
    throw userError_('לחשבון הזה עדיין אין כתובת אימייל לקבלת קוד הכניסה. פנו למנהל המערכת.');
  }

  const loginToken = randomToken_();
  const code = randomLoginCode_();
  const now = Date.now();
  const pendingLogin = {
    username: normalizeId_(user.Username),
    credentialVersion: userCredentialVersion_(user),
    codeHash: hashLoginCode_(loginToken, code),
    codeExpiresAt: now + LOGIN_CODE_VALID_MILLISECONDS,
    codesSent: 1,
    lastCodeSentAt: now
  };
  sendLoginCodeEmail_(user, code);
  CacheService.getScriptCache().put(cacheKeyForToken_('pendingLogin_', loginToken), JSON.stringify(pendingLogin), PENDING_STEP_CACHE_SECONDS);
  writeActivityLog_(pendingLogin.username, 'נשלח קוד כניסה', 'לכתובת ' + maskEmail_(user.Email));
  return { step: 'code', loginToken: loginToken, emailHint: maskEmail_(user.Email), codeValidMinutes: LOGIN_CODE_VALID_MILLISECONDS / 60000 };
}

function readPendingLogin_(loginToken) {
  const text = loginToken ? CacheService.getScriptCache().get(cacheKeyForToken_('pendingLogin_', loginToken)) : null;
  if (!text) {
    throw userError_('תוקף הכניסה הסתיים. יש להתחיל שוב עם שם המשתמש והסיסמה.');
  }
  return JSON.parse(text);
}

/** שליחת קוד חדש. לא מאפס את מספר הקודים השגויים. */
function resendLoginCode_(loginToken) {
  const pendingLogin = readPendingLogin_(loginToken);
  const now = Date.now();
  if (isLockedOut_(readLoginAttempts_(pendingLogin.username))) {
    throw userError_(LOCKED_MESSAGE);
  }
  if (pendingLogin.codesSent >= MAXIMUM_CODES_PER_LOGIN) {
    throw userError_('נשלחו כבר ' + MAXIMUM_CODES_PER_LOGIN + ' קודים. יש להתחיל שוב עם שם המשתמש והסיסמה.');
  }
  const waitMilliseconds = pendingLogin.lastCodeSentAt + LOGIN_CODE_RESEND_WAIT_MILLISECONDS - now;
  if (waitMilliseconds > 0) {
    throw userError_('אפשר לבקש קוד חדש בעוד ' + Math.ceil(waitMilliseconds / 1000) + ' שניות.');
  }
  const user = findUser_(pendingLogin.username);
  if (!user || !userIsActive_(user) || userCredentialVersion_(user) !== pendingLogin.credentialVersion || normalizeId_(user.Email) === '') {
    throw userError_('תוקף הכניסה הסתיים. יש להתחיל שוב עם שם המשתמש והסיסמה.');
  }
  const code = randomLoginCode_();
  pendingLogin.codeHash = hashLoginCode_(loginToken, code);
  pendingLogin.codeExpiresAt = now + LOGIN_CODE_VALID_MILLISECONDS;
  pendingLogin.codesSent += 1;
  pendingLogin.lastCodeSentAt = now;
  sendLoginCodeEmail_(user, code);
  CacheService.getScriptCache().put(cacheKeyForToken_('pendingLogin_', loginToken), JSON.stringify(pendingLogin), PENDING_STEP_CACHE_SECONDS);
  writeActivityLog_(pendingLogin.username, 'נשלח קוד כניסה חדש', 'לכתובת ' + maskEmail_(user.Email));
  return { emailHint: maskEmail_(user.Email), codeValidMinutes: LOGIN_CODE_VALID_MILLISECONDS / 60000 };
}

/** שלב 2: הקוד מהאימייל. הקוד עובד פעם אחת ופג אחרי 10 דקות. */
function verifyLoginCode_(loginToken, code) {
  const pendingLogin = readPendingLogin_(loginToken);
  const cache = CacheService.getScriptCache();
  const pendingKey = cacheKeyForToken_('pendingLogin_', loginToken);
  try {
    reserveLoginAttempt_(pendingLogin.username, 'code');
  } catch (error) {
    cache.remove(pendingKey);
    throw error;
  }
  const typedCode = normalizeId_(code).replace(/\s+/g, '');
  const codeExpired = Date.now() > pendingLogin.codeExpiresAt;
  const codeCorrect = !codeExpired && /^\d{6}$/.test(typedCode) &&
    constantTimeEquals_(hashLoginCode_(loginToken, typedCode), pendingLogin.codeHash);
  const lockedNow = finishLoginAttempt_(pendingLogin.username, 'code', codeCorrect);
  if (!codeCorrect) {
    writeActivityLog_(pendingLogin.username, 'קוד כניסה שגוי', codeExpired ? 'הקוד פג תוקף' : (lockedNow ? 'החשבון ננעל ל-15 דקות' : ''));
    if (lockedNow) {
      cache.remove(pendingKey);
      throw userError_(LOCKED_MESSAGE);
    }
    throw userError_(codeExpired ? 'הקוד פג תוקף. אפשר לבקש קוד חדש.' : 'הקוד שגוי. בדקו את הקוד באימייל ונסו שוב.');
  }
  cache.remove(pendingKey);
  const user = findUser_(pendingLogin.username);
  if (!user || !userIsActive_(user) || userCredentialVersion_(user) !== pendingLogin.credentialVersion) {
    throw userError_('תוקף הכניסה הסתיים. יש להתחיל שוב עם שם המשתמש והסיסמה.');
  }
  withScriptLock_(() => updateUserFields_(user, { LastLoginAt: currentDateTimeText_() }));
  if (userMustChangePassword_(user)) {
    const passwordChangeToken = randomToken_();
    cache.put(cacheKeyForToken_('passwordChange_', passwordChangeToken),
      JSON.stringify({ username: normalizeId_(user.Username), credentialVersion: userCredentialVersion_(user) }), PENDING_STEP_CACHE_SECONDS);
    writeActivityLog_(normalizeId_(user.Username), 'כניסה', 'צריך לבחור סיסמה חדשה');
    return { step: 'changePassword', passwordChangeToken: passwordChangeToken, minimumPasswordLength: MINIMUM_PASSWORD_LENGTH };
  }
  writeActivityLog_(normalizeId_(user.Username), 'כניסה', '');
  return completeLogin_(user);
}

/** שלב 3 (רק למשתמש חדש או אחרי איפוס): בחירת סיסמה קבועה במקום הסיסמה הזמנית. */
function completePasswordChange_(passwordChangeToken, newPassword) {
  const cache = CacheService.getScriptCache();
  const ticketKey = cacheKeyForToken_('passwordChange_', passwordChangeToken);
  const text = passwordChangeToken ? cache.get(ticketKey) : null;
  if (!text) {
    throw userError_('תוקף הכניסה הסתיים. יש להתחיל שוב עם שם המשתמש והסיסמה.');
  }
  const ticket = JSON.parse(text);
  const user = findUser_(ticket.username);
  if (!user || !userIsActive_(user) || userCredentialVersion_(user) !== ticket.credentialVersion) {
    cache.remove(ticketKey);
    throw userError_('תוקף הכניסה הסתיים. יש להתחיל שוב עם שם המשתמש והסיסמה.');
  }
  assertPasswordAcceptable_(newPassword, user.Username);
  if (verifyPassword_(newPassword, user)) {
    throw userError_('הסיסמה החדשה צריכה להיות שונה מהסיסמה הזמנית.');
  }
  const credentials = createPasswordCredentials_(String(newPassword));
  const updatedUser = withScriptLock_(() => {
    const currentUser = findUser_(ticket.username);
    updateUserFields_(currentUser, {
      PasswordHash: credentials.PasswordHash,
      PasswordSalt: credentials.PasswordSalt,
      MustChangePassword: '',
      CredentialVersion: String(userCredentialVersion_(currentUser) + 1)
    });
    return findUser_(ticket.username);
  });
  cache.remove(ticketKey);
  writeActivityLog_(normalizeId_(user.Username), 'בחירת סיסמה חדשה', 'אחרי סיסמה זמנית');
  return completeLogin_(updatedUser);
}

function completeLogin_(user) {
  const sessionToken = createSession_(user);
  const sessionUser = toSessionUser_(user);
  // הנתונים נשלחים כבר עם הכניסה, כדי לחסוך בקשה נוספת לשרת
  return { step: 'done', sessionToken: sessionToken, teacher: sessionUser, data: buildClientData_(sessionUser) };
}

// ───────────────────────────── אבטחה: חיבורים (sessions) ─────────────────────────────

function createSession_(user) {
  const sessionToken = randomToken_();
  const now = Date.now();
  const session = { username: normalizeId_(user.Username), credentialVersion: userCredentialVersion_(user), createdAt: now, lastSeenAt: now };
  CacheService.getScriptCache().put(cacheKeyForToken_('session_', sessionToken), JSON.stringify(session), SESSION_IDLE_MILLISECONDS / 1000);
  return sessionToken;
}

function sessionExpiredError_() {
  return userError_(SESSION_EXPIRED_MARKER + ': החיבור הסתיים. יש להתחבר מחדש.');
}

/**
 * בודק את החיבור ואת התפקיד בכל בקשה. מנתק מיד אם המשתמש נחסם או שהסיסמה שלו הוחלפה
 * (CredentialVersion עלה), אחרי 30 דקות בלי פעילות, או 6 שעות מהכניסה.
 */
function requireSession_(sessionToken, requiredRole, actionName) {
  const cache = CacheService.getScriptCache();
  const sessionKey = cacheKeyForToken_('session_', sessionToken);
  const text = sessionToken && typeof sessionToken === 'string' ? cache.get(sessionKey) : null;
  if (!text) {
    throw sessionExpiredError_();
  }
  const session = JSON.parse(text);
  const now = Date.now();
  if (now - session.createdAt > SESSION_MAXIMUM_MILLISECONDS || now - session.lastSeenAt > SESSION_IDLE_MILLISECONDS) {
    cache.remove(sessionKey);
    throw sessionExpiredError_();
  }
  const user = findUser_(session.username);
  if (!user || !userIsActive_(user) || userCredentialVersion_(user) !== session.credentialVersion) {
    cache.remove(sessionKey);
    throw sessionExpiredError_();
  }
  if (requiredRole === ROLE_ADMINISTRATOR && userRole_(user) !== ROLE_ADMINISTRATOR) {
    writeActivityLog_(normalizeId_(user.Username), 'ניסיון פעולה בלי הרשאה', normalizeId_(actionName));
    throw userError_(NO_PERMISSION_MESSAGE);
  }
  session.lastSeenAt = now;
  const secondsLeft = Math.floor(Math.min(SESSION_IDLE_MILLISECONDS, SESSION_MAXIMUM_MILLISECONDS - (now - session.createdAt)) / 1000);
  if (secondsLeft > 0) {
    cache.put(sessionKey, JSON.stringify(session), secondsLeft);
  }
  return toSessionUser_(user);
}

function logout_(sessionToken) {
  if (sessionToken && typeof sessionToken === 'string') {
    const cache = CacheService.getScriptCache();
    const sessionKey = cacheKeyForToken_('session_', sessionToken);
    const text = cache.get(sessionKey);
    if (text) {
      cache.remove(sessionKey);
      writeActivityLog_(JSON.parse(text).username, 'יציאה', '');
    }
  }
  return true;
}

/** החלפת סיסמה של המשתמש המחובר. כל החיבורים הקודמים שלו מתנתקים, והחיבור הנוכחי מקבל אסימון חדש. */
function changeOwnPassword_(sessionUser, currentPassword, newPassword) {
  const username = sessionUser.username;
  reserveLoginAttempt_(username, 'password');
  const user = findUser_(username);
  const currentCorrect = verifyPassword_(currentPassword, user);
  const lockedNow = finishLoginAttempt_(username, 'password', currentCorrect);
  if (!currentCorrect) {
    writeActivityLog_(username, 'החלפת סיסמה נכשלה', 'הסיסמה הנוכחית שגויה' + (lockedNow ? '. החשבון ננעל ל-15 דקות' : ''));
    throw userError_(lockedNow ? LOCKED_MESSAGE : 'הסיסמה הנוכחית שגויה.');
  }
  assertPasswordAcceptable_(newPassword, username);
  if (String(newPassword) === String(currentPassword)) {
    throw userError_('הסיסמה החדשה צריכה להיות שונה מהנוכחית.');
  }
  const credentials = createPasswordCredentials_(String(newPassword));
  const updatedUser = withScriptLock_(() => {
    const currentUser = findUser_(username);
    updateUserFields_(currentUser, {
      PasswordHash: credentials.PasswordHash,
      PasswordSalt: credentials.PasswordSalt,
      MustChangePassword: '',
      CredentialVersion: String(userCredentialVersion_(currentUser) + 1)
    });
    return findUser_(username);
  });
  writeActivityLog_(username, 'החלפת סיסמה', 'כל החיבורים הקודמים נותקו');
  return { sessionToken: createSession_(updatedUser) };
}

// ───────────────────────────── ניהול משתמשים (מנהל בלבד) ─────────────────────────────

function toAdministratorUserView_(user, administratorUsername) {
  const attempts = readLoginAttempts_(user.Username);
  return {
    username: normalizeId_(user.Username),
    fullName: userDisplayName_(user),
    email: normalizeId_(user.Email),
    role: userRole_(user),
    status: userIsActive_(user) ? USER_STATUS_ACTIVE : USER_STATUS_BLOCKED,
    mustChangePassword: userMustChangePassword_(user),
    needsPasswordReset: !userHasModernPassword_(user),
    lockedOut: isLockedOut_(attempts),
    lastLoginAt: formatDateTimeValue_(user.LastLoginAt),
    createdAt: formatDateTimeValue_(user.CreatedAt),
    isCurrentUser: normalizeUsername_(user.Username) === normalizeUsername_(administratorUsername)
  };
}

function listUsersFor_(administrator) {
  return readTable_(SHEET_NAMES.users)
    .filter(row => normalizeId_(row.Username) !== '')
    .map(row => toAdministratorUserView_(row, administrator.username))
    .sort((first, second) => first.fullName.localeCompare(second.fullName, 'he'));
}

function listUsers_(administrator) {
  return { users: listUsersFor_(administrator) };
}

/** משתמש חדש מקבל סיסמה זמנית, שמוצגת למנהל פעם אחת בלבד וצריך להחליף בכניסה הראשונה. */
function createUser_(administrator, details) {
  const input = details || {};
  const username = cleanUsername_(input.username);
  const fullName = cleanFullName_(input.fullName);
  const email = cleanEmail_(input.email);
  const role = cleanRole_(input.role);
  const temporaryPassword = generateTemporaryPassword_();
  const credentials = createPasswordCredentials_(temporaryPassword);
  withScriptLock_(() => {
    if (findUser_(username)) {
      throw userError_('כבר יש משתמש בשם "' + username + '".');
    }
    appendUser_({
      Username: username, DisplayName: fullName, Email: email, Role: role, Status: USER_STATUS_ACTIVE,
      PasswordHash: credentials.PasswordHash, PasswordSalt: credentials.PasswordSalt,
      MustChangePassword: 'true', CredentialVersion: '1', CreatedAt: currentDateTimeText_(), LastLoginAt: ''
    });
  });
  clearLoginAttempts_(username);
  writeActivityLog_(administrator.username, 'יצירת משתמש', username + ' (' + ROLE_LABELS[role] + ')');
  return { users: listUsersFor_(administrator), temporaryPassword: temporaryPassword, username: username };
}

function findExistingUserOrFail_(username) {
  const user = findUser_(username);
  if (!user) {
    throw userError_('המשתמש לא נמצא.');
  }
  return user;
}

function isSameUser_(first, second) {
  return normalizeUsername_(first) === normalizeUsername_(second);
}

/** עדכון שם מלא, אימייל ותפקיד. מנהל לא יכול להוריד את עצמו מתפקיד מנהל. */
function updateUser_(administrator, username, details) {
  const input = details || {};
  const fullName = cleanFullName_(input.fullName);
  const email = cleanEmail_(input.email);
  const role = cleanRole_(input.role);
  const changes = [];
  withScriptLock_(() => {
    const user = findExistingUserOrFail_(username);
    if (isSameUser_(user.Username, administrator.username) && role !== ROLE_ADMINISTRATOR) {
      throw userError_('אי אפשר להוריד את עצמך מתפקיד מנהל. מנהל אחר יכול לעשות זאת.');
    }
    if (userDisplayName_(user) !== fullName) { changes.push('שם מלא'); }
    if (normalizeId_(user.Email).toLowerCase() !== email) { changes.push('אימייל'); }
    if (userRole_(user) !== role) { changes.push('תפקיד: ' + ROLE_LABELS[role]); }
    const fields = { DisplayName: fullName, Email: email, Role: role };
    if (normalizeId_(user.Email).toLowerCase() !== email || userRole_(user) !== role) {
      // שינוי אימייל או תפקיד מנתק את החיבורים הקיימים
      fields.CredentialVersion = String(userCredentialVersion_(user) + 1);
    }
    updateUserFields_(user, fields);
  });
  writeActivityLog_(administrator.username, 'עדכון משתמש', normalizeUsername_(username) + (changes.length ? ': ' + changes.join(', ') : ': בלי שינוי'));
  return { users: listUsersFor_(administrator) };
}

/** חסימה מנתקת מיד. מנהל לא יכול לחסום את עצמו. */
function setUserBlocked_(administrator, username, blocked) {
  const shouldBlock = blocked === true;
  withScriptLock_(() => {
    const user = findExistingUserOrFail_(username);
    if (shouldBlock && isSameUser_(user.Username, administrator.username)) {
      throw userError_('אי אפשר לחסום את עצמך.');
    }
    const fields = { Status: shouldBlock ? USER_STATUS_BLOCKED : USER_STATUS_ACTIVE };
    if (shouldBlock) {
      fields.CredentialVersion = String(userCredentialVersion_(user) + 1);
    }
    updateUserFields_(user, fields);
  });
  if (!shouldBlock) {
    clearLoginAttempts_(username);
  }
  writeActivityLog_(administrator.username, shouldBlock ? 'חסימת משתמש' : 'ביטול חסימה', normalizeUsername_(username));
  return { users: listUsersFor_(administrator) };
}

/** איפוס: סיסמה זמנית חדשה (מוצגת פעם אחת), ניתוק מיידי וביטול נעילה. */
function resetUserPassword_(administrator, username) {
  const temporaryPassword = generateTemporaryPassword_();
  const credentials = createPasswordCredentials_(temporaryPassword);
  withScriptLock_(() => {
    const user = findExistingUserOrFail_(username);
    updateUserFields_(user, {
      PasswordHash: credentials.PasswordHash, PasswordSalt: credentials.PasswordSalt,
      MustChangePassword: 'true', CredentialVersion: String(userCredentialVersion_(user) + 1)
    });
  });
  clearLoginAttempts_(username);
  writeActivityLog_(administrator.username, 'איפוס סיסמה', normalizeUsername_(username));
  return { users: listUsersFor_(administrator), temporaryPassword: temporaryPassword, username: normalizeUsername_(username) };
}

// ───────────────────────────── יומן פעילות ─────────────────────────────

/** רושם מי עשה מה ומתי. אף פעם לא לרשום כאן סיסמאות או קודים. */
function writeActivityLog_(username, action, details) {
  try {
    const sheet = getExistingSheet_(SHEET_NAMES.activityLog);
    sheet.appendRow([
      new Date(),
      sanitizeCellValue_(normalizeId_(username).slice(0, 80)),
      sanitizeCellValue_(normalizeId_(action).slice(0, 80)),
      sanitizeCellValue_(normalizeId_(details).replace(/\s+/g, ' ').slice(0, 400))
    ]);
  } catch (error) {
    console.error('Activity log write failed: ' + (error && error.message));
  }
}

function getActivityLog_(administrator) {
  const sheet = getExistingSheet_(SHEET_NAMES.activityLog);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return { entries: [] };
  }
  const firstRow = Math.max(2, lastRow - ACTIVITY_LOG_ROWS_SHOWN + 1);
  const rows = sheet.getRange(firstRow, 1, lastRow - firstRow + 1, 4).getValues();
  return {
    entries: rows.reverse().map(row => ({
      time: row[0] instanceof Date ? Utilities.formatDate(row[0], spreadsheetTimeZone_(), 'dd/MM/yyyy HH:mm:ss') : normalizeId_(row[0]),
      username: normalizeId_(row[1]),
      action: normalizeId_(row[2]),
      details: normalizeId_(row[3])
    }))
  };
}

/** תאים שמתחילים ב-= + - @ הגיליון מפרש כנוסחה. מוסיפים גרש כדי שיישמרו כטקסט. */
function sanitizeCellValue_(value) {
  if (typeof value === 'string' && /^[=+\-@]/.test(value)) {
    return "'" + value;
  }
  return value;
}


// ───────────────────────────── נתונים לממשק ─────────────────────────────

function getInitialData_(teacher) {
  return buildClientData_(teacher);
}

// לעדכן יחד עם APP_VERSION בדף (index.html) בכל פרסום
const APP_VERSION = '34';

function buildClientData_(teacher) {
  preloadTables_([SHEET_NAMES.settings, SHEET_NAMES.classes, SHEET_NAMES.students, SHEET_NAMES.timeSlots,
    SHEET_NAMES.classSchedule, SHEET_NAMES.specialLessons, SHEET_NAMES.assignments, SHEET_NAMES.lessonCatalog]);
  const specialLessons = readTable_(SHEET_NAMES.specialLessons)
    .filter(row => normalizeId_(row.SpecialLessonId) !== '')
    .map(row => ({
      specialLessonId: normalizeId_(row.SpecialLessonId),
      lessonName: normalizeId_(row.LessonName),
      timeSlotId: normalizeId_(row.TimeSlotId),
      teacherName: normalizeId_(row.TeacherName),
      room: normalizeId_(row.Room)
    }));
  const timeSlotByLessonId = new Map(specialLessons.map(lesson => [lesson.specialLessonId, lesson.timeSlotId]));

  return {
    lessonCatalog: readLessonCatalog_(specialLessons.map(lesson => ({
      LessonName: lesson.lessonName, TeacherName: lesson.teacherName, Room: lesson.room
    }))),
    teacher: teacher,
    appVersion: APP_VERSION,
    assignmentOpen: isAssignmentOpen_(),
    lockedPeriodNumbers: readLockedPeriodNumbers_(),
    classes: readTable_(SHEET_NAMES.classes)
      .filter(row => normalizeId_(row.ClassId) !== '')
      .map(row => ({
        classId: normalizeId_(row.ClassId),
        className: normalizeId_(row.ClassName) || normalizeId_(row.ClassId)
      })),
    students: readTable_(SHEET_NAMES.students)
      .filter(row => normalizeId_(row.StudentId) !== '')
      .map(row => ({
        studentId: normalizeId_(row.StudentId),
        studentName: normalizeId_(row.StudentName),
        classId: normalizeId_(row.ClassId)
      })),
    timeSlots: readTable_(SHEET_NAMES.timeSlots)
      .filter(row => normalizeId_(row.TimeSlotId) !== '')
      .map(row => ({
        timeSlotId: normalizeId_(row.TimeSlotId),
        dayName: normalizeId_(row.DayName),
        periodNumber: Number(row.PeriodNumber),
        startTime: formatTimeValue_(row.StartTime),
        endTime: formatTimeValue_(row.EndTime)
      })),
    classSchedule: readTable_(SHEET_NAMES.classSchedule)
      .filter(row => normalizeId_(row.ClassId) !== '' && normalizeId_(row.TimeSlotId) !== '')
      .map(row => ({
        classId: normalizeId_(row.ClassId),
        timeSlotId: normalizeId_(row.TimeSlotId),
        subject: normalizeId_(row.Subject),
        teacherName: normalizeId_(row.TeacherName)
      })),
    specialLessons: specialLessons,
    assignments: toClientAssignments_(readTable_(SHEET_NAMES.assignments), timeSlotByLessonId)
  };
}

/** ממיר שורות מהלשונית Assignments לצורה שהממשק מקבל. */
function toClientAssignments_(rows, timeSlotByLessonId) {
  return rows
    .filter(row => timeSlotByLessonId.has(normalizeId_(row.SpecialLessonId)))
    .map(row => ({
      studentId: normalizeId_(row.StudentId),
      specialLessonId: normalizeId_(row.SpecialLessonId),
      // המשבצת נלקחת תמיד מהשיעור עצמו, גם אם שעת השיעור שונתה בגיליון
      timeSlotId: timeSlotByLessonId.get(normalizeId_(row.SpecialLessonId)),
      assignedBy: normalizeId_(row.AssignedBy),
      assignedAt: formatDateTimeValue_(row.AssignedAt)
    }));
}

// ───────────────────────────── פעולות של מורים ─────────────────────────────

/** "יום שני, שעה 3" לתיאור ביומן הפעילות. */
function describeTimeSlot_(timeSlotId) {
  const timeSlot = readTable_(SHEET_NAMES.timeSlots).find(row => normalizeId_(row.TimeSlotId) === normalizeId_(timeSlotId));
  return timeSlot ? 'יום ' + normalizeId_(timeSlot.DayName) + ', שעה ' + normalizeId_(timeSlot.PeriodNumber) : normalizeId_(timeSlotId);
}

function describeClass_(classId) {
  const classRecord = readTable_(SHEET_NAMES.classes).find(row => normalizeId_(row.ClassId) === normalizeId_(classId));
  return classRecord ? normalizeId_(classRecord.ClassName) || normalizeId_(classId) : normalizeId_(classId);
}

function addStudent_(teacher, studentName, classId) {
  const trimmedName = normalizeId_(studentName).replace(/\s+/g, ' ');
  const normalizedClassId = normalizeId_(classId);
  if (trimmedName === '') {
    throw new Error('יש להזין שם תלמיד.');
  }

  withScriptLock_(() => {
    const classRecord = readTable_(SHEET_NAMES.classes).find(row => normalizeId_(row.ClassId) === normalizedClassId);
    if (!classRecord) {
      throw new Error('הכיתה שנבחרה לא קיימת.');
    }
    const students = readTable_(SHEET_NAMES.students);
    const duplicateStudent = students.find(
      row => normalizeId_(row.ClassId) === normalizedClassId && normalizeId_(row.StudentName) === trimmedName
    );
    if (duplicateStudent) {
      throw new Error('כבר יש תלמיד בשם "' + trimmedName + '" בכיתה הזו.');
    }
    const highestStudentNumber = students.reduce((highest, row) => {
      const studentNumber = parseInt(normalizeId_(row.StudentId).replace(/\D/g, ''), 10);
      return Number.isFinite(studentNumber) && studentNumber > highest ? studentNumber : highest;
    }, 0);
    appendRecord_(SHEET_NAMES.students, {
      StudentId: 'S' + (highestStudentNumber + 1),
      StudentName: trimmedName,
      ClassId: normalizedClassId,
      AddedBy: teacher.displayName,
      AddedAt: currentDateTimeText_()
    });
  });
  writeActivityLog_(teacher.username, 'הוספת תלמיד/ה', trimmedName + ' · ' + describeClass_(normalizedClassId));
  return buildClientData_(teacher);
}

function removeStudent_(teacher, studentId) {
  const normalizedStudentId = normalizeId_(studentId);
  let logDetails = '';

  withScriptLock_(() => {
    const student = readTable_(SHEET_NAMES.students).find(row => normalizeId_(row.StudentId) === normalizedStudentId);
    if (!student) {
      throw new Error('התלמיד לא נמצא. ייתכן שמורה אחר כבר הסיר אותו.');
    }
    const assignmentRowNumbers = readTable_(SHEET_NAMES.assignments)
      .filter(row => normalizeId_(row.StudentId) === normalizedStudentId)
      .map(row => row.rowNumber);
    logDetails = normalizeId_(student.StudentName) + ' · ' + describeClass_(student.ClassId) +
      (assignmentRowNumbers.length ? ' · נמחקו גם ' + assignmentRowNumbers.length + ' שיבוצים' : '');
    deleteRows_(SHEET_NAMES.assignments, assignmentRowNumbers);
    deleteRows_(SHEET_NAMES.students, [student.rowNumber]);
  });
  writeActivityLog_(teacher.username, 'מחיקת תלמיד/ה', logDetails);
  return buildClientData_(teacher);
}

/**
 * כלל: בשבוע אחד תלמיד/ה יכול/ה לפספס כל מקצוע רגיל רק פעם אחת.
 * שיעור מיוחד בשעה targetTimeSlotId מחליף את המקצוע הרגיל של הכיתה בשעה הזו. אם התלמיד/ה כבר משובץ/ת
 * לשיעור מיוחד אחר שמחליף את אותו מקצוע (בשעה אחרת), זורק שגיאה שמסבירה מה כבר הוחלף.
 * שעה בלי שיעור רגיל לא מפספסת כלום, ולכן תמיד מותרת.
 */
function assertSubjectNotMissedTwice_(student, targetTimeSlotId, assignmentRows, lessonById) {
  const classId = normalizeId_(student.ClassId);
  const subjectKey = subject => normalizeId_(subject).replace(/\s+/g, ' ').toLowerCase();
  const subjectByTimeSlot = new Map(readTable_(SHEET_NAMES.classSchedule)
    .filter(row => normalizeId_(row.ClassId) === classId)
    .map(row => [normalizeId_(row.TimeSlotId), normalizeId_(row.Subject).replace(/\s+/g, ' ')]));
  const targetSubject = subjectByTimeSlot.get(targetTimeSlotId) || '';
  if (targetSubject === '') {
    return;
  }
  const studentId = normalizeId_(student.StudentId);
  const clash = assignmentRows
    .filter(row => normalizeId_(row.StudentId) === studentId)
    .map(row => lessonById.get(normalizeId_(row.SpecialLessonId)))
    .find(lesson => lesson &&
      normalizeId_(lesson.TimeSlotId) !== targetTimeSlotId &&
      subjectKey(subjectByTimeSlot.get(normalizeId_(lesson.TimeSlotId)) || '') === subjectKey(targetSubject));
  if (clash) {
    const timeSlot = readTable_(SHEET_NAMES.timeSlots).find(row => normalizeId_(row.TimeSlotId) === normalizeId_(clash.TimeSlotId));
    const when = timeSlot ? 'ביום ' + normalizeId_(timeSlot.DayName) + ', שעה ' + normalizeId_(timeSlot.PeriodNumber) : 'בשעה אחרת';
    throw new Error(
      normalizeId_(student.StudentName) + ' כבר מפספס/ת ' + targetSubject + ' השבוע: ' + when +
      ' (בשביל "' + normalizeId_(clash.LessonName) + '"). אפשר לפספס כל מקצוע רק פעם אחת בשבוע.'
    );
  }
}

function assignStudentToLesson_(teacher, studentId, specialLessonId) {
  const normalizedStudentId = normalizeId_(studentId);
  const normalizedLessonId = normalizeId_(specialLessonId);
  let logDetails = '';

  withScriptLock_(() => {
    if (!isAssignmentOpen_()) {
      throw new Error('השיבוץ סגור כרגע. אפשר רק לצפות.');
    }
    const student = readTable_(SHEET_NAMES.students).find(row => normalizeId_(row.StudentId) === normalizedStudentId);
    if (!student) {
      throw new Error('התלמיד לא נמצא. ייתכן שהוא הוסר.');
    }
    const specialLessons = readTable_(SHEET_NAMES.specialLessons);
    const lesson = specialLessons.find(row => normalizeId_(row.SpecialLessonId) === normalizedLessonId);
    if (!lesson) {
      throw new Error('השיעור המיוחד לא נמצא.');
    }

    const lessonById = new Map(specialLessons.map(row => [normalizeId_(row.SpecialLessonId), row]));
    const targetTimeSlotId = normalizeId_(lesson.TimeSlotId);
    const conflictingAssignment = readTable_(SHEET_NAMES.assignments).find(row => {
      const assignedLesson = lessonById.get(normalizeId_(row.SpecialLessonId));
      return (
        normalizeId_(row.StudentId) === normalizedStudentId &&
        assignedLesson &&
        normalizeId_(assignedLesson.TimeSlotId) === targetTimeSlotId
      );
    });

    if (conflictingAssignment) {
      const conflictingLessonId = normalizeId_(conflictingAssignment.SpecialLessonId);
      if (conflictingLessonId === normalizedLessonId) {
        throw new Error(normalizeId_(student.StudentName) + ' כבר משובץ/ת לשיעור הזה.');
      }
      const conflictingLessonName = normalizeId_(lessonById.get(conflictingLessonId).LessonName);
      throw new Error(
        normalizeId_(student.StudentName) + ' כבר משובץ/ת ל"' + conflictingLessonName +
        '" באותה שעה. יש להסיר את השיבוץ הקיים לפני שמשבצים לשיעור אחר.'
      );
    }
    assertTimeSlotNotLocked_(targetTimeSlotId);
    assertSubjectNotMissedTwice_(student, targetTimeSlotId, readTable_(SHEET_NAMES.assignments), lessonById);

    appendRecord_(SHEET_NAMES.assignments, {
      StudentId: normalizedStudentId,
      SpecialLessonId: normalizedLessonId,
      TimeSlotId: targetTimeSlotId,
      AssignedBy: teacher.displayName,
      AssignedAt: currentDateTimeText_()
    });
    logDetails = normalizeId_(student.StudentName) + ' · ' + normalizeId_(lesson.LessonName) + ' · ' + describeTimeSlot_(targetTimeSlotId);
  });
  writeActivityLog_(teacher.username, 'שיבוץ', logDetails);
  return buildClientData_(teacher);
}

function removeAssignment_(teacher, studentId, specialLessonId) {
  const normalizedStudentId = normalizeId_(studentId);
  const normalizedLessonId = normalizeId_(specialLessonId);
  let logDetails = '';

  withScriptLock_(() => {
    if (!isAssignmentOpen_()) {
      throw new Error('השיבוץ סגור כרגע. אפשר רק לצפות.');
    }
    const matchingRows = readTable_(SHEET_NAMES.assignments)
      .filter(row => normalizeId_(row.StudentId) === normalizedStudentId && normalizeId_(row.SpecialLessonId) === normalizedLessonId);
    if (matchingRows.length > 0) {
      const student = readTable_(SHEET_NAMES.students).find(row => normalizeId_(row.StudentId) === normalizedStudentId);
      const lesson = readTable_(SHEET_NAMES.specialLessons).find(row => normalizeId_(row.SpecialLessonId) === normalizedLessonId);
      logDetails = (student ? normalizeId_(student.StudentName) : normalizedStudentId) + ' · ' +
        (lesson ? normalizeId_(lesson.LessonName) + ' · ' + describeTimeSlot_(lesson.TimeSlotId) : normalizedLessonId) +
        ' · שובץ על ידי ' + normalizeId_(matchingRows[0].AssignedBy);
    }
    deleteRows_(SHEET_NAMES.assignments, matchingRows.map(row => row.rowNumber));
  });
  if (logDetails) {
    writeActivityLog_(teacher.username, 'ביטול שיבוץ', logDetails);
  }
  return buildClientData_(teacher);
}

/**
 * קובע מה התלמיד לומד במשבצת זמן אחת, בפעולה אחת:
 * specialLessonId ריק = חזרה לשיעור הרגיל של הכיתה; אחרת = שיעור מיוחד באותה משבצת (מחליף שיעור מיוחד קודם, אם היה).
 */
function setStudentSlotLesson_(teacher, studentId, timeSlotId, specialLessonId) {
  const normalizedStudentId = normalizeId_(studentId);
  const normalizedTimeSlotId = normalizeId_(timeSlotId);
  const normalizedLessonId = normalizeId_(specialLessonId);
  let logAction = '';
  let logDetails = '';

  const result = withScriptLock_(() => {
    preloadTables_([SHEET_NAMES.settings, SHEET_NAMES.students, SHEET_NAMES.specialLessons, SHEET_NAMES.assignments,
      SHEET_NAMES.classSchedule, SHEET_NAMES.timeSlots]);
    if (!isAssignmentOpen_()) {
      throw new Error('השיבוץ סגור כרגע. אפשר רק לצפות.');
    }
    const student = readTable_(SHEET_NAMES.students).find(row => normalizeId_(row.StudentId) === normalizedStudentId);
    if (!student) {
      throw new Error('התלמיד לא נמצא. ייתכן שהוא הוסר.');
    }
    const specialLessons = readTable_(SHEET_NAMES.specialLessons);
    const lessonById = new Map(specialLessons.map(row => [normalizeId_(row.SpecialLessonId), row]));
    if (normalizedLessonId !== '') {
      const lesson = lessonById.get(normalizedLessonId);
      if (!lesson) {
        throw new Error('השיעור המיוחד לא נמצא. ייתכן שהוא הוסר.');
      }
      if (normalizeId_(lesson.TimeSlotId) !== normalizedTimeSlotId) {
        throw new Error('השיעור "' + normalizeId_(lesson.LessonName) + '" לא מתקיים בשעה הזו.');
      }
    }

    const assignmentRows = readTable_(SHEET_NAMES.assignments);
    const rowsInSlot = assignmentRows.filter(row => {
      const assignedLesson = lessonById.get(normalizeId_(row.SpecialLessonId));
      return normalizeId_(row.StudentId) === normalizedStudentId &&
        assignedLesson && normalizeId_(assignedLesson.TimeSlotId) === normalizedTimeSlotId;
    });
    const alreadyThere = rowsInSlot.length === 1 && normalizeId_(rowsInSlot[0].SpecialLessonId) === normalizedLessonId;
    let remainingRows = assignmentRows;
    if (!alreadyThere && normalizedLessonId !== '') {
      assertTimeSlotNotLocked_(normalizedTimeSlotId);
      assertSubjectNotMissedTwice_(student, normalizedTimeSlotId, assignmentRows, lessonById);
    }
    if (!alreadyThere) {
      const previousLesson = rowsInSlot.length ? lessonById.get(normalizeId_(rowsInSlot[0].SpecialLessonId)) : null;
      const newLesson = normalizedLessonId !== '' ? lessonById.get(normalizedLessonId) : null;
      logAction = newLesson ? (previousLesson ? 'החלפת שיבוץ' : 'שיבוץ') : 'ביטול שיבוץ';
      logDetails = normalizeId_(student.StudentName) + ' · ' + describeTimeSlot_(normalizedTimeSlotId) + ' · ' +
        (newLesson ? normalizeId_(newLesson.LessonName) : 'חזרה לשיעור הרגיל') +
        (previousLesson ? ' (במקום ' + normalizeId_(previousLesson.LessonName) + ', ששובץ על ידי ' + normalizeId_(rowsInSlot[0].AssignedBy) + ')' : '');
      deleteRows_(SHEET_NAMES.assignments, rowsInSlot.map(row => row.rowNumber));
      remainingRows = assignmentRows.filter(row => rowsInSlot.indexOf(row) === -1);
      if (normalizedLessonId !== '') {
        const newRecord = {
          StudentId: normalizedStudentId,
          SpecialLessonId: normalizedLessonId,
          TimeSlotId: normalizedTimeSlotId,
          AssignedBy: teacher.displayName,
          AssignedAt: currentDateTimeText_()
        };
        appendRecord_(SHEET_NAMES.assignments, newRecord);
        remainingRows = remainingRows.concat([newRecord]);
      }
    }
    // תשובה קלה: רק רשימת השיבוצים המעודכנת, בלי לקרוא שוב את כל הגיליון
    const timeSlotByLessonId = new Map(specialLessons
      .filter(row => normalizeId_(row.SpecialLessonId) !== '')
      .map(row => [normalizeId_(row.SpecialLessonId), normalizeId_(row.TimeSlotId)]));
    return { assignmentOpen: true, assignments: toClientAssignments_(remainingRows, timeSlotByLessonId) };
  });
  if (logAction) {
    writeActivityLog_(teacher.username, logAction, logDetails);
  }
  return result;
}


// ───────────────────────────── כיתות ─────────────────────────────

const MAXIMUM_CLASS_NAME_LENGTH = 40;

/** כותב מחדש את כל שורות הנתונים של לשונית, בבת אחת. records: אובייקטים לפי שמות העמודות. */
function replaceTableRows_(sheetName, records) {
  const headers = SHEET_HEADERS[sheetName];
  const sheet = getExistingSheet_(sheetName);
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, headers.length).clearContent();
  }
  if (records.length > 0) {
    sheet.getRange(2, 1, records.length, headers.length)
      .setValues(records.map(record => headers.map(header => sanitizeCellValue_(record[header] === undefined ? '' : record[header]))));
  }
  noteTableWrite_(sheetName);
}

function cleanClassName_(className) {
  const trimmedName = normalizeId_(className).replace(/\s+/g, ' ');
  if (trimmedName === '') {
    throw new Error('יש לכתוב שם לכיתה.');
  }
  if (trimmedName.length > MAXIMUM_CLASS_NAME_LENGTH) {
    throw new Error('שם הכיתה ארוך מדי (עד ' + MAXIMUM_CLASS_NAME_LENGTH + ' תווים).');
  }
  return trimmedName;
}

function assertClassNameFree_(classes, className, exceptClassId) {
  const taken = classes.some(row =>
    normalizeId_(row.ClassId) !== exceptClassId && normalizeId_(row.ClassName).replace(/\s+/g, ' ') === className);
  if (taken) {
    throw new Error('כבר יש כיתה בשם "' + className + '".');
  }
}

function addClass_(teacher, className) {
  const cleanName = cleanClassName_(className);
  return withScriptLock_(() => {
    const classes = readTable_(SHEET_NAMES.classes);
    assertClassNameFree_(classes, cleanName, null);
    const existingIds = new Set(classes.map(row => normalizeId_(row.ClassId)));
    let classId;
    do {
      classId = 'C' + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    } while (existingIds.has(classId));
    appendRecord_(SHEET_NAMES.classes, { ClassId: classId, ClassName: cleanName });
    writeActivityLog_(teacher.username, 'הוספת כיתה', cleanName);
    return buildClientData_(teacher);
  });
}

function renameClass_(teacher, classId, newName) {
  const normalizedClassId = normalizeId_(classId);
  const cleanName = cleanClassName_(newName);
  return withScriptLock_(() => {
    const classes = readTable_(SHEET_NAMES.classes);
    const classRecord = classes.find(row => normalizeId_(row.ClassId) === normalizedClassId);
    if (!classRecord) {
      throw new Error('הכיתה לא נמצאה. ייתכן שהיא הוסרה.');
    }
    assertClassNameFree_(classes, cleanName, normalizedClassId);
    const nameColumn = SHEET_HEADERS[SHEET_NAMES.classes].indexOf('ClassName') + 1;
    getExistingSheet_(SHEET_NAMES.classes).getRange(classRecord.rowNumber, nameColumn).setValue(sanitizeCellValue_(cleanName));
    noteTableWrite_(SHEET_NAMES.classes);
    writeActivityLog_(teacher.username, 'שינוי שם כיתה', normalizeId_(classRecord.ClassName) + ' ← ' + cleanName);
    return buildClientData_(teacher);
  });
}

/** מוחק כיתה, ואיתה את התלמידים שלה, את השיבוצים שלהם ואת המערכת שלה. */
function removeClass_(teacher, classId) {
  const normalizedClassId = normalizeId_(classId);
  return withScriptLock_(() => {
    const classes = readTable_(SHEET_NAMES.classes);
    if (!classes.some(row => normalizeId_(row.ClassId) === normalizedClassId)) {
      throw new Error('הכיתה לא נמצאה. ייתכן שהיא כבר הוסרה.');
    }
    const students = readTable_(SHEET_NAMES.students);
    const removedStudentIds = new Set(students
      .filter(row => normalizeId_(row.ClassId) === normalizedClassId)
      .map(row => normalizeId_(row.StudentId)));
    replaceTableRows_(SHEET_NAMES.assignments,
      readTable_(SHEET_NAMES.assignments).filter(row => !removedStudentIds.has(normalizeId_(row.StudentId))));
    replaceTableRows_(SHEET_NAMES.classSchedule,
      readTable_(SHEET_NAMES.classSchedule).filter(row => normalizeId_(row.ClassId) !== normalizedClassId));
    replaceTableRows_(SHEET_NAMES.students,
      students.filter(row => normalizeId_(row.ClassId) !== normalizedClassId));
    replaceTableRows_(SHEET_NAMES.classes,
      classes.filter(row => normalizeId_(row.ClassId) !== normalizedClassId));
    const removedClass = classes.find(row => normalizeId_(row.ClassId) === normalizedClassId);
    writeActivityLog_(teacher.username, 'מחיקת כיתה', normalizeId_(removedClass.ClassName) + ' · ' + removedStudentIds.size + ' תלמידים נמחקו');
    return buildClientData_(teacher);
  });
}

// ───────────────────────────── שיעורים מיוחדים ─────────────────────────────

const MAXIMUM_LESSON_TEXT_LENGTH = 40;

function lessonNameKey_(name) {
  return normalizeId_(name).replace(/\s+/g, ' ').toLowerCase();
}

function cleanLessonText_(value, fieldLabel, required) {
  const text = normalizeId_(value).replace(/\s+/g, ' ');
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
function readLessonCatalog_(scheduledLessonRows) {
  const byKey = new Map();
  readTable_(SHEET_NAMES.lessonCatalog).concat(scheduledLessonRows).forEach(row => {
    const name = normalizeId_(row.LessonName).replace(/\s+/g, ' ');
    if (name !== '' && !byKey.has(lessonNameKey_(name))) {
      byKey.set(lessonNameKey_(name), { lessonName: name, teacherName: normalizeId_(row.TeacherName), room: normalizeId_(row.Room) });
    }
  });
  return Array.from(byKey.values()).sort((first, second) => first.lessonName.localeCompare(second.lessonName, 'he'));
}

function readScheduledLessonRows_() {
  return readTable_(SHEET_NAMES.specialLessons).filter(row => normalizeId_(row.SpecialLessonId) !== '');
}

function addCatalogLesson_(teacher, lessonName, teacherName, room) {
  const cleanName = cleanLessonText_(lessonName, 'שם לשיעור', true);
  const cleanTeacher = cleanLessonText_(teacherName, 'שם המורה', false);
  const cleanRoom = cleanLessonText_(room, 'שם החדר', false);
  return withScriptLock_(() => {
    const exists = readLessonCatalog_(readScheduledLessonRows_()).some(entry => lessonNameKey_(entry.lessonName) === lessonNameKey_(cleanName));
    if (exists) {
      throw new Error('כבר יש שיעור מיוחד בשם "' + cleanName + '".');
    }
    appendRecord_(SHEET_NAMES.lessonCatalog, { LessonName: cleanName, TeacherName: cleanTeacher, Room: cleanRoom });
    writeActivityLog_(teacher.username, 'הוספת שיעור מיוחד', cleanName);
    return buildClientData_(teacher);
  });
}

/** מוחק שיעור מהרשימה, ואיתו את כל השעות שבהן הוא מתקיים ואת השיבוצים אליו. */
function removeCatalogLesson_(teacher, lessonName) {
  const key = lessonNameKey_(lessonName);
  return withScriptLock_(() => {
    const catalogRows = readTable_(SHEET_NAMES.lessonCatalog);
    const scheduledRows = readScheduledLessonRows_();
    const removedLessonIds = new Set(scheduledRows
      .filter(row => lessonNameKey_(row.LessonName) === key)
      .map(row => normalizeId_(row.SpecialLessonId)));
    const inCatalog = catalogRows.some(row => lessonNameKey_(row.LessonName) === key);
    if (!inCatalog && removedLessonIds.size === 0) {
      throw new Error('השיעור לא נמצא. ייתכן שהוא כבר נמחק.');
    }
    if (removedLessonIds.size > 0) {
      replaceTableRows_(SHEET_NAMES.assignments,
        readTable_(SHEET_NAMES.assignments).filter(row => !removedLessonIds.has(normalizeId_(row.SpecialLessonId))));
      replaceTableRows_(SHEET_NAMES.specialLessons,
        scheduledRows.filter(row => !removedLessonIds.has(normalizeId_(row.SpecialLessonId))));
    }
    if (inCatalog) {
      replaceTableRows_(SHEET_NAMES.lessonCatalog, catalogRows.filter(row => lessonNameKey_(row.LessonName) !== key));
    }
    writeActivityLog_(teacher.username, 'מחיקת שיעור מיוחד', normalizeId_(lessonName));
    return buildClientData_(teacher);
  });
}

/** שם שיעור מהרשימה בשעה מסוימת (לכל הכיתות). */
function addLessonToTimeSlot_(teacher, lessonName, timeSlotId) {
  const key = lessonNameKey_(lessonName);
  const normalizedTimeSlotId = normalizeId_(timeSlotId);
  return withScriptLock_(() => {
    const timeSlotKnown = readTable_(SHEET_NAMES.timeSlots).some(row => normalizeId_(row.TimeSlotId) === normalizedTimeSlotId);
    if (!timeSlotKnown) {
      throw new Error('משבצת זמן לא מוכרת: ' + normalizedTimeSlotId);
    }
    assertTimeSlotNotLocked_(normalizedTimeSlotId);
    const scheduledRows = readScheduledLessonRows_();
    const catalogEntry = readLessonCatalog_(scheduledRows).find(entry => lessonNameKey_(entry.lessonName) === key);
    if (!catalogEntry) {
      throw new Error('השיעור לא נמצא ברשימת השיעורים המיוחדים.');
    }
    const alreadyThere = scheduledRows.some(row =>
      lessonNameKey_(row.LessonName) === key && normalizeId_(row.TimeSlotId) === normalizedTimeSlotId);
    if (alreadyThere) {
      throw new Error('"' + catalogEntry.lessonName + '" כבר מתקיים בשעה הזו.');
    }
    const existingIds = new Set(scheduledRows.map(row => normalizeId_(row.SpecialLessonId)));
    let lessonId;
    do {
      lessonId = 'L' + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    } while (existingIds.has(lessonId));
    appendRecord_(SHEET_NAMES.specialLessons, {
      SpecialLessonId: lessonId, LessonName: catalogEntry.lessonName, TimeSlotId: normalizedTimeSlotId,
      TeacherName: catalogEntry.teacherName, Room: catalogEntry.room
    });
    writeActivityLog_(teacher.username, 'הוספת שיעור לשעה', catalogEntry.lessonName + ' · ' + describeTimeSlot_(normalizedTimeSlotId));
    return buildClientData_(teacher);
  });
}

/** מוריד שיעור משעה אחת. התלמידים שהיו משובצים אליו חוזרים לשיעור הרגיל. */
function removeLessonFromTimeSlot_(teacher, specialLessonId) {
  const normalizedLessonId = normalizeId_(specialLessonId);
  return withScriptLock_(() => {
    const scheduledRows = readScheduledLessonRows_();
    if (!scheduledRows.some(row => normalizeId_(row.SpecialLessonId) === normalizedLessonId)) {
      throw new Error('השיעור כבר לא נמצא בשעה הזו.');
    }
    replaceTableRows_(SHEET_NAMES.assignments,
      readTable_(SHEET_NAMES.assignments).filter(row => normalizeId_(row.SpecialLessonId) !== normalizedLessonId));
    replaceTableRows_(SHEET_NAMES.specialLessons,
      scheduledRows.filter(row => normalizeId_(row.SpecialLessonId) !== normalizedLessonId));
    const removedLesson = scheduledRows.find(row => normalizeId_(row.SpecialLessonId) === normalizedLessonId);
    writeActivityLog_(teacher.username, 'הסרת שיעור משעה', normalizeId_(removedLesson.LessonName) + ' · ' + describeTimeSlot_(removedLesson.TimeSlotId));
    return buildClientData_(teacher);
  });
}

const MAXIMUM_SUBJECT_LENGTH = 40;

/**
 * מחזיר הודעת שגיאה אם ביום כלשהו יש שעה ריקה בין שני שיעורים, אחרת מחרוזת ריקה.
 * filledTimeSlotIds: קבוצת המשבצות שיש בהן שיעור. timeSlots: כל משבצות הזמן.
 */
function findScheduleGap_(filledTimeSlotIds, timeSlots) {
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
function saveClassSchedule_(teacher, classId, entries) {
  const normalizedClassId = normalizeId_(classId);
  if (!Array.isArray(entries)) {
    throw new Error('המערכת שנשלחה לא תקינה.');
  }

  return withScriptLock_(() => {
    const classRecord = readTable_(SHEET_NAMES.classes).find(row => normalizeId_(row.ClassId) === normalizedClassId);
    if (!classRecord) {
      throw new Error('הכיתה לא נמצאה. ייתכן שהיא הוסרה.');
    }
    const timeSlots = readTable_(SHEET_NAMES.timeSlots)
      .filter(row => normalizeId_(row.TimeSlotId) !== '')
      .map(row => ({ timeSlotId: normalizeId_(row.TimeSlotId), dayName: normalizeId_(row.DayName), periodNumber: Number(row.PeriodNumber) }));
    const knownTimeSlotIds = new Set(timeSlots.map(timeSlot => timeSlot.timeSlotId));

    const newRecords = [];
    const filledTimeSlotIds = new Set();
    entries.forEach(entry => {
      const timeSlotId = normalizeId_(entry && entry.timeSlotId);
      const subject = normalizeId_(entry && entry.subject).replace(/\s+/g, ' ');
      const teacherName = normalizeId_(entry && entry.teacherName).replace(/\s+/g, ' ');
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

    const gapMessage = findScheduleGap_(filledTimeSlotIds, timeSlots);
    if (gapMessage !== '') {
      throw new Error(gapMessage);
    }

    // כותבים את הלשונית מחדש בבת אחת: שורות של כיתות אחרות נשארות, שורות הכיתה הזו מוחלפות
    const headers = SHEET_HEADERS[SHEET_NAMES.classSchedule];
    const sheet = getExistingSheet_(SHEET_NAMES.classSchedule);
    const keptRows = readTable_(SHEET_NAMES.classSchedule)
      .filter(row => normalizeId_(row.ClassId) !== normalizedClassId && normalizeId_(row.ClassId) !== '')
      .map(row => headers.map(header => sanitizeCellValue_(row[header] === undefined ? '' : row[header])));
    const newRows = newRecords.map(record => headers.map(header => sanitizeCellValue_(record[header])));
    const allRows = keptRows.concat(newRows);
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, headers.length).clearContent();
    }
    if (allRows.length > 0) {
      sheet.getRange(2, 1, allRows.length, headers.length).setValues(allRows);
    }
    noteTableWrite_(SHEET_NAMES.classSchedule);
    writeActivityLog_(teacher.username, 'שמירת מערכת שעות', normalizeId_(classRecord.ClassName) + ' · ' + newRecords.length + ' שיעורים');
    return buildClientData_(teacher);
  });
}

// ───────────────────────────── נתוני דוגמה ─────────────────────────────

function addSampleData() {
  assertRunFromSpreadsheetMenu_();
  addSampleData_();
}

function addSampleData_() {
  if (readTable_(SHEET_NAMES.classes).length > 0) {
    showMessage_('כבר יש כיתות בגיליון, לכן נתוני הדוגמה לא נוספו.');
    return;
  }

  appendRecords_(SHEET_NAMES.classes, [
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
        AddedAt: currentDateTimeText_()
      });
    });
  });
  appendRecords_(SHEET_NAMES.students, studentRecords);

  const subjects = ['מתמטיקה', 'אנגלית', 'עברית', 'מדעים', 'היסטוריה', 'תנ״ך', 'חינוך גופני', 'גאוגרפיה'];
  const scheduleRecords = [];
  Object.keys(sampleStudentNames).forEach((classId, classIndex) => {
    DAY_NAMES.forEach((dayName, dayIndex) => {
      const periodsThisDay = dayName === 'שישי' ? 4 : 6;
      for (let periodNumber = 1; periodNumber <= periodsThisDay; periodNumber++) {
        scheduleRecords.push({
          ClassId: classId,
          TimeSlotId: buildTimeSlotId_(dayIndex + 1, periodNumber),
          Subject: subjects[(dayIndex + periodNumber + classIndex) % subjects.length],
          TeacherName: ''
        });
      }
    });
  });
  appendRecords_(SHEET_NAMES.classSchedule, scheduleRecords);

  appendRecords_(SHEET_NAMES.specialLessons, [
    { SpecialLessonId: 'L1', LessonName: 'רובוטיקה', TimeSlotId: buildTimeSlotId_(1, 3), TeacherName: 'דני', Room: 'מעבדה' },
    { SpecialLessonId: 'L2', LessonName: 'אמנות', TimeSlotId: buildTimeSlotId_(1, 3), TeacherName: 'רונית', Room: 'חדר אמנות' },
    { SpecialLessonId: 'L3', LessonName: 'מקהלה', TimeSlotId: buildTimeSlotId_(3, 5), TeacherName: 'מיכל', Room: 'אולם' },
    { SpecialLessonId: 'L4', LessonName: 'שחמט', TimeSlotId: buildTimeSlotId_(5, 4), TeacherName: 'אבי', Room: 'ספרייה' }
  ]);

  showMessage_('נתוני הדוגמה נוספו.');
}

/**
 * מוחק את כל הכיתות, התלמידים, המערכות, השיעורים המיוחדים והשיבוצים, ומוסיף מחדש נתוני דוגמה של כיתה אחת.
 * מורים והגדרות נשארים. שואל לפני שמוחק.
 */
function resetToSampleData() {
  const ui = assertRunFromSpreadsheetMenu_();
  const answer = ui.alert(
    'איפוס לנתוני דוגמה',
    'כל הכיתות, התלמידים, המערכות, השיעורים המיוחדים והשיבוצים יימחקו, ובמקומם תיווצר כיתה אחת לדוגמה: כיתת שיבולת.\nהמורים והסיסמאות נשארים.\n\nלהמשיך?',
    ui.ButtonSet.YES_NO
  );
  if (answer !== ui.Button.YES) {
    return;
  }
  withScriptLock_(() => {
    [SHEET_NAMES.classes, SHEET_NAMES.students, SHEET_NAMES.classSchedule, SHEET_NAMES.specialLessons, SHEET_NAMES.assignments, SHEET_NAMES.lessonCatalog]
      .forEach(sheetName => {
        const sheet = getExistingSheet_(sheetName);
        const lastRow = sheet.getLastRow();
        if (lastRow > 1) {
          sheet.getRange(2, 1, lastRow - 1, SHEET_HEADERS[sheetName].length).clearContent();
        }
        noteTableWrite_(sheetName);
      });
    addSampleData_();
  });
}

