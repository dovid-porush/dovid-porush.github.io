// שמירת נתונים מקומית (Local First): IndexedDB עם גיבוי ל-localStorage.
// כל המצב נשמר כאובייקט אחד. השכבה בנויה כך שבעתיד אפשר להחליף/להוסיף סנכרון ענן (ראו syncAdapter).
const DB = 'lingoheb', STORE = 'kv', KEY = 'state', LS = 'lingoheb-state';
export const VERSION = 1;

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);

const langState = () => ({ started: false, placement: null, unlocked: 1, lessons: {}, tests: {}, last: null, time: 0, alphabet: 0, convos: 0 });
export function freshState() {
  return {
    version: VERSION, created: Date.now(),
    profile: { name: '', theme: 'auto', rate: 0.9, showPron: true, yiNikud: true, autoplay: false, yiDialect: 'std', yiVoice: true, sfx: true, dailyGoal: 30, onboarded: false },
    activeLang: 'ru', xp: 0,
    streak: { count: 0, last: null, best: 0 },
    days: {}, // 'YYYY-MM-DD': {xp, secs, lessons, correct, wrong}
    langs: { ru: langState(), en: langState(), yi: langState() },
    cards: {}, // key: {ease, ivl, due, reps, lapses, c, w, last, flag}
    achievements: {},
    games: { quizDay: null, raceBest: 0, played: 0 }
  };
}

export function migrateState(s) { return migrate(s); }
export const hooks = { onSave: null };
function migrate(s) {
  const f = freshState();
  s = Object.assign(f, s || {});
  s.profile = Object.assign(freshState().profile, s.profile);
  for (const l of ['ru', 'en', 'yi']) s.langs[l] = Object.assign(langState(), s.langs?.[l]);
  s.games = Object.assign(freshState().games, s.games);
  s.version = VERSION;
  return s;
}

let db = null, mode = 'memory';
function openDB() {
  return new Promise((res, rej) => {
    if (!('indexedDB' in window)) return rej(new Error('no idb'));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
const idbGet = () => new Promise((res, rej) => { const t = db.transaction(STORE).objectStore(STORE).get(KEY); t.onsuccess = () => res(t.result); t.onerror = () => rej(t.error); });
const idbPut = v => new Promise((res, rej) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(v, KEY); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });

export const store = { state: freshState(), mode: () => mode };

export async function load() {
  let data = null;
  try { db = await openDB(); data = await idbGet(); mode = 'indexeddb'; } catch { db = null; }
  if (!data) { try { const raw = localStorage.getItem(LS); if (raw) data = JSON.parse(raw); if (!db) mode = 'localstorage'; } catch { } }
  store.state = migrate(data);
  try { navigator.storage?.persist?.(); } catch { }
  return store.state;
}

let saveT = null;
export function save(now = false, silent = false) {
  clearTimeout(saveT);
  const run = async () => {
    const snap = JSON.parse(JSON.stringify(store.state));
    try { if (db) await idbPut(snap); } catch { }
    try { localStorage.setItem(LS, JSON.stringify(snap)); } catch { }
    if (!silent) hooks.onSave && hooks.onSave();
  };
  if (now) return run();
  saveT = setTimeout(run, 300);
}

export function dayRec(d = today()) {
  const s = store.state;
  return s.days[d] || (s.days[d] = { xp: 0, secs: 0, lessons: 0, correct: 0, wrong: 0 });
}

// רצף יומי: יום נחשב כאשר נצבר XP באותו יום
export function touchStreak() {
  const s = store.state, d = today();
  if (s.streak.last === d) return false;
  const diff = s.streak.last ? dayDiff(s.streak.last, d) : null;
  s.streak.count = diff === 1 ? s.streak.count + 1 : 1;
  s.streak.last = d;
  s.streak.best = Math.max(s.streak.best, s.streak.count);
  return true;
}
export function currentStreak() {
  const s = store.state;
  if (!s.streak.last) return 0;
  return dayDiff(s.streak.last, today()) <= 1 ? s.streak.count : 0;
}

export function addXP(n) {
  const s = store.state; s.xp += n; dayRec().xp += n; touchStreak(); save();
}
export function recordAnswer(ok) { const r = dayRec(); ok ? r.correct++ : r.wrong++; save(); }

export function exportData() {
  return JSON.stringify({ app: 'LingoHeb', exported: new Date().toISOString(), state: store.state }, null, 1);
}
export async function importData(text) {
  const obj = JSON.parse(text);
  const st = obj?.state || obj;
  if (!st || typeof st !== 'object' || !st.langs || !st.profile) throw new Error('הקובץ אינו גיבוי תקין של LingoHeb');
  store.state = migrate(st);
  await save(true);
}
export async function resetAll() { store.state = freshState(); await save(true); }

// נקודת הרחבה לעתיד: סנכרון ענן. כרגע אין סנכרון – הנתונים נשמרים רק במכשיר הזה.
export const syncAdapter = { enabled: false, async push() { }, async pull() { return null; } };
