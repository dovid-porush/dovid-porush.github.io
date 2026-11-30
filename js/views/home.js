import { LANGS, LANG_ORDER, GLYPH } from '../content.js';
import { icon, esc, tgt, pron, prLine, toast } from '../ui.js';
import { S, L, LS, langProgress, nextLesson, studiedCount, currentStreak, setLang, ACH, totalLessons } from '../core.js';
import { dayRec, today, save } from '../store.js';
import * as srs from '../srs.js';
import { speak, canSpeak } from '../speech.js';
import { go } from '../app.js';
import { alphaDone } from './learn.js';
import { cloudReady, user } from '../sync.js';
import { accountModal } from './account.js';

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
// ההישג הבא וההתקדמות אליו
function nextAch() {
  const s = S(), lessons = totalLessons(), words = LANG_ORDER.reduce((a, l) => a + studiedCount(l), 0);
  const goals = [['first', lessons, 1], ['five', lessons, 5], ['w50', words, 50], ['twenty', lessons, 20], ['w150', words, 150], ['xp500', s.xp, 500], ['w400', words, 400]];
  for (const [id, cur, goal] of goals) if (!s.achievements[id]) { const a = ACH.find(x => x.id === id); return { a, cur: Math.min(cur, goal), goal }; }
  return null;
}

