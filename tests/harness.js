// A mock of the Apps Script services, enough to run server/Code.gs in Node.
// Each call to createEnvironment() gives a fresh spreadsheet, cache, properties and mailbox.
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const CODE_PATH = process.env.CODE_PATH || path.join(__dirname, '..', 'server', 'Code.gs');

function createEnvironment(options) {
  const settings = options || {};
  const sheets = {};
  let sheetReads = 0;
  function makeSheet(name) {
    const rows = [];
    return {
      rows,
      getName: () => name,
      getDataRange() { sheetReads++; return { getValues: () => (rows.length ? rows.map(row => row.slice()) : [[]]) }; },
      appendRow(values) { rows.push(values.slice()); },
      deleteRow(rowNumber) { rows.splice(rowNumber - 1, 1); },
      getLastRow() { return rows.length; },
      getLastColumn() { return rows.reduce((max, row) => Math.max(max, row.length), 0); },
      getMaxRows() { return Math.max(rows.length, 1000); },
      getRange(row, column, rowCount, columnCount) {
        return {
          getValues() {
            const result = [];
            for (let r = 0; r < (rowCount || 1); r++) {
              const sourceRow = rows[row - 1 + r] || [];
              const values = [];
              for (let c = 0; c < (columnCount || 1); c++) { values.push(sourceRow[column - 1 + c] === undefined ? '' : sourceRow[column - 1 + c]); }
              result.push(values);
            }
            return result;
          },
          setValues(values) { values.forEach((value, i) => { rows[row - 1 + i] = rows[row - 1 + i] || []; value.forEach((x, j) => { rows[row - 1 + i][column - 1 + j] = x; }); }); return this; },
          setValue(x) { rows[row - 1] = rows[row - 1] || []; rows[row - 1][column - 1] = x; return this; },
          clearContent() { for (let i = 0; i < rowCount; i++) { const r = rows[row - 1 + i]; if (r) for (let j = 0; j < columnCount; j++) r[column - 1 + j] = ''; } return this; },
          setFontWeight() { return this; }, setNumberFormat() { return this; }
        };
      },
      setFrozenRows() {}
    };
  }
  const spreadsheet = {
    getSheetByName: name => sheets[name] || null,
    insertSheet: name => (sheets[name] = makeSheet(name)),
    getSpreadsheetTimeZone: () => 'Asia/Jerusalem'
  };

  const clock = { now: Date.UTC(2026, 11, 27, 8, 0, 0) };
  const cacheEntries = new Map(); // key -> {value, expiresAt}
  const useTableCache = Boolean(settings.tableCache);
  const cacheGet = key => { const entry = cacheEntries.get(key); if (!entry) return null; if (entry.expiresAt <= clock.now) { cacheEntries.delete(key); return null; } return entry.value; };
  const cachePut = (key, value, seconds) => {
    if (!useTableCache && key.startsWith('table_')) return;
    if (String(value).length > 100000) throw new Error('Argument too large: value');
    cacheEntries.set(key, { value: String(value), expiresAt: clock.now + Math.min(seconds || 600, 21600) * 1000 });
  };
  const scriptCache = {
    get: cacheGet,
    put: cachePut,
    remove: key => cacheEntries.delete(key),
    getAll: keys => Object.fromEntries(keys.map(key => [key, cacheGet(key)]).filter(([, value]) => value !== null)),
    putAll: (values, seconds) => Object.entries(values).forEach(([key, value]) => cachePut(key, value, seconds))
  };
  const properties = new Map();
  const sentMail = [];
  const consoleErrors = [];
  const menuContext = { active: false, email: '', promptAnswers: [], alerts: [] };

  const globals = {
    SpreadsheetApp: {
      getActiveSpreadsheet: () => spreadsheet,
      flush() {},
      getUi() {
        if (!menuContext.active) throw new Error('Cannot call SpreadsheetApp.getUi() from this context.');
        return {
          ButtonSet: { OK: 'OK', OK_CANCEL: 'OK_CANCEL', YES_NO: 'YES_NO' },
          Button: { OK: 'OK', CANCEL: 'CANCEL', YES: 'YES', NO: 'NO' },
          prompt(title, text) {
            const answer = menuContext.promptAnswers.shift();
            return { getSelectedButton: () => (answer === null || answer === undefined ? 'CANCEL' : 'OK'), getResponseText: () => answer || '' };
          },
          alert(...args) { menuContext.alerts.push(args.filter(a => typeof a === 'string').join(' | ')); return 'YES'; },
          createMenu() { const menu = { addItem: () => menu, addSeparator: () => menu, addToUi() {} }; return menu; }
        };
      }
    },
    Session: { getActiveUser: () => ({ getEmail: () => (menuContext.active ? menuContext.email : '') }) },
    CacheService: { getScriptCache: () => scriptCache },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: key => (properties.has(key) ? properties.get(key) : null),
      setProperty(key, value) { properties.set(key, String(value)); return this; },
      deleteProperty(key) { properties.delete(key); return this; },
      getProperties: () => Object.fromEntries(properties)
    }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) },
    MailApp: { sendEmail(message) { sentMail.push(message); }, getRemainingDailyQuota: () => 100 },
    Logger: { log() {} },
    Utilities: {
      getUuid: () => crypto.randomUUID(),
      DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (algorithm, text) => [...crypto.createHash('sha256').update(text, 'utf8').digest()].map(b => (b > 127 ? b - 256 : b)),
      formatDate: (date, zone, pattern) => new Date(date).toISOString().replace('T', ' ').slice(0, 19)
    },
    ContentService: { MimeType: { JSON: 'json', TEXT: 'text' }, createTextOutput: text => ({ text, mimeType: null, setMimeType(type) { this.mimeType = type; return this; } }) },
    HtmlService: new Proxy({}, { get() { throw new Error('HtmlService must not be used'); } }),
    console: { log() {}, warn() {}, error: message => consoleErrors.push(String(message)) }
  };

  const source = fs.readFileSync(CODE_PATH, 'utf8');
  // Every top-level function name, so tests can try calling each one "from outside".
  const topLevelFunctionNames = [...source.matchAll(/^function ([A-Za-z0-9_]+)\(/gm)].map(match => match[1]);
  const exported = topLevelFunctionNames.map(name => JSON.stringify(name) + ': ' + name).join(', ');
  const factory = new Function(...Object.keys(globals), 'Date',
    source + '\n;return { functions: {' + exported + '}, resetRequest: () => { for (const k in tableValuesInThisRequest) delete tableValuesInThisRequest[k]; tablesChangedInThisRequest.clear(); } };');

  // A Date whose "now" is the fake clock, so timeouts can be tested without waiting.
  const RealDate = Date;
  function FakeDate(...args) { if (!(this instanceof FakeDate)) return new RealDate(clock.now).toString(); return args.length ? new RealDate(...args) : new RealDate(clock.now); }
  FakeDate.now = () => clock.now;
  FakeDate.UTC = RealDate.UTC; FakeDate.parse = RealDate.parse; FakeDate.prototype = RealDate.prototype;
  Object.defineProperty(FakeDate, Symbol.hasInstance, { value: instance => instance instanceof RealDate });

  const loaded = factory(...Object.values(globals), FakeDate);
  const functions = loaded.functions;

  function post(action, ...args) {
    loaded.resetRequest();
    const output = functions.doPost({ postData: { contents: JSON.stringify({ action, args }) } });
    return JSON.parse(output.text);
  }
  function postRaw(contents) {
    loaded.resetRequest();
    return JSON.parse(functions.doPost({ postData: { contents } }).text);
  }

  /** Runs a menu function as if clicked in the spreadsheet by a signed-in Google user. */
  function runFromMenu(functionName, promptAnswers) {
    menuContext.active = true;
    menuContext.email = 'owner@example.org';
    menuContext.promptAnswers = (promptAnswers || []).slice();
    menuContext.alerts = [];
    loaded.resetRequest();
    try {
      functions[functionName]();
      return menuContext.alerts.slice();
    } finally {
      menuContext.active = false;
      menuContext.email = '';
    }
  }

  function lastCodeFor(email) {
    for (let i = sentMail.length - 1; i >= 0; i--) {
      if (sentMail[i].to === email) { const match = sentMail[i].body.match(/(\d{6})/); return match ? match[1] : null; }
    }
    return null;
  }

  /** Full login: password, code from the mailbox, and a new password if asked. Returns the final result. */
  function fullLogin(username, password, email, newPassword) {
    const first = post('login', username, password);
    if (!first.ok) return first;
    const second = post('verifyLoginCode', first.data.loginToken, lastCodeFor(email));
    if (!second.ok || second.data.step !== 'changePassword') return second;
    return post('completePasswordChange', second.data.passwordChangeToken, newPassword || 'a-new-long-password-1');
  }

  /** Creates the first admin through the spreadsheet menu and logs in. Returns {token, password}. */
  function bootstrapAdministrator(username, email) {
    runFromMenu('setupSpreadsheet');
    const alerts = runFromMenu('createOrResetAdministrator', [username || 'admin', 'מנהלת בדיקה', email || 'admin@example.org']);
    const temporaryPassword = (alerts.join('\n').match(/סיסמה זמנית: (\S+)/) || [])[1];
    const finalPassword = 'manager secret phrase 1';
    const result = fullLogin(username || 'admin', temporaryPassword, email || 'admin@example.org', finalPassword);
    if (!result.ok) throw new Error('bootstrap login failed: ' + result.error);
    return { token: result.data.sessionToken, password: finalPassword, temporaryPassword, data: result.data.data };
  }

  /** Admin creates a user; that user logs in fully. Returns {token, password}. */
  function createAndLogin(adminToken, username, role, email) {
    const created = post('createUser', adminToken, { username, fullName: 'משתמש ' + username, email, role });
    if (!created.ok) throw new Error('createUser failed: ' + created.error);
    const finalPassword = 'long secret phrase ' + username.length + 'x' + username.charCodeAt(0);
    const result = fullLogin(username, created.data.temporaryPassword, email, finalPassword);
    if (!result.ok) throw new Error('login failed: ' + result.error);
    return { token: result.data.sessionToken, password: finalPassword, data: result.data.data };
  }

  return {
    functions, topLevelFunctionNames, post, postRaw, runFromMenu, fullLogin, lastCodeFor, bootstrapAdministrator, createAndLogin,
    sheets, properties, sentMail, consoleErrors, clock, cacheEntries, menuContext,
    advanceMinutes: minutes => { clock.now += minutes * 60 * 1000; },
    sheetReadCount: () => sheetReads
  };
}

module.exports = { createEnvironment };
