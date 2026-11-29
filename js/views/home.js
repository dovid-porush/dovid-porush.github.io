import { LANGS, LANG_ORDER, GLYPH } from '../content.js';
import { icon, esc } from '../ui.js';
import { S, L, LS, langProgress, nextLesson, studiedCount, totalStudied, currentStreak, setLang } from '../core.js';
import { dayRec, today } from '../store.js';
import * as srs from '../srs.js';
import { go } from '../app.js';
import { alphaDone } from './learn.js';
import { cloudReady, user } from '../sync.js';
import { accountModal } from './account.js';

const greet = () => { const h = new Date().getHours(); return h < 5 ? 'לילה טוב' : h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : h < 21 ? 'ערב טוב' : 'לילה טוב'; };
export const nextHref = (lang, nx) => !alphaDone(lang) && !LS(lang).skipAlpha && !Object.keys(LS(lang).lessons).length ? `#alphabet-${lang}` : !nx ? `#learn` : nx.li === 'test' ? `#test-${lang}-${nx.unit.id}` : `#lesson-${lang}-${nx.unit.id}-${nx.li}`;
export const nextLabel = nx => !nx ? 'כל היחידות הושלמו' : nx.li === 'test' ? `מבחן יחידה ${nx.unit.id}: ${nx.unit.title}` : `יחידה ${nx.unit.id} · שיעור ${nx.li + 1}: ${nx.unit.title}`;

