// מסכי החשבון: הרשמה, כניסה, איפוס סיסמה ומצב סנכרון
import { icon, esc, modal, toast } from '../ui.js';
import { store, save } from '../store.js';
import { cloudReady, user, signIn, signUp, resetPassword, signOut, syncNow, status } from '../sync.js';

export function syncLabel() {
  if (!cloudReady()) return '';
  if (!user()) return 'לא מחובר';
  return { syncing: 'מסנכרן…', ok: 'מסונכרן', error: 'שגיאת סנכרון', offline: 'אין חיבור – יסונכרן אחר כך', idle: 'מחובר' }[status.state] || 'מחובר';
}

export function accountModal(onDone, startMode = 'signup') {
  if (!cloudReady()) { toast('הסנכרון בענן עדיין לא הופעל באתר הזה.'); return; }
  let mode = startMode;
  const close = modal(`<div class="stack" data-acc></div>`, { onMount: el => draw(el.querySelector('[data-acc]')) });
  function draw(box) {
    box.innerHTML = `<span class="gi" style="width:52px;height:52px;border-radius:16px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)">${icon('cloud')}</span>
      <h2>${mode === 'signup' ? 'יצירת משתמש' : mode === 'signin' ? 'כניסה למשתמש' : 'איפוס סיסמה'}</h2>
      <p class="muted small">${mode === 'reset' ? 'נשלח לך אימייל עם קישור לבחירת סיסמה חדשה.' : 'עם משתמש, ההתקדמות נשמרת בענן ומתעדכנת אוטומטית בין הפלאפון למחשב. ההתקדמות שכבר יש במכשיר הזה תישמר.'}</p>
      <form class="stack" data-form method="post" action="#" autocomplete="on">
      ${mode === 'signup' ? `<label class="field">שם (כך נכיר אותך)<input type="text" name="name" data-name autocomplete="name" maxlength="40" placeholder="השם שלך" value="${esc(store.state.profile.name || '')}"></label>` : ''}
      <label class="field">אימייל<input type="email" name="username" id="lh-email" data-email dir="ltr" autocomplete="username" inputmode="email" autocapitalize="off" placeholder="name@gmail.com" required></label>
      ${mode !== 'reset' ? `<label class="field">סיסמה${mode === 'signup' ? ' (לפחות 6 תווים)' : ''}<input type="password" name="password" id="lh-pw" data-pw dir="ltr" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" ${mode === 'signup' ? 'passwordrules="minlength: 6;"' : ''} required></label>` : ''}
      <div class="small" data-err style="color:var(--bad)"></div>
      <button type="submit" class="btn primary block" data-go>${mode === 'signup' ? 'צור משתמש' : mode === 'signin' ? 'היכנס' : 'שלח קישור לאיפוס'}</button>
      </form>
      <div class="row small" style="justify-content:center;gap:14px">
        ${mode !== 'signup' ? '<button class="btn sm ghost" data-m="signup">אין לי משתמש – הרשמה</button>' : '<button class="btn sm ghost" data-m="signin">כבר יש לי משתמש – כניסה</button>'}
        ${mode === 'signin' ? '<button class="btn sm ghost" data-m="reset">שכחתי סיסמה</button>' : ''}
      </div>`;
    box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; draw(box); });
    const err = box.querySelector('[data-err]'), go = box.querySelector('[data-go]');
    const submit = async () => {
      const email = box.querySelector('[data-email]').value.trim(), pw = box.querySelector('[data-pw]')?.value || '';
      if (!email) { err.textContent = 'צריך להזין אימייל.'; return; }
      go.disabled = true; err.textContent = ''; go.textContent = 'רגע…';
      try {
        if (mode === 'reset') { await resetPassword(email); toast('נשלח אימייל לאיפוס הסיסמה', 4000); mode = 'signin'; draw(box); return; }
        if (mode === 'signup') { const nm = box.querySelector('[data-name]')?.value.trim(); if (nm) { store.state.profile.name = nm.slice(0, 40); store.state.profileAt = Date.now(); save(); } await signUp(email, pw); } else await signIn(email, pw);
        try { if (window.PasswordCredential && mode !== 'reset') navigator.credentials.store(new PasswordCredential({ id: email, password: pw, name: email })); } catch { }
        close(); toast(mode === 'signup' ? 'ההרשמה הצליחה' : 'נכנסת בהצלחה', 2500);
        onDone && onDone();
      } catch (e) { err.textContent = e.message; go.disabled = false; go.textContent = mode === 'signup' ? 'צור משתמש' : 'היכנס'; }
    };
    // טופס אמיתי – כך האייפון ו-Chrome מציעים לשמור את הסיסמה במחזיק הסיסמאות
    box.querySelector('[data-form]').onsubmit = e => { e.preventDefault(); submit(); };
    setTimeout(() => box.querySelector('[data-email]').focus(), 60);
  }
}

// כרטיס בהגדרות
export function accountCard() {
  if (!cloudReady()) return `<div class="card stack"><h2>חשבון וסנכרון</h2><p class="muted small">הסנכרון בענן עדיין לא הופעל באתר הזה. כרגע ההתקדמות נשמרת רק במכשיר הזה.</p></div>`;
  const u = user();
  if (!u) return `<div class="card stack"><h2>חשבון וסנכרון</h2>
    <p class="small">צור משתמש (אימייל וסיסמה) והתחבר עם אותו משתמש בפלאפון ובמחשב. ההתקדמות תישמר בענן ותתעדכן אוטומטית בשני המכשירים.</p>
    <div class="row"><button class="btn primary" data-acc="signup">${icon('cloud')} יצירת משתמש / כניסה</button></div></div>`;
  return `<div class="card stack"><h2>חשבון וסנכרון</h2>
    <div class="kv"><span>מחובר בתור</span><b dir="ltr">${esc(u.email)}</b></div>
    <div class="kv"><span>מצב</span><b data-sync-label>${syncLabel()}</b></div>
    <div class="kv"><span>סנכרון אחרון</span><b>${status.last ? new Date(status.last).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }) : '—'}</b></div>
    ${status.state === 'error' ? `<p class="small" style="color:var(--bad)">${esc(status.error)}</p>` : ''}
    <p class="muted small">ההתקדמות נשמרת בענן אוטומטית תוך כמה שניות מכל פעולה, ומתעדכנת כשפותחים את האתר במכשיר אחר.</p>
    <div class="row"><button class="btn" data-syncnow>${icon('refresh')} סנכרן עכשיו</button><button class="btn ghost" data-signout>התנתק</button></div></div>`;
}
export function bindAccountCard(root, rerender) {
  root.querySelector('[data-acc]')?.addEventListener('click', () => accountModal(rerender));
  root.querySelector('[data-syncnow]')?.addEventListener('click', async () => { await syncNow(); toast(status.state === 'ok' ? 'מסונכרן' : status.error || 'הסנכרון נכשל'); rerender(); });
  root.querySelector('[data-signout]')?.addEventListener('click', () => { signOut(); try { localStorage.removeItem('lingoheb-member'); } catch { } location.reload(); });
}
