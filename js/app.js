// LingoHeb – נקודת כניסה: טעינה, ניתוב, ניווט ומדידת זמן לימוד
import { load, save, store, dayRec } from './store.js';
import { LANGS, LANG_ORDER, GLYPH } from './content.js';
import { icon, esc, $, modal } from './ui.js';
import { stopSpeaking } from './speech.js';
import { S, setLang, currentStreak, checkAchievements } from './core.js';
import home from './views/home.js';
import { learnView, unitView, lessonView, testView, placementView, alphabetView } from './views/learn.js';
import { vocabView, reviewView } from './views/vocab.js';
import { tutorView, talkView } from './views/tutor.js';
import { gamesView, gameView } from './views/games.js';
import statsView from './views/stats.js';
import settingsView from './views/settings.js';
import { cloudReady, user, syncNow, onSyncChange, status, hasPending } from './sync.js';
import { accountModal, syncLabel } from './views/account.js';

const NAV = [
  ['home', 'בית', 'home'], ['learn', 'לימוד', 'learn'], ['vocab', 'מילים', 'cards'],
  ['tutor', 'מורה', 'tutor'], ['games', 'משחקים', 'games'], ['stats', 'התקדמות', 'stats']
];
const ROUTES = [
  [/^home$/, () => home], [/^learn$/, () => learnView],
  [/^unit-(ru|en|yi)-(\d+)$/, () => unitView], [/^lesson-(ru|en|yi)-(\d+)-(\d+)$/, () => lessonView],
  [/^test-(ru|en|yi)-(\d+)$/, () => testView], [/^placement-(ru|en|yi)$/, () => placementView],
  [/^alphabet-(ru|en|yi)$/, () => alphabetView], [/^vocab$/, () => vocabView], [/^review$/, () => reviewView],
  [/^tutor$/, () => tutorView], [/^talk-(ru|en|yi)-([a-z]+)$/, () => talkView],
  [/^games$/, () => gamesView], [/^game-([a-z0-9]+)$/, () => gameView],
  [/^stats$/, () => statsView], [/^settings$/, () => settingsView]
];
export const go = name => { if (location.hash.slice(1) === name) route(); else location.hash = name; };

function section(name) { const m = NAV.find(n => name.startsWith(n[0])); if (name.startsWith('unit') || name.startsWith('lesson') || name.startsWith('test') || name.startsWith('placement') || name.startsWith('alphabet')) return 'learn'; if (name === 'review') return 'vocab'; if (name.startsWith('talk')) return 'tutor'; if (name.startsWith('game')) return 'games'; return m ? m[0] : ''; }

function drawNav(cur) {
  const sec = section(cur);
  $('#tabbar').innerHTML = NAV.map(([r, t, i]) => `<a class="tab ${sec === r ? 'on' : ''}" href="#${r}" ${sec === r ? 'aria-current="page"' : ''}>${icon(i)}<span>${t}</span></a>`).join('');
  $('#sidebar').innerHTML = `<a class="brand" href="#home"><span class="brand-mark">L</span>LingoHeb</a>` +
    NAV.map(([r, t, i]) => `<a class="side-link ${sec === r ? 'on' : ''}" href="#${r}">${icon(i)}${t}</a>`).join('') +
    `<div style="margin-top:auto"></div><a class="side-link ${cur === 'settings' ? 'on' : ''}" href="#settings">${icon('settings')}הגדרות</a>`;
  drawTop();
}
export function drawTop() {
  const s = S(), lang = s.activeLang;
  $('#topbar').innerHTML = `<a class="brand" href="#home"><span class="brand-mark">L</span>LingoHeb</a>
    <div class="top-stats">
      <button class="chip" data-lang aria-label="החלף שפה"><b style="color:var(--accent)">${GLYPH[lang]}</b> ${LANGS[lang].name}</button>
      ${cloudReady() ? `<button class="chip" data-cloud title="${syncLabel()}" aria-label="${syncLabel()}" style="color:${!user() ? 'var(--muted)' : status.state === 'error' ? 'var(--bad)' : status.state === 'ok' ? 'var(--ok)' : 'var(--muted)'}">${icon('cloud')}<span class="hide-sm">${user() ? (status.state === 'syncing' ? 'מסנכרן' : status.state === 'error' ? 'שגיאה' : 'מסונכרן') : 'התחבר'}</span></button>` : ''}
      <span class="chip" title="רצף ימים">${icon('flame')}${currentStreak()}</span>
      <span class="chip hide-sm" title="נקודות ניסיון">${icon('star')}${s.xp}</span>
      <a class="icon-btn" href="#settings" aria-label="הגדרות">${icon('settings')}</a>
    </div>`;
  $('#topbar [data-lang]').onclick = langPicker;
  const cl = $('#topbar [data-cloud]'); if (cl) cl.onclick = () => user() ? go('settings') : accountModal(() => route());
}
export function langPicker() {
  modal(`<h2>באיזו שפה ללמוד?</h2><div class="stack">${LANG_ORDER.map(l => `<button class="btn block" data-l="${l}" style="justify-content:flex-start;gap:14px;min-height:60px">
    <span class="brand-mark" style="background:var(--${l})">${GLYPH[l]}</span><span style="text-align:start"><b>${LANGS[l].name}</b><br><span class="muted small">${esc(LANGS[l].tagline)}</span></span></button>`).join('')}</div>`, {
    onMount: (el, close) => el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { setLang(b.dataset.l); close(); route(); })
  });
}

