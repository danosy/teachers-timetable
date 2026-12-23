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
  <link href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --paper: #ffffff;
      --rule: #e3e9f1;
      --rule-strong: #cfd8e4;
      --graphite: #252a36;
      --pencil: #737a85;
      --faint: #a7adb6;
      --pen: #2747a3;
      --pen-dark: #1c3683;
      --pen-soft: #f1f4fb;
      --highlight: #ffe27a;
      --danger: #b93a3a;
      --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
      --display: "Heebo", "Segoe UI", system-ui, sans-serif;
      --text: "Heebo", "Segoe UI", system-ui, sans-serif;
      --special: #fff4cf;
      --special-line: #e3bd57;
      --special-ink: #6d4f0d;
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    body {
      margin: 0; min-height: 100vh; color: var(--graphite);
      background-color: #efe6dc;
      font-family: var(--text); font-size: 16px; line-height: 1.5; text-align: right;
      -webkit-font-smoothing: antialiased;
    }
    /* רקע: נוף בצבעי מים ברוח אנתרופוסופית. שכבה קבועה מאחורי הכול, גם בטלפון */
    /* הציור מוצג תמיד בשלמותו, בפרופורציות הנכונות. מסביבו: הרחבה רכה מהצבעים של הציור עצמו */
    body::before, body::after { content: ''; position: fixed; inset: 0; z-index: -1; pointer-events: none; }
    body::before { background: #e9d9b5 url("https://danosy.github.io/teachers-timetable/painting-wide-soft.jpg") center / cover no-repeat; }
    body::after { background: url("https://danosy.github.io/teachers-timetable/painting-wide.jpg") 46% center / cover no-repeat; }
    /* מסך עומד (טלפון): מתמקדים בילד ובעץ */
    @media (max-aspect-ratio: 1/1) { body::after { background-position: 42% center; } }
    @media print { body::before, body::after { display: none; } }
    h1, h2 { font-family: var(--display); font-weight: 500; margin: 0; letter-spacing: -0.3px; }
    h1 { font-size: 30px; line-height: 1.1; }
    h2 { font-size: 22px; line-height: 1.2; }
    h3 { font-size: 14px; margin: 24px 0 6px; font-weight: 600; color: var(--pencil); }

    /* ── סימון בטוש: הסימן היחיד שבולט בממשק ── */
    .mark {
      padding: 0 3px; margin: 0 -3px; border-radius: 3px 8px 4px 9px;
      background-image: linear-gradient(var(--highlight), var(--highlight));
      background-repeat: no-repeat; background-position: 100% 62%; background-size: 100% 74%;
      -webkit-box-decoration-break: clone; box-decoration-break: clone;
    }
    .option-mark { display: inline-block; width: 16px; height: 12px; border-radius: 3px; flex: none; background: #e6ecfb; box-shadow: inset 0 0 0 1.5px var(--pen); }

    /* ── כפתורים ושדות ── */
    button, select, input {
      font: inherit; font-size: 15px; border-radius: 8px; border: 1px solid var(--rule-strong); padding: 8px 14px;
      transition: background 0.15s, border-color 0.15s, color 0.15s, box-shadow 0.15s;
    }
    button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; cursor: pointer; font-weight: 600; background: var(--pen); border-color: var(--pen); color: #fff; }
    button:hover:not(:disabled) { background: var(--pen-dark); border-color: var(--pen-dark); }
    button:disabled { opacity: 0.4; cursor: not-allowed; }
    button.secondary { background: var(--paper); color: var(--graphite); border-color: var(--rule-strong); font-weight: 500; }
    button.secondary:hover:not(:disabled) { background: var(--pen-soft); border-color: var(--rule-strong); }
    button.ghost { background: transparent; border-color: transparent; color: var(--pencil); font-weight: 500; padding: 7px 10px; }
    button.ghost:hover:not(:disabled) { background: var(--pen-soft); color: var(--graphite); border-color: transparent; }
    button.ghost.active { color: var(--pen); background: var(--pen-soft); }
    button.ghost.icon-only { padding: 7px; }
    button.danger { background: transparent; border-color: transparent; color: var(--pencil); font-weight: 500; padding: 4px 10px; font-size: 14px; }
    button.danger:hover:not(:disabled) { background: #fbf0f0; color: var(--danger); border-color: transparent; }
    .icon-button { width: 38px; height: 38px; padding: 0; font-size: 15px; }
    select, input { background: var(--paper); color: var(--graphite); }
    select { cursor: pointer; }
    select:hover, input:hover { border-color: var(--faint); }
    select:focus, input:focus, button:focus-visible { outline: none; border-color: var(--pen); box-shadow: 0 0 0 3px rgba(39, 71, 163, 0.16); }
    label { display: block; margin-bottom: 14px; font-size: 14px; font-weight: 600; color: var(--pencil); }
    label > input, label > select { display: block; width: 100%; margin-top: 5px; font-weight: 400; }

    .card { background: var(--paper); border: 1px solid var(--rule); border-radius: 12px; padding: 24px; }

    /* ── כניסה: דף מחברת משובץ ── */
    .login-card { max-width: 400px; margin: 13vh auto 40px; padding: 40px 36px 28px; border-color: rgba(255,255,255,0.8); background: rgba(255,255,255,0.82); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); box-shadow: 0 30px 70px -30px rgba(37, 42, 54, 0.35); }
    .login-card h1 { font-size: 30px; font-weight: 300; margin-bottom: 6px; text-align: center; }
    .school-logo { display: block; width: 78%; max-width: 280px; height: auto; margin: -8px auto 22px; }
    .login-card .login-subtitle { text-align: center; }
    .help-wrap { position: relative; display: inline-flex; }
    #helpButton.has-hint::after { content: ''; position: absolute; top: 5px; left: 6px; width: 9px; height: 9px; border-radius: 50%; background: #b56602; box-shadow: 0 0 0 0 rgba(181,102,2,.6); animation: helpPulse 1.8s ease-out infinite; }
    #helpButton { position: relative; }
    @keyframes helpPulse { 70% { box-shadow: 0 0 0 9px rgba(181,102,2,0); } 100% { box-shadow: 0 0 0 0 rgba(181,102,2,0); } }
    .help-hint { position: absolute; top: calc(100% + 12px); left: 0; z-index: 60; width: 250px; display: flex; gap: 8px; align-items: flex-start; padding: 11px 12px 11px 10px; border-radius: 12px; background: #4a2a0e; color: #fff; font-size: 14.5px; line-height: 1.45; box-shadow: 0 12px 30px -10px rgba(40,20,5,.45); animation: pickerIn .3s ease-out; }
    .help-hint::before { content: ''; position: absolute; top: -6px; left: 22px; width: 12px; height: 12px; background: #4a2a0e; transform: rotate(45deg); }
    .help-hint[hidden] { display: none; }
    .help-hint span { flex: 1; }
    button.help-hint-close { flex: none; padding: 0 4px; border: 0; background: transparent; color: rgba(255,255,255,.8); font-size: 13px; line-height: 1.6; }
    button.help-hint-close:hover:not(:disabled) { background: transparent; color: #fff; }
    .help-backdrop { position: fixed; inset: 0; z-index: 80; background: rgba(30,24,18,.45); animation: fadeIn .2s; }
    .help-dialog { position: fixed; z-index: 81; top: 50%; left: 50%; transform: translate(-50%, -50%); width: min(820px, calc(100vw - 32px)); max-height: calc(100vh - 32px); overflow: auto; padding: 22px 24px 20px; border-radius: 18px; background: #fff; box-shadow: 0 30px 80px -20px rgba(30,20,10,.5); animation: fadeIn .2s; }
    .help-dialog[hidden], .help-backdrop[hidden] { display: none; }
    .help-head { display: flex; gap: 16px; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; }
    .help-head h2 { margin: 0 0 4px; font-size: 24px; font-weight: 500; }
    .help-head p { margin: 0; color: var(--pencil); }
    .help-dialog video { display: block; width: 100%; aspect-ratio: 16 / 9; border-radius: 12px; background: #1d1a17; }
    .help-actions { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; margin-top: 16px; }
    .help-pdf { display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 10px; background: var(--pen); color: #fff; font-weight: 500; text-decoration: none; }
    .help-pdf:hover { background: var(--pen-dark); }
    .help-note { color: var(--pencil); font-size: 14px; }
    @media (max-width: 640px) { .help-dialog { padding: 16px; } .help-head h2 { font-size: 20px; } .help-hint { width: 220px; left: -40px; } .help-hint::before { left: 58px; } }
    .guide-links { display: flex; justify-content: center; gap: 22px; flex-wrap: wrap; margin-top: 14px; }
    .guide-link { display: block; text-align: center; margin-top: 0; color: var(--pencil); font-size: 14px; text-decoration: underline; text-underline-offset: 3px; }
    .guide-link:hover { color: #5c3310; }
    .login-card form { margin-top: 28px; }
    .login-card button[type=submit] { width: 100%; padding: 11px; margin-top: 4px; display: inline-flex; align-items: center; justify-content: center; gap: 10px; }
    .login-card { position: relative; overflow: hidden; }
    .login-progress { position: absolute; top: 0; left: 0; right: 0; height: 4px; overflow: hidden; opacity: 0; transition: opacity .3s; }
    .login-progress::before { content: ''; position: absolute; top: 0; bottom: 0; width: 35%; border-radius: 4px; background: linear-gradient(90deg, transparent, #b56602, #e0a040, transparent); animation: loginSweep 1.4s ease-in-out infinite; }
    .login-card.is-loading .login-progress { opacity: 1; }
    .login-card.is-loading .school-logo { animation: logoBreath 2.2s ease-in-out infinite; }
    .btn-spinner { width: 17px; height: 17px; border-radius: 50%; border: 2.5px solid rgba(255,255,255,.35); border-top-color: #fff; animation: spin .8s linear infinite; flex: none; }
    .login-card.is-loading input { opacity: .6; }
    .login-card.is-loading button[type=submit]:disabled { opacity: 1; cursor: progress; }
    @keyframes loginSweep { from { left: -35%; } to { left: 100%; } }
    @keyframes logoBreath { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.035); opacity: .82; } }
    @media (prefers-reduced-motion: reduce) { .login-progress::before, .login-card.is-loading .school-logo { animation: none; } .login-progress::before { left: 0; width: 100%; } }
    .login-logo { display: none; }
    .login-subtitle { color: var(--pencil); margin: 0; }
    .error { color: var(--danger); min-height: 22px; margin: 12px 0 0; font-size: 14px; }

    /* ── סרגל עליון ── */
    .top-bar {
      position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 4px;
      padding: 12px 28px; background: rgba(255, 255, 255, 0.72); border-bottom: 1px solid rgba(207, 216, 228, 0.7);
      -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
    }
    .top-bar .brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .top-bar .brand-icon { display: none; }
    .top-bar .title { font-family: var(--display); font-weight: 500; font-size: 19px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .top-bar .spacer { flex: 1; }
    .top-bar .teacher-name { color: var(--pencil); font-size: 15px; margin-left: 10px; padding-left: 14px; border-left: 1px solid var(--rule); }
    .top-bar button svg { width: 17px; height: 17px; }
    .save-state { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: var(--pencil); margin-left: 10px; transition: opacity 0.4s; }
    .save-state.saving::before { content: ''; width: 11px; height: 11px; border-radius: 50%; border: 1.5px solid var(--rule-strong); border-top-color: var(--pen); animation: spin 0.7s linear infinite; }
    .save-state.saved { color: var(--pen); }
    .save-state.saved::before { content: '✓'; font-weight: 700; }
    .save-state.fading { opacity: 0; }

    .banner { margin: 18px 28px 0; padding: 10px 14px; border-radius: 8px; border: 1px solid var(--rule-strong); color: var(--graphite); font-size: 15px; }

    main { padding: 30px 28px 72px; max-width: 1240px; margin: 0 auto; }
    .tab-panel { background: rgba(255, 255, 255, 0.8); border: 1px solid rgba(255, 255, 255, 0.9); border-radius: 22px; padding: clamp(18px, 3vw, 36px); box-shadow: 0 30px 80px -40px rgba(37, 42, 54, 0.3); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); }
    .section-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }

    /* ── הודעות ── */
    .toast {
      position: fixed; bottom: 24px; left: 50%; z-index: 40; transform: translateX(-50%);
      display: flex; align-items: center; gap: 10px; max-width: min(520px, calc(100vw - 32px));
      padding: 11px 16px; border-radius: 10px; font-size: 15px; color: var(--graphite);
      background: var(--paper); border: 1px solid var(--rule-strong); box-shadow: 0 18px 40px -16px rgba(43, 47, 54, 0.35);
      animation: toastIn 0.25s var(--ease) both;
    }
    .toast.leaving { animation: toastOut 0.2s ease-in both; }
    .toast-icon { flex: none; width: 18px; height: 18px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #fff; background: var(--pen); }
    .toast.error .toast-icon { background: var(--danger); }
    @keyframes toastIn { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }
    @keyframes toastOut { to { opacity: 0; transform: translate(-50%, 6px); } }

    /* ── בחירת כיתה ותלמיד ── */
    .toolbar { display: flex; gap: 10px; align-items: flex-end; flex-wrap: wrap; margin-bottom: 30px; }
    .toolbar label { margin: 0; min-width: 180px; }
    .picker-toolbar .student-picker { min-width: 220px; flex: 0 1 280px; }
    .step-buttons { display: flex; gap: 4px; }

    .timetable-heading { margin-bottom: 18px; }
    .student-name { font-size: clamp(34px, 4.4vw, 50px); line-height: 1.05; font-weight: 300; letter-spacing: -1px; }
    .student-meta { display: flex; flex-wrap: wrap; gap: 14px; margin: 10px 0 0; color: var(--pencil); font-size: 16px; }
    .student-meta .class-name { color: var(--graphite); font-weight: 600; }
    .legend { display: flex; gap: 24px; flex-wrap: wrap; align-items: center; margin-bottom: 12px; font-size: 14px; color: var(--pencil); }
    .legend-item { display: inline-flex; align-items: center; gap: 8px; }
    .legend .mark { color: var(--graphite); }

    .avatar { flex: none; width: 30px; height: 30px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: var(--pen); background: var(--pen-soft); }

    /* ── מערכת השעות: דף מחברת משובץ ── */
    .timetable-wrapper { overflow-x: auto; border-top: 1.5px solid var(--graphite); }
    table.timetable { border-collapse: collapse; width: 100%; min-width: 720px; table-layout: fixed; }
    table.timetable th, table.timetable td { padding: 0; vertical-align: top; border: 1px solid var(--rule); font-size: 15px; }
    table.timetable tr > :first-child { border-right: none; }
    table.timetable tr > :last-child { border-left: none; }
    table.timetable thead th { border-top: none; border-bottom: 1px solid var(--rule-strong); padding: 12px 14px 10px; text-align: right; font-weight: 700; font-size: 15px; color: var(--graphite); }
    .day-pill { font-weight: 700; }
    table.timetable th.period-header { width: 58px; text-align: center; vertical-align: top; padding: 14px 0 0; }
    table.timetable thead th.period-header { padding: 12px 0 10px; font-weight: 600; font-size: 14px; color: var(--faint); }
    .period-number { font-size: 19px; font-weight: 300; color: var(--faint); }
    .period-time { unicode-bidi: isolate; display: block; text-align: inherit; font-size: 12px; color: var(--faint); }
    table.timetable td.no-slot { background-image: repeating-linear-gradient(-45deg, transparent 0 7px, var(--rule) 7px 8px); }

    /* גובה סמלי לתא מאפשר למשבצת למלא את כל גובה השורה (בלי רווח מתחת למסגרת) */
    table.timetable td.slot-cell { height: 1px; }
    .slot { position: relative; height: 100%; box-sizing: border-box; min-height: 72px; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px; transition: background 0.15s; }
    .slot-title { font-weight: 600; font-size: 15px; }
    .slot-title.regular { font-weight: 500; }
    .slot-detail { font-size: 13.5px; color: var(--pencil); }
    .slot-free { font-size: 14px; color: var(--faint); }

    /* שעה שיש בה שיעורים מיוחדים: עיגול עט כחול */
    td.slot-cell:has(.slot.has-options) { background: #e9eefb; }
    .slot.has-options { box-shadow: inset 0 0 0 1.5px rgba(39, 71, 163, 0.55); }
    .slot-hint { display: inline-flex; align-items: center; gap: 6px; align-self: flex-start; margin-top: auto; padding: 3px 10px 3px 9px; border-radius: 999px; font-size: 13px; font-weight: 600; color: #fff; background: var(--pen); box-shadow: 0 4px 10px -4px rgba(39, 71, 163, 0.6); }
    .slot-hint::before { content: '+'; font-size: 15px; line-height: 1; font-weight: 500; }
    .slot-hint.blocked { flex-wrap: wrap; row-gap: 0; max-width: 100%; border-radius: 12px; background: rgba(214, 69, 65, 0.09); color: #a23b36; box-shadow: inset 0 0 0 1px rgba(214, 69, 65, 0.28); font-weight: 500; }
    .slot-hint.blocked > span { white-space: nowrap; }
    @media (max-width: 1000px) { .slot-hint.blocked::before { display: none; } }
    .slot-hint { max-width: 100%; }
    .slot-hint.blocked::before { content: '⊘'; font-size: 13px; }
    .slot-cell .slot-hint { margin-top: auto; }
    .slot.has-options .slot-title { margin-bottom: 8px; }
    @media (hover: hover) { .slot.has-options.clickable:hover { background: #dde5fa; } .slot.has-options.clickable:hover .slot-hint { background: var(--pen-dark); } }

    /* שיעור מיוחד שנבחר: כל המשבצת נצבעת בזהב, עם תווית, והשיעור הרגיל מחוק */
    td.slot-cell:has(.slot.is-special) { background: var(--special); }
    .slot.is-special { box-shadow: inset 0 0 0 1.5px var(--special-line); color: var(--special-ink); }
    .slot.is-special .mark { background: none; padding: 0; margin: 0; }
    .slot.is-special .slot-title { color: var(--special-ink); }
    .slot.is-special .slot-detail { color: #8f7235; }
    .special-badge { align-self: flex-start; margin-bottom: 4px; padding: 1px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; color: #fff; background: #b8902c; }
    .special-swatch { width: 16px; height: 12px; border-radius: 3px; background: var(--special); box-shadow: inset 0 0 0 1.5px var(--special-line); }
    @media (hover: hover) { .slot.is-special.clickable:hover { background: #fbecb8; } }
    .slot-replaced { position: relative; align-self: flex-start; font-size: 13px; color: #a08955; }
    .slot-replaced::after { content: ''; position: absolute; right: -2px; left: -2px; top: 54%; height: 1.2px; background: #a08955; transform-origin: right; border-radius: 1px; }
    .slot.is-special .slot-title { font-size: 15.5px; font-weight: 700; margin-top: 1px; }

    .slot.clickable { cursor: pointer; }
    @media (hover: hover) { .slot.clickable:hover { background: var(--pen-soft); } }
    .slot.clickable:focus-visible { outline: none; box-shadow: inset 0 0 0 2px var(--pen); }
    .slot.picker-open { background: var(--pen-soft); box-shadow: inset 0 0 0 2px var(--pen); }

    /* התגובה לבחירה: הטוש נמשך על השם והעט מוחק את השיעור הרגיל */
    .slot.just-changed.is-special { animation: specialIn 0.5s var(--ease) both; }
    @keyframes specialIn { from { background: rgba(227, 189, 87, 0.55); } to { background: transparent; } }
    .slot.just-changed .slot-replaced::after { animation: strike 0.3s var(--ease) both; }
    @keyframes highlightDraw { from { background-size: 0% 74%; } to { background-size: 100% 74%; } }
    @keyframes strike { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    .picker-option.current .mark { animation: highlightDraw 0.4s var(--ease) both; }

    /* ── חלון הבחירה ── */
    .picker-backdrop { position: fixed; inset: 0; z-index: 20; background: transparent; }
    .slot-picker {
      position: fixed; z-index: 21; width: 320px; max-height: min(460px, 80vh); overflow-y: auto;
      background: var(--paper); border: 1px solid var(--rule-strong); border-radius: 10px; padding: 6px;
      box-shadow: 0 22px 50px -18px rgba(43, 47, 54, 0.35); animation: pickerIn 0.16s var(--ease) both;
    }
    @keyframes pickerIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
    .picker-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 10px 10px 10px; border-bottom: 1px solid var(--rule); margin-bottom: 4px; }
    .picker-header > div { display: flex; flex-direction: column; }
    .picker-header strong { font-family: var(--display); font-size: 17px; font-weight: 600; }
    .picker-header .secondary-text { font-size: 14px; }
    .picker-header .icon-button { width: 30px; height: 30px; font-size: 12px; border-color: transparent; color: var(--pencil); }
    .picker-options { display: flex; flex-direction: column; }
    .picker-divider { font-size: 13px; font-weight: 600; color: var(--faint); padding: 12px 10px 4px; }
    .picker-option { display: flex; align-items: center; gap: 12px; width: 100%; text-align: right; justify-content: flex-start; background: transparent; color: var(--graphite); border: none; border-radius: 6px; padding: 10px; font-weight: 400; }
    .picker-option:hover:not(:disabled) { background: var(--pen-soft); border: none; }
    .picker-option.current, .picker-option.current:hover:not(:disabled) { background: transparent; }
    .picker-dot, .picker-check { display: none; }
    .picker-text { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .picker-text strong { font-weight: 600; font-size: 15.5px; align-self: flex-start; }
    .picker-text .secondary-text { font-size: 14px; }
    .picker-option .chip { font-size: 13px; color: var(--faint); white-space: nowrap; }
    .picker-option + .picker-option { border-top: 1px solid var(--rule); border-radius: 0; }
    .picker-option:disabled { opacity: 1; cursor: default; }
    .picker-option:disabled .picker-text, .picker-option:disabled .chip { opacity: 0.45; }
    .picker-blocked { margin: 2px 6px 8px; padding: 10px 12px; border-radius: 8px; background: #f6f2e9; color: var(--graphite); font-size: 14px; line-height: 1.5; }
    .picker-blocked strong { display: block; font-weight: 600; }

    /* ── עריכת המערכת ── */
    .edit-slot { position: relative; display: flex; flex-direction: column; min-height: 72px; padding: 8px; }
    .edit-input { width: 100%; border: 1px solid transparent; background: transparent; padding: 6px 28px 6px 8px; font-size: 15px; font-weight: 500; border-radius: 6px; }
    .edit-input::placeholder { color: transparent; font-weight: 400; }
    .edit-input:hover { border-color: var(--rule-strong); background: var(--paper); }
    .edit-input:hover::placeholder, .edit-input:focus::placeholder { color: var(--faint); }
    .edit-input:focus { background: var(--paper); }
    td.is-empty .edit-input::placeholder { color: var(--faint); }
    td.is-empty .edit-input:not(:focus) { border-style: dashed; border-color: var(--rule-strong); }
    .clear-slot { position: absolute; top: 12px; right: 10px; width: 24px; height: 24px; padding: 0; font-size: 11px; border-radius: 50%; background: transparent; border-color: transparent; color: var(--faint); opacity: 0; }
    td:hover .clear-slot, .edit-input:focus + .clear-slot, .clear-slot:focus-visible { opacity: 1; }
    .clear-slot:hover:not(:disabled) { background: #fbf0f0; color: var(--danger); border-color: transparent; }
    td.is-empty .clear-slot { display: none; }
    .edit-note { font-size: 12.5px; padding: 3px 8px 0; color: var(--pencil); min-height: 0; }
    td.is-added { background: #eef3fd; }
    td.is-added .edit-note, td.is-changed .edit-note { color: var(--pen); font-weight: 600; }
    td.is-changed { background: #eef3fd; }
    td.is-removed { background: #f7f4f4; }
    td.is-removed .edit-note { color: var(--pencil); text-decoration: line-through; }
    td.is-gap { background: #fdecec; box-shadow: inset 0 0 0 1.5px var(--danger); }
    td.is-gap .edit-input:not(:focus) { border-color: var(--danger); }
    td.is-gap .edit-note { color: var(--danger); font-weight: 600; }
    .edit-bar { position: sticky; bottom: 16px; z-index: 4; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 20px; padding: 12px 14px 12px 12px; border-radius: 14px; background: rgba(255,255,255,0.94); border: 1px solid var(--rule-strong); box-shadow: 0 18px 40px -22px rgba(37, 42, 54, 0.35); }
    .edit-summary { flex: 1 1 240px; margin: 0; font-size: 15px; color: var(--pencil); }
    .edit-bar.has-changes .edit-summary { color: var(--graphite); font-weight: 500; }
    .edit-bar.has-error { border-color: var(--danger); background: #fff7f7; }
    .edit-bar.has-error .edit-summary { color: var(--danger); font-weight: 600; }

    /* ── ניהול תלמידים ── */
    .card + .card { margin-top: 20px; }
    .class-row { display: flex; gap: 8px; flex: 1; min-width: 0; }
    .class-row input { flex: 1; min-width: 0; max-width: 340px; }
    .class-list li { flex-wrap: wrap; }
    .card-note { margin: -4px 0 14px; color: var(--pencil); font-size: 14.5px; }
    .lesson-entry { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1; }
    .lesson-swatch { flex: none; width: 10px; height: 34px; border-radius: 4px; background: var(--special-line); }
    .lesson-text { display: flex; flex-direction: column; min-width: 0; }
    .lesson-text .secondary-text { font-size: 13.5px; }
    .lesson-item { align-items: flex-start; flex-wrap: wrap; gap: 10px 16px; }
    .lesson-item .lesson-entry { flex: 0 0 170px; padding-top: 4px; }
    .lesson-hours { flex: 1; min-width: 220px; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    .lesson-hours > .secondary-text { font-size: 13.5px; }
    .hour-chip { display: inline-flex; align-items: center; gap: 6px; padding: 3px 4px 3px 10px; border-radius: 999px; background: var(--special); box-shadow: inset 0 0 0 1px var(--special-line); color: var(--special-ink); font-size: 13.5px; font-weight: 600; }
    .hour-chip.locked { background: #f3f1ec; box-shadow: inset 0 0 0 1px var(--rule-strong); color: var(--faint); text-decoration: line-through; }
    .hour-count { font-weight: 400; font-size: 12.5px; opacity: 0.8; }
    .hour-remove { width: 22px; height: 22px; padding: 0; border-radius: 50%; border: none; background: transparent; color: var(--special-ink); font-size: 11px; }
    .hour-remove:hover:not(:disabled) { background: rgba(109, 79, 13, 0.12); border: none; }
    .hour-select { width: auto; min-width: 140px; padding: 4px 10px; font-size: 13.5px; height: 30px; }
    .list { list-style: none; margin: 0; padding: 0; }
    .list li { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 4px; }
    .list li + li { border-top: 1px solid var(--rule); }
    .list .student { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .secondary-text { color: var(--pencil); font-size: 14px; }
    .badge { font-size: 13px; color: var(--pencil); white-space: nowrap; }
    .empty { color: var(--pencil); padding: 24px 8px; text-align: center; }

    /* ── המתנה ── */
    .busy-overlay { position: fixed; inset: 0; z-index: 30; display: flex; align-items: flex-start; justify-content: center; padding-top: 74px; animation: fadeIn 0.15s 0.25s both; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .busy-overlay span { display: flex; align-items: center; gap: 10px; padding: 8px 14px; border-radius: 999px; font-size: 14px; background: var(--paper); border: 1px solid var(--rule-strong); color: var(--pencil); }
    .busy-overlay span::before { content: ''; width: 13px; height: 13px; border-radius: 50%; border: 2px solid var(--rule); border-top-color: var(--pen); animation: spin 0.7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .print-only { display: none; }

    @media (max-width: 700px) {
      .top-bar { padding: 10px 16px; }
      .top-bar .teacher-name, .button-label { display: none; }
      main { padding: 22px 16px 60px; }
      .toolbar label { min-width: 0; flex: 1 1 100% !important; }
      .step-buttons { flex: 1; }
    }
    @media (max-width: 600px) {
      .picker-backdrop { background: rgba(43, 47, 54, 0.28); }
      .slot-picker { left: 0 !important; right: 0; bottom: 0; top: auto !important; width: auto; max-height: 78vh; border-radius: 14px 14px 0 0; padding: 8px 8px 22px; animation: sheetUp 0.28s var(--ease) both; }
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
      .card { border: none; padding: 0; }
      table.timetable { min-width: 0; }
      .mark { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      * { animation: none !important; }
    }
  </style>
</head>
<body>

  <section id="loginView" class="card login-card">
    <div class="login-progress" aria-hidden="true"></div>
    <img class="school-logo" src="https://danosy.github.io/teachers-timetable/logo.png" width="640" height="427" alt="שדמה — האנתרופוסופי ברחובות">
    <h1>שיבוץ שיעורים</h1>
    <p class="login-subtitle">השבוע של כל תלמיד, עם השיעורים המיוחדים</p>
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
    <div class="guide-links">
      <a class="guide-link" href="https://danosy.github.io/teachers-timetable/guide-he.pdf" target="_blank" rel="noopener">מדריך שימוש (PDF)</a>
      <a class="guide-link" href="https://danosy.github.io/teachers-timetable/guide-video.mp4" target="_blank" rel="noopener">סרטון הדרכה</a>
    </div>
  </section>

  <div id="applicationView" hidden>
    <header class="top-bar no-print">
      <span class="brand"><span class="brand-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></span><span class="title">מערכת שיבוץ שיעורים</span></span>
      <span class="spacer"></span>
      <span id="saveState" class="save-state" aria-live="polite" hidden></span>
      <span id="teacherNameLabel" class="teacher-name"></span>
      <button id="editScheduleButton" class="ghost" type="button" data-label="עריכת מערכת"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M10 17l5-5 2 2-5 5h-2z"/></svg><span class="button-label">עריכת מערכת</span></button>
      <button id="manageButton" class="ghost" type="button" data-label="ניהול"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M18 8v6M15 11h6"/></svg><span class="button-label">ניהול</span></button>
      <span class="help-wrap">
        <button id="helpButton" class="ghost" type="button" title="עזרה: מדריך וסרטון הדרכה"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.5-2.7 4"/><circle cx="12" cy="17.4" r=".6" fill="currentColor"/></svg><span class="button-label">עזרה</span></button>
        <span id="helpHint" class="help-hint no-print" role="status" hidden>
          <span>חדשים כאן? כאן יש מדריך וסרטון הדרכה קצר</span>
          <button id="helpHintClose" class="help-hint-close" type="button" aria-label="סגירה">✕</button>
        </span>
      </span>
      <button id="refreshButton" class="ghost icon-only" type="button" title="רענון" aria-label="רענון"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></button>
      <button id="logoutButton" class="ghost" type="button"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/></svg><span class="button-label">יציאה</span></button>
    </header>
    <div id="closedBanner" class="banner no-print" hidden>השיבוץ סגור כרגע. אפשר רק לצפות.</div>
    <div id="statusMessage" class="toast no-print" role="status" aria-live="polite" hidden></div>
    <main>
      <section id="studentTab" class="tab-panel"></section>
      <section id="manageStudentsTab" class="tab-panel" hidden></section>
      <section id="editScheduleTab" class="tab-panel" hidden></section>
    </main>
  </div>

  <div id="pickerBackdrop" class="picker-backdrop no-print" hidden></div>
  <div id="helpBackdrop" class="help-backdrop no-print" hidden></div>
  <div id="helpDialog" class="help-dialog no-print" role="dialog" aria-modal="true" aria-labelledby="helpTitle" hidden>
    <div class="help-head">
      <div>
        <h2 id="helpTitle">עזרה</h2>
        <p>סרטון קצר שמראה איך עובדים עם המערכת, ומדריך מלא צעד אחרי צעד.</p>
      </div>
      <button id="helpClose" class="secondary icon-button" type="button" aria-label="סגירה">✕</button>
    </div>
    <video id="helpVideo" controls preload="none" playsinline poster="https://danosy.github.io/teachers-timetable/help-poster.jpg">
      <source src="https://danosy.github.io/teachers-timetable/guide-video.mp4" type="video/mp4">
    </video>
    <div class="help-actions">
      <a class="help-pdf" href="https://danosy.github.io/teachers-timetable/guide-he.pdf" target="_blank" rel="noopener"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>פתיחת המדריך המלא (PDF)</a>
      <span class="help-note">אפשר להדפיס את המדריך ולשמור ליד המחשב.</span>
    </div>
  </div>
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
    manageClassId: '',
    editClassId: ''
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
  // לעדכן יחד עם APP_VERSION בשרת בכל פרסום: דף ישן שנשאר פתוח יטען את עצמו מחדש
  const APP_VERSION = '33';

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
    const loginCard = document.getElementById('loginView');
    const loginInputs = loginCard.querySelectorAll('input');
    const showLoginStep = text => {
      loginButton.replaceChildren(element('span', { className: 'btn-spinner' }), element('span', { text: text }));
    };
    loginCard.classList.add('is-loading');
    loginCard.setAttribute('aria-busy', 'true');
    loginInputs.forEach(input => { input.readOnly = true; });
    showLoginStep('מתחבר…');
    // הכניסה לוקחת כמה שניות: מחליפים את הטקסט כדי שיהיה ברור שמשהו קורה
    const loginStepTimers = [
      setTimeout(() => showLoginStep('בודק את הפרטים…'), 1500),
      setTimeout(() => showLoginStep('טוען את המערכות…'), 3500),
      setTimeout(() => showLoginStep('עוד רגע…'), 7500)
    ];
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
        maybeShowHelpHint();
      } else {
        await loadData();
      }
    } catch (error) {
      loginMessage.textContent = errorText(error);
    } finally {
      loginStepTimers.forEach(clearTimeout);
      loginCard.classList.remove('is-loading');
      loginCard.removeAttribute('aria-busy');
      loginInputs.forEach(input => { input.readOnly = false; });
      loginButton.disabled = false;
      loginButton.textContent = 'כניסה';
    }
  }

  // ─────────────── עזרה ───────────────

  const HELP_SEEN_KEY = 'helpSeen';

  function helpWasSeen() {
    try { return localStorage.getItem(HELP_SEEN_KEY) === '1'; } catch (error) { return true; }
  }

  function markHelpSeen() {
    try { localStorage.setItem(HELP_SEEN_KEY, '1'); } catch (error) { /* לא קריטי */ }
    document.getElementById('helpButton').classList.remove('has-hint');
    document.getElementById('helpHint').hidden = true;
  }

  /** בכניסה הראשונה מהמחשב/הטלפון הזה: נקודה מהבהבת ובועה שמפנה לעזרה. */
  function maybeShowHelpHint() {
    if (helpWasSeen()) {
      return;
    }
    document.getElementById('helpButton').classList.add('has-hint');
    document.getElementById('helpHint').hidden = false;
  }

  function openHelp() {
    markHelpSeen();
    document.getElementById('helpBackdrop').hidden = false;
    document.getElementById('helpDialog').hidden = false;
    document.getElementById('helpClose').focus();
  }

  function closeHelp() {
    const dialog = document.getElementById('helpDialog');
    if (dialog.hidden) {
      return;
    }
    document.getElementById('helpVideo').pause();
    dialog.hidden = true;
    document.getElementById('helpBackdrop').hidden = true;
    document.getElementById('helpButton').focus();
  }

  document.getElementById('helpButton').addEventListener('click', openHelp);
  document.getElementById('helpClose').addEventListener('click', closeHelp);
  document.getElementById('helpBackdrop').addEventListener('click', closeHelp);
  document.getElementById('helpHintClose').addEventListener('click', markHelpSeen);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeHelp(); } });

  function showLogin(message) {
    sessionToken = null;
    applicationData = null;
    storeToken(null);
    closeHelp();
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
      maybeShowHelpHint();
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

  /** אם בשרת יש גרסה חדשה יותר של הדף, טוענים מחדש (פעם אחת לכל גרסה). ההתחברות נשמרת. */
  function reloadIfOutdated(serverVersion) {
    if (!serverVersion || serverVersion === APP_VERSION || (window.google && google.script && google.script.run)) { return false; }
    try {
      if (window.sessionStorage.getItem('reloadedForVersion') === serverVersion) { return false; }
      window.sessionStorage.setItem('reloadedForVersion', serverVersion);
    } catch (error) { return false; }
    window.location.replace(window.location.pathname + '?v=' + encodeURIComponent(serverVersion));
    return true;
  }

  function applyData(data) {
    if (reloadIfOutdated(data.appVersion)) { return; }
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
    const timeRange = timeSlot.startTime ? ' (\u2066' + timeSlot.startTime + (timeSlot.endTime ? '–' + timeSlot.endTime : '') + '\u2069)' : '';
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

  function isLockedTimeSlot(timeSlot) {
    return Boolean(timeSlot) && (applicationData.lockedPeriodNumbers || []).indexOf(Number(timeSlot.periodNumber)) !== -1;
  }

  function subjectKey(subject) {
    return String(subject || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  /**
   * כלל: בשבוע אחד אפשר לפספס כל מקצוע רגיל רק פעם אחת.
   * מחזיר את השיבוץ הקיים שכבר מפספס את המקצוע של השעה הזו (בשעה אחרת), או null.
   */
  function missedSubjectClash(student, timeSlotId) {
    const regularLesson = indexes.regularLessonByClassAndTimeSlot.get(student.classId + '|' + timeSlotId);
    const subject = regularLesson && regularLesson.subject ? regularLesson.subject : '';
    if (subjectKey(subject) === '') { return null; }
    const clashing = applicationData.assignments.find(assignment => {
      if (assignment.studentId !== student.studentId || assignment.timeSlotId === timeSlotId) { return false; }
      const otherLesson = indexes.regularLessonByClassAndTimeSlot.get(student.classId + '|' + assignment.timeSlotId);
      return Boolean(otherLesson) && subjectKey(otherLesson.subject) === subjectKey(subject);
    });
    return clashing ? { subject: subject, timeSlotId: clashing.timeSlotId, lesson: indexes.specialLessonById.get(clashing.specialLessonId) } : null;
  }

  function lessonDetails(lesson) {
    return [lesson.teacherName, lesson.room].filter(Boolean).join(', ');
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
        ? element('span', { className: 'period-time', dir: 'ltr', text: anyTimeSlotInRow.startTime + (anyTimeSlotInRow.endTime ? '–' + anyTimeSlotInRow.endTime : '') })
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
      container.append(element('div', { className: 'card' }, element('p', { className: 'empty', text: 'אין תלמידים בכיתה הזו. אפשר להוסיף תלמידים במסך "ניהול".' })));
      return;
    }

    const studentAssignments = applicationData.assignments.filter(assignment => assignment.studentId === student.studentId);
    const slotsWithOptions = applicationData.timeSlots.filter(timeSlot => !isLockedTimeSlot(timeSlot) && (indexes.specialLessonsByTimeSlot.get(timeSlot.timeSlotId) || []).length > 0).length;
    const chosenText = studentAssignments.length === 0 ? 'עוד לא נבחרו שיעורים מיוחדים'
      : studentAssignments.length === 1 ? 'שיעור מיוחד אחד' : studentAssignments.length + ' שיעורים מיוחדים';
    container.append(element('div', { className: 'timetable-heading' }, [
      element('h1', { className: 'student-name', text: student.studentName }),
      element('p', { className: 'student-meta' }, [
        element('span', { className: 'class-name', text: className(student.classId) }),
        element('span', { text: chosenText + (slotsWithOptions > 0 ? ' מתוך ' + slotsWithOptions + ' שעות אפשריות' : '') })
      ])
    ]));
    container.append(element('div', { className: 'legend no-print' }, [
      element('span', { className: 'legend-item' }, [element('span', { className: 'option-mark' }), applicationData.assignmentOpen ? 'אפשר לבחור שיעור מיוחד' : 'יש שיעור מיוחד בשעה הזו']),
      element('span', { className: 'legend-item' }, [element('span', { className: 'special-swatch' }), 'שיעור מיוחד שנבחר במקום השיעור הרגיל'])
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
    // בשעות נעולות (השיעור הראשי) אי אפשר לבחור שיעור מיוחד
    const lessonsInSlot = isLockedTimeSlot(timeSlot) ? [] : (indexes.specialLessonsByTimeSlot.get(timeSlot.timeSlotId) || []);
    // שעה שבה התלמיד/ה כבר מפספס/ת את אותו מקצוע בשעה אחרת: חסומה לגמרי
    const clash = !assignment && lessonsInSlot.length > 0 ? missedSubjectClash(student, timeSlot.timeSlotId) : null;
    const canChoose = lessonsInSlot.length > 0 && applicationData.assignmentOpen && !clash;

    let classNames = 'slot';
    let style = null;
    let content;
    if (assignment) {
      const lesson = indexes.specialLessonById.get(assignment.specialLessonId);
      classNames += ' is-special';
      style = '--hue: ' + hueFor(lesson.specialLessonId);
      content = [
        element('span', { className: 'special-badge', text: 'שיעור מיוחד' }),
        regularSubject ? element('span', { className: 'slot-replaced', title: 'במקום ' + regularSubject, text: 'במקום ' + regularSubject }) : null,
        element('strong', { className: 'slot-title' }, element('span', { className: 'mark', text: lesson.lessonName })),
        lessonDetails(lesson) ? element('span', { className: 'slot-detail', text: lessonDetails(lesson) }) : null
      ];
    } else {
      content = [
        regularSubject
          ? element('span', { className: 'slot-title regular', text: regularSubject })
          : element('span', { className: 'slot-free', text: 'שעה פנויה' }),
        regularLesson && regularLesson.teacherName ? element('span', { className: 'slot-detail', text: regularLesson.teacherName }) : null
      ];
      if (clash) {
        const clashTimeSlot = indexes.timeSlotById.get(clash.timeSlotId);
        classNames += ' is-blocked';
        content.push(element('span', {
          className: 'slot-hint blocked no-print',
          title: student.studentName + ' כבר מפספס/ת ' + clash.subject + ' השבוע, בשביל "' + (clash.lesson ? clash.lesson.lessonName : 'שיעור מיוחד') + '". אפשר לפספס כל מקצוע רק פעם אחת בשבוע.',
        }, [
          element('span', { text: 'כבר פוספס' }),
          clashTimeSlot ? element('span', { className: 'hint-where', text: '(' + clashTimeSlot.dayName + ' ' + clashTimeSlot.periodNumber + ')' }) : null
        ]));
      } else if (lessonsInSlot.length > 0) {
        classNames += ' has-options';
        content.push(element('span', { className: 'slot-hint no-print', text: lessonsInSlot.length === 1 ? 'אפשרות אחת' : lessonsInSlot.length + ' אפשרויות' }));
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

    const clash = missedSubjectClash(student, timeSlot.timeSlotId);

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
        disabled: !applicationData.assignmentOpen || Boolean(lessonId && clash && !isCurrent),
        onClick: () => choose(lessonId)
      }, [
        element('span', { className: 'picker-dot' }),
        element('span', { className: 'picker-text' }, [
          element('strong', {}, isCurrent ? element('span', { className: 'mark', text: title }) : title),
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
        clash && lessonsInSlot.length > 0 ? element('p', { className: 'picker-blocked', role: 'note' }, [
          element('strong', { text: student.studentName + ' כבר מפספס/ת ' + clash.subject + ' השבוע' }),
          'בשביל "' + (clash.lesson ? clash.lesson.lessonName : 'שיעור מיוחד') + '" (' + timeSlotLabel(clash.timeSlotId).replace(/ \(.*\)$/, '') + ')' +
          '. אפשר לפספס כל מקצוע רק פעם אחת בשבוע.'
        ]) : null,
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

  function sameLessonName(first, second) {
    const key = name => String(name).replace(/\s+/g, ' ').trim().toLowerCase();
    return key(first) === key(second);
  }

  function removeLessonFromSlot(lesson, timeSlot, assignedCount) {
    const label = timeSlotLabel(timeSlot.timeSlotId);
    const warning = assignedCount === 0 ? ''
      : '\n' + (assignedCount === 1 ? 'תלמיד/ה אחד/ת שמשובץ/ת אליו יחזור/תחזור' : assignedCount + ' תלמידים שמשובצים אליו יחזרו') + ' לשיעור הרגיל.';
    if (!window.confirm('להסיר את "' + lesson.lessonName + '" מ' + label + '?\nהשיעור יוסר מהשעה הזו לכל הכיתות.' + warning)) {
      return;
    }
    runAction('removeLessonFromTimeSlot', [lesson.specialLessonId], '"' + lesson.lessonName + '" הוסר מ' + label + '.');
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

  function studentCountText(count) {
    return count === 0 ? 'אין תלמידים' : count === 1 ? 'תלמיד/ה אחד/ת' : count + ' תלמידים';
  }

  function buildClassesCard() {
    const classRows = applicationData.classes.map(classRecord => {
      const studentCount = (indexes.studentsByClass.get(classRecord.classId) || []).length;
      const nameInput = element('input', {
        type: 'text', maxlength: '40', value: classRecord.className,
        id: 'className-' + classRecord.classId, 'aria-label': 'שם הכיתה ' + classRecord.className
      });
      const saveButton = element('button', { type: 'submit', className: 'secondary', text: 'שמירת השם', disabled: true });
      nameInput.addEventListener('input', () => {
        const newName = nameInput.value.replace(/\s+/g, ' ').trim();
        saveButton.disabled = newName === '' || newName === classRecord.className;
      });
      return element('li', {}, [
        element('form', {
          className: 'class-row',
          onSubmit: event => {
            event.preventDefault();
            if (saveButton.disabled) { return; }
            runAction('renameClass', [classRecord.classId, nameInput.value], 'שם הכיתה עודכן.');
          }
        }, [nameInput, saveButton]),
        element('span', { className: 'badge', text: studentCountText(studentCount) }),
        element('button', {
          type: 'button', className: 'danger', text: 'מחיקה',
          onClick: () => {
            const warning = studentCount > 0
              ? '\nגם ' + studentCountText(studentCount) + ' שבה, השיבוצים שלהם והמערכת של הכיתה יימחקו.'
              : '\nגם המערכת של הכיתה תימחק.';
            if (window.confirm('למחוק את ' + classRecord.className + '?' + warning)) {
              runAction('removeClass', [classRecord.classId], classRecord.className + ' נמחקה.');
            }
          }
        })
      ]);
    });

    const newClassInput = element('input', { type: 'text', id: 'newClassName', maxlength: '40', placeholder: 'למשל: כיתת שיבולת', required: 'required' });
    const addClassForm = element('form', {
      className: 'toolbar',
      onSubmit: event => {
        event.preventDefault();
        const className = newClassInput.value.replace(/\s+/g, ' ').trim();
        if (className === '') { return; }
        runAction('addClass', [className], className + ' נוספה.');
      }
    }, [
      element('label', {}, ['כיתה חדשה', newClassInput]),
      element('button', { type: 'submit', id: 'addClassButton', text: 'הוספת כיתה' })
    ]);

    return element('div', { className: 'card' }, [
      element('h2', { text: 'כיתות' }),
      addClassForm,
      classRows.length === 0
        ? element('p', { className: 'empty', text: 'אין עדיין כיתות. הוסיפו כיתה כדי להתחיל.' })
        : element('ul', { className: 'list class-list' }, classRows)
    ]);
  }

  function buildLessonCatalogCard() {
    const nameInput = element('input', { type: 'text', id: 'newLessonName', maxlength: '40', placeholder: 'למשל: אוריתמיקה', required: 'required' });
    const teacherInput = element('input', { type: 'text', id: 'newLessonTeacher', maxlength: '40', placeholder: 'לא חובה' });
    const roomInput = element('input', { type: 'text', id: 'newLessonRoom', maxlength: '40', placeholder: 'לא חובה' });
    const addForm = element('form', {
      className: 'toolbar',
      onSubmit: event => {
        event.preventDefault();
        const lessonName = nameInput.value.replace(/\s+/g, ' ').trim();
        if (lessonName === '') { return; }
        runAction('addCatalogLesson', [lessonName, teacherInput.value, roomInput.value],
          '"' + lessonName + '" נוסף לרשימה. עכשיו אפשר להוסיף אותו לשעות במערכת.');
      }
    }, [
      element('label', {}, ['שם השיעור', nameInput]),
      element('label', {}, ['מורה', teacherInput]),
      element('label', {}, ['חדר', roomInput]),
      element('button', { type: 'submit', id: 'addLessonButton', text: 'הוספת שיעור' })
    ]);

    const rows = applicationData.lessonCatalog.map(entry => {
      const occurrences = applicationData.specialLessons
        .filter(lesson => sameLessonName(lesson.lessonName, entry.lessonName))
        .sort((first, second) => {
          const a = indexes.timeSlotById.get(first.timeSlotId), b = indexes.timeSlotById.get(second.timeSlotId);
          return (a && b) ? (indexes.orderedDayNames.indexOf(a.dayName) - indexes.orderedDayNames.indexOf(b.dayName)) || (a.periodNumber - b.periodNumber) : 0;
        });
      const assignedCount = occurrences
        .reduce((total, lesson) => total + (indexes.assignmentsByLesson.get(lesson.specialLessonId) || []).length, 0);
      const hourChips = occurrences.map(lesson => {
        const timeSlot = indexes.timeSlotById.get(lesson.timeSlotId);
        const count = (indexes.assignmentsByLesson.get(lesson.specialLessonId) || []).length;
        const shortLabel = timeSlot ? timeSlot.dayName + ' ' + timeSlot.periodNumber : lesson.timeSlotId;
        const locked = isLockedTimeSlot(timeSlot);
        return element('span', { className: 'hour-chip' + (locked ? ' locked' : ''), title: timeSlotLabel(lesson.timeSlotId) + (locked ? ' — שעה נעולה: אי אפשר לבחור בה שיעור מיוחד' : '') }, [
          element('span', { text: shortLabel }),
          count > 0 ? element('span', { className: 'hour-count', text: count === 1 ? 'משובץ/ת 1' : count + ' משובצים' }) : null,
          element('button', {
            type: 'button', className: 'hour-remove', text: '✕',
            'aria-label': 'הסרת ' + entry.lessonName + ' מ' + timeSlotLabel(lesson.timeSlotId),
            onClick: () => removeLessonFromSlot(lesson, timeSlot || { timeSlotId: lesson.timeSlotId }, count)
          })
        ]);
      });
      const usedTimeSlotIds = new Set(occurrences.map(lesson => lesson.timeSlotId));
      const hourChoice = element('select', { className: 'hour-select', 'aria-label': 'שעה להוספת ' + entry.lessonName },
        [element('option', { value: '', text: 'הוספה לשעה…' })].concat(indexes.orderedDayNames.map(dayName => element('optgroup', { label: 'יום ' + dayName },
          applicationData.timeSlots
            .filter(timeSlot => timeSlot.dayName === dayName && !usedTimeSlotIds.has(timeSlot.timeSlotId) && !isLockedTimeSlot(timeSlot))
            .sort((first, second) => first.periodNumber - second.periodNumber)
            .map(timeSlot => element('option', {
              value: timeSlot.timeSlotId,
              text: 'שעה ' + timeSlot.periodNumber + (timeSlot.startTime ? ' (\u2066' + timeSlot.startTime + (timeSlot.endTime ? '–' + timeSlot.endTime : '') + '\u2069)' : '')
            }))))));
      hourChoice.addEventListener('change', () => {
        if (hourChoice.value) {
          runAction('addLessonToTimeSlot', [entry.lessonName, hourChoice.value], '"' + entry.lessonName + '" נוסף ל' + timeSlotLabel(hourChoice.value) + '.');
        }
      });
      return element('li', { className: 'lesson-item' }, [
        element('span', { className: 'lesson-entry' }, [
          element('span', { className: 'lesson-swatch' }),
          element('span', { className: 'lesson-text' }, [
            element('strong', { text: entry.lessonName }),
            lessonDetails(entry) ? element('span', { className: 'secondary-text', text: lessonDetails(entry) }) : null
          ])
        ]),
        element('div', { className: 'lesson-hours' }, [
          ...hourChips,
          occurrences.length === 0 ? element('span', { className: 'secondary-text', text: 'עוד לא נוסף לשום שעה' }) : null,
          hourChoice
        ]),
        element('button', {
          type: 'button', className: 'danger', text: 'מחיקה',
          onClick: () => {
            let warning = '';
            if (occurrences.length > 0) {
              warning = '\nהשיעור יוסר מכל השעות שבהן הוא מתקיים (' + occurrences.length + ')';
              warning += assignedCount === 0 ? '.' : assignedCount === 1 ? ', ושיבוץ אחד אליו יימחק.' : ', ו-' + assignedCount + ' שיבוצים אליו יימחקו.';
            }
            if (window.confirm('למחוק את "' + entry.lessonName + '" מרשימת השיעורים המיוחדים?' + warning)) {
              runAction('removeCatalogLesson', [entry.lessonName], '"' + entry.lessonName + '" נמחק.');
            }
          }
        })
      ]);
    });

    return element('div', { className: 'card', id: 'lessonCatalogCard' }, [
      element('h2', { text: 'שיעורים מיוחדים' }),
      element('p', { className: 'card-note', text: 'מגדירים שיעור פעם אחת, ואז בוחרים באילו שעות הוא מתקיים (לכל הכיתות). ' + ((applicationData.lockedPeriodNumbers || []).length ? 'בשעות ' + applicationData.lockedPeriodNumbers.join(' ו-') + ' (השיעור הראשי) אין שיעורים מיוחדים.' : '') }),
      addForm,
      rows.length === 0
        ? element('p', { className: 'empty', text: 'אין עדיין שיעורים מיוחדים.' })
        : element('ul', { className: 'list lesson-list' }, rows)
    ]);
  }

  function renderManageStudentsTab() {
    const container = document.getElementById('manageStudentsTab');
    container.replaceChildren(element('div', { className: 'section-heading' }, [
      element('h2', { text: 'ניהול: כיתות, תלמידים ושיעורים מיוחדים' }),
      element('button', { type: 'button', className: 'secondary', text: 'חזרה למערכת השעות', onClick: () => showTab('studentTab') })
    ]));
    container.append(buildClassesCard(), buildLessonCatalogCard());
    if (applicationData.classes.length === 0) {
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

  // ─────────────── לשונית: עריכת המערכת הרגילה ───────────────

  // טיוטה של המערכת שבעריכה: מה שמוצג בשדות עד שלוחצים "שמירה"
  let scheduleDraft = null;

  function savedScheduleOf(classId) {
    const saved = new Map();
    applicationData.classSchedule
      .filter(entry => entry.classId === classId && entry.subject)
      .forEach(entry => saved.set(entry.timeSlotId, { subject: entry.subject, teacherName: entry.teacherName || '' }));
    return saved;
  }

  function ensureDraft() {
    if (!indexes.classById.has(selection.editClassId)) {
      selection.editClassId = selection.studentClassId || (applicationData.classes[0] ? applicationData.classes[0].classId : '');
    }
    if (!scheduleDraft || scheduleDraft.classId !== selection.editClassId) {
      scheduleDraft = { classId: selection.editClassId, entries: savedScheduleOf(selection.editClassId) };
    }
  }

  function draftChangeCount() {
    if (!scheduleDraft || !applicationData) { return 0; }
    const saved = savedScheduleOf(scheduleDraft.classId);
    let changes = 0;
    applicationData.timeSlots.forEach(timeSlot => {
      const before = saved.get(timeSlot.timeSlotId);
      const after = scheduleDraft.entries.get(timeSlot.timeSlotId);
      if ((before ? before.subject : '') !== (after ? after.subject : '')) { changes++; }
    });
    return changes;
  }

  function confirmDiscardDraft() {
    if (draftChangeCount() === 0) { scheduleDraft = null; return true; }
    if (window.confirm('יש שינויים במערכת שלא נשמרו. לצאת בלי לשמור?')) { scheduleDraft = null; return true; }
    return false;
  }

  /** משבצות ריקות שנמצאות בין שני שיעורים באותו יום (אותו כלל שהשרת בודק). */
  function findDraftGaps() {
    const gaps = [];
    indexes.orderedDayNames.forEach(dayName => {
      const slotsOfDay = indexes.orderedPeriodNumbers
        .map(periodNumber => indexes.timeSlotByDayAndPeriod.get(dayName + '|' + periodNumber))
        .filter(Boolean);
      const filled = slotsOfDay.map(timeSlot => scheduleDraft.entries.has(timeSlot.timeSlotId));
      const first = filled.indexOf(true);
      const last = filled.lastIndexOf(true);
      for (let position = first + 1; first !== -1 && position < last; position++) {
        if (!filled[position]) { gaps.push(slotsOfDay[position]); }
      }
    });
    return gaps;
  }

  function renderEditScheduleTab() {
    const container = document.getElementById('editScheduleTab');
    container.replaceChildren();
    if (applicationData.classes.length === 0) {
      container.append(element('p', { className: 'empty', text: 'עדיין לא הוגדרו כיתות בלשונית Classes.' }));
      return;
    }
    ensureDraft();

    const subjects = Array.from(new Set(applicationData.classSchedule.map(entry => entry.subject).filter(Boolean))).sort(compareHebrew);
    const classChoice = classSelect(selection.editClassId, value => {
      if (!confirmDiscardDraft()) { classChoice.value = selection.editClassId; return; }
      selection.editClassId = value;
      renderEditScheduleTab();
    }, false);
    classChoice.id = 'editClassSelect';

    container.append(
      element('div', { className: 'timetable-heading' }, [
        element('h1', { className: 'student-name', text: 'עריכת המערכת' }),
        element('p', { className: 'student-meta' }, [
          element('span', { text: 'כתבו מקצוע כדי להוסיף שיעור, או מחקו אותו כדי להסיר. אי אפשר להשאיר שעה ריקה בין שני שיעורים באותו יום.' })
        ])
      ]),
      element('div', { className: 'toolbar' }, [element('label', {}, ['כיתה', classChoice])]),
      element('datalist', { id: 'subjectList' }, subjects.map(subject => element('option', { value: subject }))),
      buildWeeklyTable(timeSlot => buildEditCell(timeSlot)),
      element('div', { className: 'edit-bar', id: 'editBar' }, [
        element('p', { className: 'edit-summary', id: 'editSummary', 'aria-live': 'polite' }),
        element('button', { type: 'button', className: 'secondary', id: 'discardScheduleButton', text: 'ביטול השינויים', onClick: () => {
          scheduleDraft = null; renderEditScheduleTab();
        } }),
        element('button', { type: 'button', id: 'saveScheduleButton', text: 'שמירת המערכת', onClick: saveDraft })
      ])
    );
    updateEditorState();
  }

  function buildEditCell(timeSlot) {
    const entry = scheduleDraft.entries.get(timeSlot.timeSlotId);
    const input = element('input', {
      type: 'text', className: 'edit-input', list: 'subjectList', maxlength: '40', autocomplete: 'off',
      id: 'edit-' + timeSlot.timeSlotId, 'data-slot': timeSlot.timeSlotId,
      placeholder: 'הוספת שיעור', 'aria-label': 'יום ' + timeSlot.dayName + ', שעה ' + timeSlot.periodNumber,
      value: entry ? entry.subject : '',
      onInput: event => {
        const subject = event.target.value.replace(/\s+/g, ' ').trim();
        if (subject === '') {
          scheduleDraft.entries.delete(timeSlot.timeSlotId);
        } else {
          const previous = scheduleDraft.entries.get(timeSlot.timeSlotId);
          scheduleDraft.entries.set(timeSlot.timeSlotId, { subject: subject, teacherName: previous ? previous.teacherName : '' });
        }
        updateEditorState();
      },
      onKeydown: event => {
        if (event.key !== 'Enter') { return; }
        event.preventDefault();
        const below = indexes.timeSlotByDayAndPeriod.get(timeSlot.dayName + '|' + (timeSlot.periodNumber + 1));
        const nextInput = below && document.getElementById('edit-' + below.timeSlotId);
        if (nextInput) { nextInput.focus(); }
      }
    });
    const clearButton = element('button', {
      type: 'button', className: 'clear-slot', 'aria-label': 'הסרת השיעור', title: 'הסרת השיעור', text: '✕',
      onClick: () => { input.value = ''; input.dispatchEvent(new Event('input')); input.focus(); }
    });
    return element('div', { className: 'edit-slot' }, [input, clearButton, element('span', { className: 'edit-note' })]);
  }

  function updateEditorState() {
    const saved = savedScheduleOf(scheduleDraft.classId);
    const gaps = findDraftGaps();
    const gapIds = new Set(gaps.map(timeSlot => timeSlot.timeSlotId));
    document.querySelectorAll('#editScheduleTab .edit-input').forEach(input => {
      const timeSlotId = input.getAttribute('data-slot');
      const before = saved.get(timeSlotId);
      const after = scheduleDraft.entries.get(timeSlotId);
      const beforeText = before ? before.subject : '';
      const afterText = after ? after.subject : '';
      const cell = input.closest('td');
      const note = cell.querySelector('.edit-note');
      cell.classList.toggle('is-empty', afterText === '');
      cell.classList.toggle('is-gap', gapIds.has(timeSlotId));
      cell.classList.toggle('is-added', beforeText === '' && afterText !== '');
      cell.classList.toggle('is-removed', beforeText !== '' && afterText === '');
      cell.classList.toggle('is-changed', beforeText !== '' && afterText !== '' && beforeText !== afterText);
      input.setAttribute('aria-invalid', gapIds.has(timeSlotId) ? 'true' : 'false');
      note.textContent = gapIds.has(timeSlotId) ? 'שעה ריקה בין שיעורים'
        : beforeText !== '' && afterText === '' ? 'יוסר: ' + beforeText
        : beforeText !== '' && beforeText !== afterText ? 'במקום ' + beforeText
        : beforeText === '' && afterText !== '' ? 'שיעור חדש' : '';
    });

    const changes = draftChangeCount();
    const summary = document.getElementById('editSummary');
    const bar = document.getElementById('editBar');
    bar.classList.toggle('has-error', gaps.length > 0);
    bar.classList.toggle('has-changes', changes > 0);
    if (gaps.length > 0) {
      summary.textContent = 'אי אפשר לשמור: ' + gaps.map(timeSlot => 'יום ' + timeSlot.dayName + ', שעה ' + timeSlot.periodNumber).join('; ') + ' ריקה בין שני שיעורים. מלאו אותה או הסירו את השיעורים שאחריה.';
    } else if (changes > 0) {
      summary.textContent = (changes === 1 ? 'שינוי אחד שלא נשמר' : changes + ' שינויים שלא נשמרו') + ' במערכת של ' + className(scheduleDraft.classId) + '.';
    } else {
      summary.textContent = 'אין שינויים. המערכת של ' + className(scheduleDraft.classId) + ' שמורה.';
    }
    document.getElementById('saveScheduleButton').disabled = changes === 0 || gaps.length > 0;
    document.getElementById('discardScheduleButton').disabled = changes === 0;
  }

  async function saveDraft() {
    if (findDraftGaps().length > 0 || draftChangeCount() === 0) { return; }
    const classId = scheduleDraft.classId;
    const entries = Array.from(scheduleDraft.entries.entries()).map(([timeSlotId, entry]) => ({
      timeSlotId: timeSlotId, subject: entry.subject, teacherName: entry.teacherName
    }));
    const succeeded = await runAction('saveClassSchedule', [classId, entries], 'המערכת של ' + className(classId) + ' נשמרה.');
    if (succeeded) {
      scheduleDraft = null;
      renderActiveTab();
    }
  }

  // ─────────────── ניווט ───────────────

  function renderActiveTab() {
    if (!applicationData) { return; }
    closeSlotPicker();
    document.querySelectorAll('.tab-panel').forEach(panel => { panel.hidden = panel.id !== activeTabId; });
    TAB_BUTTONS.forEach(([buttonId, tabId]) => {
      const button = document.getElementById(buttonId);
      const isActive = activeTabId === tabId;
      button.classList.toggle('active', isActive);
      button.querySelector('.button-label').textContent = isActive ? 'חזרה למערכת' : button.getAttribute('data-label');
    });
    if (activeTabId === 'studentTab') { renderStudentTab(); }
    if (activeTabId === 'manageStudentsTab') { renderManageStudentsTab(); }
    if (activeTabId === 'editScheduleTab') { renderEditScheduleTab(); }
  }

  function showTab(tabId) {
    if (activeTabId === 'editScheduleTab' && tabId !== 'editScheduleTab' && !confirmDiscardDraft()) { return; }
    activeTabId = tabId;
    renderActiveTab();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  const TAB_BUTTONS = [['manageButton', 'manageStudentsTab'], ['editScheduleButton', 'editScheduleTab']];
  TAB_BUTTONS.forEach(([buttonId, tabId]) => {
    document.getElementById(buttonId).addEventListener('click', () => showTab(activeTabId === tabId ? 'studentTab' : tabId));
  });
  window.addEventListener('beforeunload', event => {
    if (scheduleDraft && draftChangeCount() > 0) { event.preventDefault(); event.returnValue = ''; }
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
