// שמירת נתונים מקומית (Local First): IndexedDB עם גיבוי ל-localStorage.
// כל המצב נשמר כאובייקט אחד. השכבה בנויה כך שבעתיד אפשר להחליף/להוסיף סנכרון ענן (ראו syncAdapter).
const DB = 'lingoheb', STORE = 'kv', KEY = 'state', LS = 'lingoheb-state';
export const VERSION = 1;

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);

const langState = () => ({ started: false, placement: null, unlocked: 1, lessons: {}, tests: {}, last: null, time: 0, alphabet: 0, convos: 0, xp: 0, streak: { count: 0, last: null, best: 0 }, quizDay: null, raceBest: 0 });
export function freshState() {
  return {
    version: VERSION, created: Date.now(),
    profile: { name: '', theme: 'auto', rate: 0.9, showPron: true, yiNikud: true, autoplay: false, yiDialect: 'std', yiVoice: false, yiVoiceV2: true, sfx: true, dailyGoal: 30, onboarded: false },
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
  for (const l of ['ru', 'en', 'yi']) s.langs[l].streak = Object.assign({ count: 0, last: null, best: 0 }, s.langs[l].streak);
  if (!s.perLang) splitPerLanguage(s);
  // עיצוב Apple: חוזרים להתאמה אוטומטית למכשיר (מי שעבר אוטומטית לכהה בגרסה הקודמת)
  // הקול הממוחשב ביידיש (גרמני) נשמע רע – כבוי כברירת מחדל עד שיהיו הקלטות אמיתיות
  if (!s.profile.yiVoiceV2) { s.profile.yiVoice = false; s.profile.yiVoiceV2 = true; s.profileAt = Date.now(); }
  if (!s.profile.themeV4) { if (s.profile.themeV3 && s.profile.theme === 'dark') s.profile.theme = 'auto'; s.profile.themeV4 = true; }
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

const zeroDay = () => ({ xp: 0, secs: 0, lessons: 0, correct: 0, wrong: 0 });
// רשומת יום לשפה מסוימת (ברירת מחדל: השפה הפעילה)
export function dayRec(d = today(), lang = store.state.activeLang) {
  const all = dayAll(d);
  const bl = all.byLang || (all.byLang = {});
  return bl[lang] || (bl[lang] = zeroDay());
}
// רשומת יום כוללת (כל השפות)
export function dayAll(d = today()) {
  const s = store.state;
  return s.days[d] || (s.days[d] = zeroDay());
}
// מוסיף ערך גם לסיכום הכללי וגם לשפה
export function bump(field, n = 1, lang = store.state.activeLang) { const a = dayAll(), r = dayRec(today(), lang); a[field] = (a[field] || 0) + n; r[field] = (r[field] || 0) + n; }
export function setMax(field, v, lang = store.state.activeLang) { const r = dayRec(today(), lang); if (v > (r[field] || 0)) r[field] = v; }

// המרה חד-פעמית של נתונים ישנים (לפני ההפרדה לשפות): מחלקים לפי מה שנעשה בפועל בכל שפה
function splitPerLanguage(s) {
  const L = ['ru', 'en', 'yi'];
  const est = Object.fromEntries(L.map(l => { const x = s.langs[l]; const words = Object.keys(s.cards || {}).filter(k => k.startsWith(l + '|') && s.cards[k].c >= 1).length;
    return [l, Object.keys(x.lessons || {}).length * 15 + Object.values(x.tests || {}).filter(v => v >= 70).length * 20 + words + (x.convos || 0) * 10 + Object.keys(x.alphaParts || {}).length * 8 + (x.time || 0) / 120]; }));
  const total = L.reduce((a, l) => a + est[l], 0);
  const primary = L.reduce((a, l) => (est[l] > est[a] ? l : a), s.activeLang || 'ru');
  if (total > 0) { let left = s.xp || 0; L.forEach((l, i) => { const v = i === L.length - 1 ? left : Math.round((s.xp || 0) * est[l] / total); s.langs[l].xp = Math.max(0, v); left -= v; }); }
  else s.langs[primary].xp = s.xp || 0;
  for (const rec of Object.values(s.days || {})) if (!rec.byLang) rec.byLang = { [primary]: { xp: rec.xp, secs: rec.secs, lessons: rec.lessons, correct: rec.correct, wrong: rec.wrong } };
  if (s.streak?.last) s.langs[primary].streak = { ...s.streak };
  if (s.games?.quizDay) s.langs[primary].quizDay = s.games.quizDay;
  if (s.games?.raceBest) s.langs[primary].raceBest = s.games.raceBest;
  const ach = {};
  for (const [k, v] of Object.entries(s.achievements || {})) ach[k.includes(':') ? k : primary + ':' + k] = v;
  s.achievements = ach;
  s.perLang = true;
}

// רצף יומי: יום נחשב כאשר נצבר XP באותו יום
function touch(st) {
  const d = today();
  if (st.last === d) return;
  const diff = st.last ? dayDiff(st.last, d) : null;
  st.count = diff === 1 ? st.count + 1 : 1;
  st.last = d; st.best = Math.max(st.best || 0, st.count);
}
export function touchStreak(lang = store.state.activeLang) { touch(store.state.streak); touch(store.state.langs[lang].streak); }
// רצף לפי שפה (ברירת מחדל: השפה הפעילה)
export function currentStreak(lang = store.state.activeLang) {
  const st = lang === 'all' ? store.state.streak : store.state.langs[lang].streak;
  if (!st?.last) return 0;
  return dayDiff(st.last, today()) <= 1 ? st.count : 0;
}

export function addXP(n, lang = store.state.activeLang) {
  const s = store.state; s.xp += n; s.langs[lang].xp = (s.langs[lang].xp || 0) + n; bump('xp', n, lang); touchStreak(lang); save();
}
export function recordAnswer(ok, lang = store.state.activeLang) { bump(ok ? 'correct' : 'wrong', 1, lang); save(); }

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
