// לוגיקה משותפת: התקדמות, XP, הישגים
import { store, save, addXP, dayRec, currentStreak } from './store.js';
import { LANGS, LANG_ORDER } from './content.js';
import * as srs from './srs.js';
import { toast, confetti } from './ui.js';

export const S = () => store.state;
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
  dayRec().lessons++;
  const xp = 10 + Math.round(score / 10) + (score === 100 ? 5 : 0) + (first ? 0 : -5);
  addXP(Math.max(5, xp));
  checkAchievements();
  return Math.max(5, xp);
}
export function completeTest(lang, unitId, score) {
  const ls = S().langs[lang];
  ls.tests[unitId] = Math.max(score, ls.tests[unitId] || 0); ls.started = true;
  let xp = 10 + Math.round(score / 5);
  if (score >= 70 && ls.unlocked <= unitId) { ls.unlocked = Math.min(LANGS[lang].units.length, unitId + 1); xp += 10; }
  addXP(xp); checkAchievements();
  return xp;
}

// ---- הישגים ----
export const ACH = [
  { id: 'first', title: 'צעד ראשון', desc: 'השלמת שיעור ראשון', icon: 'star', test: s => lessonsDone(s) >= 1 },
  { id: 'five', title: 'בתנופה', desc: '5 שיעורים הושלמו', icon: 'bolt', test: s => lessonsDone(s) >= 5 },
  { id: 'twenty', title: 'תלמיד מתמיד', desc: '20 שיעורים הושלמו', icon: 'book', test: s => lessonsDone(s) >= 20 },
  { id: 'streak3', title: '3 ימים ברצף', desc: 'למדת שלושה ימים רצופים', icon: 'flame', test: s => s.streak.best >= 3 },
  { id: 'streak7', title: 'שבוע שלם', desc: 'רצף של 7 ימים', icon: 'flame', test: s => s.streak.best >= 7 },
  { id: 'streak30', title: 'חודש של התמדה', desc: 'רצף של 30 ימים', icon: 'trophy', test: s => s.streak.best >= 30 },
  { id: 'w50', title: '50 מילים', desc: 'תרגלת בהצלחה 50 מילים', icon: 'cards', test: () => totalStudied() >= 50 },
  { id: 'w150', title: '150 מילים', desc: 'תרגלת בהצלחה 150 מילים', icon: 'cards', test: () => totalStudied() >= 150 },
  { id: 'w400', title: 'אוצר מילים עשיר', desc: '400 מילים', icon: 'medal', test: () => totalStudied() >= 400 },
  { id: 'test', title: 'עברתי מבחן', desc: 'עברת מבחן יחידה', icon: 'target', test: s => LANG_ORDER.some(l => Object.values(s.langs[l].tests).some(v => v >= 70)) },
  { id: 'convo', title: 'שיחה ראשונה', desc: 'השלמת שיחה עם המורה', icon: 'tutor', test: s => LANG_ORDER.some(l => s.langs[l].convos >= 1) },
  { id: 'convo10', title: 'פטפטן', desc: '10 שיחות עם המורה', icon: 'tutor', test: s => LANG_ORDER.reduce((a, l) => a + s.langs[l].convos, 0) >= 10 },
  { id: 'tri', title: 'שלוש שפות', desc: 'התחלת ללמוד את כל שלוש השפות', icon: 'grid', test: s => LANG_ORDER.every(l => s.langs[l].started) },
  { id: 'race', title: 'מהיר כברק', desc: '15 תשובות נכונות במרוץ נגד הזמן', icon: 'clock', test: s => s.games.raceBest >= 15 },
  { id: 'xp500', title: '500 XP', desc: 'צברת 500 נקודות ניסיון', icon: 'trophy', test: s => s.xp >= 500 }
];
function lessonsDone(s) { return LANG_ORDER.reduce((a, l) => a + Object.keys(s.langs[l].lessons).length, 0); }
export const totalLessons = () => lessonsDone(S());
export function checkAchievements() {
  const s = S(); let got = null;
  for (const a of ACH) if (!s.achievements[a.id] && a.test(s)) { s.achievements[a.id] = Date.now(); got = a; }
  if (got) { save(); setTimeout(() => { toast(`הישג חדש: ${got.title}`); confetti(); }, 400); }
}
export { currentStreak };
