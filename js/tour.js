// סיור מודרך למשתמש חדש: מדגיש כל חלק במסך ומסביר מה הוא עושה
import { store, save } from './store.js';
import { icon, esc } from './ui.js';

const STEPS = [
  { t: 'ברוך הבא ל-LingoHeb!', x: 'סיור קצר של דקה: נראה לך איפה כל דבר נמצא ואיך מתקדמים. אפשר לדלג בכל רגע.' },
  { s: ['.hero-main'], t: 'הכפתור הכי חשוב', x: '"המשך ללמוד" תמיד לוקח אותך לשלב הבא – או בדיוק למקום שעצרת בו. אם אין לך זמן לחשוב, פשוט לחץ כאן.' },
  { s: ['#topbar [data-lang]'], t: 'בחירת שפה', x: 'כאן עוברים בין רוסית, אנגלית ויידיש. לכל שפה יש התקדמות, רצף ונקודות משלה.' },
  { s: ['.streak-chip'], t: 'רצף ימים', x: 'כמה ימים ברציפות למדת. מספיק שיעור אחד ביום כדי לשמור עליו – וכדאי, כי הרצף הוא הסוד להתמדה.' },
  { s: ['.gem-chip'], t: 'יהלומים', x: 'מקבלים יהלומים על משימות יומיות, על עליית רמה ובמתנה היומית. בהם קונים "הקפאת רצף" ששומרת על הרצף ביום שפספסת.' },
  { s: ['[data-tour=quests]'], t: 'משימות היום', x: '3 משימות קטנות שמתחלפות כל יום. השלם אותן כדי להרוויח יהלומים ובונוס.' },
  { s: ['#sidebar a[href="#learn"]', '#tabbar a[href="#learn"]'], t: 'לימוד', x: 'מסלול השיעורים לפי יחידות, לימוד אותיות, מבחן רמה ומילים ודקדוק לכל יחידה.' },
  { s: ['#sidebar a[href="#vocab"]', '#tabbar a[href="#vocab"]'], t: 'מילים', x: 'כל המילים שלמדת. "חזרה חכמה" מזכירה לך לחזור על כל מילה בדיוק כשאתה עומד לשכוח אותה.' },
  { s: ['#sidebar a[href="#tutor"]', '#tabbar a[href="#tutor"]'], t: 'מורה לשיחה', x: 'שיחות מעשיות: מסעדה, מונית, בית חב"ד, ישיבה ועוד. עונים בקול או בכתב ומקבלים תיקון בעברית.' },
  { s: ['#sidebar a[href="#games"]', '#tabbar a[href="#games"]'], t: 'משחקים', x: 'חידון יומי, מרוץ נגד הזמן, משחק זיכרון ועוד – תרגול מהיר וכיפי על המילים שלמדת.' },
  { s: ['#sidebar a[href="#stats"]', '#tabbar a[href="#stats"]'], t: 'התקדמות', x: 'גרפים, אחוזי הצלחה, מילים קשות והישגים – לכל שפה בנפרד.' },
  { s: ['#topbar [data-help]'], t: 'עזרה בכל רגע', x: 'כפתור סימן השאלה פותח הסבר על כל חלק במערכת, ושם אפשר להפעיל את הסיור הזה שוב. בהצלחה!' }
];

function visible(sel) {
  for (const q of sel || []) { const el = document.querySelector(q); if (el) { const r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0) return el; } }
  return null;
}

export function startTour() {
  let i = 0;
  const root = document.createElement('div'); root.id = 'tour'; document.body.appendChild(root);
  const end = () => { root.remove(); store.state.profile.tourDone = true; store.state.profileAt = Date.now(); save(); setTimeout(() => import('./rewards.js').then(r => r.dailyChest()), 400); };
  const draw = () => {
    const st = STEPS[i]; if (!st) return end();
    const el = visible(st.s);
    if (st.s && !el) { i++; return draw(); }
    if (el) el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = el ? el.getBoundingClientRect() : null, pad = 8;
    const spot = r ? `<div class="tour-spot" style="top:${r.top - pad}px;left:${r.left - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px"></div>` : '<div class="tour-dim"></div>';
    const below = !r || r.top + r.height / 2 < innerHeight / 2;
    const pos = r ? (below ? `top:${Math.min(innerHeight - 220, r.bottom + 16)}px` : `bottom:${Math.min(innerHeight - 220, innerHeight - r.top + 16)}px`) : 'top:50%;transform:translate(-50%,-50%)';
    root.innerHTML = `${spot}<div class="tour-card" style="${pos}" role="dialog" aria-live="polite">
      <div class="tour-step">${i + 1} / ${STEPS.length}</div><h3>${esc(st.t)}</h3><p>${esc(st.x)}</p>
      <div class="row"><button class="btn sm ghost" data-skip>דלג</button><span style="flex:1"></span>${i ? '<button class="btn sm" data-prev>הקודם</button>' : ''}<button class="btn sm primary" data-next>${i === STEPS.length - 1 ? 'סיום' : 'הבא'}</button></div></div>`;
    root.querySelector('[data-next]').onclick = () => { i++; draw(); };
    root.querySelector('[data-skip]').onclick = end;
    const pv = root.querySelector('[data-prev]'); if (pv) pv.onclick = () => { i = Math.max(0, i - 1); draw(); };
  };
  draw();
  addEventListener('resize', () => document.getElementById('tour') && draw(), { once: true });
}
