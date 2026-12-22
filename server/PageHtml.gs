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
  <link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --ink: #1d1640;
      --muted: #6f6893;
      --line: rgba(120, 100, 200, 0.16);
      --glass: rgba(255, 255, 255, 0.72);
      --glass-strong: rgba(255, 255, 255, 0.88);
      --glass-border: rgba(255, 255, 255, 0.85);
      --primary: #7c4dff;
      --primary-dark: #5f32e6;
      --pink: #ff5fa2;
      --orange: #ff9d5c;
      --gradient: linear-gradient(135deg, #7c4dff 0%, #b14dff 50%, #ff5fa2 100%);
      --gradient-warm: linear-gradient(120deg, #ff9d5c, #ff5fa2, #ffc14d, #ff9d5c);
      --danger: #e5385a;
      --success: #12a876;
      --shadow: 0 12px 40px rgba(64, 40, 150, 0.12), 0 2px 6px rgba(64, 40, 150, 0.06);
      --shadow-lift: 0 18px 44px rgba(64, 40, 150, 0.2);
      --radius: 20px;
      --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
      --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0; min-height: 100vh;
      font-family: "Rubik", "Segoe UI", Arial, sans-serif;
      font-size: 15px; line-height: 1.5; text-align: right;
      color: var(--ink);
      background: #f5f1ff;
      overflow-x: hidden;
    }

    /* ── רקע חי ── */
    .bg-blobs { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
    .bg-blobs span { position: absolute; border-radius: 50%; filter: blur(70px); opacity: 0.75; animation: drift 26s ease-in-out infinite alternate; }
    .bg-blobs span:nth-child(1) { width: 520px; height: 520px; background: #cbb8ff; top: -160px; right: -120px; }
    .bg-blobs span:nth-child(2) { width: 460px; height: 460px; background: #ffc4de; bottom: -180px; left: -100px; animation-duration: 30s; animation-delay: -8s; }
    .bg-blobs span:nth-child(3) { width: 380px; height: 380px; background: #b5ecff; top: 35%; left: 30%; animation-duration: 34s; animation-delay: -14s; opacity: 0.55; }
    .bg-blobs span:nth-child(4) { width: 300px; height: 300px; background: #ffdcc0; top: 10%; left: -80px; animation-duration: 28s; animation-delay: -4s; }
    @keyframes drift {
      0% { transform: translate(0, 0) scale(1); }
      50% { transform: translate(60px, 40px) scale(1.08); }
      100% { transform: translate(-40px, 70px) scale(0.95); }
    }

    h1 { font-size: 28px; margin: 0 0 6px; font-weight: 800; letter-spacing: -0.4px; }
    h2 { font-size: 22px; margin: 0; font-weight: 700; letter-spacing: -0.2px; }
    h3 { font-size: 14px; margin: 22px 0 8px; font-weight: 600; color: var(--muted); }
    .gradient-text { background: var(--gradient); -webkit-background-clip: text; background-clip: text; color: transparent; }

    /* ── כפתורים ושדות ── */
    button, select, input {
      font: inherit; border-radius: 12px; border: 1.5px solid var(--line); padding: 10px 16px;
      transition: background 0.2s, border-color 0.2s, box-shadow 0.25s var(--ease-out), transform 0.2s var(--ease-out), color 0.2s;
    }
    button {
      position: relative; overflow: hidden; cursor: pointer; font-weight: 600; color: #fff;
      background: var(--gradient); background-size: 160% 160%; border-color: transparent;
      box-shadow: 0 6px 18px rgba(124, 77, 255, 0.32);
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    }
    button::after {
      content: ''; position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.45) 50%, transparent 65%);
      transform: translateX(120%); transition: transform 0.7s var(--ease-out);
    }
    button:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 26px rgba(124, 77, 255, 0.42); background-position: 100% 0; }
    button:hover:not(:disabled)::after { transform: translateX(-120%); }
    button:active:not(:disabled) { transform: translateY(0) scale(0.98); }
    button:disabled { opacity: 0.4; cursor: not-allowed; box-shadow: none; }
    button.secondary { background: var(--glass-strong); color: var(--ink); border-color: var(--line); box-shadow: 0 2px 8px rgba(64, 40, 150, 0.06); }
    button.secondary:hover:not(:disabled) { background: #fff; border-color: rgba(124, 77, 255, 0.35); box-shadow: 0 8px 20px rgba(64, 40, 150, 0.12); }
    button.secondary::after, button.ghost::after, button.danger::after { display: none; }
    button.ghost { background: transparent; color: var(--ink); border-color: transparent; box-shadow: none; padding: 8px 12px; font-weight: 500; }
    button.ghost:hover:not(:disabled) { background: rgba(124, 77, 255, 0.1); box-shadow: none; transform: none; }
    button.ghost.active { background: rgba(124, 77, 255, 0.14); color: var(--primary-dark); }
    button.ghost.icon-only { padding: 8px; }
    button.ghost.icon-only:hover svg { animation: spinOnce 0.6s var(--ease-out); }
    @keyframes spinOnce { to { transform: rotate(360deg); } }
    button.danger { background: transparent; color: var(--danger); border-color: transparent; box-shadow: none; padding: 5px 12px; font-size: 13px; }
    button.danger:hover:not(:disabled) { background: rgba(229, 56, 90, 0.1); box-shadow: none; transform: none; }
    .icon-button { width: 42px; height: 42px; padding: 0; font-size: 17px; }
    select, input { background: var(--glass-strong); color: var(--ink); }
    select { cursor: pointer; }
    select:hover, input:hover { border-color: rgba(124, 77, 255, 0.35); }
    select:focus, input:focus, button:focus-visible { outline: none; border-color: var(--primary); box-shadow: 0 0 0 4px rgba(124, 77, 255, 0.18); }
    label { display: block; margin-bottom: 14px; font-size: 13px; font-weight: 600; color: var(--muted); }
    label > input, label > select { display: block; width: 100%; margin-top: 6px; font-size: 15px; font-weight: 400; color: var(--ink); }

    .card {
      background: var(--glass); border: 1px solid var(--glass-border); border-radius: var(--radius); padding: 24px;
      box-shadow: var(--shadow); -webkit-backdrop-filter: blur(18px) saturate(1.4); backdrop-filter: blur(18px) saturate(1.4);
    }

    /* ── כניסה ── */
    .login-card { max-width: 410px; margin: 10vh auto 40px; padding: 38px 34px 28px; text-align: center; animation: riseIn 0.7s var(--ease-out) both; }
    .login-card h1 { background: var(--gradient); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .login-card form { text-align: right; margin-top: 26px; }
    .login-card button[type=submit] { width: 100%; padding: 13px; font-size: 16px; margin-top: 4px; }
    .login-logo {
      width: 76px; height: 76px; margin: 0 auto 18px; border-radius: 24px; color: #fff;
      display: flex; align-items: center; justify-content: center;
      background: var(--gradient); box-shadow: 0 14px 34px rgba(124, 77, 255, 0.4);
      animation: float 4.5s ease-in-out infinite;
    }
    @keyframes float { 0%, 100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(-8px) rotate(3deg); } }
    @keyframes riseIn { from { opacity: 0; transform: translateY(24px) scale(0.98); } to { opacity: 1; transform: none; } }
    .login-subtitle { color: var(--muted); margin: 0; }
    .error { color: var(--danger); min-height: 20px; margin: 12px 0 0; font-size: 14px; text-align: center; }

    /* ── סרגל עליון ── */
    .top-bar {
      position: sticky; top: 12px; z-index: 5;
      display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
      margin: 12px 20px 0; padding: 10px 14px 10px 10px; border-radius: 20px;
      background: var(--glass); border: 1px solid var(--glass-border); box-shadow: var(--shadow);
      -webkit-backdrop-filter: blur(18px) saturate(1.5); backdrop-filter: blur(18px) saturate(1.5);
      animation: dropIn 0.6s var(--ease-out) both;
    }
    @keyframes dropIn { from { opacity: 0; transform: translateY(-16px); } to { opacity: 1; transform: none; } }
    .top-bar .brand { display: flex; align-items: center; gap: 12px; }
    .top-bar .brand-icon {
      width: 40px; height: 40px; border-radius: 13px; color: #fff; display: flex; align-items: center; justify-content: center;
      background: var(--gradient); box-shadow: 0 6px 16px rgba(124, 77, 255, 0.35);
    }
    .top-bar .title { font-weight: 800; font-size: 18px; background: var(--gradient); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .top-bar .spacer { flex: 1; }
    .top-bar .teacher-name { display: flex; align-items: center; gap: 8px; font-weight: 500; margin-left: 8px; }
    .top-bar .teacher-name::before {
      content: attr(data-initial); width: 32px; height: 32px; border-radius: 50%;
      background: linear-gradient(135deg, #ffb35c, #ff5fa2); color: #fff;
      display: inline-flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700;
      box-shadow: 0 4px 12px rgba(255, 95, 162, 0.35);
    }
    .top-bar .teacher-name:empty::before { display: none; }

    .banner {
      margin: 12px 20px 0; padding: 10px 18px; border-radius: 14px; font-weight: 600;
      background: linear-gradient(90deg, #fff0e4, #ffe4ef); color: #b4421b; border: 1px solid #ffd4bd;
      animation: riseIn 0.5s var(--ease-out) both;
    }

    main { padding: 22px 20px 56px; max-width: 1320px; margin: 0 auto; }
    .tab-panel { animation: riseIn 0.45s var(--ease-out) both; }
    .section-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }

    /* ── הודעות צפות ── */
    .toast {
      position: fixed; bottom: 26px; left: 50%; z-index: 40;
      display: flex; align-items: center; gap: 10px; max-width: min(560px, calc(100vw - 32px));
      padding: 12px 20px 12px 16px; border-radius: 999px; color: #fff; font-weight: 500;
      background: rgba(29, 22, 64, 0.92); box-shadow: 0 16px 40px rgba(29, 22, 64, 0.35);
      -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
      animation: toastIn 0.45s var(--ease-spring) both;
      transform: translateX(-50%);
    }
    .toast.leaving { animation: toastOut 0.3s ease-in both; }
    .toast-icon { flex: none; width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px; }
    .toast.success .toast-icon { background: #2bd39a; }
    .toast.error .toast-icon { background: var(--danger); }
    @keyframes toastIn { from { opacity: 0; transform: translate(-50%, 24px) scale(0.9); } to { opacity: 1; transform: translate(-50%, 0); } }
    @keyframes toastOut { to { opacity: 0; transform: translate(-50%, 16px) scale(0.95); } }

    /* ── בחירת כיתה ותלמיד ── */
    .toolbar { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; margin-bottom: 20px; }
    .toolbar label { margin: 0; min-width: 200px; }
    .picker-toolbar {
      padding: 16px 18px; border-radius: var(--radius);
      background: var(--glass); border: 1px solid var(--glass-border); box-shadow: var(--shadow);
      -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px);
    }
    .picker-toolbar .student-picker { min-width: 230px; flex: 1 1 230px; max-width: 340px; }
    .step-buttons { display: flex; gap: 6px; }

    .timetable-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
    .timetable-heading.enter { animation: riseIn 0.5s var(--ease-out) both; }
    .timetable-heading h2 { display: flex; align-items: center; gap: 12px; font-size: 26px; font-weight: 800; }
    .heading-class { font-size: 15px; font-weight: 500; padding: 3px 12px; border-radius: 999px; background: var(--glass-strong); border: 1px solid var(--line); }
    .chip { display: inline-flex; align-items: center; gap: 5px; padding: 4px 12px; border-radius: 999px; background: rgba(124, 77, 255, 0.08); font-size: 13px; white-space: nowrap; }
    .chip.count { background: var(--gradient); color: #fff; font-weight: 600; box-shadow: 0 4px 12px rgba(124, 77, 255, 0.3); }

    .legend { display: flex; gap: 20px; flex-wrap: wrap; margin-bottom: 14px; font-size: 13px; color: var(--muted); }
    .legend-item { display: inline-flex; align-items: center; gap: 8px; }
    .legend-swatch { position: relative; width: 26px; height: 18px; border-radius: 6px; }
    .legend-swatch.options { background: linear-gradient(#fff7f1, #fff7f1) padding-box, var(--gradient-warm) border-box; border: 2px solid transparent; }
    .legend-swatch.chosen { background: linear-gradient(135deg, #c9b5ff, #ffb8da); border: 1px solid #d9c6fb; }

    /* ── אווטרים ── */
    .avatar {
      flex: none; width: 32px; height: 32px; border-radius: 50%;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 13px; font-weight: 700; color: #fff;
      background: linear-gradient(135deg, hsl(var(--hue, 250), 70%, 58%), hsl(calc(var(--hue, 250) + 40), 70%, 48%));
      box-shadow: 0 4px 10px hsla(var(--hue, 250), 60%, 45%, 0.3);
    }
    .avatar.big { width: 46px; height: 46px; font-size: 17px; border-radius: 15px; }

    /* ── טבלת המערכת ── */
    .timetable-wrapper {
      overflow-x: auto; padding: 10px; border-radius: 24px;
      background: var(--glass); border: 1px solid var(--glass-border); box-shadow: var(--shadow);
      -webkit-backdrop-filter: blur(18px) saturate(1.4); backdrop-filter: blur(18px) saturate(1.4);
    }
    table.timetable { border-collapse: separate; border-spacing: 6px; width: 100%; min-width: 720px; table-layout: fixed; }
    table.timetable th, table.timetable td { padding: 0; vertical-align: top; font-size: 13px; border: none; }
    table.timetable thead th { padding: 2px 0 6px; text-align: center; }
    .day-pill {
      display: inline-block; padding: 6px 18px; border-radius: 999px; font-weight: 700; font-size: 14px;
      color: hsl(var(--day-hue), 60%, 32%);
      background: linear-gradient(135deg, hsl(var(--day-hue), 90%, 92%), hsl(calc(var(--day-hue) + 25), 90%, 90%));
      border: 1px solid hsl(var(--day-hue), 70%, 85%);
    }
    table.timetable th.period-header { width: 64px; text-align: center; vertical-align: middle; font-weight: 600; color: var(--muted); }
    .period-number {
      display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 11px;
      background: var(--glass-strong); border: 1px solid var(--line); color: var(--ink); font-weight: 700; font-size: 14px;
    }
    .period-time { display: block; font-weight: 400; color: var(--muted); font-size: 11px; margin-top: 2px; }
    table.timetable td.no-slot { border-radius: 14px; background: repeating-linear-gradient(45deg, rgba(255,255,255,0.35), rgba(255,255,255,0.35) 6px, rgba(124,77,255,0.04) 6px, rgba(124,77,255,0.04) 12px); }

    .slot {
      position: relative; height: 100%; min-height: 70px; border-radius: 14px; padding: 9px 11px;
      display: flex; flex-direction: column; gap: 1px;
      background: rgba(255, 255, 255, 0.82); border: 1px solid rgba(124, 77, 255, 0.1);
      transition: transform 0.25s var(--ease-out), box-shadow 0.25s var(--ease-out), background 0.25s;
    }
    .timetable-wrapper.enter .slot { animation: tileIn 0.5s var(--ease-out) both; animation-delay: calc(var(--i, 0) * 45ms); }
    @keyframes tileIn { from { opacity: 0; transform: translateY(10px) scale(0.96); } to { opacity: 1; transform: none; } }
    .slot-title { font-weight: 600; font-size: 13.5px; }
    .slot-title.regular { font-weight: 500; }
    .slot-detail { font-size: 12px; color: var(--muted); }
    .slot-free { font-size: 12px; color: #aaa3c9; }

    /* משבצת עם אפשרות לשיעור מיוחד: מסגרת צבעונית זורמת */
    .slot.has-options { background: rgba(255, 248, 242, 0.92); border-color: transparent; }
    .slot.has-options::before {
      content: ''; position: absolute; inset: -1px; border-radius: inherit; padding: 2.5px; pointer-events: none;
      background: var(--gradient-warm); background-size: 300% 300%;
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor; mask-composite: exclude;
      animation: borderFlow 4s linear infinite;
    }
    @keyframes borderFlow { 0% { background-position: 0% 50%; } 100% { background-position: 300% 50%; } }
    .slot-hint {
      margin-top: auto; padding-top: 5px; font-size: 11px; font-weight: 700;
      background: linear-gradient(90deg, #ff7a3d, #ff4f96); -webkit-background-clip: text; background-clip: text; color: transparent;
    }

    /* משבצת ששובצה לשיעור מיוחד */
    .slot.is-special {
      background: linear-gradient(135deg, hsl(var(--hue, 40), 95%, 88%), hsl(calc(var(--hue, 40) + 40), 95%, 82%));
      border: 1px solid hsl(var(--hue, 40), 75%, 74%);
      box-shadow: 0 8px 22px hsla(var(--hue, 40), 75%, 50%, 0.28);
      padding-left: 26px;
    }
    .slot.is-special .slot-title { color: hsl(var(--hue, 40), 70%, 22%); font-weight: 700; }
    .slot.is-special .slot-detail { color: hsl(var(--hue, 40), 40%, 30%); }
    .slot-spark { position: absolute; top: 7px; left: 9px; font-size: 13px; color: hsl(var(--hue, 40), 75%, 52%); animation: twinkle 2.6s ease-in-out infinite; }
    @keyframes twinkle { 0%, 100% { opacity: 0.55; transform: scale(0.85) rotate(0deg); } 50% { opacity: 1; transform: scale(1.15) rotate(20deg); } }
    .slot-replaced { margin-top: auto; padding-top: 3px; font-size: 11px; color: hsl(var(--hue, 40), 30%, 35%); text-decoration: line-through; opacity: 0.8; }

    .slot.clickable { cursor: pointer; }
    @media (hover: hover) {
      .slot.clickable:hover { transform: translateY(-3px) scale(1.02); box-shadow: var(--shadow-lift); z-index: 1; }
      .slot.has-options.clickable:hover { background: #fff; }
      .slot.has-options.clickable:hover::before { animation-duration: 1.6s; }
    }
    .slot.clickable:focus-visible { outline: none; box-shadow: 0 0 0 4px rgba(124, 77, 255, 0.3); }
    .slot.picker-open { transform: scale(1.03); box-shadow: 0 0 0 3px var(--primary), var(--shadow-lift); z-index: 2; }

    /* אנימציה כשמשבצת משתנה */
    .slot.just-changed { animation: pop 0.55s var(--ease-spring) both; }
    .slot.just-changed::after {
      content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
      border: 2px solid hsl(var(--hue, 270), 80%, 60%);
      animation: ripple 0.8s var(--ease-out) forwards;
    }
    @keyframes pop { 0% { transform: scale(0.88); } 60% { transform: scale(1.05); } 100% { transform: scale(1); } }
    @keyframes ripple { from { opacity: 0.9; transform: scale(1); } to { opacity: 0; transform: scale(1.25); } }

    /* ── חלון הבחירה ── */
    .picker-backdrop { position: fixed; inset: 0; z-index: 20; background: rgba(29, 22, 64, 0.08); animation: fadeIn 0.2s both; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .slot-picker {
      position: fixed; z-index: 21; width: 330px; max-height: min(480px, 80vh); overflow-y: auto;
      background: rgba(255, 255, 255, 0.9); border: 1px solid var(--glass-border); border-radius: 22px; padding: 14px;
      box-shadow: 0 24px 60px rgba(40, 24, 110, 0.28);
      -webkit-backdrop-filter: blur(20px) saturate(1.5); backdrop-filter: blur(20px) saturate(1.5);
      animation: popIn 0.3s var(--ease-spring) both; transform-origin: top center;
    }
    @keyframes popIn { from { opacity: 0; transform: scale(0.92) translateY(-6px); } to { opacity: 1; transform: none; } }
    .picker-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 2px 4px 12px; }
    .picker-header > div { display: flex; flex-direction: column; }
    .picker-header strong { font-size: 16px; }
    .picker-header .icon-button { width: 32px; height: 32px; font-size: 13px; border-radius: 10px; }
    .picker-options { display: flex; flex-direction: column; gap: 7px; }
    .picker-divider { font-size: 12px; font-weight: 700; color: var(--muted); padding: 8px 4px 2px; }
    .picker-option {
      display: flex; align-items: center; gap: 11px; width: 100%; text-align: right; justify-content: flex-start;
      background: #fff; color: var(--ink); border: 1.5px solid var(--line); border-radius: 14px; padding: 11px 13px;
      font-weight: 400; box-shadow: none;
      animation: slideIn 0.35s var(--ease-out) both; animation-delay: calc(var(--i, 0) * 50ms);
    }
    .picker-option::after { display: none; }
    @keyframes slideIn { from { opacity: 0; transform: translateX(-12px); } to { opacity: 1; transform: none; } }
    @media (hover: hover) {
      .picker-option:hover:not(:disabled) { background: hsl(var(--hue, 262), 90%, 97%); border-color: hsl(var(--hue, 262), 70%, 72%); transform: translateX(-3px); box-shadow: 0 6px 16px hsla(var(--hue, 262), 60%, 50%, 0.15); }
    }
    .picker-option.current { background: linear-gradient(135deg, hsl(var(--hue, 262), 92%, 95%), hsl(calc(var(--hue, 262) + 30), 92%, 93%)); border-color: hsl(var(--hue, 262), 65%, 60%); }
    .picker-option.regular-option { --hue: 262; }
    .picker-dot { flex: none; width: 14px; height: 14px; border-radius: 50%; background: linear-gradient(135deg, hsl(var(--hue, 262), 75%, 58%), hsl(calc(var(--hue, 262) + 40), 75%, 50%)); box-shadow: 0 0 0 4px hsla(var(--hue, 262), 75%, 58%, 0.15); }
    .picker-option.regular-option .picker-dot { background: #cfc9e6; box-shadow: 0 0 0 4px rgba(150, 140, 190, 0.12); }
    .picker-text { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .picker-text .secondary-text { color: var(--muted); font-size: 12.5px; }
    .picker-check { flex: none; width: 22px; height: 22px; border-radius: 50%; font-weight: 800; font-size: 12px; display: inline-flex; align-items: center; justify-content: center; }
    .picker-option.current .picker-check { background: hsl(var(--hue, 262), 65%, 52%); color: #fff; animation: pop 0.4s var(--ease-spring) both; }

    /* ── ניהול תלמידים ── */
    .list { list-style: none; margin: 0; padding: 0; }
    .list li { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 10px; border-radius: 12px; animation: slideIn 0.35s var(--ease-out) both; transition: background 0.2s; }
    .list li:nth-child(2) { animation-delay: 30ms; } .list li:nth-child(3) { animation-delay: 60ms; } .list li:nth-child(4) { animation-delay: 90ms; }
    .list li:nth-child(5) { animation-delay: 120ms; } .list li:nth-child(n+6) { animation-delay: 150ms; }
    .list li + li { border-top: 1px solid var(--line); }
    .list li:hover { background: rgba(255, 255, 255, 0.8); }
    .list .student { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .secondary-text { color: var(--muted); font-size: 13px; }
    .badge { font-size: 12px; padding: 3px 10px; border-radius: 999px; background: rgba(124, 77, 255, 0.08); color: var(--muted); white-space: nowrap; font-weight: 600; }
    .empty { color: var(--muted); padding: 22px 8px; text-align: center; }

    /* ── המתנה ── */
    .busy-overlay { position: fixed; inset: 0; z-index: 30; display: flex; align-items: flex-start; justify-content: center; padding-top: 90px; animation: fadeIn 0.2s 0.25s both; }
    .busy-overlay span {
      display: flex; align-items: center; gap: 10px; padding: 11px 20px; border-radius: 999px; font-weight: 600;
      background: rgba(255, 255, 255, 0.92); box-shadow: var(--shadow); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
    }
    .busy-overlay span::before { content: ''; width: 18px; height: 18px; border-radius: 50%; border: 3px solid rgba(124, 77, 255, 0.18); border-top-color: var(--primary); border-right-color: var(--pink); animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .print-only { display: none; }

    @media (max-width: 700px) {
      .top-bar { margin: 8px 10px 0; top: 8px; flex-wrap: nowrap; gap: 2px; }
      .top-bar .brand { min-width: 0; gap: 8px; }
      .top-bar .brand-icon { flex: none; width: 36px; height: 36px; }
      .top-bar .title { font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .top-bar .teacher-name { display: none; }
      .button-label { display: none; }
      main { padding: 16px 10px 48px; }
      .toolbar label { min-width: 0; flex: 1 1 100%; max-width: none !important; }
      .picker-toolbar { padding: 14px; }
      .step-buttons { flex: 1; }
      .timetable-heading h2 { font-size: 21px; }
    }
    @media (max-width: 600px) {
      .picker-backdrop { background: rgba(29, 22, 64, 0.38); }
      .slot-picker { left: 0 !important; right: 0; bottom: 0; top: auto !important; width: auto; max-height: 78vh; border-radius: 26px 26px 0 0; padding: 18px 16px 26px; animation: sheetUp 0.4s var(--ease-out) both; }
      @keyframes sheetUp { from { transform: translateY(100%); } to { transform: none; } }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; animation-delay: 0ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
    }
    @media print {
      body { background: #fff; }
      .no-print, .bg-blobs { display: none !important; }
      .print-only { display: block; }
      main { padding: 0; }
      .card, .timetable-wrapper { border: none; padding: 0; box-shadow: none; background: none; backdrop-filter: none; }
      table.timetable { min-width: 0; }
      .slot { min-height: 0; border: 1px solid #ccc; box-shadow: none; animation: none !important; }
      .slot.has-options::before, .slot-spark { display: none; }
      .gradient-text { color: var(--ink); background: none; }
      * { animation: none !important; }
    }
  </style>
</head>
<body>
  <div class="bg-blobs no-print" aria-hidden="true"><span></span><span></span><span></span><span></span></div>

  <section id="loginView" class="card login-card">
    <div class="login-logo"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18M8 14h2M14 14h2M8 18h2"/></svg></div>
    <h1>מערכת שיבוץ שיעורים</h1>
    <p class="login-subtitle">שלום! התחברו כדי לבנות לכל תלמיד את השבוע שלו</p>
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
        element('span', { className: 'gradient-text', text: student.studentName }),
        element('span', { className: 'secondary-text heading-class', text: className(student.classId) })
      ]),
      element('span', { className: 'chip count', text: studentAssignments.length === 0 ? 'אין שיעורים מיוחדים' : studentAssignments.length === 1 ? 'שיעור מיוחד אחד' : studentAssignments.length + ' שיעורים מיוחדים' })
    ]));
    container.append(element('div', { className: 'legend no-print' }, [
      element('span', { className: 'legend-item' }, [element('span', { className: 'legend-swatch options' }), applicationData.assignmentOpen ? 'יש שיעור מיוחד בשעה הזו (לחצו לבחירה)' : 'יש שיעור מיוחד בשעה הזו']),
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
        element('span', { className: 'slot-spark', 'aria-hidden': 'true', text: '✦' }),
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
        content.push(element('span', { className: 'slot-hint no-print', text: '✦ ' + (lessonsInSlot.length === 1 ? 'שיעור מיוחד אחד' : lessonsInSlot.length + ' שיעורים מיוחדים') }));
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
      const message = chosenLesson
        ? student.studentName + ' שובץ/ה ל"' + chosenLesson.lessonName + '".'
        : student.studentName + ' חזר/ה לשיעור הרגיל' + (regularSubject ? ' (' + regularSubject + ')' : '') + '.';
      runAction('setStudentSlotLesson', [student.studentId, timeSlot.timeSlotId, lessonId], message);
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
      element('h2', { className: 'gradient-text', text: 'ניהול תלמידים' }),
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
