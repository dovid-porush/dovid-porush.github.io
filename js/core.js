// לוגיקה משותפת: התקדמות, XP, הישגים
import { store, save, addXP, dayRec, currentStreak, bump, today } from './store.js';
import { checkRewards } from './rewards.js';
import { LANGS, LANG_ORDER } from './content.js';
import * as srs from './srs.js';
import { toast, confetti } from './ui.js';

export const S = () => store.state;
// כמה ימי רצף הושגו בפעילות האחרונה (0 אם הרצף כבר נספר היום) – לחגיגה במסך הסיום
export let lastStreakUp = 0;
export const takeStreakUp = () => { const v = lastStreakUp; lastStreakUp = 0; return v; };
export const L = (code = S().activeLang) => LANGS[code];
export const LS = (code = S().activeLang) => S().langs[code];

export function setLang(code) {
  S().activeLang = code; S().activeAt = Date.now(); document.documentElement.dataset.lang = code; save();
}
export const studiedCount = lang => srs.keysFor(lang).filter(k => S().cards[k].c >= 1).length;
export const totalStudied = () => LANG_ORDER.reduce((a, l) => a + studiedCount(l), 0);
export const lessonId = (u, li) => `${u}-${li}`;
export const isLessonDone = (lang, u, li) => !!S().langs[lang].lessons[lessonId(u, li)];
export const isUnitOpen = (lang, u) => u <= S().langs[lang].unlocked;
export const testPassed = (lang, u) => (S().langs[lang].tests[u] || 0) >= 70;

export function unitProgress(lang, unit) {
  const n = unit.lessons.length + 1;
  const d = unit.lessons.filter((_, i) => isLessonDone(lang, unit.id, i)).length + (testPassed(lang, unit.id) ? 1 : 0);
  return d / n;
}
export function langProgress(lang) {
  const units = LANGS[lang].units; return units.reduce((a, u) => a + unitProgress(lang, u), 0) / units.length;
}
// השיעור הבא המומלץ
export function nextLesson(lang) {
  for (const u of LANGS[lang].units) {
    if (!isUnitOpen(lang, u.id)) break;
    for (let i = 0; i < u.lessons.length; i++) if (!isLessonDone(lang, u.id, i)) return { unit: u, li: i };
    if (!testPassed(lang, u.id)) return { unit: u, li: 'test' };
  }
  return null;
}

export function completeLesson(lang, unitId, li, score, secs) {
  const ls = S().langs[lang], id = lessonId(unitId, li);
  const first = !ls.lessons[id];
  ls.lessons[id] = { best: Math.max(score, ls.lessons[id]?.best || 0), at: Date.now() };
  ls.last = { unit: unitId, li }; ls.started = true;
  bump('lessons', 1, lang); if (score === 100) bump('perfect', 1, lang);
  const streakBefore = ls.streak.last === today();
  const xp = 10 + Math.round(score / 10) + (score === 100 ? 5 : 0) + (first ? 0 : -5);
  addXP(Math.max(5, xp), lang);
  checkAchievements(); checkRewards(lang);
  lastStreakUp = !streakBefore ? ls.streak.count : 0;
  return Math.max(5, xp);
}
export function completeTest(lang, unitId, score) {
  const ls = S().langs[lang];
  ls.tests[unitId] = Math.max(score, ls.tests[unitId] || 0); ls.started = true;
  let xp = 10 + Math.round(score / 5);
  if (score >= 70 && ls.unlocked <= unitId) { ls.unlocked = Math.min(LANGS[lang].units.length, unitId + 1); xp += 10; }
  addXP(xp, lang); checkAchievements(); checkRewards(lang);
  return xp;
}

// ---- הישגים (נפרדים לכל שפה) ----
const lessonsIn = (s, l) => Object.keys(s.langs[l].lessons).length;
export const ACH = [
  { id: 'first', title: 'צעד ראשון', desc: 'השלמת שיעור ראשון', icon: 'star', goal: 1, cur: (s, l) => lessonsIn(s, l) },
  { id: 'five', title: 'בתנופה', desc: '5 שיעורים הושלמו', icon: 'bolt', goal: 5, cur: (s, l) => lessonsIn(s, l) },
  { id: 'twenty', title: 'תלמיד מתמיד', desc: '20 שיעורים הושלמו', icon: 'book', goal: 20, cur: (s, l) => lessonsIn(s, l) },
  { id: 'streak3', title: '3 ימים ברצף', desc: 'למדת שלושה ימים רצופים', icon: 'flame', goal: 3, cur: (s, l) => s.langs[l].streak.best },
  { id: 'streak7', title: 'שבוע שלם', desc: 'רצף של 7 ימים', icon: 'flame', goal: 7, cur: (s, l) => s.langs[l].streak.best },
  { id: 'streak30', title: 'חודש של התמדה', desc: 'רצף של 30 ימים', icon: 'trophy', goal: 30, cur: (s, l) => s.langs[l].streak.best },
  { id: 'w50', title: '50 מילים', desc: 'תרגלת בהצלחה 50 מילים', icon: 'cards', goal: 50, cur: (s, l) => studiedCount(l) },
  { id: 'w150', title: '150 מילים', desc: 'תרגלת בהצלחה 150 מילים', icon: 'cards', goal: 150, cur: (s, l) => studiedCount(l) },
  { id: 'w250', title: 'אוצר מילים עשיר', desc: '250 מילים', icon: 'medal', goal: 250, cur: (s, l) => studiedCount(l) },
  { id: 'test', title: 'עברתי מבחן', desc: 'עברת מבחן יחידה', icon: 'target', goal: 1, cur: (s, l) => Object.values(s.langs[l].tests).filter(v => v >= 70).length },
  { id: 'convo', title: 'שיחה ראשונה', desc: 'השלמת שיחה עם המורה', icon: 'tutor', goal: 1, cur: (s, l) => s.langs[l].convos },
  { id: 'convo10', title: 'פטפטן', desc: '10 שיחות עם המורה', icon: 'tutor', goal: 10, cur: (s, l) => s.langs[l].convos },
  { id: 'race', title: 'מהיר כברק', desc: '15 תשובות נכונות במרוץ נגד הזמן', icon: 'clock', goal: 15, cur: (s, l) => s.langs[l].raceBest || 0 },
  { id: 'xp500', title: '500 XP', desc: 'צברת 500 נקודות ניסיון', icon: 'trophy', goal: 500, cur: (s, l) => s.langs[l].xp || 0 }
];
export const achKey = (l, id) => `${l}:${id}`;
export const hasAch = (l, id) => !!S().achievements[achKey(l, id)];
export const totalLessons = (l = S().activeLang) => lessonsIn(S(), l);
export function checkAchievements() {
  const s = S(); let got = null, gotL = null;
  for (const l of LANG_ORDER) for (const a of ACH) if (!s.achievements[achKey(l, a.id)] && a.cur(s, l) >= a.goal) { s.achievements[achKey(l, a.id)] = Date.now(); got = a; gotL = l; }
  if (got) { save(); setTimeout(() => { toast(`הישג חדש ב${LANGS[gotL].name}: ${got.title}`); confetti(); }, 400); }
}
export { currentStreak };
