// פאנל ניהול: מנויים, אישורים, מסלולים, הגדרות הרשמה
import { icon, esc, toast, modal } from '../ui.js';
import { listMembers, updateMember, getAccessConfig, setAccessConfig, isAdminCached, accessOf } from '../membership.js';
import { user } from '../sync.js';

const PLANS = { free: 'חינם', monthly: 'חודשי', yearly: 'שנתי', lifetime: 'לכל החיים' };
const ST = { active: ['פעיל', 'ok'], pending: ['ממתין לאישור', 'warn'], blocked: ['חסום', 'bad'], expired: ['פג תוקף', 'bad'] };
const fmtD = t => (t ? new Date(t).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', year: '2-digit' }) : '—');
const ago = t => { if (!t) return 'אף פעם'; const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'עכשיו' : m < 60 ? `לפני ${m} דק׳` : m < 1440 ? `לפני ${Math.round(m / 60)} שע׳` : `לפני ${Math.round(m / 1440)} ימים`; };
let filter = 'all', q = '';

export default async function adminView(app) {
  if (!isAdminCached()) { app.innerHTML = '<div class="card"><h2>אין הרשאה</h2><p class="muted">הדף הזה זמין רק למנהל.</p></div>'; return; }
  app.innerHTML = '<div class="boot">טוען נתוני מנויים…</div>';
  let members, cfg;
  try { [members, cfg] = await Promise.all([listMembers(), getAccessConfig()]); }
  catch (e) { app.innerHTML = `<div class="card stack"><h2>לא ניתן לטעון</h2><p class="muted">${esc(e.message)}</p><button class="btn" onclick="location.reload()">נסה שוב</button></div>`; return; }
  const acc = m => accessOf(m);
  const count = k => members.filter(m => acc(m) === k).length;
  const paid = members.filter(m => m.plan && m.plan !== 'free' && acc(m) === 'active').length;
  const active7 = members.filter(m => m.lastSeen && Date.now() - m.lastSeen < 7 * 864e5).length;
  const mode = cfg.open ? 'open' : cfg.code ? 'code' : 'closed';

  app.innerHTML = `<div class="stack">
    <div class="page-head"><h1>ניהול מנויים</h1><p class="muted">כל מי שנרשם לאתר. רק אתה רואה את הדף הזה.</p></div>
    <div class="stat-tiles admin-tiles">
      <div class="tile">${icon('grid')}<b>${members.length}</b><span>נרשמים</span></div>
      <div class="tile">${icon('check')}<b>${count('active')}</b><span>פעילים</span></div>
      <div class="tile">${icon('clock')}<b>${count('pending')}</b><span>ממתינים</span></div>
      <div class="tile">${icon('star')}<b>${paid}</b><span>במסלול בתשלום</span></div>
      <div class="tile">${icon('bolt')}<b>${active7}</b><span>למדו השבוע</span></div>
      <div class="tile">${icon('x')}<b>${count('blocked') + count('expired')}</b><span>חסומים / פג תוקף</span></div>
    </div>

    <div class="card stack"><h2>מי יכול להצטרף</h2>
      <div class="seg" data-mode>${[['closed', 'באישור שלי'], ['code', 'עם קוד הצטרפות'], ['open', 'פתוח לכולם']].map(([k, t]) => `<button class="${mode === k ? 'on' : ''}" data-m="${k}">${t}</button>`).join('')}</div>
      <p class="muted small" data-mode-desc></p>
      <div class="row" data-code-row style="flex-wrap:nowrap"><input type="text" data-code dir="ltr" placeholder="קוד (לפחות 4 תווים)" value="${esc(cfg.code || '')}" style="max-width:240px"><button class="btn sm" data-gen>צור קוד</button></div>
      <div><button class="btn primary" data-save-cfg>שמור הגדרות הצטרפות</button></div>
    </div>

    <div class="card stack">
      <div class="spread"><h2>רשימת המנויים</h2><button class="btn sm" data-csv>${icon('download')} העתק כטבלה</button></div>
      <input type="search" data-q placeholder="חיפוש לפי שם או אימייל" value="${esc(q)}">
      <div class="seg">${[['all', 'הכול'], ['pending', 'ממתינים'], ['active', 'פעילים'], ['paid', 'בתשלום'], ['blocked', 'חסומים'], ['expired', 'פג תוקף']].map(([k, t]) => `<button class="${filter === k ? 'on' : ''}" data-f="${k}">${t}</button>`).join('')}</div>
      <div data-list></div>
    </div>
    <p class="muted small">תשלום אוטומטי (כרטיס אשראי) אפשר לחבר בעתיד. בינתיים: כשמישהו משלם, סמן לו כאן מסלול ותאריך תוקף, או תן לו קוד הצטרפות.</p>
  </div>`;

  // --- הגדרות הצטרפות ---
  let m = mode;
  const desc = { closed: 'כל מי שנרשם מחכה עד שתאשר אותו כאן.', code: 'מי שמזין את הקוד בהרשמה נכנס מיד. מי שאין לו קוד מחכה לאישור שלך. אפשר לשנות את הקוד בכל רגע.', open: 'כל מי שנרשם נכנס מיד. מתאים לתקופת ניסיון.' };
  const drawMode = () => { app.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m)); app.querySelector('[data-mode-desc]').textContent = desc[m]; app.querySelector('[data-code-row]').hidden = m !== 'code'; };
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = b.dataset.m; drawMode(); });
  drawMode();
  app.querySelector('[data-gen]').onclick = () => { app.querySelector('[data-code]').value = Math.random().toString(36).slice(2, 8).toUpperCase(); };
  app.querySelector('[data-save-cfg]').onclick = async () => {
    const code = app.querySelector('[data-code]').value.trim();
    if (m === 'code' && code.length < 4) return toast('הקוד צריך להיות לפחות 4 תווים');
    try { await setAccessConfig({ open: m === 'open', code: m === 'code' ? code : '' }); toast('ההגדרות נשמרו'); } catch (e) { toast(e.message); }
  };

  // --- רשימה ---
  const list = app.querySelector('[data-list]');
  const draw = () => {
    const qq = q.trim().toLowerCase();
    const rows = members.filter(x => {
      const a = acc(x);
      if (filter === 'paid' ? !(x.plan && x.plan !== 'free') : filter !== 'all' && a !== filter) return false;
      return !qq || (x.email || '').toLowerCase().includes(qq) || (x.name || '').toLowerCase().includes(qq);
    }).sort((a, b) => ((acc(b) === 'pending') - (acc(a) === 'pending')) || ((b.createdAt || 0) - (a.createdAt || 0)));
    list.innerHTML = rows.length ? rows.map(x => {
      const a = acc(x), [stT, stC] = ST[a], me = x.uid === user()?.uid;
      return `<div class="member" data-uid="${esc(x.uid)}">
        <div class="avatar">${esc((x.name || x.email || '?').trim()[0] || '?').toUpperCase()}</div>
        <div class="member-main"><div class="row" style="gap:6px"><b>${esc(x.name || 'ללא שם')}</b><span class="pill ${stC}">${stT}</span>${x.plan && x.plan !== 'free' ? `<span class="pill acc">${PLANS[x.plan] || esc(x.plan)}</span>` : ''}${me ? '<span class="pill">זה אתה</span>' : ''}</div>
          <div class="muted small" dir="ltr" style="text-align:right">${esc(x.email || '')}</div>
          <div class="muted small">הצטרף ${fmtD(x.createdAt)} · פעיל ${ago(x.lastSeen)} · ${x.xp || 0} XP · ${x.lessons || 0} שיעורים · ${x.words || 0} מילים${x.paidUntil ? ` · בתוקף עד ${fmtD(x.paidUntil)}` : ''}</div>
          ${x.note ? `<div class="small">הערה: ${esc(x.note)}</div>` : ''}</div>
        <div class="member-actions">
          ${a === 'pending' ? '<button class="btn sm ok" data-act="approve">אשר</button>' : ''}
          ${a === 'blocked' ? '<button class="btn sm" data-act="unblock">בטל חסימה</button>' : me ? '' : '<button class="btn sm" data-act="block">חסום</button>'}
          <button class="btn sm" data-act="edit">מסלול ופרטים</button>
        </div></div>`;
    }).join('') : '<p class="muted" style="padding:16px 0">אין מנויים ברשימה הזו.</p>';
    list.querySelectorAll('[data-act]').forEach(b => b.onclick = () => act(b.closest('[data-uid]').dataset.uid, b.dataset.act));
  };
  const act = async (uid, a) => {
    const x = members.find(y => y.uid === uid); if (!x) return;
    if (a === 'edit') return editModal(x);
    const fields = a === 'approve' || a === 'unblock' ? { status: 'active' } : { status: 'blocked' };
    try { await updateMember(uid, fields); Object.assign(x, fields); toast(a === 'block' ? 'המשתמש נחסם' : 'המשתמש פעיל'); draw(); } catch (e) { toast(e.message); }
  };
  const editModal = x => modal(`<h2>${esc(x.name || x.email)}</h2><p class="muted small" dir="ltr" style="text-align:right">${esc(x.email || '')}</p>
    <label class="field">סטטוס<select data-st>${Object.entries({ active: 'פעיל', pending: 'ממתין לאישור', blocked: 'חסום' }).map(([k, t]) => `<option value="${k}" ${x.status === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="field">מסלול<select data-plan>${Object.entries(PLANS).map(([k, t]) => `<option value="${k}" ${(x.plan || 'free') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="field">בתוקף עד (ריק = ללא הגבלה)<input type="date" data-until value="${x.paidUntil ? new Date(x.paidUntil).toISOString().slice(0, 10) : ''}"></label>
    <div class="row"><button class="btn sm" data-add="31">+ חודש</button><button class="btn sm" data-add="365">+ שנה</button></div>
    <label class="field">הערה פנימית<input type="text" data-note value="${esc(x.note || '')}" placeholder="למשל: שילם בביט 12/2026"></label>
    <div class="row"><button class="btn primary" data-ok style="flex:1">שמור</button><button class="btn" data-c style="flex:1">ביטול</button></div>`, {
    onMount: (el, close) => {
      const until = el.querySelector('[data-until]');
      el.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const from = until.value ? new Date(until.value) : new Date(); from.setDate(from.getDate() + +b.dataset.add); until.value = from.toISOString().slice(0, 10); });
      el.querySelector('[data-c]').onclick = close;
      el.querySelector('[data-ok]').onclick = async () => {
        const fields = { status: el.querySelector('[data-st]').value, plan: el.querySelector('[data-plan]').value, paidUntil: until.value ? new Date(until.value + 'T23:59:59').getTime() : 0, note: el.querySelector('[data-note]').value.trim() };
        try { await updateMember(x.uid, fields); Object.assign(x, fields); close(); toast('נשמר'); draw(); } catch (e) { toast(e.message); }
      };
    }
  });
  app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; app.querySelectorAll('[data-f]').forEach(y => y.classList.toggle('on', y === b)); draw(); });
  app.querySelector('[data-q]').oninput = e => { q = e.target.value; draw(); };
  app.querySelector('[data-csv]').onclick = async () => {
    const head = ['שם', 'אימייל', 'סטטוס', 'מסלול', 'בתוקף עד', 'הצטרף', 'פעילות אחרונה', 'XP', 'שיעורים', 'מילים', 'הערה'];
    const rows = members.map(x => [x.name, x.email, ST[acc(x)][0], PLANS[x.plan] || x.plan, fmtD(x.paidUntil), fmtD(x.createdAt), fmtD(x.lastSeen), x.xp, x.lessons, x.words, x.note].map(v => String(v ?? '').replace(/\t|\n/g, ' ')).join('\t'));
    try { await navigator.clipboard.writeText([head.join('\t'), ...rows].join('\n')); toast('הטבלה הועתקה – אפשר להדביק באקסל או בגוגל שיטס'); } catch { toast('ההעתקה נכשלה'); }
  };
  draw();
}
