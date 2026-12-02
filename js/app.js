// LingoHeb – נקודת כניסה: טעינה, ניתוב, ניווט ומדידת זמן לימוד
import { load, save, store, dayRec, bump } from './store.js';
import { LANGS, LANG_ORDER, GLYPH } from './content.js';
import { icon, esc, $, modal, toast } from './ui.js';
import { stopSpeaking } from './speech.js';
import { S, setLang, currentStreak, checkAchievements } from './core.js';
import home from './views/home.js';
import { learnView, unitView, lessonView, testView, placementView, alphabetView, alphaPartView } from './views/learn.js';
import { vocabView, reviewView } from './views/vocab.js';
import { tutorView, talkView } from './views/tutor.js';
import { gamesView, gameView } from './views/games.js';
import statsView from './views/stats.js';
import settingsView from './views/settings.js';
import { cloudReady, user, syncNow, onSyncChange, status, hasPending } from './sync.js';
import { accountModal, syncLabel } from './views/account.js';
import { getMember, createMember, cachedMember, accessOf, checkAdmin, isAdminCached, activateWithCode, pushSummary } from './membership.js';
import adminView from './views/admin.js';
import helpView from './views/help.js';
import { listenView, sayDrillView } from './views/listen.js';
import { startTour } from './tour.js';
import { applyFreezes, dailyChest } from './rewards.js';
import { signOut } from './sync.js';

const NAV = [
  ['home', 'בית', 'home'], ['learn', 'לימוד', 'learn'], ['vocab', 'מילים', 'cards'],
  ['tutor', 'מורה', 'tutor'], ['games', 'משחקים', 'games'], ['stats', 'התקדמות', 'stats']
];
const ROUTES = [
  [/^home$/, () => home], [/^learn$/, () => learnView],
  [/^unit-(ru|en|yi)-(\d+)$/, () => unitView], [/^lesson-(ru|en|yi)-(\d+)-(\d+)$/, () => lessonView],
  [/^test-(ru|en|yi)-(\d+)$/, () => testView], [/^placement-(ru|en|yi)$/, () => placementView],
  [/^alphabet-(ru|en|yi)$/, () => alphabetView], [/^alphapart-(ru|en|yi)-(\d+)$/, () => alphaPartView], [/^vocab$/, () => vocabView], [/^review$/, () => reviewView],
  [/^tutor$/, () => tutorView], [/^talk-(ru|en|yi)-([a-z]+)$/, () => talkView],
  [/^games$/, () => gamesView], [/^game-([a-z0-9]+)$/, () => gameView],
  [/^stats$/, () => statsView], [/^settings$/, () => settingsView], [/^admin$/, () => adminView], [/^help$/, () => helpView],
  [/^listen-(ru|en|yi)-(\d+)-(\d+)$/, () => listenView], [/^saydrill$/, () => sayDrillView]
];
export const go = name => { if (location.hash.slice(1) === name) route(); else location.hash = name; };

function section(name) { const m = NAV.find(n => name.startsWith(n[0])); if (name.startsWith('unit') || name.startsWith('listen') || name.startsWith('lesson') || name.startsWith('test') || name.startsWith('placement') || name.startsWith('alpha')) return 'learn'; if (name === 'review' || name === 'saydrill') return 'vocab'; if (name.startsWith('talk')) return 'tutor'; if (name.startsWith('game')) return 'games'; return m ? m[0] : ''; }

