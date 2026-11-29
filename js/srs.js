// מערכת חזרות מרווחות (על בסיס SM-2 מפושט)
import { store, save } from './store.js';
const DAY = 864e5;

export function card(key) { return store.state.cards[key]; }
export function ensure(key) {
  return store.state.cards[key] || (store.state.cards[key] = { ease: 2.5, ivl: 0, due: Date.now(), reps: 0, lapses: 0, c: 0, w: 0, last: 0, flag: null });
}
// q: 0-5 (0-2 = לא ידע, 3 = בקושי, 4 = טוב, 5 = קל)
export function review(key, q) {
  const c = ensure(key), now = Date.now();
  if (q >= 3) {
    c.c++;
    c.reps++;
    c.ivl = c.reps === 1 ? 1 : c.reps === 2 ? 3 : Math.round(c.ivl * c.ease);
    if (q === 3) c.ivl = Math.max(1, Math.round(c.ivl * 0.6));
    if (q === 5) c.ivl = Math.round(c.ivl * 1.3) + 1;
    c.ease = Math.max(1.3, c.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    c.due = now + c.ivl * DAY;
    if (c.flag === 'hard' && c.reps >= 3) c.flag = null;
  } else {
    c.w++; c.lapses++; c.reps = 0; c.ivl = 0;
    c.ease = Math.max(1.3, c.ease - 0.2);
    c.due = now + 10 * 60e3; // שוב בעוד 10 דקות
    if (c.lapses >= 2) c.flag = 'hard';
  }
  c.last = now; save();
  return c;
}
// סימון ידני מאזור אוצר המילים
export function markKnown(key) { const c = ensure(key); c.reps = Math.max(c.reps, 3); c.ivl = Math.max(c.ivl, 7); c.due = Date.now() + c.ivl * DAY; c.flag = null; c.last = Date.now(); save(); }
export function markHard(key) { const c = ensure(key); c.flag = 'hard'; c.due = Date.now(); c.ivl = 0; c.reps = 0; save(); }
export function markReview(key) { const c = ensure(key); c.flag = c.flag === 'hard' ? 'hard' : 'review'; c.due = Date.now(); save(); }

export const isLearned = c => !!c && c.reps >= 2 && c.ivl >= 3 && c.flag !== 'hard';
export const isDue = c => !!c && c.due <= Date.now();
export const isHard = c => !!c && (c.flag === 'hard' || (c.w >= 2 && c.w > c.c));
export function level(c) { if (!c) return 0; if (isHard(c)) return 1; return Math.min(5, 1 + c.reps); }
export function keysFor(lang) { return Object.keys(store.state.cards).filter(k => k.startsWith(lang + '|')); }
export function dueKeys(lang) { return keysFor(lang).filter(k => isDue(store.state.cards[k])).sort((a, b) => store.state.cards[a].due - store.state.cards[b].due); }
export function learnedCount(lang) { return keysFor(lang).filter(k => isLearned(store.state.cards[k])).length; }
