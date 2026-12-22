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
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --color-background: #f4f2fb;
      --color-surface: #ffffff;
      --color-border: #e6e2f3;
      --color-text: #1e1b3a;
      --color-muted: #6e6a8a;
      --color-primary: #5b47e0;
      --color-primary-dark: #4532c4;
      --color-primary-soft: #eeebff;
      --color-accent: #ff8a4c;
      --color-special: #fff6e5;
      --color-special-border: #f5b748;
      --color-danger: #d93a4a;
      --color-danger-soft: #fdecee;
      --color-success: #15996b;
      --color-success-soft: #e3f7ef;
      --color-disabled: #f1eff8;
      --color-option: #ff9d5c;
      --color-option-soft: #fff4ec;
      --color-option-text: #c4561a;
      --shadow-card: 0 1px 2px rgba(30, 27, 58, 0.04), 0 8px 24px rgba(30, 27, 58, 0.06);
      --shadow-raised: 0 10px 30px rgba(91, 71, 224, 0.18);
      --radius: 16px;
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    body {
      margin: 0;
      font-family: "Rubik", "Segoe UI", Arial, sans-serif;
      background:
        radial-gradient(1200px 500px at 100% -10%, #e7e1ff 0%, transparent 60%),
        radial-gradient(900px 400px at -10% 0%, #ffe9dc 0%, transparent 55%),
        var(--color-background);
      background-attachment: fixed;
      color: var(--color-text);
      font-size: 15px;
      line-height: 1.5;
      text-align: right;
      min-height: 100vh;
    }
    h1 { font-size: 26px; margin: 0 0 6px; font-weight: 700; letter-spacing: -0.3px; }
    h2 { font-size: 20px; margin: 0 0 12px; font-weight: 600; }
    h3 { font-size: 15px; margin: 18px 0 8px; font-weight: 600; color: var(--color-muted); }
    button, select, input {
      font: inherit;
      border-radius: 10px;
      border: 1.5px solid var(--color-border);
      padding: 9px 14px;
      transition: background 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.1s, color 0.15s;
    }
    button {
      background: var(--color-primary);
      border-color: var(--color-primary);
      color: #ffffff;
      cursor: pointer;
      font-weight: 500;
    }
    button:hover:not(:disabled) { background: var(--color-primary-dark); border-color: var(--color-primary-dark); }
    button:active:not(:disabled) { transform: translateY(1px); }
    button:disabled { opacity: 0.45; cursor: not-allowed; }
    button.secondary { background: var(--color-surface); color: var(--color-text); border-color: var(--color-border); }
    button.secondary:hover:not(:disabled) { background: var(--color-primary-soft); border-color: #d6cffc; }
    button.danger { background: transparent; color: var(--color-danger); border-color: transparent; padding: 4px 10px; font-size: 13px; }
    button.danger:hover:not(:disabled) { background: var(--color-danger-soft); border-color: var(--color-danger-soft); }
    button.small { padding: 5px 14px; font-size: 13px; border-radius: 999px; }
    select, input { background: var(--color-surface); color: var(--color-text); }
    select:focus, input:focus, button:focus-visible { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 4px rgba(91, 71, 224, 0.15); }
    label { display: block; margin-bottom: 14px; font-size: 13px; font-weight: 500; color: var(--color-muted); }
    label > input, label > select { display: block; width: 100%; margin-top: 6px; font-size: 15px; font-weight: 400; color: var(--color-text); }

    .card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 22px; box-shadow: var(--shadow-card); }

    /* ── כניסה ── */
    .login-card { max-width: 400px; margin: 9vh auto 40px; padding: 34px 32px 26px; text-align: center; }
    .login-card form { text-align: right; margin-top: 22px; }
    .login-card button[type=submit] { width: 100%; padding: 12px; font-size: 16px; box-shadow: var(--shadow-raised); }
    .login-logo {
      width: 68px; height: 68px; margin: 0 auto 16px; border-radius: 20px;
      display: flex; align-items: center; justify-content: center;
      background: linear-gradient(135deg, #7a5cff, #5b47e0 55%, #ff8a4c);
      box-shadow: var(--shadow-raised); color: #fff;
    }
    .login-subtitle { color: var(--color-muted); margin: 0; }
    .error { color: var(--color-danger); min-height: 20px; margin: 10px 0 0; font-size: 14px; text-align: center; }

    /* ── סרגל עליון ── */
    .top-bar {
      display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
      background: linear-gradient(110deg, #4a36d1 0%, #6a4df0 55%, #8a5cf5 100%);
      color: #ffffff; padding: 14px 24px;
      box-shadow: 0 4px 20px rgba(74, 54, 209, 0.25);
    }
    .top-bar .brand { display: flex; align-items: center; gap: 10px; }
    .top-bar .brand-icon { width: 36px; height: 36px; border-radius: 11px; background: rgba(255,255,255,0.18); display: flex; align-items: center; justify-content: center; }
    .top-bar .title { font-weight: 700; font-size: 18px; }
    .top-bar .spacer { flex: 1; }
    .top-bar .teacher-name { display: flex; align-items: center; gap: 8px; color: rgba(255,255,255,0.92); font-weight: 500; }
    .top-bar .teacher-name::before {
      content: attr(data-initial); width: 30px; height: 30px; border-radius: 50%;
      background: var(--color-accent); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600;
    }
    .top-bar .teacher-name:empty::before { display: none; }
    .top-bar button.secondary { background: rgba(255,255,255,0.14); border-color: rgba(255,255,255,0.25); color: #fff; }
    .top-bar button.secondary:hover:not(:disabled) { background: rgba(255,255,255,0.26); border-color: rgba(255,255,255,0.4); }

    .banner { background: #fff1e8; color: #b4501b; padding: 10px 24px; border-bottom: 1px solid #ffd9c2; font-weight: 500; }

    /* ── לשוניות ── */
    .tabs { display: flex; gap: 6px; padding: 18px 24px 0; flex-wrap: wrap; }
    .tabs button {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(255,255,255,0.6); color: var(--color-muted); border: 1px solid var(--color-border);
      border-radius: 999px; padding: 8px 16px; font-weight: 500;
    }
    .tabs button svg { width: 17px; height: 17px; }
    .tabs button:hover:not(:disabled) { background: var(--color-surface); color: var(--color-text); border-color: #d6cffc; }
    .tabs button.active, .tabs button.active:hover { background: var(--color-primary); border-color: var(--color-primary); color: #fff; box-shadow: var(--shadow-raised); }

    main { padding: 20px 24px 48px; max-width: 1280px; }
    .status { margin: 14px 24px 0; padding: 11px 16px; border-radius: 12px; font-weight: 500; box-shadow: var(--shadow-card); animation: slideIn 0.25s ease-out; }
    .status.success { background: var(--color-success-soft); color: var(--color-success); }
    .status.error { background: var(--color-danger-soft); color: var(--color-danger); }
    @keyframes slideIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
    .tab-panel { animation: fadeIn 0.2s ease-out; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

    .toolbar { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; margin-bottom: 18px; }
    .toolbar label { margin: 0; min-width: 200px; }
    .columns { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: start; }
    @media (max-width: 800px) { .columns { grid-template-columns: 1fr; } }

    /* ── רשימות ── */
    .list { list-style: none; margin: 0; padding: 0; }
    .list li { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 8px; border-radius: 10px; }
    .list li + li { border-top: 1px solid var(--color-disabled); }
    .list li:hover { background: #faf9ff; }
    .list .student { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .avatar {
      flex: none; width: 32px; height: 32px; border-radius: 50%;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 13px; font-weight: 600; color: #fff;
      background: hsl(var(--hue, 250), 55%, 46%);
    }
    .list .secondary-text, .secondary-text { color: var(--color-muted); font-size: 13px; }
    .list li.unavailable { color: var(--color-muted); }
    .list li.unavailable .avatar { filter: grayscale(1); opacity: 0.5; }
    .badge { font-size: 12px; padding: 3px 10px; border-radius: 999px; background: var(--color-disabled); color: var(--color-muted); white-space: nowrap; font-weight: 500; }
    .badge.here { background: var(--color-success-soft); color: var(--color-success); }
    .empty { color: var(--color-muted); padding: 18px 8px; text-align: center; }
    .summary { color: var(--color-muted); margin: 0 0 16px; display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 999px; background: var(--color-disabled); font-size: 13px; }
    .chip.count { background: var(--color-primary-soft); color: var(--color-primary); font-weight: 600; }
    .lesson-title { display: flex; align-items: center; gap: 10px; }
    .lesson-dot { width: 14px; height: 14px; border-radius: 50%; background: hsl(var(--hue, 40), 80%, 58%); box-shadow: 0 0 0 4px hsla(var(--hue, 40), 80%, 58%, 0.2); }

    /* ── טבלת מערכת ── */
    .timetable-wrapper { overflow-x: auto; background: var(--color-surface); border-radius: var(--radius); box-shadow: var(--shadow-card); border: 1px solid var(--color-border); }
    table.timetable { border-collapse: separate; border-spacing: 0; width: 100%; min-width: 680px; table-layout: fixed; }
    table.timetable th, table.timetable td { border-bottom: 1px solid var(--color-disabled); border-left: 1px solid var(--color-disabled); padding: 8px; vertical-align: top; font-size: 13px; }
    table.timetable tr > :last-child { border-left: none; }
    table.timetable tbody tr:last-child > * { border-bottom: none; }
    table.timetable thead th { background: #f8f7fd; font-weight: 600; text-align: center; padding: 12px 8px; color: var(--color-text); }
    table.timetable th.period-header { width: 78px; background: #f8f7fd; text-align: center; font-weight: 600; }
    table.timetable td.no-slot { background: repeating-linear-gradient(45deg, #fbfaff, #fbfaff 6px, #f5f3fc 6px, #f5f3fc 12px); }
    .period-time { display: block; font-weight: 400; color: var(--color-muted); font-size: 11px; }
    .regular-lesson { color: var(--color-text); padding: 2px 0; }
    .regular-lesson.replaced { text-decoration: line-through; color: var(--color-muted); font-size: 12px; }
    .special-lesson {
      background: hsl(var(--hue, 40), 90%, 96%); border: 1px solid hsl(var(--hue, 40), 70%, 80%);
      border-right: 4px solid hsl(var(--hue, 40), 75%, 55%);
      border-radius: 8px; padding: 6px 8px; margin-top: 4px;
    }
    .special-lesson strong { display: block; }
    .special-lesson .actions { margin-top: 4px; }
    .cell-select { width: 100%; margin-top: 4px; font-size: 12px; padding: 4px 6px; border-style: dashed; color: var(--color-primary); background: #fbfaff; border-radius: 8px; cursor: pointer; }
    .special-count { display: inline-block; margin-top: 4px; font-size: 12px; color: #a35a00; background: #fff3dd; padding: 2px 8px; border-radius: 999px; cursor: help; }


    /* ── מערכת שעות של תלמיד ── */
    .picker-toolbar .student-picker { min-width: 220px; }
    .step-buttons { display: flex; gap: 6px; }
    .icon-button { width: 40px; height: 40px; padding: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 16px; }
    .timetable-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; }
    .timetable-heading h2 { display: flex; align-items: center; gap: 10px; margin: 0; }
    .timetable-heading .avatar { width: 36px; height: 36px; font-size: 14px; }
    .heading-class { font-size: 15px; font-weight: 400; }
    .legend { display: flex; gap: 18px; flex-wrap: wrap; margin-bottom: 12px; font-size: 13px; color: var(--color-muted); }
    .legend-item { display: inline-flex; align-items: center; gap: 7px; }
    .legend-swatch { width: 22px; height: 16px; border-radius: 5px; background: var(--color-surface); }
    .legend-swatch.options { border: 2px solid var(--color-option); background: var(--color-option-soft); }
    .legend-swatch.chosen { background: linear-gradient(90deg, hsl(200, 85%, 92%), hsl(330, 85%, 93%)); border: 1px solid #d5cfe8; border-right: 4px solid #8a7bd8; }

    table.timetable td.slot-cell { padding: 4px; }
    .slot {
      height: 100%; min-height: 58px; border-radius: 10px; padding: 7px 9px;
      border: 2px solid transparent; display: flex; flex-direction: column; gap: 1px;
      transition: border-color 0.15s, background 0.15s, box-shadow 0.15s, transform 0.1s;
    }
    .slot-title { font-weight: 600; font-size: 13px; }
    .slot-title.regular { font-weight: 500; }
    .slot-detail { font-size: 12px; color: var(--color-muted); }
    .slot-free { font-size: 12px; color: #b0abc8; }
    .slot-hint { margin-top: auto; padding-top: 4px; font-size: 11px; font-weight: 600; color: var(--color-option-text); }
    .slot-replaced { margin-top: auto; padding-top: 3px; font-size: 11px; color: var(--color-muted); text-decoration: line-through; }
    .slot.has-options { border-color: var(--color-option); background: var(--color-option-soft); }
    .slot.is-special {
      background: hsl(var(--hue, 40), 85%, 94%);
      border: 1px solid hsl(var(--hue, 40), 60%, 78%);
      border-right: 5px solid hsl(var(--hue, 40), 65%, 45%);
      padding: 8px 9px 8px 10px;
    }
    .slot.is-special .slot-title { color: hsl(var(--hue, 40), 60%, 25%); }
    .slot.clickable { cursor: pointer; }
    @media (hover: hover) {
      .slot.clickable:hover { box-shadow: 0 4px 14px rgba(30, 27, 58, 0.12); transform: translateY(-1px); }
      .slot.has-options.clickable:hover { background: #ffe8d6; }
      .picker-option:hover:not(:disabled) { background: hsl(var(--hue, 250), 80%, 97%); border-color: hsl(var(--hue, 250), 60%, 75%); }
    }
    .slot.clickable:focus-visible { outline: none; box-shadow: 0 0 0 4px rgba(91, 71, 224, 0.25); }
    .slot.picker-open { box-shadow: 0 0 0 3px var(--color-primary); }

    .picker-backdrop { position: fixed; inset: 0; z-index: 20; background: transparent; }
    .slot-picker {
      position: fixed; z-index: 21; width: 320px; max-height: min(460px, 80vh); overflow-y: auto;
      background: var(--color-surface); border-radius: 16px; border: 1px solid var(--color-border);
      box-shadow: 0 18px 50px rgba(30, 27, 58, 0.22); padding: 12px; animation: popIn 0.15s ease-out;
    }
    @keyframes popIn { from { opacity: 0; transform: scale(0.97); } to { opacity: 1; transform: none; } }
    .picker-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 4px 4px 10px; }
    .picker-header > div { display: flex; flex-direction: column; }
    .picker-header .icon-button { width: 32px; height: 32px; font-size: 13px; }
    .picker-options { display: flex; flex-direction: column; gap: 6px; }
    .picker-divider { font-size: 12px; font-weight: 600; color: var(--color-muted); padding: 8px 4px 2px; }
    .picker-option {
      display: flex; align-items: center; gap: 10px; width: 100%; text-align: right;
      background: var(--color-surface); color: var(--color-text); border: 1.5px solid var(--color-border);
      border-radius: 12px; padding: 10px 12px; font-weight: 400;
    }
    .picker-option.current { background: hsl(var(--hue, 250), 85%, 95%); border-color: hsl(var(--hue, 250), 60%, 55%); }
    .picker-option.regular-option { --hue: 250; }
    .picker-dot { flex: none; width: 12px; height: 12px; border-radius: 50%; background: hsl(var(--hue, 250), 65%, 50%); }
    .picker-option.regular-option .picker-dot { background: #c9c4dd; }
    .picker-text { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .picker-check { flex: none; width: 18px; font-weight: 700; color: hsl(var(--hue, 250), 60%, 40%); }

    @media (max-width: 600px) {
      .picker-backdrop { background: rgba(30, 27, 58, 0.35); }
      .slot-picker { left: 0 !important; right: 0; bottom: 0; top: auto !important; width: auto; max-height: 75vh; border-radius: 20px 20px 0 0; padding: 16px 16px 24px; }
      .step-buttons { order: -1; }
    }

    .print-only { display: none; }
    .busy-overlay { position: fixed; inset: 0; background: rgba(244, 242, 251, 0.55); backdrop-filter: blur(2px); display: flex; align-items: center; justify-content: center; z-index: 10; }
    .busy-overlay span { display: flex; align-items: center; gap: 10px; background: var(--color-surface); border-radius: 999px; padding: 12px 22px; box-shadow: var(--shadow-card); font-weight: 500; }
    .busy-overlay span::before { content: ''; width: 18px; height: 18px; border-radius: 50%; border: 3px solid var(--color-primary-soft); border-top-color: var(--color-primary); animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: 600px) {
      .top-bar { padding: 12px 16px; }
      .top-bar .title { font-size: 16px; }
      .tabs { padding: 14px 16px 0; }
      main { padding: 16px; }
      .toolbar label { min-width: 0; flex: 1 1 100%; }
    }
    @media print {
      body { background: #ffffff; }
      .no-print { display: none !important; }
      .print-only { display: block; }
      main { padding: 0; }
      .card, .timetable-wrapper { border: none; padding: 0; box-shadow: none; }
      .slot { min-height: 0; border-width: 1px; }
      table.timetable { min-width: 0; }
      table.timetable th, table.timetable td { border: 1px solid #ccc; }
      .columns { display: block; }
    }
  </style>
</head>
<body>

  <section id="loginView" class="card login-card">
    <div class="login-logo"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18M8 14h2M14 14h2M8 18h2"/></svg></div>
    <h1>מערכת שיבוץ שיעורים</h1>
    <p class="login-subtitle">שלום! נא להתחבר כדי להתחיל לשבץ</p>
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
      <span class="brand"><span class="brand-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></span><span class="title">מערכת שיבוץ שיעורים</span></span>
      <span class="spacer"></span>
      <span id="teacherNameLabel" class="teacher-name"></span>
      <button id="refreshButton" class="secondary small" type="button">רענון</button>
      <button id="logoutButton" class="secondary small" type="button">יציאה</button>
    </header>
    <div id="closedBanner" class="banner no-print" hidden>השיבוץ סגור כרגע. אפשר רק לצפות.</div>
    <nav class="tabs no-print" id="tabBar">
      <button type="button" data-tab="studentTab" class="active"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>מערכת שעות</button>
      <button type="button" data-tab="lessonTab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.9 6.2 6.6.6-5 4.5 1.5 6.5L12 16.5 6 19.8l1.5-6.5-5-4.5 6.6-.6z"/></svg>רשימות לפי שיעור</button>
      <button type="button" data-tab="manageStudentsTab"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M18 8v6M15 11h6"/></svg>ניהול תלמידים</button>
    </nav>
    <div id="statusMessage" class="status no-print" hidden></div>
    <main>
      <section id="studentTab" class="tab-panel"></section>
      <section id="lessonTab" class="tab-panel" hidden></section>
      <section id="manageStudentsTab" class="tab-panel" hidden></section>
    </main>
  </div>

  <div id="pickerBackdrop" class="picker-backdrop no-print" hidden></div>
  <div id="slotPicker" class="slot-picker no-print" role="dialog" aria-modal="true" hidden></div>

  <div id="busyOverlay" class="busy-overlay no-print" hidden><span>רגע…</span></div>

<script>
  const DAY_ORDER = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const SESSION_STORAGE_KEY = 'timetableSessionToken';
  const ALL_CLASSES_VALUE = '__all__';

  let sessionToken = null;
  let applicationData = null;
  let indexes = null;
  let activeTabId = 'studentTab';
  let statusTimer = null;

  const selection = {
    lessonId: '',
    lessonClassFilter: ALL_CLASSES_VALUE,
    lessonNameFilter: '',
    studentClassId: '',
    studentId: '',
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
    const teacherNameLabel = document.getElementById('teacherNameLabel');
    teacherNameLabel.textContent = data.teacher.displayName;
    teacherNameLabel.setAttribute('data-initial', initials(data.teacher.displayName));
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

  function hueFor(text) {
    let hash = 0;
    String(text).split('').forEach(character => { hash = (hash * 31 + character.charCodeAt(0)) % 100003; });
    // זווית הזהב מפזרת גוונים, כך שמזהים דומים (L1, L2) מקבלים צבעים שונים
    return Math.round((hash * 137.508) % 360);
  }

  function initials(name) {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    return parts.slice(0, 2).map(part => part.charAt(0)).join('');
  }

  function studentBadge(student) {
    return element('span', { className: 'student' }, [
      element('span', { className: 'avatar', style: '--hue: ' + hueFor(student.studentId + student.studentName), text: initials(student.studentName) }),
      element('span', {}, [student.studentName, ' ', element('span', { className: 'secondary-text', text: className(student.classId) })])
    ]);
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
          return element('td', { className: 'slot-cell' }, renderCell(timeSlot));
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
          studentBadge(student),
          element('button', {
            type: 'button', className: 'danger no-print', text: 'הסרה', disabled: !applicationData.assignmentOpen,
            onClick: () => runAction('removeAssignment', [student.studentId, lesson.specialLessonId], student.studentName + ' הוסר/ה מ"' + lesson.lessonName + '".')
          })
        ])));

    const assignedCard = element('div', { className: 'card' }, [
      element('h2', { className: 'lesson-title' }, [element('span', { className: 'lesson-dot', style: '--hue: ' + hueFor(lesson.specialLessonId) }), lesson.lessonName]),
      element('p', { className: 'summary' }, [
        element('span', { className: 'chip', text: timeSlotLabel(lesson.timeSlotId) }),
        lesson.teacherName ? element('span', { className: 'chip', text: lesson.teacherName }) : null,
        lesson.room ? element('span', { className: 'chip', text: lesson.room }) : null,
        element('span', { className: 'chip count', text: assignedStudents.length + ' משובצים' })
      ]),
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
      const studentLabel = studentBadge(student);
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

  // ─────────────── לשונית: מערכת שעות (תלמיד) ───────────────

  function selectStudent(studentId) {
    selection.studentId = studentId;
    renderStudentTab();
  }

  function renderStudentTab() {
    const container = document.getElementById('studentTab');
    container.replaceChildren();
    if (applicationData.classes.length === 0) {
      container.append(element('p', { className: 'empty', text: 'עדיין לא הוגדרו כיתות בלשונית Classes.' }));
      return;
    }
    const studentsInClass = indexes.studentsByClass.get(selection.studentClassId) || [];
    const studentPosition = studentsInClass.findIndex(student => student.studentId === selection.studentId);
    const previousStudent = studentPosition > 0 ? studentsInClass[studentPosition - 1] : null;
    const nextStudent = studentPosition >= 0 && studentPosition < studentsInClass.length - 1 ? studentsInClass[studentPosition + 1] : null;

    container.append(element('div', { className: 'toolbar picker-toolbar no-print' }, [
      element('label', {}, ['כיתה', classSelect(selection.studentClassId, value => {
        selection.studentClassId = value;
        const students = indexes.studentsByClass.get(value) || [];
        selectStudent(students.length > 0 ? students[0].studentId : '');
      }, false)]),
      element('label', { className: 'student-picker' }, ['תלמיד/ה', element('select', {
        disabled: studentsInClass.length === 0,
        onChange: event => selectStudent(event.target.value)
      }, studentsInClass.map(student => element('option', { value: student.studentId, text: student.studentName, selected: student.studentId === selection.studentId })))]),
      element('div', { className: 'step-buttons' }, [
        element('button', { type: 'button', className: 'secondary icon-button', title: 'התלמיד/ה הקודם/ת', 'aria-label': 'התלמיד/ה הקודם/ת', text: '→', disabled: !previousStudent, onClick: () => selectStudent(previousStudent.studentId) }),
        element('button', { type: 'button', className: 'secondary icon-button', title: 'התלמיד/ה הבא/ה', 'aria-label': 'התלמיד/ה הבא/ה', text: '←', disabled: !nextStudent, onClick: () => selectStudent(nextStudent.studentId) })
      ]),
      element('button', { type: 'button', className: 'secondary', text: 'הדפסה', onClick: () => window.print(), disabled: studentsInClass.length === 0 })
    ]));

    const student = indexes.studentById.get(selection.studentId);
    if (!student) {
      container.append(element('div', { className: 'card' }, element('p', { className: 'empty', text: 'אין תלמידים בכיתה הזו. אפשר להוסיף בלשונית "ניהול תלמידים".' })));
      return;
    }

    const studentAssignments = applicationData.assignments.filter(assignment => assignment.studentId === student.studentId);
    container.append(element('div', { className: 'timetable-heading' }, [
      element('h2', {}, [
        element('span', { className: 'avatar', style: '--hue: ' + hueFor(student.studentId + student.studentName), text: initials(student.studentName) }),
        student.studentName,
        element('span', { className: 'secondary-text heading-class', text: className(student.classId) })
      ]),
      element('span', { className: 'chip count', text: studentAssignments.length === 0 ? 'אין שיעורים מיוחדים' : studentAssignments.length === 1 ? 'שיעור מיוחד אחד' : studentAssignments.length + ' שיעורים מיוחדים' })
    ]));
    container.append(element('div', { className: 'legend no-print' }, [
      element('span', { className: 'legend-item' }, [element('span', { className: 'legend-swatch options' }), applicationData.assignmentOpen ? 'יש שיעור מיוחד בשעה הזו (לחצו לבחירה)' : 'יש שיעור מיוחד בשעה הזו']),
      element('span', { className: 'legend-item' }, [element('span', { className: 'legend-swatch chosen' }), 'שובץ/ה לשיעור מיוחד'])
    ]));
    container.append(buildWeeklyTable(timeSlot => buildStudentSlot(student, timeSlot)));
  }

  function buildStudentSlot(student, timeSlot) {
    const regularLesson = indexes.regularLessonByClassAndTimeSlot.get(student.classId + '|' + timeSlot.timeSlotId);
    const regularSubject = regularLesson && regularLesson.subject ? regularLesson.subject : '';
    const assignment = indexes.assignmentByStudentAndTimeSlot.get(student.studentId + '|' + timeSlot.timeSlotId);
    const lessonsInSlot = indexes.specialLessonsByTimeSlot.get(timeSlot.timeSlotId) || [];
    const canChoose = lessonsInSlot.length > 0 && applicationData.assignmentOpen;

    let classNames = 'slot';
    let style = null;
    let content;
    if (assignment) {
      const lesson = indexes.specialLessonById.get(assignment.specialLessonId);
      classNames += ' is-special';
      style = '--hue: ' + hueFor(lesson.specialLessonId);
      content = [
        element('strong', { className: 'slot-title', text: lesson.lessonName }),
        lessonDetails(lesson) ? element('span', { className: 'slot-detail', text: lessonDetails(lesson) }) : null,
        regularSubject ? element('span', { className: 'slot-replaced', text: 'במקום ' + regularSubject }) : null
      ];
    } else {
      content = [
        regularSubject
          ? element('span', { className: 'slot-title regular', text: regularSubject })
          : element('span', { className: 'slot-free', text: 'שעה פנויה' }),
        regularLesson && regularLesson.teacherName ? element('span', { className: 'slot-detail', text: regularLesson.teacherName }) : null
      ];
      if (lessonsInSlot.length > 0) {
        classNames += ' has-options';
        content.push(element('span', { className: 'slot-hint no-print', text: lessonsInSlot.length === 1 ? 'שיעור מיוחד אחד' : lessonsInSlot.length + ' שיעורים מיוחדים' }));
      }
    }
    if (canChoose) {
      classNames += ' clickable';
    }
    const slot = element('div', {
      className: classNames,
      style: style,
      role: canChoose ? 'button' : null,
      tabindex: canChoose ? '0' : null,
      'aria-haspopup': canChoose ? 'dialog' : null
    }, content);
    if (canChoose) {
      const open = () => openSlotPicker(slot, student, timeSlot);
      slot.addEventListener('click', open);
      slot.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
      });
    }
    return slot;
  }

  // ─────────────── חלון בחירת שיעור למשבצת ───────────────

  let pickerAnchor = null;

  function openSlotPicker(anchor, student, timeSlot) {
    const picker = document.getElementById('slotPicker');
    const regularLesson = indexes.regularLessonByClassAndTimeSlot.get(student.classId + '|' + timeSlot.timeSlotId);
    const regularSubject = regularLesson && regularLesson.subject ? regularLesson.subject : '';
    const assignment = indexes.assignmentByStudentAndTimeSlot.get(student.studentId + '|' + timeSlot.timeSlotId);
    const currentLessonId = assignment ? assignment.specialLessonId : '';
    const lessonsInSlot = (indexes.specialLessonsByTimeSlot.get(timeSlot.timeSlotId) || [])
      .slice().sort((first, second) => compareHebrew(first.lessonName, second.lessonName));

    function choose(lessonId) {
      closeSlotPicker();
      if (lessonId === currentLessonId) { return; }
      const chosenLesson = lessonId ? indexes.specialLessonById.get(lessonId) : null;
      const message = chosenLesson
        ? student.studentName + ' שובץ/ה ל"' + chosenLesson.lessonName + '".'
        : student.studentName + ' חזר/ה לשיעור הרגיל' + (regularSubject ? ' (' + regularSubject + ')' : '') + '.';
      runAction('setStudentSlotLesson', [student.studentId, timeSlot.timeSlotId, lessonId], message);
    }

    function option(lessonId, title, detail, extra, hue) {
      const isCurrent = lessonId === currentLessonId;
      return element('button', {
        type: 'button',
        className: 'picker-option' + (isCurrent ? ' current' : '') + (lessonId ? '' : ' regular-option'),
        style: hue === null ? null : '--hue: ' + hue,
        'aria-pressed': isCurrent ? 'true' : 'false',
        onClick: () => choose(lessonId)
      }, [
        element('span', { className: 'picker-dot' }),
        element('span', { className: 'picker-text' }, [
          element('strong', { text: title }),
          detail ? element('span', { className: 'secondary-text', text: detail }) : null
        ]),
        extra,
        element('span', { className: 'picker-check', text: isCurrent ? '✓' : '' })
      ]);
    }

    picker.replaceChildren(
      element('div', { className: 'picker-header' }, [
        element('div', {}, [
          element('strong', { text: timeSlotLabel(timeSlot.timeSlotId) }),
          element('span', { className: 'secondary-text', text: student.studentName })
        ]),
        element('button', { type: 'button', className: 'secondary icon-button', 'aria-label': 'סגירה', text: '✕', onClick: closeSlotPicker })
      ]),
      element('div', { className: 'picker-options' }, [
        option('', 'השיעור הרגיל', regularSubject || 'שעה פנויה', null, null),
        element('div', { className: 'picker-divider', text: 'שיעורים מיוחדים בשעה הזו' }),
        ...lessonsInSlot.map(lesson => {
          const count = (indexes.assignmentsByLesson.get(lesson.specialLessonId) || []).length;
          return option(lesson.specialLessonId, lesson.lessonName, lessonDetails(lesson),
            element('span', { className: 'chip', text: count === 1 ? 'משובץ/ת אחד/ת' : count + ' משובצים' }), hueFor(lesson.specialLessonId));
        })
      ])
    );

    pickerAnchor = anchor;
    anchor.classList.add('picker-open');
    picker.hidden = false;
    document.getElementById('pickerBackdrop').hidden = false;
    positionSlotPicker();
    const firstOption = picker.querySelector('.picker-option.current') || picker.querySelector('.picker-option');
    if (firstOption) { firstOption.focus(); }
  }

  function positionSlotPicker() {
    const picker = document.getElementById('slotPicker');
    if (picker.hidden || !pickerAnchor) { return; }
    if (window.matchMedia('(max-width: 600px)').matches) {
      picker.style.top = picker.style.left = '';
      return;
    }
    const anchorRect = pickerAnchor.getBoundingClientRect();
    const pickerRect = picker.getBoundingClientRect();
    const margin = 8;
    let top = anchorRect.bottom + margin;
    if (top + pickerRect.height > window.innerHeight - margin) {
      top = Math.max(margin, anchorRect.top - pickerRect.height - margin);
    }
    let left = anchorRect.right - pickerRect.width;
    left = Math.min(Math.max(margin, left), window.innerWidth - pickerRect.width - margin);
    picker.style.top = top + 'px';
    picker.style.left = left + 'px';
  }

  function closeSlotPicker() {
    const picker = document.getElementById('slotPicker');
    if (picker.hidden) { return; }
    picker.hidden = true;
    document.getElementById('pickerBackdrop').hidden = true;
    if (pickerAnchor) {
      pickerAnchor.classList.remove('picker-open');
      if (document.body.contains(pickerAnchor)) { pickerAnchor.focus(); }
    }
    pickerAnchor = null;
  }

  document.getElementById('pickerBackdrop').addEventListener('click', closeSlotPicker);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeSlotPicker(); } });
  window.addEventListener('resize', positionSlotPicker);
  window.addEventListener('scroll', positionSlotPicker, true);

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
            element('span', { className: 'student' }, [
              element('span', { className: 'avatar', style: '--hue: ' + hueFor(student.studentId + student.studentName), text: initials(student.studentName) }),
              element('span', {}, [student.studentName, assignmentCount > 0 ? element('span', { className: 'secondary-text', text: ' · ' + assignmentCount + ' שיבוצים' }) : null])
            ]),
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
    closeSlotPicker();
    document.querySelectorAll('.tab-panel').forEach(panel => { panel.hidden = panel.id !== activeTabId; });
    document.querySelectorAll('#tabBar button').forEach(button => {
      button.classList.toggle('active', button.dataset.tab === activeTabId);
    });
    if (activeTabId === 'lessonTab') { renderLessonTab(); }
    if (activeTabId === 'studentTab') { renderStudentTab(); }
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