function route() {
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
    <label class="field">איך לקרוא לך? (לא חובה)<input type="text" data-name maxlength="30" placeholder="השם שלך"></label>
    ${cloudReady() ? `<button class="btn ghost" data-login style="align-self:flex-start">${icon('cloud')} כבר יש לי משתמש – כניסה</button>` : ''}
    <div class="field">במה נתחיל?</div>
    <div class="grid g3">${LANG_ORDER.map(l => `<button class="btn" data-l="${l}" style="min-height:64px;flex-direction:column;gap:2px"><b style="color:var(--${l});font-size:22px">${GLYPH[l]}</b>${LANGS[l].name}</button>`).join('')}</div></div>`, {
    dismissible: false,
    onMount: (el, close) => { const lg = el.querySelector('[data-login]'); if (lg) lg.onclick = () => { close(); accountModal(() => { if (!S().profile.onboarded) { S().profile.onboarded = true; save(); } route(); }); }; el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
      S().profile.name = el.querySelector('[data-name]').value.trim().slice(0, 30);
      S().profile.onboarded = true; S().profileAt = Date.now(); setLang(b.dataset.l); save(); close();
      if (cloudReady() && !user()) { go('learn'); setTimeout(() => accountModal(), 300); } else go('learn');
    }); }
  });
}

// מדידת זמן לימוד: רק כשהדף גלוי והייתה פעילות בדקה האחרונה
let lastAct = Date.now(), tick = 0;
['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, () => lastAct = Date.now(), { passive: true }));
setInterval(() => {
  if (document.visibilityState === 'visible' && Date.now() - lastAct < 60e3) {
    dayRec().secs += 15; S().langs[S().activeLang].time += 15;
    tick = (tick + 1) % 8; save(false, tick !== 0); // סנכרון ענן של זמן הלימוד רק פעם בשתי דקות
  }
}, 15e3);
addEventListener('scroll', () => $('#topbar')?.classList.toggle('scrolled', scrollY > 4), { passive: true });
addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'hidden') { save(true); if (user() && hasPending()) syncNow(); return; }
  if (user()) { const changed = await syncNow(); if (changed && safeToRerender()) { document.documentElement.dataset.lang = S().activeLang; route(); } }
});
const pullIfChanged = async () => { if (!user() || document.visibilityState !== 'visible') return; const changed = await syncNow(); if (changed && safeToRerender()) route(); };
addEventListener('focus', pullIfChanged);
addEventListener('pageshow', pullIfChanged);
setInterval(pullIfChanged, 60e3);
// לא מרעננים מסך באמצע שיעור, מבחן, משחק או שיחה
const safeToRerender = () => !/^(lesson|test|game-|talk|review|placement)/.test(location.hash.slice(1)) && document.getElementById('overlay').hidden;

(async function boot() {
  await load();
  applyTheme();
  document.documentElement.dataset.lang = S().activeLang;
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
  addEventListener('hashchange', route);
  route();
  checkAchievements();
  onSyncChange(() => { if (!document.querySelector('#topbar input')) drawTop(); });
  if (user()) { const changed = await syncNow(); if (changed && safeToRerender()) { applyTheme(); document.documentElement.dataset.lang = S().activeLang; route(); } }
  if (!S().profile.onboarded) onboarding();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
