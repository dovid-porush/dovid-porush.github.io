// שיטת הלימוד: טעינת דיאלוגים, תבניות ומשפטי דיבור לכל שיעור
import ru from './data/method-ru.js';
import en from './data/method-en.js';
import yi from './data/method-yi.js';

// מתג ראשי: השיחה ושלב הדיבור כבויים כרגע (לבקשת המשתמש). התוכן נשמר לשימוש עתידי.
export const METHOD_ON = false;
const RAW = { ru, en, yi };
const cache = {};

const pairs = txt => (txt || '').trim().split('\n').map(l => l.trim()).filter(Boolean);

function parseLesson(lang, uid, li, L) {
  const lines = pairs(L.dialogue).map(l => {
    if (l.startsWith('*')) return { note: l.slice(1).trim() };
    const c = l.indexOf(':'), who = l.slice(0, c).trim(), [t, h] = l.slice(c + 1).split('|').map(x => x.trim());
    return { who, t, h };
  });
  const speakers = [...new Set(lines.filter(x => x.who).map(x => x.who))];
  lines.forEach(x => { if (x.who) x.side = speakers.indexOf(x.who) % 2; });
  const ex = pairs(L.pattern?.ex).map(l => { const [t, h] = l.split('|').map(x => x.trim()); return { t, h }; });
  const say = pairs(L.say).map((l, i) => {
    const [h, rest] = l.split('|').map(x => x.trim());
    const [t, ...alts] = rest.split(';').map(x => x.trim()).filter(Boolean);
    return { key: `S|${lang}|${uid}|${li}|${i}`, lang, h, t, alts, l: '' };
  });
  return { lang, uid, li, title: L.title, scene: L.scene, lines, pattern: { title: L.pattern?.title, body: L.pattern?.body, ex }, say };
}

// השיעור בשיטה (או null אם עדיין לא נכתב לשיעור הזה)
export function methodLesson(lang, uid, li, force = false) {
  if (!METHOD_ON && !force) return null;
  const k = `${lang}|${uid}|${li}`;
  if (k in cache) return cache[k];
  const L = RAW[lang]?.[uid]?.lessons?.[li];
  return (cache[k] = L ? parseLesson(lang, uid, li, L) : null);
}
export const unitGoal = (lang, uid) => RAW[lang]?.[uid]?.goal || '';
export const hasMethod = (lang, uid) => !!RAW[lang]?.[uid];

// משפט דיבור לפי מפתח S|lang|unit|lesson|i
export function sayByKey(key) {
  const [, lang, uid, li, i] = key.split('|');
  return methodLesson(lang, +uid, +li)?.say[+i] || null;
}
// כל משפטי הדיבור של שפה
export function allSay(lang) {
  const out = [];
  for (const [uid, U] of Object.entries(RAW[lang] || {})) U.lessons.forEach((_, li) => out.push(...methodLesson(lang, +uid, li).say));
  return out;
}