function drawNav(cur) {
  const sec = section(cur);
  $('#tabbar').innerHTML = NAV.map(([r, t, i]) => `<a class="tab ${sec === r ? 'on' : ''}" href="#${r}" ${sec === r ? 'aria-current="page"' : ''}>${icon(i)}<span>${t}</span></a>`).join('');
  $('#sidebar').innerHTML = `<a class="brand" href="#home"><span class="brand-mark">L</span>LingoHeb</a>` +
    NAV.map(([r, t, i]) => `<a class="side-link ${sec === r ? 'on' : ''}" href="#${r}">${icon(i)}${t}</a>`).join('') +
    `<div style="margin-top:auto"></div>${isAdminCached() ? `<a class="side-link ${cur === 'admin' ? 'on' : ''}" href="#admin">${icon('shield')}ניהול מנויים</a>` : ''}<a class="side-link ${cur === 'settings' ? 'on' : ''}" href="#settings">${icon('settings')}הגדרות</a>`;
  drawTop();
}
export function drawTop() {
  const s = S(), lang = s.activeLang;
  $('#topbar').innerHTML = `<a class="brand hide-sm" href="#home"><span class="brand-mark">L</span>LingoHeb</a>
    <div class="lang-seg" data-lang role="group" aria-label="בחירת שפה">${LANG_ORDER.map(l => `<button data-sl="${l}" class="${l === lang ? 'on' : ''}" aria-label="${LANGS[l].name}" aria-pressed="${l === lang}" title="${LANGS[l].name}">${GLYPH[l]}</button>`).join('')}</div>
    <div class="top-stats">
      ${cloudReady() ? `<button class="chip" data-cloud title="${syncLabel()}" aria-label="${syncLabel()}" style="color:${!user() ? 'var(--muted)' : status.state === 'error' ? 'var(--bad)' : status.state === 'ok' ? 'var(--ok)' : 'var(--muted)'}">${icon('cloud')}<span class="hide-sm">${user() ? (status.state === 'syncing' ? 'מסנכרן' : status.state === 'error' ? 'שגיאה' : 'מסונכרן') : 'התחבר'}</span></button>` : ''}
      <span class="chip streak-chip" title="רצף ימים ב${LANGS[lang].name}">${icon('flame')}${currentStreak(lang)}</span>
      <span class="chip gem-chip" title="יהלומים">${icon('gem')}${s.gems || 0}</span>
      <a class="icon-btn" href="#help" data-help aria-label="עזרה">${icon('help')}</a>
      <a class="icon-btn hide-sm" href="#settings" aria-label="הגדרות">${icon('settings')}</a>
    </div>`;
  $('#topbar').querySelectorAll('[data-sl]').forEach(b => b.onclick = () => { if (b.dataset.sl !== S().activeLang) { setLang(b.dataset.sl); route(); } });
  const cl = $('#topbar [data-cloud]'); if (cl) cl.onclick = () => user() ? go('settings') : accountModal(() => route());
}
export function langPicker() {
  modal(`<h2>באיזו שפה ללמוד?</h2><div class="stack">${LANG_ORDER.map(l => `<button class="btn block" data-l="${l}" style="justify-content:flex-start;gap:14px;min-height:60px">
    <span class="brand-mark" style="background:var(--${l})">${GLYPH[l]}</span><span style="text-align:start"><b>${LANGS[l].name}</b><br><span class="muted small">${esc(LANGS[l].tagline)}</span></span></button>`).join('')}</div>`, {
    onMount: (el, close) => el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { setLang(b.dataset.l); close(); route(); })
  });
}

function route() {
  if (gated) return showGate(gated);
  stopSpeaking();
  const ov = document.getElementById('overlay'); if (ov && !ov.hidden && S().profile.onboarded) { ov.hidden = true; ov.innerHTML = ''; }
  const name = location.hash.slice(1) || 'home';
  let view = null, params = [];
  for (const [re, fn] of ROUTES) { const m = name.match(re); if (m) { view = fn(); params = m.slice(1); break; } }
  if (!view) { view = home; }
  // מעבר שפה אוטומטי לפי הנתיב
  const lp = params.find(p => LANGS[p]); if (lp && lp !== S().activeLang) setLang(lp);
  document.documentElement.dataset.lang = S().activeLang;
  drawNav(name);
  // מצב ריכוז: בשיעור/תרגול מסתירים את התפריטים
  document.body.classList.toggle('focus', /^(lesson|test|alphapart|listen|saydrill|review|placement|game-)/.test(name));
  const app = $('#app'); app.innerHTML = '';
  try { view(app, ...params); } catch (e) { console.error(e); app.innerHTML = `<div class="card"><h2>אירעה שגיאה</h2><p class="muted">${esc(e.message)}</p><a class="btn" href="#home">חזרה לבית</a></div>`; }
  window.scrollTo({ top: 0 });
}

function applyTheme() {
  const t = S().profile.theme; const r = document.documentElement;
  if (t === 'auto') delete r.dataset.theme; else r.dataset.theme = t;
}
export { applyTheme, route };

function onboarding() {
  modal(`<div class="stack"><span class="brand-mark" style="width:52px;height:52px;font-size:26px">L</span>
    <h1>ברוך הבא ל-LingoHeb</h1><p class="muted">לימוד רוסית, אנגלית ויידיש חסידית – הכול ישירות מעברית. ההתקדמות נשמרת במכשיר הזה.</p>
    <label class="field">איך לקרוא לך? (לא חובה)<input type="text" data-name maxlength="30" placeholder="השם שלך" value="${esc(S().profile.name || '')}"></label>
    ${cloudReady() && !user() ? `<button class="btn ghost" data-login style="align-self:flex-start">${icon('cloud')} כבר יש לי משתמש – כניסה</button>` : ''}
    <div class="field">במה נתחיל?</div>
    <div class="grid g3">${LANG_ORDER.map(l => `<button class="btn" data-l="${l}" style="min-height:64px;flex-direction:column;gap:2px"><b style="color:var(--${l});font-size:22px">${GLYPH[l]}</b>${LANGS[l].name}</button>`).join('')}</div></div>`, {
    dismissible: false,
    onMount: (el, close) => { const lg = el.querySelector('[data-login]'); if (lg) lg.onclick = () => { close(); accountModal(() => { if (!S().profile.onboarded) { S().profile.onboarded = true; save(); } route(); }); }; el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
      const nm = el.querySelector('[data-name]').value.trim().slice(0, 30); if (nm) S().profile.name = nm;
      S().profile.onboarded = true; S().profileAt = Date.now(); setLang(b.dataset.l); save(); close();
      go('home'); if (!S().profile.tourDone && !localStorage.getItem('lingoheb-qa')) setTimeout(startTour, 700);
    }); }
  });
}

