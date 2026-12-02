import { LANGS, LANG_ORDER, GLYPH } from '../content.js';
import { icon, esc, tgt, pron, prLine, toast, yx } from '../ui.js';
import { S, L, LS, langProgress, nextLesson, studiedCount, currentStreak, setLang, ACH, totalLessons, hasAch } from '../core.js';
import { dayRec, today, save } from '../store.js';
import * as srs from '../srs.js';
import { speak, canSpeak } from '../speech.js';
import { go } from '../app.js';
import { alphaDone, currentActivity } from './learn.js';
import { cloudReady, user } from '../sync.js';
import { accountModal } from './account.js';
import { levelInfo, questRows, questProgress, buyFreeze, FREEZE_PRICE, FREEZE_MAX, checkRewards } from '../rewards.js';

const greet = () => { const h = new Date().getHours(); return h < 5 ? 'לילה טוב' : h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : h < 21 ? 'ערב טוב' : 'לילה טוב'; };
const needAlpha = lang => !alphaDone(lang) && !LS(lang).skipAlpha && !Object.keys(LS(lang).lessons).length;
export const nextHref = (lang, nx) => needAlpha(lang) ? `#alphabet-${lang}` : !nx ? `#learn` : nx.li === 'test' ? `#test-${lang}-${nx.unit.id}` : `#lesson-${lang}-${nx.unit.id}-${nx.li}`;
export const nextLabel = nx => !nx ? 'כל היחידות הושלמו' : nx.li === 'test' ? `מבחן יחידה ${nx.unit.id}: ${nx.unit.title}` : `יחידה ${nx.unit.id} · שיעור ${nx.li + 1}: ${nx.unit.title}`;
const DAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];

