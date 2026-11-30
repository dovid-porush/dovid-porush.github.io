// מנגנוני התמדה: רמות, יהלומים, משימות יומיות, מתנה יומית, הקפאת רצף, חגיגות
import { store, save, dayRec, today, dayDiff } from './store.js';
import { LANGS, LANG_ORDER } from './content.js';
import { icon, esc, modal, toast, confetti, sfx } from './ui.js';

const S = () => store.state;
export const FREEZE_PRICE = 50, FREEZE_MAX = 2;

// ---------- רמות (לכל שפה) ----------
const need = n => 25 * n * (n + 1); // XP מצטבר שצריך כדי לסיים את רמה n
export function levelInfo(xp = 0) {
  let n = 1; while (xp >= need(n)) n++;
  const from = n === 1 ? 0 : need(n - 1), to = need(n);
  return { level: n, cur: xp - from, span: to - from, pct: Math.round((xp - from) / (to - from) * 100), toNext: to - xp };
}

// ---------- משימות יומיות (לכל שפה, מתחלפות כל יום) ----------
const POOL = [
  { id: 'xp', metric: 'xp', t: n => `צבור ${n} XP`, n: [20, 30, 40], icon: 'star' },
  { id: 'lessons', metric: 'lessons', t: n => n === 1 ? 'השלם שיעור אחד' : `השלם ${n} שיעורים`, n: [1, 2], icon: 'book' },
  { id: 'correct', metric: 'correct', t: n => `ענה נכון על ${n} שאלות`, n: [15, 25, 35], icon: 'check' },
  { id: 'combo', metric: 'combo', t: n => `ענה נכון ${n} פעמים ברצף`, n: [5, 8, 10], icon: 'flame' },
  { id: 'reviews', metric: 'reviews', t: n => `חזור על ${n} מילים בחזרה החכמה`, n: [5, 10], icon: 'brain' },
  { id: 'games', metric: 'games', t: () => 'שחק משחק אחד', n: [1], icon: 'games' },
  { id: 'perfect', metric: 'perfect', t: () => 'סיים שיעור בלי אף טעות', n: [1], icon: 'trophy' },
  { id: 'convos', metric: 'convos', t: () => 'השלם שיחה עם המורה', n: [1], icon: 'tutor' }
];
const rnd = seed => () => { seed = (seed * 1103515245 + 12345) >>> 0; return seed / 4294967296; };
export function questsFor(lang, d = today()) {
  const r = rnd([...(d + lang)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 17));
  const level = levelInfo(S().langs[lang].xp || 0).level, hard = Math.min(2, Math.floor(level / 3));
  const first = POOL[0], rest = POOL.slice(1).sort(() => r() - .5).slice(0, 2);
  return [first, ...rest].map((q, i) => { const n = q.n[Math.min(q.n.length - 1, i === 0 ? hard : Math.floor(r() * q.n.length))]; return { id: q.id, title: q.t(n), metric: q.metric, n, icon: q.icon, reward: 5 + i * 5 }; });
}
export function questProgress(lang) {
  const rec = dayRec(today(), lang), claimed = rec.claimed || [];
  return questsFor(lang).map(q => ({ ...q, cur: Math.min(rec[q.metric] || 0, q.n), done: (rec[q.metric] || 0) >= q.n, claimed: claimed.includes(q.id) }));
}

// ---------- בדיקה וחלוקת פרסים (נקרא אחרי כל פעולה) ----------
export function checkRewards(lang = S().activeLang) {
  const s = S(), rec = dayRec(today(), lang), msgs = [];
  rec.claimed = rec.claimed || [];
  for (const q of questProgress(lang)) if (q.done && !q.claimed) { rec.claimed.push(q.id); s.gems = (s.gems || 0) + q.reward; msgs.push(`משימה הושלמה: ${q.title} · +${q.reward} יהלומים`); }
  if (rec.claimed.length === 3 && !rec.allQuests) { rec.allQuests = true; s.gems += 10; msgs.push('כל המשימות היומיות הושלמו! בונוס +10 יהלומים'); }
  if (!rec.goalClaimed && rec.xp >= s.profile.dailyGoal) { rec.goalClaimed = true; s.gems = (s.gems || 0) + 10; msgs.push(`השלמת את היעד היומי ב${LANGS[lang].name}! +10 יהלומים`); }
  const L = s.langs[lang], lv = levelInfo(L.xp || 0).level;
  if (!L.lvlShown) L.lvlShown = lv;
  let levelUp = null;
  if (lv > L.lvlShown) { L.lvlShown = lv; s.gems = (s.gems || 0) + 5 * lv; levelUp = lv; }
  if (msgs.length || levelUp) { s.walletAt = Date.now(); save(); wallet(); }
  msgs.forEach((m, i) => setTimeout(() => { toast(m, 2600); sfx(true); }, 600 + i * 2800));
  if (msgs.length) setTimeout(confetti, 500);
  if (levelUp) setTimeout(() => celebrate({ icon: 'trophy', title: `עלית לרמה ${levelUp}!`, text: `ב${LANGS[lang].name} · קיבלת ${5 * levelUp} יהלומים`, color: `var(--${lang})` }), 300);
  return msgs.length > 0 || !!levelUp;
}

