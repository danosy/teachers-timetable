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
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Hebrew:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #f7f5f0;
      --surface: #ffffff;
      --surface-2: #fbfaf6;
      --border: #e9e4da;
      --border-strong: #dad3c5;
      --text: #263241;
      --muted: #707582;
      --subtle: #a9a69e;
      --ink: #263241;
      --primary: #2f6e68;
      --primary-hover: #285e59;
      --primary-dark: #1f4c48;
      --primary-soft: #ebf4f2;
      --primary-line: #b9d6d1;
      --accent: #b0823f;
      --accent-strong: #8f6528;
      --accent-soft: #fbf5ea;
      --accent-line: #e6cfa6;
      --danger: #c0434f;
      --radius: 10px;
      --radius-lg: 14px;
      --shadow-sm: 0 1px 2px rgba(60, 50, 30, 0.05);
      --shadow-md: 0 6px 18px -6px rgba(60, 50, 30, 0.14), 0 1px 2px rgba(60, 50, 30, 0.05);
      --shadow-lg: 0 22px 48px -14px rgba(40, 45, 50, 0.24), 0 2px 6px rgba(60, 50, 30, 0.06);
      --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    body {
      margin: 0; min-height: 100vh;
      font-family: "IBM Plex Sans Hebrew", "Segoe UI", system-ui, sans-serif;
      font-size: 14.5px; line-height: 1.5; text-align: right;
      color: var(--text); background: var(--bg);
      -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
    }
    h1 { font-size: 22px; margin: 0 0 4px; font-weight: 600; letter-spacing: -0.2px; }
    h2 { font-size: 18px; margin: 0; font-weight: 600; letter-spacing: -0.1px; }
    h3 { font-size: 12.5px; margin: 22px 0 6px; font-weight: 500; color: var(--muted); }

    /* ── כפתורים ושדות ── */
    button, select, input {
      font: inherit; font-size: 14px; border-radius: 8px; border: 1px solid var(--border); padding: 8px 14px;
      transition: background 0.15s, border-color 0.15s, box-shadow 0.15s, color 0.15s, transform 0.15s var(--ease);
    }
    button {
      display: inline-flex; align-items: center; justify-content: center; gap: 7px;
      background: var(--primary); border-color: var(--primary); color: #fff; font-weight: 500; cursor: pointer;
    }
    button:hover:not(:disabled) { background: var(--primary-hover); border-color: var(--primary-hover); }
    button:active:not(:disabled) { transform: scale(0.98); }
    button:disabled { opacity: 0.4; cursor: not-allowed; }
    button.secondary { background: var(--surface); color: var(--text); border-color: var(--border); box-shadow: var(--shadow-sm); }
    button.secondary:hover:not(:disabled) { background: var(--surface-2); border-color: var(--border-strong); }
    button.ghost { background: transparent; border-color: transparent; color: var(--muted); padding: 7px 10px; }
    button.ghost:hover:not(:disabled) { background: #efebe3; color: var(--text); border-color: transparent; }
    button.ghost.active { background: var(--primary-soft); color: var(--primary-dark); }
    button.ghost.icon-only { padding: 7px; }
    button.danger { background: transparent; border-color: transparent; color: var(--muted); padding: 4px 10px; font-size: 13px; }
    button.danger:hover:not(:disabled) { background: #fbeff0; color: var(--danger); border-color: transparent; }
    .icon-button { width: 36px; height: 36px; padding: 0; font-size: 15px; }
    select, input { background: var(--surface); color: var(--text); box-shadow: var(--shadow-sm); }
    select { cursor: pointer; }
    select:hover, input:hover { border-color: var(--border-strong); }
    select:focus, input:focus, button:focus-visible { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(47, 110, 104, 0.18); }
    label { display: block; margin-bottom: 14px; font-size: 12.5px; font-weight: 500; color: var(--muted); }
    label > input, label > select { display: block; width: 100%; margin-top: 6px; font-weight: 400; }

    .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 22px; box-shadow: var(--shadow-sm); }

    /* ── כניסה ── */
    .login-card { max-width: 380px; margin: 14vh auto 40px; padding: 36px 32px 26px; box-shadow: var(--shadow-md); animation: enter 0.5s var(--ease) both; }
    .login-card form { margin-top: 26px; }
    .login-card button[type=submit] { width: 100%; padding: 10px; margin-top: 2px; }
    .login-logo { width: 40px; height: 40px; border-radius: 10px; margin-bottom: 20px; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; }
    .login-logo svg { width: 20px; height: 20px; }
    .login-subtitle { color: var(--muted); margin: 0; }
    .error { color: var(--danger); min-height: 20px; margin: 12px 0 0; font-size: 13px; }
    @keyframes enter { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

    /* ── סרגל עליון ── */
    .top-bar {
      position: sticky; top: 0; z-index: 5;
      display: flex; align-items: center; gap: 4px;
      padding: 10px 24px; background: rgba(247, 245, 240, 0.85);
      border-bottom: 1px solid var(--border);
      -webkit-backdrop-filter: blur(12px) saturate(1.2); backdrop-filter: blur(12px) saturate(1.2);
    }
    .top-bar .brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .top-bar .brand-icon { flex: none; width: 28px; height: 28px; border-radius: 7px; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; }
    .top-bar .brand-icon svg { width: 15px; height: 15px; }
    .top-bar .title { font-weight: 600; font-size: 14.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .top-bar .spacer { flex: 1; }
    .top-bar .teacher-name { display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 13.5px; margin-left: 10px; padding-left: 14px; border-left: 1px solid var(--border); }
    .top-bar .teacher-name::before {
      content: attr(data-initial); width: 26px; height: 26px; border-radius: 50%;
      background: var(--primary-soft); color: var(--primary-dark); display: inline-flex; align-items: center; justify-content: center; font-size: 11.5px; font-weight: 600;
    }
    .top-bar .teacher-name:empty::before { display: none; }
    .top-bar button svg { width: 16px; height: 16px; }
    .save-state { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--muted); margin-left: 8px; transition: opacity 0.4s; animation: enter 0.2s var(--ease) both; }
    .save-state.saving::before { content: ''; width: 11px; height: 11px; border-radius: 50%; border: 1.5px solid var(--border-strong); border-top-color: var(--primary); animation: spin 0.7s linear infinite; }
    .save-state.saved { color: var(--primary); }
    .save-state.saved::before { content: '✓'; font-weight: 700; }
    .save-state.fading { opacity: 0; }

    .banner { margin: 16px 24px 0; padding: 10px 14px; border-radius: var(--radius); background: var(--surface); border: 1px solid var(--border); color: var(--muted); font-size: 13.5px; }
    .banner::before { content: '●'; color: #d39b2a; margin-left: 8px; font-size: 10px; vertical-align: 1px; }

    main { padding: 28px 24px 64px; max-width: 1240px; margin: 0 auto; }
    .tab-panel { animation: enter 0.35s var(--ease) both; }
    .section-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 18px; }

    /* ── הודעות ── */
    .toast {
      position: fixed; bottom: 24px; left: 50%; z-index: 40; transform: translateX(-50%);
      display: flex; align-items: center; gap: 10px; max-width: min(520px, calc(100vw - 32px));
      padding: 10px 16px 10px 14px; border-radius: 10px; color: var(--text); font-size: 13.5px;
      background: var(--surface); border: 1px solid var(--border); box-shadow: var(--shadow-lg);
      animation: toastIn 0.3s var(--ease) both;
    }
    .toast.leaving { animation: toastOut 0.25s ease-in both; }
    .toast-icon { flex: none; width: 18px; height: 18px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; }
    .toast.success .toast-icon { background: var(--primary); color: #fff; }
    .toast.error .toast-icon { background: var(--danger); color: #fff; }
    @keyframes toastIn { from { opacity: 0; transform: translate(-50%, 10px); } to { opacity: 1; transform: translate(-50%, 0); } }
    @keyframes toastOut { to { opacity: 0; transform: translate(-50%, 6px); } }

    /* ── בחירת כיתה ותלמיד ── */
    .toolbar { display: flex; gap: 10px; align-items: flex-end; flex-wrap: wrap; margin-bottom: 26px; }
    .toolbar label { margin: 0; min-width: 190px; }
    .picker-toolbar .student-picker { min-width: 220px; flex: 0 1 280px; }
    .step-buttons { display: flex; gap: 4px; }
    .step-buttons .icon-button { box-shadow: var(--shadow-sm); }

    .timetable-heading { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 6px; }
    .timetable-heading.enter { animation: enter 0.35s var(--ease) both; }
    .timetable-heading h2 { display: flex; align-items: center; gap: 12px; font-size: 24px; font-weight: 600; letter-spacing: -0.3px; }
    .heading-class { font-size: 14px; font-weight: 400; color: var(--muted); }
    .chip { display: inline-flex; align-items: center; gap: 5px; padding: 2px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); font-size: 12.5px; color: var(--muted); white-space: nowrap; }
    .chip.count { color: var(--text); }

    .legend { display: flex; gap: 20px; flex-wrap: wrap; margin-bottom: 14px; font-size: 12.5px; color: var(--muted); }
    .legend-item { display: inline-flex; align-items: center; gap: 8px; }
    .legend-swatch { position: relative; width: 18px; height: 14px; border-radius: 4px; }
    .legend-swatch.options { background: var(--surface); border: 1px solid var(--accent-line); }
    .legend-swatch.options::after { content: ''; position: absolute; top: 3px; left: 3px; width: 4px; height: 4px; border-radius: 50%; background: var(--accent); }
    .legend-swatch.chosen { background: var(--primary-soft); border: 1px solid var(--primary-line); border-right: 3px solid var(--primary); }

    .avatar {
      flex: none; width: 30px; height: 30px; border-radius: 50%;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 600; color: var(--primary-dark); background: var(--primary-soft);
    }
    .avatar.big { width: 40px; height: 40px; font-size: 14px; border-radius: 12px; background: var(--surface); border: 1px solid var(--border); box-shadow: var(--shadow-sm); }

    /* ── טבלת המערכת ── */
    .timetable-wrapper { overflow-x: auto; padding: 6px; border-radius: var(--radius-lg); background: var(--surface); border: 1px solid var(--border); box-shadow: var(--shadow-sm); }
    table.timetable { border-collapse: separate; border-spacing: 4px; width: 100%; min-width: 720px; table-layout: fixed; }
    table.timetable th, table.timetable td { padding: 0; vertical-align: top; border: none; font-size: 13px; }
    table.timetable thead th { padding: 8px 4px 6px; text-align: right; }
    .day-pill { padding-right: 12px; font-weight: 500; font-size: 12.5px; color: var(--muted); }
    table.timetable th.period-header { width: 52px; text-align: center; vertical-align: middle; }
    table.timetable thead th.period-header { font-weight: 500; font-size: 12.5px; color: var(--subtle); text-align: center; }
    .period-number { font-size: 13px; font-weight: 500; color: var(--subtle); font-variant-numeric: tabular-nums; }
    .period-time { display: block; font-weight: 400; color: var(--subtle); font-size: 11px; }
    table.timetable td.no-slot { border-radius: var(--radius); background: var(--surface-2); }

    .slot {
      position: relative; height: 100%; min-height: 66px; border-radius: var(--radius); padding: 10px 12px;
      display: flex; flex-direction: column; gap: 1px;
      background: var(--surface-2); border: 1px solid transparent;
      transition: background 0.18s, border-color 0.18s, box-shadow 0.18s, transform 0.18s var(--ease);
    }
    .timetable-wrapper.enter .slot { animation: tileIn 0.4s var(--ease) both; animation-delay: calc(var(--i, 0) * 18ms); }
    @keyframes tileIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
    .slot-title { font-weight: 500; font-size: 13.5px; color: var(--text); }
    .slot-detail { font-size: 12px; color: var(--muted); }
    .slot-free { font-size: 12.5px; color: var(--subtle); }

    .slot.has-options { background: var(--surface); border-color: var(--accent-line); box-shadow: var(--shadow-sm); }
    .slot.has-options::before { content: ''; position: absolute; top: 10px; left: 10px; width: 6px; height: 6px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
    .slot-hint { margin-top: auto; padding-top: 6px; font-size: 11.5px; font-weight: 500; color: var(--accent-strong); }

    .slot.is-special { background: var(--primary-soft); border-color: var(--primary-line); border-right: 3px solid var(--primary); box-shadow: var(--shadow-sm); }
    .slot.is-special .slot-title { color: var(--primary-dark); font-weight: 600; }
    .slot.is-special .slot-detail { color: #5b7a76; }
    .slot-replaced { margin-top: auto; padding-top: 6px; font-size: 11.5px; color: #8a9a97; text-decoration: line-through; }

    .slot.clickable { cursor: pointer; }
    @media (hover: hover) {
      .slot.has-options.clickable:hover { border-color: var(--accent); box-shadow: var(--shadow-md); transform: translateY(-1px); }
      .slot.is-special.clickable:hover { background: #e2efec; transform: translateY(-1px); box-shadow: var(--shadow-md); }
    }
    .slot.clickable:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(47, 110, 104, 0.25); }
    .slot.picker-open { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(176, 130, 63, 0.18), var(--shadow-md); }
    .slot.is-special.picker-open { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(47, 110, 104, 0.2), var(--shadow-md); }

    .slot.just-changed { animation: settle 0.5s var(--ease) both; }
    @keyframes settle {
      0% { transform: scale(0.97); box-shadow: 0 0 0 0 rgba(47, 110, 104, 0.4); }
      60% { transform: scale(1); box-shadow: 0 0 0 6px rgba(47, 110, 104, 0); }
      100% { transform: none; }
    }

    /* ── חלון הבחירה ── */
    .picker-backdrop { position: fixed; inset: 0; z-index: 20; background: transparent; }
    .slot-picker {
      position: fixed; z-index: 21; width: 320px; max-height: min(460px, 80vh); overflow-y: auto;
      background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 6px;
      box-shadow: var(--shadow-lg); animation: pickerIn 0.18s var(--ease) both; transform-origin: top;
    }
    @keyframes pickerIn { from { opacity: 0; transform: translateY(-4px) scale(0.98); } to { opacity: 1; transform: none; } }
    .picker-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 10px 10px 8px; border-bottom: 1px solid var(--border); margin-bottom: 4px; }
    .picker-header > div { display: flex; flex-direction: column; }
    .picker-header strong { font-size: 14px; font-weight: 600; }
    .picker-header .secondary-text { font-size: 12.5px; }
    .picker-header .icon-button { width: 28px; height: 28px; font-size: 12px; box-shadow: none; border-color: transparent; color: var(--muted); }
    .picker-header .icon-button:hover { background: #efebe3; }
    .picker-options { display: flex; flex-direction: column; gap: 1px; }
    .picker-divider { font-size: 11.5px; font-weight: 500; color: var(--subtle); padding: 10px 10px 4px; }
    .picker-option {
      display: flex; align-items: center; gap: 12px; width: 100%; text-align: right; justify-content: flex-start;
      background: transparent; color: var(--text); border: none; border-radius: 8px; padding: 9px 10px; font-weight: 400;
      animation: enter 0.25s var(--ease) both; animation-delay: calc(var(--i, 0) * 25ms);
    }
    .picker-option:hover:not(:disabled) { background: #f5f2eb; border: none; }
    .picker-option.current, .picker-option.current:hover:not(:disabled) { background: var(--primary-soft); }
    .picker-dot { flex: none; position: relative; width: 16px; height: 16px; border-radius: 50%; border: 1.5px solid var(--border-strong); background: var(--surface); transition: border-color 0.15s; }
    .picker-option.current .picker-dot { border-color: var(--primary); }
    .picker-option.current .picker-dot::after { content: ''; position: absolute; inset: 3px; border-radius: 50%; background: var(--primary); animation: dotIn 0.2s var(--ease) both; }
    @keyframes dotIn { from { transform: scale(0); } to { transform: scale(1); } }
    .picker-text { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .picker-text strong { font-weight: 500; }
    .picker-text .secondary-text { font-size: 12.5px; }
    .picker-option .chip { border: none; background: transparent; padding: 0; font-size: 12px; color: var(--subtle); }
    .picker-check { display: none; }

    /* ── ניהול תלמידים ── */
    .list { list-style: none; margin: 0; padding: 0; }
    .list li { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 6px; animation: enter 0.25s var(--ease) both; }
    .list li + li { border-top: 1px solid var(--border); }
    .list .student { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .secondary-text { color: var(--muted); font-size: 13px; }
    .badge { font-size: 12px; padding: 2px 9px; border-radius: 999px; border: 1px solid var(--border); color: var(--muted); white-space: nowrap; }
    .empty { color: var(--muted); padding: 24px 8px; text-align: center; }

    /* ── המתנה ── */
    .busy-overlay { position: fixed; inset: 0; z-index: 30; display: flex; align-items: flex-start; justify-content: center; padding-top: 72px; animation: fadeIn 0.15s 0.25s both; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .busy-overlay span { display: flex; align-items: center; gap: 10px; padding: 8px 14px; border-radius: 999px; font-size: 13px; background: var(--surface); border: 1px solid var(--border); box-shadow: var(--shadow-md); color: var(--muted); }
    .busy-overlay span::before { content: ''; width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--border); border-top-color: var(--primary); animation: spin 0.7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .print-only { display: none; }

    @media (max-width: 700px) {
      .top-bar { padding: 8px 12px; }
      .top-bar .teacher-name, .button-label { display: none; }
      main { padding: 20px 12px 56px; }
      .toolbar label { min-width: 0; flex: 1 1 100% !important; }
      .step-buttons { flex: 1; }
      .timetable-heading h2 { font-size: 20px; }
    }
    @media (max-width: 600px) {
      .picker-backdrop { background: rgba(38, 50, 65, 0.3); animation: fadeIn 0.2s both; }
      .slot-picker { left: 0 !important; right: 0; bottom: 0; top: auto !important; width: auto; max-height: 78vh; border-radius: 16px 16px 0 0; padding: 8px 8px 22px; animation: sheetUp 0.3s var(--ease) both; }
      @keyframes sheetUp { from { transform: translateY(100%); } to { transform: none; } }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; animation-delay: 0ms !important; transition-duration: 0.01ms !important; }
    }
    @media print {
      body { background: #fff; }
      .no-print { display: none !important; }
      .print-only { display: block; }
      main { padding: 0; }
      .card, .timetable-wrapper { border: none; padding: 0; box-shadow: none; }
      table.timetable { min-width: 0; }
      .slot { min-height: 0; border: 1px solid #ccc; box-shadow: none; }
      .slot.is-special { background: #eee; border-color: #999; }
      .slot.has-options::before { display: none; }
      * { animation: none !important; }
    }
  </style>
</head>
<body>

  <section id="loginView" class="card login-card">
    <div class="login-logo"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18M8 14h2M14 14h2M8 18h2"/></svg></div>
    <h1>שיבוץ שיעורים</h1>
    <p class="login-subtitle">התחברו כדי להמשיך</p>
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
      <span id="saveState" class="save-state" aria-live="polite" hidden></span>
      <span id="teacherNameLabel" class="teacher-name"></span>
      <button id="manageButton" class="ghost" type="button"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M18 8v6M15 11h6"/></svg><span class="button-label">ניהול תלמידים</span></button>
      <button id="refreshButton" class="ghost icon-only" type="button" title="רענון" aria-label="רענון"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></button>
      <button id="logoutButton" class="ghost" type="button"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/></svg><span class="button-label">יציאה</span></button>
    </header>
    <div id="closedBanner" class="banner no-print" hidden>השיבוץ סגור כרגע. אפשר רק לצפות.</div>
    <div id="statusMessage" class="toast no-print" role="status" aria-live="polite" hidden></div>
    <main>
      <section id="studentTab" class="tab-panel"></section>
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
    statusElement.replaceChildren(
      element('span', { className: 'toast-icon', text: kind === 'error' ? '!' : '✓' }),
      element('span', { text: message })
    );
    statusElement.className = 'toast no-print ' + kind;
    statusElement.hidden = false;
    statusTimer = setTimeout(() => {
      statusElement.classList.add('leaving');
      statusTimer = setTimeout(() => { statusElement.hidden = true; }, 300);
    }, kind === 'error' ? 9000 : 3500);
  }

  // ─────────────── התחברות ───────────────

  async function handleLoginSubmit(event) {
    event.preventDefault();
    const loginMessage = document.getElementById('loginMessage');
    const loginButton = document.getElementById('loginButton');
    loginMessage.textContent = '';
    loginButton.disabled = true;
    loginButton.textContent = 'מתחבר…';
    try {
      const loginResult = await callServer(
        'login',
        document.getElementById('usernameInput').value,
        document.getElementById('passwordInput').value
      );
      sessionToken = loginResult.sessionToken;
      storeToken(sessionToken);
      document.getElementById('passwordInput').value = '';
      if (loginResult.data) {
        applyData(loginResult.data);
        document.getElementById('loginView').hidden = true;
        document.getElementById('applicationView').hidden = false;
      } else {
        await loadData();
      }
    } catch (error) {
      loginMessage.textContent = errorText(error);
    } finally {
      loginButton.disabled = false;
      loginButton.textContent = 'כניסה';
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

  const DAY_HUES = [262, 205, 165, 38, 330, 15, 290];
  function dayHue(dayName) {
    const position = DAY_ORDER.indexOf(dayName);
    return DAY_HUES[position === -1 ? 6 : position];
  }

  function buildWeeklyTable(renderCell) {
    if (indexes.orderedDayNames.length === 0) {
      return element('p', { className: 'empty', text: 'עדיין לא הוגדרו משבצות זמן בלשונית TimeSlots.' });
    }
    const headerRow = element('tr', {}, [
      element('th', { className: 'period-header', text: 'שעה' }),
      ...indexes.orderedDayNames.map(dayName => element('th', { style: '--day-hue: ' + dayHue(dayName) }, element('span', { className: 'day-pill', text: dayName })))
    ]);
    const bodyRows = indexes.orderedPeriodNumbers.map((periodNumber, periodIndex) => {
      const anyTimeSlotInRow = indexes.orderedDayNames
        .map(dayName => indexes.timeSlotByDayAndPeriod.get(dayName + '|' + periodNumber))
        .find(Boolean);
      const periodTime = anyTimeSlotInRow && anyTimeSlotInRow.startTime
        ? element('span', { className: 'period-time', text: anyTimeSlotInRow.startTime + (anyTimeSlotInRow.endTime ? '–' + anyTimeSlotInRow.endTime : '') })
        : null;
      return element('tr', {}, [
        element('th', { className: 'period-header' }, [element('span', { className: 'period-number', text: String(periodNumber) }), periodTime]),
        ...indexes.orderedDayNames.map((dayName, dayIndex) => {
          const timeSlot = indexes.timeSlotByDayAndPeriod.get(dayName + '|' + periodNumber);
          if (!timeSlot) {
            return element('td', { className: 'no-slot' });
          }
          return element('td', { className: 'slot-cell', style: '--i: ' + (periodIndex + dayIndex) }, renderCell(timeSlot));
        })
      ]);
    });
    return element('div', { className: 'timetable-wrapper' }, element('table', { className: 'timetable' }, [
      element('thead', {}, headerRow),
      element('tbody', {}, bodyRows)
    ]));
  }

  // ─────────────── לשונית: מערכת שעות (תלמיד) ───────────────

  let lastRenderedStudentId = null;
  let lastChangedSlotKey = null;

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
        element('span', { className: 'avatar big', style: '--hue: ' + hueFor(student.studentId + student.studentName), text: initials(student.studentName) }),
        element('span', { text: student.studentName }),
        element('span', { className: 'secondary-text heading-class', text: className(student.classId) })
      ]),
      element('span', { className: 'chip count', text: studentAssignments.length === 0 ? 'ללא שיעורים מיוחדים' : studentAssignments.length === 1 ? 'שיעור מיוחד אחד' : studentAssignments.length + ' שיעורים מיוחדים' })
    ]));
    container.append(element('div', { className: 'legend no-print' }, [
      element('span', { className: 'legend-item' }, [element('span', { className: 'legend-swatch options' }), applicationData.assignmentOpen ? 'אפשר לבחור שיעור מיוחד' : 'יש שיעור מיוחד בשעה הזו']),
      element('span', { className: 'legend-item' }, [element('span', { className: 'legend-swatch chosen' }), 'שובץ/ה לשיעור מיוחד'])
    ]));
    const table = buildWeeklyTable(timeSlot => buildStudentSlot(student, timeSlot));
    if (student.studentId !== lastRenderedStudentId) {
      table.classList.add('enter');
      container.querySelector('.timetable-heading').classList.add('enter');
    }
    lastRenderedStudentId = student.studentId;
    lastChangedSlotKey = null;
    container.append(table);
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
        content.push(element('span', { className: 'slot-hint no-print', text: lessonsInSlot.length === 1 ? 'שיעור מיוחד אפשרי' : lessonsInSlot.length + ' שיעורים מיוחדים אפשריים' }));
      }
    }
    if (canChoose) {
      classNames += ' clickable';
    }
    if (lastChangedSlotKey === student.studentId + '|' + timeSlot.timeSlotId) {
      classNames += ' just-changed';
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

  // ─────────────── שמירה ברקע ───────────────
  // המשבצת משתנה על המסך מיד, והשמירה בשרת קורית ברקע.
  // אם השרת דוחה את השינוי, המסך חוזר למצב האמיתי ומוצגת הודעה.

  let pendingSaves = 0;
  let saveStateTimer = null;

  function setSaveState(state) {
    const indicator = document.getElementById('saveState');
    clearTimeout(saveStateTimer);
    if (state === 'saving') {
      indicator.className = 'save-state saving';
      indicator.textContent = 'שומר…';
      indicator.hidden = false;
    } else if (state === 'saved') {
      indicator.className = 'save-state saved';
      indicator.textContent = 'נשמר';
      indicator.hidden = false;
      saveStateTimer = setTimeout(() => { indicator.classList.add('fading'); }, 1800);
      saveStateTimer = setTimeout(() => { indicator.hidden = true; }, 2300);
    } else {
      indicator.hidden = true;
    }
  }

  function sameAssignments(first, second) {
    const key = list => list.map(item => item.studentId + '|' + item.timeSlotId + '|' + item.specialLessonId).sort().join(',');
    return key(first) === key(second);
  }

  function changeSlotInstantly(student, timeSlot, lessonId, chosenLesson) {
    const updatedAssignments = applicationData.assignments.filter(assignment =>
      !(assignment.studentId === student.studentId && assignment.timeSlotId === timeSlot.timeSlotId));
    if (lessonId) {
      updatedAssignments.push({ studentId: student.studentId, specialLessonId: lessonId, timeSlotId: timeSlot.timeSlotId, assignedBy: applicationData.teacher.displayName, assignedAt: '' });
    }
    lastChangedSlotKey = student.studentId + '|' + timeSlot.timeSlotId;
    applyData(Object.assign({}, applicationData, { assignments: updatedAssignments }));

    pendingSaves++;
    setSaveState('saving');
    callServer('setStudentSlotLesson', sessionToken, student.studentId, timeSlot.timeSlotId, lessonId)
      .then(result => {
        pendingSaves--;
        if (pendingSaves > 0) { return; }
        // מסנכרנים עם השרת רק אחרי השמירה האחרונה, כדי לא לדרוס שינוי חדש יותר
        if (!sameAssignments(result.assignments, applicationData.assignments)) {
          applyData(Object.assign({}, applicationData, { assignments: result.assignments, assignmentOpen: result.assignmentOpen }));
        } else {
          applicationData.assignments = result.assignments;
        }
        setSaveState('saved');
      })
      .catch(async error => {
        pendingSaves--;
        if (isSessionExpired(error)) {
          setSaveState('');
          showLogin('החיבור הסתיים. יש להתחבר מחדש.');
          return;
        }
        showStatus(errorText(error), 'error');
        try { applyData(await callServer('getInitialData', sessionToken)); } catch (refreshError) { /* מתעלמים */ }
        setSaveState(pendingSaves > 0 ? 'saving' : '');
      });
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
      lastChangedSlotKey = student.studentId + '|' + timeSlot.timeSlotId;
      const chosenLesson = lessonId ? indexes.specialLessonById.get(lessonId) : null;
      changeSlotInstantly(student, timeSlot, lessonId, chosenLesson);
    }

    let optionIndex = 0;
    function option(lessonId, title, detail, extra, hue) {
      const isCurrent = lessonId === currentLessonId;
      return element('button', {
        type: 'button',
        'data-i': String(optionIndex++),
        className: 'picker-option' + (isCurrent ? ' current' : '') + (lessonId ? '' : ' regular-option'),
        style: '--i: ' + optionIndex + (hue === null ? '' : '; --hue: ' + hue),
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
    container.replaceChildren(element('div', { className: 'section-heading' }, [
      element('h2', { text: 'ניהול תלמידים' }),
      element('button', { type: 'button', className: 'secondary', text: '→ חזרה למערכת השעות', onClick: () => showTab('studentTab') })
    ]));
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
    const manageButton = document.getElementById('manageButton');
    const isManaging = activeTabId === 'manageStudentsTab';
    manageButton.classList.toggle('active', isManaging);
    manageButton.querySelector('.button-label').textContent = isManaging ? 'חזרה למערכת' : 'ניהול תלמידים';
    if (activeTabId === 'studentTab') { renderStudentTab(); }
    if (activeTabId === 'manageStudentsTab') { renderManageStudentsTab(); }
  }

  function showTab(tabId) {
    activeTabId = tabId;
    renderActiveTab();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.getElementById('manageButton').addEventListener('click', () => {
    showTab(activeTabId === 'manageStudentsTab' ? 'studentTab' : 'manageStudentsTab');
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