// מילה יומית: קבועה לכל יום, מתוך היחידות הפתוחות
function wordOfDay(lang) {
  const Lg = LANGS[lang], open = Lg.units.filter(u => u.id <= Math.max(1, LS(lang).unlocked)).flatMap(u => u.words).filter(w => !w.t.includes('...'));
  const d = today().replace(/-/g, ''), seed = [...(d + lang)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return open[seed % open.length];
}
// ההישג הבא בשפה הפעילה וההתקדמות אליו
function nextAch(lang) {
  const s = S(); let best = null;
  for (const a of ACH) if (!hasAch(lang, a.id)) { const cur = Math.min(a.cur(s, lang), a.goal), r = cur / a.goal; if (!best || r > best.r) best = { a, cur, goal: a.goal, r }; }
  return best;
}

export default function home(app) {
  const s = S(), lang = s.activeLang, Lg = L(), ls = LS();
  const nx = nextLesson(lang), dr = dayRec(), goal = s.profile.dailyGoal;
  const due = srs.dueKeys(lang).length;
  const pct = Math.min(100, Math.round((dr.xp / goal) * 100));
  const alpha = needAlpha(lang), ca = currentActivity(lang);
  const unitP = nx && nx.li !== 'test' ? { done: nx.li, total: nx.unit.lessons.length } : null;
  const tasks = [
    { done: dr.lessons >= 1, text: 'להשלים שיעור אחד', href: nextHref(lang, nx) },
    { done: due === 0 && Object.keys(s.cards).length > 0, text: due ? `לחזור על ${due} מילים` : 'חזרה על מילים (אין כרגע)', href: '#review' },
    { done: ls.quizDay === today(), text: 'לפתור את החידון היומי', href: '#game-daily' }
  ];
  const now = new Date(), week = Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setDate(now.getDate() - now.getDay() + i); const k = today(d); return { k, d, xp: s.days[k]?.byLang?.[lang]?.xp || 0, isToday: k === today(), future: d > now && k !== today() }; });
  const maxW = Math.max(10, ...week.map(x => x.xp));
  const w = wordOfDay(lang), na = nextAch(lang);
  const showTips = !s.profile.tipsDone && totalLessons() < 2;
  const lv = levelInfo(ls.xp || 0), qp = questProgress(lang), qDone = qp.filter(q => q.done).length;
  const atRisk = new Date().getHours() >= 17 && currentStreak() > 0 && !dr.xp;

  const R = 40, C = 2 * Math.PI * R, ringOff = C * (1 - pct / 100);
  const goHref = ca ? ca.href : nextHref(lang, nx);
  const contLabel = ca ? 'להמשיך מאיפה שעצרת' : alpha ? 'מתחילים כאן' : ls.started ? 'השיעור הבא' : 'השיעור הראשון';
  const contTitle = ca ? ca.label.replace(/^.*?: /, '') : alpha ? Lg.alphabetTitle : nx ? (nx.li === 'test' ? `מבחן: ${nx.unit.title}` : nx.unit.title) : 'כל היחידות הושלמו';
  const contSub = ca ? `עצרת בשאלה ${ca.at} מתוך ${ca.total}` : alpha ? 'לומדים לקרוא – כמה חלקים קצרים' : unitP ? `יחידה ${nx.unit.id} · שיעור ${unitP.done + 1} מתוך ${unitP.total}` : nx ? `יחידה ${nx.unit.id}` : '';
  const unitPct = ca ? Math.round(ca.at / ca.total * 100) : unitP ? Math.round(unitP.done / unitP.total * 100) : Math.round(langProgress(lang) * 100);
  const wkOn = week.filter(d => !d.future).map(d => !!d.xp);

  app.innerHTML = `<div class="stack">
    <div class="home-head"><div><h1>${greet()}${s.profile.name ? ', ' + esc(s.profile.name) : ''}</h1>
      <p class="muted small">${Lg.name} · רמה ${lv.level} · ${Math.round(langProgress(lang) * 100)}% מהקורס</p></div></div>

    ${cloudReady() && !user() ? `<div class="card row" style="justify-content:space-between"><div class="row" style="flex-wrap:nowrap"><span class="gi" style="width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent);flex:none">${icon('cloud')}</span><div><h3>שמור את ההתקדמות בענן</h3><p class="muted small">התחבר ותוכל ללמוד מהפלאפון ומהמחשב.</p></div></div><button class="btn primary" data-acc-home>כניסה</button></div>` : ''}
    ${atRisk ? `<a class="card risk" href="${goHref}"><span class="risk-ic">${icon('flame')}</span><div><b>הרצף של ${currentStreak()} ימים בסכנה!</b><div class="small">עוד לא למדת היום ${Lg.name}. שיעור קצר אחד שומר על הרצף.${s.freezes ? ' (יש לך הקפאה שתגן עליו אם תפספס)' : ''}</div></div>${icon('chev')}</a>` : ''}
    ${showTips ? `<div class="widget tips"><div class="spread"><h3>איך מתחילים? 3 צעדים</h3><button class="btn sm ghost" data-tips-x>הבנתי</button></div>
      <ol><li><b>אותיות:</b> אם השפה חדשה לך – מתחילים ב"שלב 0" ולומדים לקרוא.</li><li><b>שיעור:</b> כל שיעור מלמד כ-7 מילים חדשות, מתרגל אותן ומסתיים במבחן קצר (כ-10 דקות).</li><li><b>חזרה:</b> המערכת מזכירה לחזור על כל מילה בדיוק כשצריך – ב"חזרה חכמה".</li></ol></div>` : ''}

    <div class="bento">
      <a class="b2 t-continue hero-main" href="${goHref}">
        <span class="t-glyph" aria-hidden="true">${GLYPH[lang]}</span>
        <div><div class="b-label">${contLabel}</div><h2>${esc(contTitle)}</h2><div class="sub">${esc(contSub)}</div></div>
        <div class="t-go"><span class="go" aria-hidden="true">${icon('play')}</span><b>${ca ? 'המשך' : ls.started ? 'המשך ללמוד' : 'בוא נתחיל'}</b><span class="muted" style="color:rgba(255,255,255,.75);margin-inline-start:auto">${unitPct}%</span></div>
      </a>
      ${!ls.started && ls.placement == null ? `<a class="b2" href="#placement-${lang}" style="flex-direction:row;align-items:center;gap:12px;min-height:64px"><span style="color:var(--teal)">${icon('target')}</span><div style="flex:1"><b>כבר יודע קצת ${Lg.name}?</b><div class="muted small">מבחן רמה קצר ידלג על מה שאתה כבר יודע</div></div>${icon('chev', 'muted')}</a>` : ''}

      <div class="t-goal" aria-label="יעד יומי ${dr.xp} מתוך ${goal}">
        <svg class="ring2" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--card2)" stroke-width="12"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--teal)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${ringOff.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="58" text-anchor="middle" font-size="24" font-weight="800" fill="var(--ink)" font-family="Rubik,sans-serif">${dr.xp}</text></svg>
        <div class="b-label" style="text-align:center">${pct >= 100 ? 'השלמת את היעד!' : `מתוך ${goal} XP היום`}</div>
      </div>

      <div class="t-streak" title="רצף ימים ב${Lg.name}">
        <div class="b-label"><span>רצף</span>${icon('flame')}</div>
        <div class="big">${currentStreak()}</div>
        <div class="wk" aria-label="ימים השבוע">${wkOn.map(o => `<i class="${o ? 'on' : ''}"></i>`).join('')}${Array.from({ length: 7 - wkOn.length }, () => '<i></i>').join('')}</div>
      </div>

      ${w ? `<div class="b2 t-word">
        <div><div class="b-label">מילת היום</div><div class="w" dir="${Lg.dir}">${esc(yx(w.t, lang))}</div><button class="btn sm ghost" data-wotd-add style="padding:0;min-height:28px;color:var(--butter-ink);justify-content:flex-start">${icon('refresh')} הוסף לחזרה</button></div>
        <div style="display:flex;align-items:center;gap:10px;text-align:start"><div><div class="h">${esc(w.h)}</div>${prLine(pron(w, lang))}</div>${canSpeak(lang) ? `<button class="speak-btn" data-wotd aria-label="השמע">${icon('sound')}</button>` : ''}</div>
      </div>` : ''}

      <a href="#review" style="min-height:104px;justify-content:space-between">
        <div class="b-label">חזרה חכמה</div>
        <div class="b-num">${due} <small>${due ? 'מילים מחכות' : 'הכול מעודכן'}</small></div>
      </a>
      <a href="#" data-quests style="min-height:104px;justify-content:space-between">
        <div class="b-label">משימות היום</div>
        <div class="qbars">${qp.map(q => `<i class="${q.done ? 'on' : ''}"></i>`).join('')}<b style="margin-inline-start:4px">${qDone}/3</b></div>
      </a>

      <div class="b2 t-quests" data-tour="quests">
        <div class="spread"><b>משימות היום</b><span class="muted small">כל משימה = יהלומים</span></div>
        ${questRows(lang)}
      </div>

      <div class="gem-widget" style="justify-content:space-between">
        <div class="b-label">יהלומים</div>
        <div class="b-num" style="color:var(--gem)">${s.gems || 0}</div>
        <div class="muted small">הקפאות רצף: ${s.freezes || 0}/${FREEZE_MAX}</div>
        <button class="btn sm ${(s.gems || 0) >= FREEZE_PRICE && (s.freezes || 0) < FREEZE_MAX ? 'primary' : ''}" data-freeze>הקפאה ב-${FREEZE_PRICE}</button>
      </div>
      <a href="#stats" style="justify-content:space-between">
        <div class="b-label">ההישג הבא</div>
        ${na ? `<b style="font-size:16px">${esc(na.a.title)}</b><div class="muted small">${esc(na.a.desc)}</div><div class="bar"><i style="width:${na.cur / na.goal * 100}%"></i></div><div class="muted small">${na.cur} מתוך ${na.goal}</div>` : '<b>השגת הכול!</b>'}
      </a>

      <div class="b2"><div class="b-label">תרגול מהיר</div>
        <div class="quick2"><a href="#game-daily">${icon('star')}חידון יומי</a><a href="#game-race">${icon('clock')}מרוץ</a><a href="#tutor">${icon('tutor')}שיחה</a></div></div>
    </div>

    <div class="section-title"><h2>השפות שלך</h2><a href="#stats">כל הנתונים</a></div>
    <div class="lang-tiles">${LANG_ORDER.map(l => {
      const p = Math.round(langProgress(l) * 100);
      return `<a class="lang-tile ${l === lang ? 'active' : ''}" href="#learn" data-l="${l}">
        <span class="g" style="background:var(--${l})">${GLYPH[l]}</span><b>${LANGS[l].name}</b>
        <div class="bar"><i style="width:${p}%;background:var(--${l})"></i></div>
        <span class="muted small">${studiedCount(l)} מילים · ${icon('flame')}${currentStreak(l)}</span></a>`;
    }).join('')}</div>
  </div>`;
  const qb = app.querySelector('[data-quests]'); if (qb) qb.onclick = e => { e.preventDefault(); app.querySelector('[data-tour=quests]').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  app.querySelectorAll('[data-l]').forEach(a => a.onclick = e => { e.preventDefault(); setLang(a.dataset.l); go('learn'); });
  const ah = app.querySelector('[data-acc-home]'); if (ah) ah.onclick = () => accountModal(() => home(app));
  const tx = app.querySelector('[data-tips-x]'); if (tx) tx.onclick = () => { s.profile.tipsDone = true; s.profileAt = Date.now(); save(); home(app); };
  const wb = app.querySelector('[data-wotd]'); if (wb) wb.onclick = () => speak(w, lang, { btn: wb });
  const fz = app.querySelector('[data-freeze]'); if (fz) fz.onclick = () => { if (buyFreeze()) home(app); };
  checkRewards(lang);
  const wa = app.querySelector('[data-wotd-add]'); if (wa) wa.onclick = () => { srs.markReview(w.key); toast('המילה נוספה לחזרה החכמה'); };
}