// ---------- מסך חגיגה ----------
const wallet = () => setTimeout(() => document.dispatchEvent(new Event('lingoheb-lang')), 0);
const queue = []; let showing = false;
export function celebrate(c) { queue.push(c); if (!showing) nextCelebration(); }
function nextCelebration() {
  const c = queue.shift(); if (!c) { showing = false; return; }
  showing = true;
  const { icon: ic = 'star', title, text = '', color = 'var(--accent)', button = 'מעולה!' } = c;
  confetti(); sfx(true);
  modal(`<div class="celebrate"><div class="celebrate-badge" style="--c:${color}">${icon(ic)}</div><h1>${esc(title)}</h1>${text ? `<p class="muted">${esc(text)}</p>` : ''}<button class="btn primary block" data-ok>${esc(button)}</button></div>`, {
    onMount: (el, close) => el.querySelector('[data-ok]').onclick = () => { close(); setTimeout(nextCelebration, 250); }
  });
}
// בלוק סיכום להצגה במסכי סיום: יעד יומי + משימות
export function rewardsBlock(lang = S().activeLang) {
  const rec = dayRec(today(), lang), goal = S().profile.dailyGoal, pct = Math.min(100, Math.round(rec.xp / goal * 100));
  return `<div class="card stack" style="text-align:start">
    <div class="spread"><b>${icon('target')} יעד יומי</b><span class="muted small">${rec.xp} / ${goal} XP</span></div><div class="bar"><i style="width:${pct}%"></i></div>
    <div class="divider"></div><b>${icon('gem')} משימות היום</b>${questRows(lang)}</div>`;
}
export function questRows(lang = S().activeLang) {
  return questProgress(lang).map(q => `<div class="quest ${q.done ? 'done' : ''}"><span class="q-ic">${icon(q.done ? 'check' : q.icon)}</span><div class="q-main"><div class="q-t">${esc(q.title)}</div><div class="bar"><i style="width:${q.cur / q.n * 100}%"></i></div></div><span class="q-r">${q.done ? 'בוצע' : `${q.cur}/${q.n}`}<small>${icon('gem')}${q.reward}</small></span></div>`).join('');
}

// ---------- מתנה יומית ----------
export function dailyChest() {
  const s = S();
  if (s.chestDay === today() || !s.profile.onboarded || !s.profile.tourDone || document.getElementById('tour')) return false;
  s.chestDay = today(); s.walletAt = Date.now(); const g = 5 + Math.floor(Math.random() * 11); s.gems = (s.gems || 0) + g; save(); wallet();
  modal(`<div class="celebrate"><div class="chest" data-chest>${icon('gift')}</div><h1>מתנה יומית!</h1><p class="muted">כל יום שאתה נכנס מחכה לך מתנה. לחץ כדי לפתוח.</p><div class="gem-win" hidden>+${g} ${icon('gem')}</div><button class="btn primary block" data-open>פתח את המתנה</button></div>`, {
    onMount: (el, close) => {
      const b = el.querySelector('[data-open]');
      b.onclick = () => {
        if (b.dataset.done) return close();
        el.querySelector('[data-chest]').classList.add('open'); el.querySelector('.gem-win').hidden = false; confetti(); sfx(true);
        b.textContent = 'תודה!'; b.dataset.done = '1';
      };
      el.querySelector('[data-chest]').onclick = () => { if (!b.dataset.done) b.click(); };
    }
  });
  return true;
}

// ---------- הקפאת רצף ----------
// אם פספסת יום אחד בדיוק ויש לך הקפאה – הרצף נשמר אוטומטית
export function applyFreezes() {
  const s = S(), d = today(), y = new Date(); y.setDate(y.getDate() - 1);
  const yest = today(y);
  for (const l of LANG_ORDER) {
    const st = s.langs[l].streak;
    if (st?.last && st.count > 0 && dayDiff(st.last, d) === 2 && (s.freezes || 0) > 0) {
      st.last = yest; s.freezes--; s.walletAt = Date.now(); save();
      setTimeout(() => toast(`הקפאת רצף נוצלה ב${LANGS[l].name} – הרצף של ${st.count} ימים נשמר!`, 3500), 1200);
    }
  }
}
export function buyFreeze() {
  const s = S();
  if ((s.freezes || 0) >= FREEZE_MAX) return toast(`אפשר להחזיק עד ${FREEZE_MAX} הקפאות`);
  if ((s.gems || 0) < FREEZE_PRICE) return toast(`צריך ${FREEZE_PRICE} יהלומים. השלם משימות יומיות כדי להרוויח.`);
  s.gems -= FREEZE_PRICE; s.freezes = (s.freezes || 0) + 1; s.walletAt = Date.now(); wallet(); save(); sfx(true);
  toast('קנית הקפאת רצף! אם תפספס יום – הרצף יישמר.');
  return true;
}

// ---------- תזכורת יומית ביומן ----------
export function reminderICS(time = '20:00') {
  const [h, m] = time.split(':').map(Number), d = new Date(); d.setDate(d.getDate() + (d.getHours() * 60 + d.getMinutes() >= h * 60 + m ? 1 : 0));
  const p = n => String(n).padStart(2, '0'), dt = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(h)}${p(m)}00`;
  const end = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(h)}${p(Math.min(59, m + 10))}00`;
  const url = location.origin + location.pathname;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LingoHeb//HE', 'BEGIN:VEVENT', `UID:lingoheb-daily-${Date.now()}@lingoheb`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${dt}`, `DTEND:${end}`, 'RRULE:FREQ=DAILY', 'SUMMARY:LingoHeb – 10 דקות לימוד', `DESCRIPTION:שמור על הרצף! ${url}`, `URL:${url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:הגיע הזמן ללמוד ב-LingoHeb', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
export function googleCalLink(time = '20:00') {
  const [h, m] = time.split(':').map(Number), d = new Date(), p = n => String(n).padStart(2, '0');
  const day = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
  const url = location.origin + location.pathname;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('LingoHeb – 10 דקות לימוד')}&details=${encodeURIComponent('שמור על הרצף! ' + url)}&dates=${day}T${p(h)}${p(m)}00/${day}T${p(h)}${p(Math.min(59, m + 10))}00&recur=${encodeURIComponent('RRULE:FREQ=DAILY')}`;
}