// מדידת זמן לימוד: רק כשהדף גלוי והייתה פעילות בדקה האחרונה
let lastAct = Date.now(), tick = 0;
['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, () => lastAct = Date.now(), { passive: true }));
setInterval(() => {
  if (document.visibilityState === 'visible' && Date.now() - lastAct < 60e3) {
    bump('secs', 15); S().langs[S().activeLang].time += 15;
    tick = (tick + 1) % 8; save(false, tick !== 0); // סנכרון ענן של זמן הלימוד רק פעם בשתי דקות
  }
}, 15e3);
document.addEventListener('lingoheb-lang', () => drawNav(location.hash.slice(1) || 'home'));
addEventListener('scroll', () => $('#topbar')?.classList.toggle('scrolled', scrollY > 4), { passive: true });
addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'hidden') { save(true); if (user() && hasPending()) syncNow(); return; }
  if (user()) { const changed = await syncNow(); if (changed && safeToRerender()) { document.documentElement.dataset.lang = S().activeLang; route(); } }
});
const pullIfChanged = async () => { if (gated || !user() || document.visibilityState !== 'visible') return; const changed = await syncNow(); pushSummary(); if (changed && safeToRerender()) route(); };
addEventListener('focus', pullIfChanged);
addEventListener('pageshow', pullIfChanged);
setInterval(pullIfChanged, 60e3);
// לא מרעננים מסך באמצע שיעור, מבחן, משחק או שיחה
const safeToRerender = () => !/^(lesson|test|game-|talk|review|placement|alphapart)/.test(location.hash.slice(1)) && document.getElementById('overlay').hidden;