export default function home(app) {
  const s = S(), lang = s.activeLang, Lg = L(), ls = LS();
  const nx = nextLesson(lang), dr = dayRec(), goal = s.profile.dailyGoal;
  const due = srs.dueKeys(lang).length;
  const pct = Math.min(100, Math.round((dr.xp / goal) * 100));
  const tasks = [
    { done: dr.lessons >= 1, text: 'להשלים שיעור אחד', href: nextHref(lang, nx) },
    { done: due === 0 && Object.keys(s.cards).length > 0, text: due ? `לחזור על ${due} מילים שמחכות לך` : 'אין מילים לחזרה כרגע', href: '#review' },
    { done: s.games.quizDay === today(), text: 'לפתור את החידון היומי', href: '#game-daily' },
    { done: dr.xp >= goal, text: `להגיע ליעד היומי: ${goal} XP`, href: nextHref(lang, nx) }
  ];
  const last = ls.last ? LANGS[lang].units.find(u => u.id === ls.last.unit) : null;

  app.innerHTML = `<div class="stack">
    <div class="page-head"><h1>${greet()}${s.profile.name ? ', ' + esc(s.profile.name) : ''}</h1>
      <p class="muted">${currentStreak() ? `רצף של ${currentStreak()} ימים – שמור עליו היום.` : 'כמה דקות ביום עושות את ההבדל.'}</p></div>

    ${cloudReady() && !user() ? `<div class="card row" style="justify-content:space-between;border-color:var(--accent)"><div class="row" style="flex-wrap:nowrap"><span class="gi" style="width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent);flex:none">${icon('cloud')}</span><div><h3>שמור את ההתקדמות בענן</h3><p class="muted small">צור משתמש או התחבר – ותוכל ללמוד מהפלאפון ומהמחשב, והכול יישמר אוטומטית.</p></div></div><button class="btn primary" data-acc-home>יצירת משתמש / כניסה</button></div>` : ''}
    <div class="hero">
      <div class="card hero-main stack">
        <span class="hero-glyph" aria-hidden="true">${GLYPH[lang]}</span>
        <div class="row"><span class="pill" style="background:rgba(255,255,255,.2);color:#fff">${Lg.name}</span><span class="small muted">${Math.round(langProgress(lang) * 100)}% מהקורס</span></div>
        <h2 style="font-size:24px;max-width:24ch">${esc(!alphaDone(lang) && !ls.skipAlpha && !Object.keys(ls.lessons).length ? 'שלב 0: ' + Lg.alphabetTitle : nextLabel(nx))}</h2>
        ${last ? `<p class="muted small">שיעור אחרון: יחידה ${last.id} – ${esc(last.title)}</p>` : `<p class="muted small">${ls.started ? '' : 'עוד לא התחלת. אפשר להתחיל מאפס או לעשות מבחן רמה.'}</p>`}
        <div class="row" style="margin-top:auto">
          <a class="btn" href="${nextHref(lang, nx)}">${icon('play')} ${ls.started ? 'המשך ללמוד' : 'התחל מאפס'}</a>
          ${!ls.started && !ls.placement ? `<a class="btn ghost" style="background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.6);box-shadow:none" href="#placement-${lang}">מבחן רמה</a>` : ''}
        </div>
      </div>
      <div class="card stack">
        <div class="row" style="flex-wrap:nowrap;gap:16px">
          <div class="ring" style="--p:${pct}"><div>${dr.xp}<br><span class="small muted" style="font-weight:400">/${goal} XP</span></div></div>
          <div><h3>המשימה היומית</h3><p class="muted small">${pct >= 100 ? 'השלמת את היעד היומי!' : 'השלם את המשימות כדי לשמור על הרצף.'}</p></div>
        </div>
        <div>${tasks.map(t => `<a class="task" href="${t.href}" style="text-decoration:none;color:inherit"><span class="check ${t.done ? 'done' : ''}">${t.done ? icon('check') : ''}</span><span style="flex:1">${esc(t.text)}</span>${icon('chev', 'muted')}</a>`).join('')}</div>
      </div>
    </div>

    <div class="stat-tiles">
      <div class="tile">${icon('cards')}<b>${totalStudied()}</b><span>מילים שתורגלו</span></div>
      <div class="tile">${icon('flame')}<b>${currentStreak()}</b><span>ימי רצף</span></div>
      <div class="tile">${icon('star')}<b>${s.xp}</b><span>נקודות XP</span></div>
    </div>

    <div class="section-title"><h2>השפות שלך</h2><a href="#stats">כל הנתונים</a></div>
    <div class="grid g3">${LANG_ORDER.map(l => {
      const p = Math.round(langProgress(l) * 100), n = nextLesson(l);
      return `<a class="card lang-card ${l === lang ? 'active' : ''}" style="--lc:var(--${l})" href="#learn" data-l="${l}">
        <div class="row" style="flex-wrap:nowrap"><span class="glyph" style="background:var(--${l})">${GLYPH[l]}</span>
        <div><h3>${LANGS[l].name}</h3><div class="muted small">${esc(LANGS[l].tagline)}</div></div></div>
        <div class="bar"><i style="width:${p}%;background:var(--${l})"></i></div>
        <div class="spread small"><span class="muted">${studiedCount(l)} מילים · ${p}%</span><span class="muted">${n ? 'יחידה ' + n.unit.id : 'הושלם'}</span></div></a>`;
    }).join('')}</div>

    <div class="grid g2">
      <a class="card game-card" href="#tutor"><span class="gi">${icon('tutor')}</span><div><h3>שיחה עם המורה</h3><p class="muted small">10 תרחישים מעשיים: מסעדה, מונית, בית חב״ד, ישיבה ועוד</p></div></a>
      <a class="card game-card" href="#review"><span class="gi">${icon('brain')}</span><div><h3>חזרה חכמה</h3><p class="muted small">${due ? `${due} מילים מחכות לחזרה עכשיו` : 'המערכת תזכיר לך מתי לחזור על כל מילה'}</p></div></a>
    </div>
  </div>`;
  const ah = app.querySelector('[data-acc-home]'); if (ah) ah.onclick = () => accountModal(() => home(app));
  app.querySelectorAll('[data-l]').forEach(a => a.onclick = e => { e.preventDefault(); setLang(a.dataset.l); go('learn'); });
}
