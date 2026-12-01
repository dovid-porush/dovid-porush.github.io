// מנויים והרשאות גישה (Firestore: members/{uid}, config/access)
// הסטטוס נאכף בכללי האבטחה של Firestore: משתמש לא יכול להפעיל את עצמו בלי קוד תקין או הרשמה פתוחה,
// ולא יכול לשנות לעצמו מסלול/תוקף. רק המנהל (לפי האימייל בכללים) יכול לראות ולנהל את כולם.
import cfg from './cloud-config.js';
import { EP, token, user, cloudReady } from './sync.js';
import { store } from './store.js';

const base = () => EP.db().replace(/users\/$/, '');
const CACHE = 'lingoheb-member';

// --- המרה לפורמט של Firestore REST ---
const enc = v => v === null || v === undefined ? { nullValue: null } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : { stringValue: String(v) };
const toFields = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
const dec = f => f == null ? null : 'stringValue' in f ? f.stringValue : 'integerValue' in f ? +f.integerValue : 'doubleValue' in f ? f.doubleValue : 'booleanValue' in f ? f.booleanValue : null;
const fromDoc = d => d && d.fields ? Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [k, dec(v)])) : null;

async function req(path, { method = 'GET', body, query = '' } = {}) {
  let res;
  try {
    res = await fetch(base() + path + (query ? '?' + query : ''), { method, headers: { Authorization: 'Bearer ' + await token(), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  } catch { const e = new Error('אין חיבור לאינטרנט.'); e.offline = true; throw e; }
  const j = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(res.status === 403 ? 'אין הרשאה.' : 'שגיאה בשרת (' + res.status + ')'); e.status = res.status; throw e; }
  return j;
}
const mask = keys => keys.map(k => 'updateMask.fieldPaths=' + encodeURIComponent(k)).join('&');

// --- המשתמש הנוכחי ---
export async function getMember() {
  try { const m = fromDoc(await req('members/' + user().uid)); cacheMember(m); return m; }
  catch (e) { if (e.status === 404) return null; throw e; }
}
function cacheMember(m) { try { localStorage.setItem(CACHE, JSON.stringify({ uid: user()?.uid, m, at: Date.now() })); } catch { } }
export function cachedMember() { try { const c = JSON.parse(localStorage.getItem(CACHE) || 'null'); return c && c.uid === user()?.uid ? c.m : null; } catch { return null; } }

// יצירת רשומת מנוי: מנסים כ"פעיל" (מצליח רק אם ההרשמה פתוחה או שהקוד נכון), אחרת "ממתין"
export async function createMember(code = '') {
  const s = store.state, now = Date.now();
  const doc = { email: user().email || '', name: s.profile.name || '', status: 'active', plan: 'free', paidUntil: 0, createdAt: now, lastSeen: now, code: code.trim(), xp: s.xp || 0, lessons: 0, words: 0, streak: 0, langs: '', note: '' };
  try { await req('members/' + user().uid, { method: 'PATCH', query: 'currentDocument.exists=false', body: { fields: toFields(doc) } }); }
  catch (e) {
    if (e.status !== 403 && e.status !== 400) throw e;
    doc.status = 'pending';
    await req('members/' + user().uid, { method: 'PATCH', query: 'currentDocument.exists=false', body: { fields: toFields(doc) } });
  }
  cacheMember(doc); return doc;
}
// הפעלה עם קוד הצטרפות (למשתמש שממתין)
export async function activateWithCode(code) {
  const fields = { status: 'active', code: code.trim(), activatedAt: Date.now() };
  try { await req('members/' + user().uid, { method: 'PATCH', query: mask(Object.keys(fields)) + '&currentDocument.exists=true', body: { fields: toFields(fields) } }); return true; }
  catch (e) { if (e.status === 403 || e.status === 400) return false; throw e; }
}
// סיכום התקדמות שהמנהל רואה (רק שדות שמותר למשתמש לעדכן)
let lastSummary = 0;
export async function pushSummary(force = false) {
  if (!cloudReady() || !user() || (!force && Date.now() - lastSummary < 10 * 60e3)) return;
  lastSummary = Date.now();
  const s = store.state;
  const lessons = Object.values(s.langs).reduce((a, l) => a + Object.keys(l.lessons || {}).length, 0);
  const words = Object.entries(s.cards).filter(([k, c]) => !k.startsWith('S|') && c.c >= 1).length;
  const langs = Object.entries(s.langs).filter(([, l]) => l.started).map(([k]) => k).join(',');
  const fields = { name: s.profile.name || '', lastSeen: Date.now(), xp: s.xp || 0, lessons, words, streak: Math.max(0, ...Object.values(s.langs).map(l => l.streak?.best || 0)), langs };
  try { await req('members/' + user().uid, { method: 'PATCH', query: mask(Object.keys(fields)) + '&currentDocument.exists=true', body: { fields: toFields(fields) } }); } catch { }
}

// מצב גישה: 'active' | 'pending' | 'blocked' | 'expired'
export function accessOf(m) {
  if (!m) return 'pending';
  if (m.status === 'blocked') return 'blocked';
  if (m.status !== 'active') return 'pending';
  if (m.paidUntil && m.paidUntil < Date.now()) return 'expired';
  return 'active';
}

// --- מנהל ---
let adminFlag = null;
export async function checkAdmin() {
  if (!cloudReady() || !user()) return (adminFlag = false);
  try { await req('config/access'); return (adminFlag = true); }
  catch (e) { return (adminFlag = e.status === 404); } // מסמך שלא קיים מחזיר 404 רק למי שמורשה לקרוא אותו
}
export const isAdminCached = () => adminFlag === true;
export async function listMembers() {
  const out = []; let pageToken = '';
  do {
    const j = await req('members', { query: 'pageSize=300' + (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '') });
    for (const d of j.documents || []) out.push({ uid: d.name.split('/').pop(), ...fromDoc(d) });
    pageToken = j.nextPageToken || '';
  } while (pageToken);
  return out;
}
export async function updateMember(uid, fields) {
  await req('members/' + uid, { method: 'PATCH', query: mask(Object.keys(fields)) + '&currentDocument.exists=true', body: { fields: toFields(fields) } });
}
export async function getAccessConfig() {
  try { return fromDoc(await req('config/access')) || { open: false, code: '' }; }
  catch (e) { if (e.status === 404) return { open: false, code: '' }; throw e; }
}
export async function setAccessConfig(c) {
  await req('config/access', { method: 'PATCH', body: { fields: toFields({ open: !!c.open, code: c.code || '', updatedAt: Date.now() }) } });
}

// כללי האבטחה ל-Firestore (להדבקה ב-Firebase). ADMIN_EMAIL מוחלף באימייל של המנהל.
export const RULES_TEMPLATE = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function isAdmin() { return signedIn() && request.auth.token.email == 'ADMIN_EMAIL'; }
    function hasAccess() { return exists(/databases/$(database)/documents/config/access); }
    function access() { return get(/databases/$(database)/documents/config/access).data; }
    function openReg() { return hasAccess() && access().open == true; }
    function codeOk(d) { return hasAccess() && access().code is string && access().code.size() >= 4 && d.code == access().code; }

    match /users/{uid} {
      allow read: if isAdmin() || (signedIn() && request.auth.uid == uid);
      allow write: if signedIn() && request.auth.uid == uid;
    }
    match /members/{uid} {
      allow get: if isAdmin() || (signedIn() && request.auth.uid == uid);
      allow list, delete: if isAdmin();
      allow create: if isAdmin() || (signedIn() && request.auth.uid == uid
        && request.resource.data.plan == 'free' && request.resource.data.paidUntil == 0
        && (request.resource.data.status == 'pending'
          || (request.resource.data.status == 'active' && (openReg() || codeOk(request.resource.data)))));
      allow update: if isAdmin() || (signedIn() && request.auth.uid == uid && (
          request.resource.data.diff(resource.data).affectedKeys().hasOnly(['name', 'lastSeen', 'xp', 'lessons', 'words', 'streak', 'langs'])
        || (resource.data.status == 'pending' && request.resource.data.status == 'active'
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'code', 'activatedAt'])
          && (openReg() || codeOk(request.resource.data)))));
    }
    match /config/{doc} {
      allow read, write: if isAdmin();
    }
  }
}`;