export default function home(app) {
  const s = S(), lang = s.activeLang, Lg = L(), ls = LS();
  const nx = nextLesson(lang), dr = dayRec(), goal = s.profile.dailyGoal;
  const due = srs.dueKeys(lang).length;
  const pct = Math.min(100, Math.round((dr.xp / goal) * 100));
  const alpha = needAlpha(lang);
  const unitP = nx && nx.li !== 'test' ? { done: nx.li, total: nx.unit.lessons.length } : null;
  const tasks = [
    { done: dr.lessons >= 1, text: 'להשלים שיעור אחד', href: nextHref(lang, nx) },
    { done: due === 0 && Object.keys(s.cards).length > 0, text: due ? `לחזור על ${due} מילים` : 'חזרה על מילים (אין כרגע)', href: '#review' },
    { done: s.games.quizDay === today(), text: 'לפתור את החידון היומי', href: '#game-daily' }
  ];
  const now = new Date(), week = Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setDate(now.getDate() - now.getDay() + i); const k = today(d); return { k, d, xp: s.days[k]?.xp || 0, isToday: k === today(), future: d > now && k !== today() }; });
  const maxW = Math.max(10, ...week.map(x => x.xp));
  const w = wordOfDay(lang), na = nextAch();
  const showTips = !s.profile.tipsDone && totalLessons() < 2;

  app.innerHTML = `<div class="stack">
    <div class="page-head"><h1>${greet()}${s.profile.name ? ', ' + esc(s.profile.name) : ''}</h1>
      <p class="muted">${currentStreak() ? `רצף של ${currentStreak()} ימים – כל הכבוד, שמור עליו היום.` : 'כמה דקות ביום עושות את ההבדל.'}</p></div>

    ${cloudReady() && !user() ? `<div class="card row" style="justify-content:space-between;border-color:var(--accent)"><div class="row" style="flex-wrap:nowrap"><span class="gi" style="width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent);flex:none">${icon('cloud')}</span><div><h3>שמור את ההתקדמות בענן</h3><p class="muted small">התחבר ותוכל ללמוד מהפלאפון ומהמחשב.</p></div></div><button class="btn primary" data-acc-home>כניסה</button></div>` : ''}

    ${showTips ? `<div class="widget tips"><div class="spread"><h3>איך מתחילים? 3 צעדים</h3><button class="btn sm ghost" data-tips-x>הבנתי</button></div>
      <ol><li><b>אותיות:</b> אם השפה חדשה לך – מתחילים ב"שלב 0" ולומדים לקרוא.</li><li><b>שיעור:</b> כל שיעור מלמד כ-7 מילים חדשות, מתרגל אותן ומסתיים במבחן קצר (כ-10 דקות).</li><li><b>חזרה:</b> המערכת מזכירה לחזור על כל מילה בדיוק כשצריך – ב"חזרה חכמה".</li></ol></div>` : ''}

    <div class="dash">
      <div class="card hero-main stack w-8">
        <span class="hero-glyph" aria-hidden="true">${GLYPH[lang]}</span>
        <div class="row"><span class="pill" style="background:rgba(255,255,255,.2);color:#fff">${Lg.name}</span><span class="small muted">${Math.round(langProgress(lang) * 100)}% מהקורס</span></div>
        <h2 style="font-size:25px;max-width:24ch">${esc(alpha ? 'שלב 0: ' + Lg.alphabetTitle : nextLabel(nx))}</h2>
        ${unitP && !alpha ? `<div><div class="small muted">שיעור ${unitP.done + 1} מתוך ${unitP.total} ביחידה</div><div class="bar" style="max-width:260px;margin-top:6px"><i style="width:${unitP.done / unitP.total * 100}%"></i></div></div>` : `<p class="muted small">${alpha ? 'מתחילים בלימוד האותיות – כמה חלקים קצרים.' : ''}</p>`}
        <div class="row" style="margin-top:auto">
          <a class="btn" href="${nextHref(lang, nx)}">${icon('play')} ${ls.started ? 'המשך ללמוד' : 'בוא נתחיל'}</a>
          ${!ls.started && ls.placement == null ? `<a class="btn ghost" style="background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.6);box-shadow:none" href="#placement-${lang}">כבר יודע קצת? מבחן רמה</a>` : ''}
        </div>
      </div>

      <div class="widget w-4">
        <div class="widget-title">${icon('target')} יעד יומי</div>
        <div class="row" style="flex-wrap:nowrap;gap:16px"><div class="ring" style="--p:${pct}"><div>${dr.xp}<br><span class="small muted" style="font-weight:400">/${goal} XP</span></div></div>
          <p class="muted small">${pct >= 100 ? 'השלמת את היעד היומי!' : `עוד ${Math.max(0, goal - dr.xp)} XP ליעד של היום.`}</p></div>
        <div>${tasks.map(t => `<a class="task" href="${t.href}" style="text-decoration:none;color:inherit"><span class="check ${t.done ? 'done' : ''}">${t.done ? icon('check') : ''}</span><span style="flex:1">${esc(t.text)}</span>${icon('chev', 'muted')}</a>`).join('')}</div>
      </div>

      <div class="widget w-6">
        <div class="widget-title">${icon('flame')} השבוע שלך · רצף ${currentStreak()} ימים</div>
        <div class="week">${week.map(d => `<div class="day ${d.xp ? 'on' : ''} ${d.isToday ? 'today' : ''}"><i>${d.xp ? icon('flame') : d.future ? '' : '·'}</i>${DAYS[d.d.getDay()]}</div>`).join('')}</div>
        <div class="mini-bars" aria-label="XP בכל יום השבוע">${week.map(d => `<div><i class="${d.xp ? '' : 'z'}" style="height:${Math.max(6, d.xp / maxW * 100)}%"></i><span>${d.xp || ''}</span></div>`).join('')}</div>
      </div>

      <div class="widget w-6 wotd">
        <div class="widget-title">${icon('star')} המילה של היום · ${Lg.name}</div>
        ${w ? `<div class="row" style="flex-wrap:nowrap;justify-content:space-between"><div>${tgt(w.t, lang)}${prLine(pron(w, lang))}<div style="font-size:18px;font-weight:600;margin-top:4px">${esc(w.h)}</div></div>${canSpeak(lang) ? `<button class="speak-btn lg" data-wotd aria-label="השמע">${icon('sound')}</button>` : ''}</div>
          ${w.e ? `<div class="example"><div><span class="tgt" dir="${Lg.dir}">${esc(w.e)}</span>${prLine(pron(w.e, lang))}<span class="muted small" style="display:block">${esc(w.eh)}</span></div></div>` : ''}
          <div><button class="btn sm" data-wotd-add>${icon('refresh')} הוסף לחזרה</button></div>` : ''}
      </div>

      <div class="widget w-4">
        <div class="widget-title">${icon('brain')} חזרה חכמה</div>
        <div><b style="font-size:34px;line-height:1">${due}</b> <span class="muted">מילים מחכות</span></div>
        <p class="muted small">${due ? 'חזרה עכשיו תחזק אותן בזיכרון לטווח ארוך.' : srs.keysFor(lang).length ? 'הכול מעודכן. המערכת תזכיר מתי לחזור.' : 'מילים נכנסות לכאן אחרי השיעור הראשון.'}</p>
        <a class="btn ${due ? 'primary' : ''} sm" href="#review" style="align-self:flex-start">${due ? 'התחל חזרה' : 'חזרה חופשית'}</a>
      </div>

      <div class="widget w-4">
        <div class="widget-title">${icon('trophy')} ההישג הבא</div>
        ${na ? `<div class="row" style="flex-wrap:nowrap"><span class="gi" style="width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent);flex:none">${icon(na.a.icon)}</span><div><b>${esc(na.a.title)}</b><div class="muted small">${esc(na.a.desc)}</div></div></div>
          <div class="bar"><i style="width:${na.cur / na.goal * 100}%"></i></div><div class="muted small">${na.cur} מתוך ${na.goal}</div>` : '<p class="muted">השגת את כל ההישגים העיקריים!</p>'}
        <a href="#stats" class="small" style="text-decoration:none">כל ההישגים</a>
      </div>

      <div class="widget w-4">
        <div class="widget-title">${icon('bolt')} תרגול מהיר</div>
        <div class="quick"><a href="#game-daily">${icon('star')}חידון יומי</a><a href="#game-race">${icon('clock')}מרוץ</a><a href="#tutor">${icon('tutor')}שיחה</a></div>
      </div>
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
  </div>`;
  app.querySelectorAll('[data-l]').forEach(a => a.onclick = e => { e.preventDefault(); setLang(a.dataset.l); go('learn'); });
  const ah = app.querySelector('[data-acc-home]'); if (ah) ah.onclick = () => accountModal(() => home(app));
  const tx = app.querySelector('[data-tips-x]'); if (tx) tx.onclick = () => { s.profile.tipsDone = true; s.profileAt = Date.now(); save(); home(app); };
  const wb = app.querySelector('[data-wotd]'); if (wb) wb.onclick = () => speak(w, lang, { btn: wb });
  const wa = app.querySelector('[data-wotd-add]'); if (wa) wa.onclick = () => { srs.markReview(w.key); toast('המילה נוספה לחזרה החכמה'); };
}