// ---------- שער כניסה: משתמש ואישור מנוי ----------
let gated = null;
function showGate(kind) {
  gated = kind;
  document.body.classList.add('gated');
  const app = $('#app'), close = () => { const ov = $('#overlay'); ov.hidden = true; ov.innerHTML = ''; };
  close();
  const exp = cachedMember()?.paidUntil;
  const pages = {
    welcome: `<div class="gate">
      <div class="gate-art" aria-hidden="true"><span style="background:var(--ru)">Я</span><span style="background:var(--en)">A</span><span style="background:var(--yi)">א</span></div>
      <h1>לומדים שפות – ישירות מעברית</h1>
      <p class="muted">רוסית, אנגלית ויידיש בשיעורים קצרים וברורים, עם חזרה חכמה, משחקים ומורה לשיחה.</p>
      <ul class="gate-list"><li>${icon('check')}מתחילים מאפס – גם מהאותיות</li><li>${icon('check')}10 דקות ביום מספיקות</li><li>${icon('check')}ההתקדמות נשמרת בטלפון ובמחשב</li></ul>
      <div class="stack" style="width:100%;max-width:360px"><button class="btn primary block" data-signup>הרשמה</button><button class="btn block" data-signin>כבר יש לי משתמש – כניסה</button></div></div>`,
    pending: `<div class="gate"><div class="gate-icon">${icon('clock')}</div><h1>ההרשמה התקבלה</h1>
      <p class="muted">החשבון שלך (<span dir="ltr">${esc(gateEmail())}</span>) ממתין לאישור. ברגע שיאושר תוכל להתחיל ללמוד.</p>
      <div class="card stack" style="width:100%;max-width:380px"><label class="field">יש לך קוד הצטרפות?<input type="text" data-code dir="ltr" autocapitalize="characters" placeholder="הקלד קוד"></label><button class="btn primary block" data-use-code>הפעל עם קוד</button></div>
      <div class="row"><button class="btn" data-recheck>${icon('refresh')} בדוק שוב</button><button class="btn ghost" data-out>התנתק</button></div></div>`,
    blocked: `<div class="gate"><div class="gate-icon bad">${icon('lock')}</div><h1>החשבון לא פעיל</h1><p class="muted">הגישה לחשבון הזה הושבתה. לפרטים פנה למנהל האתר.</p><button class="btn ghost" data-out>התנתק</button></div>`,
    expired: `<div class="gate"><div class="gate-icon bad">${icon('clock')}</div><h1>תוקף המנוי הסתיים</h1><p class="muted">${exp ? 'המנוי היה בתוקף עד ' + new Date(exp).toLocaleDateString('he-IL') + '. ' : ''}כדי להמשיך ללמוד יש לחדש את המנוי. ההתקדמות שלך שמורה.</p>
      <div class="row"><button class="btn primary" data-recheck>${icon('refresh')} בדוק שוב</button><button class="btn ghost" data-out>התנתק</button></div></div>`
  };
  app.innerHTML = pages[kind] || pages.welcome;
  $('#topbar').innerHTML = `<span class="brand"><span class="brand-mark">L</span>LingoHeb</span>`;
  $('#tabbar').innerHTML = ''; $('#sidebar').innerHTML = '';
  const after = () => gateCheck(true);
  app.querySelector('[data-signup]')?.addEventListener('click', () => accountModal(after, 'signup'));
  app.querySelector('[data-signin]')?.addEventListener('click', () => accountModal(after, 'signin'));
  app.querySelector('[data-recheck]')?.addEventListener('click', () => gateCheck(true));
  app.querySelector('[data-out]')?.addEventListener('click', () => { signOut(); try { localStorage.removeItem('lingoheb-member'); } catch { } location.reload(); });
  app.querySelector('[data-use-code]')?.addEventListener('click', async () => {
    const code = app.querySelector('[data-code]').value.trim(); if (code.length < 4) return toast('הקוד קצר מדי');
    try { if (await activateWithCode(code)) { toast('הקוד התקבל – ברוך הבא!'); gateCheck(true); } else toast('הקוד לא נכון'); } catch (e) { toast(e.message); }
  });
}
const gateEmail = () => user()?.email || '';
// בודק אם מותר להיכנס. מחזיר true אם האתר פתוח למשתמש
async function gateCheck(rerender = false) {
  if (!cloudReady()) { gated = null; return true; }
  if (!user()) { showGate('welcome'); return false; }
  let m;
  try { m = await getMember(); if (!m) m = await createMember(); }
  catch (e) {
    // 403 = כללי האבטחה החדשים עוד לא הודבקו ב-Firebase: ממשיכים כמו קודם (בלי בקרת גישה)
    if (e.status === 403) { gated = null; document.body.classList.remove('gated'); if (rerender) { route(); if (!S().profile.onboarded) onboarding(); } return true; }
    m = cachedMember(); if (!m) { if (e.offline) { gated = null; return true; } showGate('pending'); return false; }
  }
  const admin = await checkAdmin().catch(() => false);
  if (admin && m && m.status !== 'active') { try { const { updateMember } = await import('./membership.js'); await updateMember(user().uid, { status: 'active' }); m.status = 'active'; } catch { } }
  const a = admin ? 'active' : accessOf(m);
  if (a !== 'active') { showGate(a); return false; }
  const wasGated = gated; gated = null; document.body.classList.remove('gated');
  if (rerender || wasGated) { applyTheme(); document.documentElement.dataset.lang = S().activeLang; route(); if (!S().profile.onboarded) onboarding(); }
  pushSummary(true);
  return true;
}

(async function boot() {
  await load();
  applyTheme();
  document.documentElement.dataset.lang = S().activeLang;
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
  addEventListener('hashchange', route);
  const open = await gateCheck();
  if (!open) { addEventListener('hashchange', () => gated && showGate(gated)); return; }
  applyFreezes();
  route();
  checkAchievements();
  const qa = (() => { try { return localStorage.getItem('lingoheb-qa'); } catch { return null; } })();
  // משתמש קיים שעוד לא ראה את הסיור – מציגים אותו פעם אחת במסך הבית
  if (!qa && S().profile.onboarded && !S().profile.tourDone) setTimeout(() => { if (!gated && $('#overlay').hidden && /^(home)?$/.test(location.hash.slice(1))) startTour(); }, 1200);
  if (!qa) setTimeout(() => { if (!gated && $('#overlay').hidden && !/^(lesson|test|alphapart|game-|talk|review)/.test(location.hash.slice(1))) dailyChest(); }, 900);
  onSyncChange(() => { if (!gated && !document.querySelector('#topbar input')) drawTop(); });
  if (user()) { const changed = await syncNow(); pushSummary(true); if (changed && safeToRerender()) { applyTheme(); document.documentElement.dataset.lang = S().activeLang; route(); } }
  if (!S().profile.onboarded) onboarding();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
