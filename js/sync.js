// חשבון משתמש וסנכרון ענן: Firebase Authentication (אימייל וסיסמה) + Firestore, דרך ממשק ה-REST הרשמי.
// בלי ספריות חיצוניות ובלי חלונות קופצים – עובד גם באייפון וגם כאפליקציה במסך הבית.
// כל משתמש שומר מסמך אחד: users/{uid} עם כל ההתקדמות. בכל מכשיר הנתונים מתמזגים כך ששום התקדמות לא הולכת לאיבוד.
import cfg from './cloud-config.js';
import { store, save, hooks, migrateState } from './store.js';

const AUTH_KEY = 'lingoheb-auth';
export const EP = {
  auth: 'https://identitytoolkit.googleapis.com/v1/accounts:',
  token: 'https://securetoken.googleapis.com/v1/token',
  db: () => `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/users/`
};
// לבדיקות מקומיות בלבד
if (globalThis.LINGOHEB_TEST_EP) Object.assign(EP, globalThis.LINGOHEB_TEST_EP);

export const cloudReady = () => !!(cfg.apiKey && cfg.projectId);
let session = null;
try { session = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch { }
export const user = () => session;
const listeners = new Set();
export const onSyncChange = fn => listeners.add(fn);
export const status = { state: 'idle', last: null, error: '' }; // idle | syncing | ok | error | offline
const emit = () => listeners.forEach(fn => { try { fn(status); } catch { } });
const setStatus = (state, error = '') => { status.state = state; status.error = error; if (state === 'ok') status.last = Date.now(); emit(); };

const ERR = {
  EMAIL_EXISTS: 'כבר קיים משתמש עם האימייל הזה. נסה "כניסה".',
  EMAIL_NOT_FOUND: 'לא נמצא משתמש עם האימייל הזה. נסה "הרשמה".',
  INVALID_PASSWORD: 'הסיסמה שגויה.',
  INVALID_LOGIN_CREDENTIALS: 'האימייל או הסיסמה שגויים.',
  INVALID_EMAIL: 'כתובת האימייל לא תקינה.',
  MISSING_PASSWORD: 'צריך להזין סיסמה.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'יותר מדי ניסיונות. נסה שוב בעוד כמה דקות.',
  USER_DISABLED: 'המשתמש הזה חסום.',
  OPERATION_NOT_ALLOWED: 'כניסה באימייל וסיסמה לא הופעלה ב-Firebase.'
};
const errMsg = code => { const c = String(code || ''); if (c.startsWith('WEAK_PASSWORD')) return 'הסיסמה חלשה מדי – לפחות 6 תווים.'; return ERR[c.split(' ')[0]] || 'שגיאה: ' + c; };

async function call(url, body) {
  let res;
  try { res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
  catch { throw new Error('אין חיבור לאינטרנט.'); }
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(errMsg(j.error?.message));
  return j;
}
function keep(j) {
  session = { uid: j.localId || j.user_id, email: j.email || session?.email, idToken: j.idToken || j.id_token, refreshToken: j.refreshToken || j.refresh_token, exp: Date.now() + (+(j.expiresIn || j.expires_in || 3600) - 120) * 1000 };
  localStorage.setItem(AUTH_KEY, JSON.stringify(session));
}
export async function token() {
  if (!session) throw new Error('לא מחובר');
  if (Date.now() < session.exp) return session.idToken;
  let res;
  try { res = await fetch(`${EP.token}?key=${cfg.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(session.refreshToken)}` }); }
  catch { throw new Error('אין חיבור לאינטרנט.'); }
  const j = await res.json().catch(() => ({}));
  if (!res.ok) { signOut(); throw new Error('פג תוקף ההתחברות. התחבר שוב.'); }
  keep(j); return session.idToken;
}

export async function signUp(email, password) { keep(await call(`${EP.auth}signUp?key=${cfg.apiKey}`, { email, password, returnSecureToken: true })); return syncNow(); }
export async function signIn(email, password) { keep(await call(`${EP.auth}signInWithPassword?key=${cfg.apiKey}`, { email, password, returnSecureToken: true })); return syncNow(); }
export async function resetPassword(email) { await call(`${EP.auth}sendOobCode?key=${cfg.apiKey}`, { requestType: 'PASSWORD_RESET', email }); }
export function signOut() { session = null; localStorage.removeItem(AUTH_KEY); setStatus('idle'); }

async function pull() {
  const res = await fetch(EP.db() + session.uid, { headers: { Authorization: 'Bearer ' + await token() } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(res.status === 403 ? 'אין הרשאה לנתונים (בדוק את כללי Firestore).' : 'שגיאה בקריאה מהענן (' + res.status + ')');
  const j = await res.json();
  return JSON.parse(j.fields?.data?.stringValue || 'null');
}
async function push(state) {
  const body = { fields: { data: { stringValue: JSON.stringify(state) }, updated: { integerValue: String(Date.now()) }, email: { stringValue: session.email || '' } } };
  const res = await fetch(EP.db() + session.uid, { method: 'PATCH', headers: { Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(res.status === 403 ? 'אין הרשאה לשמור בענן (בדוק את כללי Firestore).' : 'שגיאה בשמירה לענן (' + res.status + ')');
}

// מיזוג שני מצבים: לוקחים את המקסימום/החדש ביותר מכל דבר, כך שלמידה בשני מכשירים לא נמחקת
const maxBy = (a, b, f) => (f(b) > f(a) ? b : a);
export function merge(a, b) {
  if (!b) return a; if (!a) return b;
  const m = JSON.parse(JSON.stringify(a));
  m.xp = Math.max(a.xp || 0, b.xp || 0);
  m.profile = (b.profileAt || 0) > (a.profileAt || 0) ? { ...b.profile } : m.profile;
  m.profileAt = Math.max(a.profileAt || 0, b.profileAt || 0);
  // השפה הפעילה נשארת לפי המכשיר (מכשיר חדש מקבל את השפה מהענן)
  m.activeLang = a.profile?.onboarded ? a.activeLang : (b.activeLang || a.activeLang);
  m.created = Math.min(a.created || Date.now(), b.created || Date.now());
  // רצף
  const sa = a.streak || {}, sb = b.streak || {};
  m.streak = (sb.last || '') > (sa.last || '') ? { ...sb } : (sb.last === sa.last ? { ...sa, count: Math.max(sa.count || 0, sb.count || 0) } : { ...sa });
  m.streak.best = Math.max(sa.best || 0, sb.best || 0, m.streak.count || 0);
  // ימים
  // מיזוג רשומת יום: מספרים לפי המקסימום, רשימות (משימות שנאספו) כאיחוד, דגלים לפי "או"
  const mx = (x, r) => { const o = {}; for (const k of new Set([...Object.keys(x), ...Object.keys(r)])) { if (k === 'byLang') continue; const u = x[k], v = r[k];
    o[k] = Array.isArray(u) || Array.isArray(v) ? [...new Set([...(u || []), ...(v || [])])] : (typeof u === 'boolean' || typeof v === 'boolean') ? !!(u || v) : Math.max(u || 0, v || 0); } return o; };
  m.days = JSON.parse(JSON.stringify(a.days || {}));
  for (const [d, r] of Object.entries(b.days || {})) {
    const x = m.days[d];
    if (!x) { m.days[d] = JSON.parse(JSON.stringify(r)); continue; }
    const bl = { ...(x.byLang || {}) };
    for (const [l, v] of Object.entries(r.byLang || {})) bl[l] = bl[l] ? mx(bl[l], v) : { ...v };
    m.days[d] = { ...mx(x, r), byLang: bl };
  }
  m.perLang = !!(a.perLang || b.perLang);
  // כרטיסי חזרה: הגרסה שעודכנה אחרונה
  m.cards = { ...(a.cards || {}) };
  for (const [k, c] of Object.entries(b.cards || {})) m.cards[k] = m.cards[k] ? maxBy(m.cards[k], c, x => x.last || 0) : c;
  // שפות
  for (const l of Object.keys({ ...(a.langs || {}), ...(b.langs || {}) })) {
    const x = (a.langs || {})[l] || {}, y = (b.langs || {})[l] || {};
    const r = m.langs[l] = { ...x };
    r.started = !!(x.started || y.started);
    r.unlocked = Math.max(x.unlocked || 1, y.unlocked || 1);
    r.time = Math.max(x.time || 0, y.time || 0);
    r.convos = Math.max(x.convos || 0, y.convos || 0);
    r.alphabet = Math.max(x.alphabet || 0, y.alphabet || 0);
    r.xp = Math.max(x.xp || 0, y.xp || 0);
    r.raceBest = Math.max(x.raceBest || 0, y.raceBest || 0);
    r.lvlShown = Math.max(x.lvlShown || 0, y.lvlShown || 0);
    r.quizDay = [x.quizDay || '', y.quizDay || ''].sort().pop() || null;
    const sx = x.streak || {}, sy = y.streak || {};
    r.streak = (sy.last || '') > (sx.last || '') ? { ...sy } : (sy.last === sx.last ? { ...sx, count: Math.max(sx.count || 0, sy.count || 0) } : { ...sx });
    r.streak.best = Math.max(sx.best || 0, sy.best || 0, r.streak.count || 0);
    r.skipAlpha = !!(x.skipAlpha || y.skipAlpha);
    r.alphaParts = { ...(x.alphaParts || {}) };
    for (const [g, v] of Object.entries(y.alphaParts || {})) r.alphaParts[g] = Math.max(r.alphaParts[g] || 0, v);
    r.placement = x.placement ?? y.placement ?? null;
    r.lessons = { ...(x.lessons || {}) };
    for (const [id, v] of Object.entries(y.lessons || {})) r.lessons[id] = r.lessons[id] ? { best: Math.max(r.lessons[id].best, v.best), at: Math.max(r.lessons[id].at, v.at) } : v;
    r.tests = { ...(x.tests || {}) };
    for (const [id, v] of Object.entries(y.tests || {})) r.tests[id] = Math.max(r.tests[id] || 0, v);
    r.convoDone = { ...(x.convoDone || {}) };
    for (const [id, v] of Object.entries(y.convoDone || {})) r.convoDone[id] = Math.max(r.convoDone[id] || 0, v);
    const lx = x.last, ly = y.last; r.last = lx && ly ? ((r.lessons[`${ly.unit}-${ly.li}`]?.at || 0) > (r.lessons[`${lx.unit}-${lx.li}`]?.at || 0) ? ly : lx) : (lx || ly || null);
  }
  m.achievements = { ...(b.achievements || {}), ...(a.achievements || {}) };
  // ארנק (יהלומים והקפאות): הגרסה שהשתנתה אחרונה; המתנה היומית – התאריך המאוחר
  const wb = (b.walletAt || 0) > (a.walletAt || 0) ? b : a;
  m.gems = wb.gems || 0; m.freezes = wb.freezes || 0; m.walletAt = Math.max(a.walletAt || 0, b.walletAt || 0);
  m.chestDay = [a.chestDay || '', b.chestDay || ''].sort().pop() || null;
  const ga = a.games || {}, gb = b.games || {};
  m.games = { quizDay: [ga.quizDay || '', gb.quizDay || ''].sort().pop() || null, raceBest: Math.max(ga.raceBest || 0, gb.raceBest || 0), played: Math.max(ga.played || 0, gb.played || 0) };
  return m;
}

let busy = null, dirty = false, pushT = null;
export async function syncNow() {
  if (!cloudReady() || !session) return false;
  if (busy) return busy;
  busy = (async () => {
    setStatus('syncing');
    try {
      const remote = await pull();
      const before = JSON.stringify(store.state);
      const merged = migrateState(merge(store.state, remote));
      const changedRemote = !remote || JSON.stringify(migrateState(remote)) !== JSON.stringify(merged);
      store.state = merged; dirty = false;
      await save(true, true);
      if (changedRemote) await push(merged); // מעלים רק אם יש מה לעדכן
      setStatus('ok');
      return before !== JSON.stringify(merged); // האם השתנה משהו מקומית
    } catch (e) { setStatus(navigator.onLine === false ? 'offline' : 'error', e.message); return false; }
    finally { busy = null; }
  })();
  return busy;
}
// אחרי כל שמירה מקומית – העלאה לענן כעבור כמה שניות
hooks.onSave = () => {
  if (!cloudReady() || !session) return;
  dirty = true; clearTimeout(pushT);
  // תמיד משיכה + מיזוג + שמירה, כדי לא לדרוס התקדמות ממכשיר אחר
  pushT = setTimeout(() => { if (busy) { busy.then(() => hooks.onSave()); return; } syncNow(); }, 5000);
};
export const hasPending = () => dirty;
