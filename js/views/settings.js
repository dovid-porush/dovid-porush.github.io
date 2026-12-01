import { LANGS, LANG_ORDER } from '../content.js';
import { icon, esc, toast, confirmBox, modal } from '../ui.js';
import { S } from '../core.js';
import { save, store, exportData, importData, resetAll } from '../store.js';
import { speak, voiceFor, speechSupport, canListen, listen, listenReason, isIOS, isStandalone } from '../speech.js';
import { applyTheme, drawTop, route } from '../app.js';
import { accountCard, bindAccountCard } from './account.js';
import { isAdminCached } from '../membership.js';
import { reminderICS, googleCalLink } from '../rewards.js';

export default function settingsView(app) {
  const p = S().profile, touch = () => { S().profileAt = Date.now(); save(); }, sup = speechSupport();
  const v = { ru: voiceFor('ru-RU'), en: voiceFor('en-US'), de: voiceFor('de-DE') };
  app.innerHTML = `<div class="stack" style="max-width:760px">
    <div class="page-head"><h1>הגדרות</h1></div>
    ${isAdminCached() ? `<a class="card game-card" href="#admin"><span class="gi">${icon('shield')}</span><div><h3>ניהול מנויים</h3><p class="muted small">כל הנרשמים, אישורים, מסלולים והגדרות הצטרפות</p></div></a>` : ''}
    ${accountCard()}
    <div class="card stack"><h2>פרופיל</h2>
      <label class="field">השם שלך<input type="text" data-name maxlength="30" value="${esc(p.name)}" placeholder="לברכה במסך הבית"></label>
      <label class="field">יעד יומי (XP)<select data-goal>${[10, 20, 30, 50, 80].map(n => `<option value="${n}" ${p.dailyGoal === n ? 'selected' : ''}>${n} XP ביום ${n <= 10 ? '(קליל)' : n <= 30 ? '(רגיל)' : '(רציני)'}</option>`).join('')}</select></label>
    </div>
    <div class="card stack"><h2>תצוגה</h2>
      <div class="spread"><span>ערכת צבעים</span><div class="seg">${[['auto', 'אוטומטי'], ['light', 'בהיר'], ['dark', 'כהה']].map(([k, t]) => `<button class="${p.theme === k ? 'on' : ''}" data-theme="${k}">${t}</button>`).join('')}</div></div>
      <label class="switch"><span>הצגת תעתיק והגייה<br><span class="muted small">תעתיק בעברית לרוסית ולאנגלית, הגייה חסידית באותיות לטיניות ליידיש</span></span><input type="checkbox" data-pron ${p.showPron ? 'checked' : ''}></label>
      <div class="spread"><span>הגייה ביידיש<br><span class="muted small">חב"ד וירושלים: gut, vos · חסידי הונגריה: git, vus</span></span><div class="seg">${[['std', 'חב"ד / ירושלים'], ['hasidic', 'חסידית-הונגרית']].map(([k, t]) => `<button class="${(p.yiDialect || 'std') === k ? 'on' : ''}" data-dia="${k}">${t}</button>`).join('')}</div></div>
      <label class="switch"><span>ניקוד ביידיש<br><span class="muted small">ניקוד בסגנון YIVO (אַ, אָ, ײַ, פֿ) על הכתיב החסידי. מילים מלשון הקודש נשארות בלי ניקוד, כמו בדפוס.</span></span><input type="checkbox" data-nikud ${p.yiNikud !== false ? 'checked' : ''}></label>
      <label class="switch"><span>צלילים בתשובה<br><span class="muted small">צליל קצר לתשובה נכונה ולתשובה שגויה</span></span><input type="checkbox" data-sfx ${p.sfx !== false ? 'checked' : ''}></label>
    </div>
    <div class="card stack"><h2>${icon('bell')} תזכורת יומית</h2>
      <p class="muted small">הדרך הכי טובה להתמיד: תזכורת קבועה בטלפון בשעה שנוחה לך. התזכורת נכנסת ליומן ומופיעה כל יום.</p>
      <label class="field" style="max-width:200px">שעה<input type="time" data-rtime value="${esc(p.remindAt || '20:00')}" style="min-height:48px;border-radius:12px;border:0;background:var(--card2);padding:0 12px;font-size:16px"></label>
      <div class="row"><button class="btn primary" data-ics>${icon('bell')} הוסף ליומן (אייפון)</button><a class="btn" data-gcal href="#" target="_blank" rel="noopener">Google Calendar</a></div>
      <p class="muted small">באייפון: אחרי הלחיצה בחר "הוסף הכול" כדי לשמור את התזכורת ביומן.</p>
    </div>
    <div class="card stack"><h2>קול ודיבור</h2>
      <label class="switch"><span>השמעה אוטומטית<br><span class="muted small">כבוי: הקול נשמע רק כשלוחצים על כפתור הרמקול. דלוק: מילים ומשפטים מושמעים מעצמם.</span></span><input type="checkbox" data-auto ${p.autoplay ? 'checked' : ''}></label>
      <label class="field">מהירות הקראה: <span data-rv>${p.rate}</span><input type="range" min="0.5" max="1.2" step="0.05" value="${p.rate}" data-rate></label>
      <div class="row"><button class="btn sm" data-test="ru">${icon('sound')} בדיקת קול רוסית</button><button class="btn sm" data-test="en">${icon('sound')} בדיקת קול אנגלית</button><button class="btn sm" data-mic>${icon('mic')} בדיקת מיקרופון</button></div>
      <div class="small"><div class="kv"><span>הקראה (SpeechSynthesis)</span><b>${sup.synth ? 'נתמכת' : 'לא נתמכת'}</b></div>
        <div class="kv"><span>קול רוסי</span><b>${v.ru ? esc(v.ru.name) : 'לא נמצא'}</b></div>
        <div class="kv"><span>קול אנגלי</span><b>${v.en ? esc(v.en.name) : 'לא נמצא'}</b></div>
        <div class="kv"><span>זיהוי דיבור (SpeechRecognition)</span><b>${sup.recog ? 'נתמך (רוסית ואנגלית)' : 'לא נתמך בדפדפן הזה'}</b></div>
        <div class="kv"><span>יידיש</span><b>${v.de ? 'הקראה בקירוב (קול גרמני)' : 'אין קול זמין'} · אין זיהוי דיבור</b></div></div>
      <label class="switch"><span>הקול הממוחשב ביידיש (לא מומלץ)<br><span class="muted small">אין קול יידיש אמיתי בדפדפנים – זה קול גרמני שמנסה לקרוא, והתוצאה לא טובה. כבוי כברירת מחדל. ${v.de ? '' : 'לא נמצא קול גרמני במכשיר.'}</span></span><input type="checkbox" data-yi ${p.yiVoice !== false ? 'checked' : ''} ${v.de ? '' : 'disabled'}></label>
      ${p.yiVoice !== false && v.de ? `<button class="btn sm" data-test="yi" style="align-self:flex-start">${icon('sound')} נסה: וואָס מאַכסטו?</button>` : ''}
      ${isIOS ? `<p class="note small">באייפון: הקראה וזיהוי דיבור עובדים ב-Safari. לזיהוי דיבור צריך להפעיל את Siri ואת ההכתבה (הגדרות ← כללי ← מקלדת ← הפעל הכתבה), ולאשר גישה למיקרופון. ${isStandalone ? 'כשהאתר פתוח מהמסך הראשי, זיהוי הדיבור לפעמים לא עובד – במקרה כזה פתח ב-Safari.' : ''}</p>` : ''}
    </div>
    <div class="card stack"><h2>גיבוי ושחזור</h2>
      <p class="muted small">ההתקדמות נשמרת רק בדפדפן הזה (${store.mode() === 'indexeddb' ? 'IndexedDB' : store.mode() === 'localstorage' ? 'localStorage' : 'זיכרון זמני'}). הדרך הפשוטה לעבור בין מכשירים היא משתמש עם סנכרון בענן (למעלה). הגיבוי כאן הוא העתק נוסף ליתר ביטחון.</p>
      <div class="row"><button class="btn primary" data-export>${icon('download')} הורד קובץ גיבוי</button><button class="btn" data-copy>העתק גיבוי</button>
      <label class="btn">${icon('upload')} טען גיבוי<input type="file" accept=".json,application/json" data-import hidden></label><button class="btn" data-paste>הדבק גיבוי</button></div>
    </div>
    <div class="card stack"><h2>הוספה למסך הבית באייפון</h2>
      <ol class="small" style="margin:0;padding-inline-start:20px;line-height:1.9"><li>פתח את האתר ב-<b>Safari</b>.</li><li>לחץ על כפתור השיתוף (ריבוע עם חץ למעלה).</li><li>בחר <b>"הוסף למסך הבית"</b> ואשר.</li></ol>
      <p class="muted small">שים לב: לאפליקציה במסך הבית יש אחסון נפרד מ-Safari. אם כבר למדת ב-Safari, הורד גיבוי וטען אותו באפליקציה.</p>
    </div>
    <div class="card stack"><h2>אודות</h2>
      <p class="small">LingoHeb – לימוד רוסית, אנגלית ויידיש חסידית דרך עברית. גרסה 1.0. ${LANG_ORDER.map(l => `${LANGS[l].name}: ${LANGS[l].units.length} יחידות, ${LANGS[l].allWords.length} מילים`).join(' · ')}.</p>
      <p class="muted small">התוכן נכתב בקפידה, אבל כמו בכל חומר לימוד מומלץ לאמת פרטים עם דוברים ילידיים – במיוחד ביידיש, שבה יש הבדלי ניב בין קהילות.</p>
      <button class="btn bad sm" data-reset style="align-self:flex-start">איפוס כל הנתונים</button>
    </div></div>`;

  const $ = s => app.querySelector(s);
  if (!sup.voices && !app.dataset.voiceRetry) { app.dataset.voiceRetry = '1'; setTimeout(() => { if (location.hash === '#settings') settingsView(app); }, 900); }
  bindAccountCard(app, () => { settingsView(app); drawTop(); });
  $('[data-name]').onchange = e => { p.name = e.target.value.trim(); touch(); };
  $('[data-goal]').onchange = e => { p.dailyGoal = +e.target.value; touch(); };
  app.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => { p.theme = b.dataset.theme; touch(); applyTheme(); settingsView(app); });
  $('[data-pron]').onchange = e => { p.showPron = e.target.checked; touch(); };
  $('[data-rate]').oninput = e => { p.rate = +e.target.value; $('[data-rv]').textContent = p.rate; touch(); };
  $('[data-yi]').onchange = e => { p.yiVoice = e.target.checked; touch(); settingsView(app); };
  app.querySelectorAll('[data-dia]').forEach(b => b.onclick = () => { p.yiDialect = b.dataset.dia; touch(); settingsView(app); });
  const rt = $('[data-rtime]'), gc = $('[data-gcal]');
  const upd = () => { gc.href = googleCalLink(rt.value || '20:00'); };
  rt.onchange = () => { p.remindAt = rt.value; touch(); upd(); }; upd();
  $('[data-ics]').onclick = () => {
    try { const blob = new Blob([reminderICS(rt.value || '20:00')], { type: 'text/calendar' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'lingoheb-reminder.ics'; document.body.appendChild(a); a.click(); a.remove(); toast('פותח את היומן…'); } catch { toast('לא ניתן ליצור תזכורת בדפדפן הזה'); }
  };
  $('[data-auto]').onchange = e => { p.autoplay = e.target.checked; touch(); };
  $('[data-nikud]').onchange = e => { p.yiNikud = e.target.checked; touch(); };
  $('[data-sfx]').onchange = e => { p.sfx = e.target.checked; touch(); };
  app.querySelectorAll('[data-test]').forEach(b => b.onclick = () => {
    const l = b.dataset.test;
    const ok = l === 'yi' ? speak({ t: 'וואס מאכסטו', p: p.yiDialect === 'hasidic' ? 'vus makhstu' : 'vos makhstu' }, 'yi', { btn: b }) : speak(l === 'ru' ? 'Привет! Как дела?' : 'Hello! How are you today?', l, { btn: b });
    if (!ok) toast('אין קול זמין לשפה הזו בדפדפן');
  });
  $('[data-mic]').onclick = async () => {
    if (!canListen('en')) return toast(listenReason('en'), 5000);
    toast('דבר עכשיו באנגלית…');
    try { const r = await listen('en'); toast('זוהה: ' + r.transcript, 4000); } catch (e) { toast(e.message, 5000); }
  };
  $('[data-export]').onclick = () => {
    try {
      const blob = new Blob([exportData()], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `lingoheb-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast('קובץ הגיבוי ירד');
    } catch { toast('ההורדה נכשלה – השתמש ב"העתק גיבוי"'); }
  };
  $('[data-copy]').onclick = async () => { try { await navigator.clipboard.writeText(exportData()); toast('הגיבוי הועתק. שמור אותו בפתקים או שלח לעצמך.'); } catch { toast('ההעתקה נכשלה'); } };
  const doImport = async text => { try { await importData(text); applyTheme(); document.documentElement.dataset.lang = S().activeLang; toast('הגיבוי נטען בהצלחה'); route(); } catch (e) { toast('שגיאה: ' + e.message, 4000); } };
  $('[data-import]').onchange = async e => { const f = e.target.files[0]; if (!f) return; if (await confirmBox('לטעון את הגיבוי? הנתונים הנוכחיים במכשיר יוחלפו.', 'טען גיבוי')) doImport(await f.text()); };
  $('[data-paste]').onclick = () => modal(`<h2>הדבק גיבוי</h2><textarea rows="6" data-t placeholder="הדבק כאן את טקסט הגיבוי"></textarea><div class="row"><button class="btn primary" data-ok style="flex:1">טען</button><button class="btn" data-c style="flex:1">ביטול</button></div>`, {
    onMount: (el, close) => { el.querySelector('[data-c]').onclick = close; el.querySelector('[data-ok]').onclick = () => { const t = el.querySelector('[data-t]').value; close(); doImport(t); }; }
  });
  $('[data-reset]').onclick = async () => { if (await confirmBox('למחוק את כל ההתקדמות במכשיר הזה? מומלץ להוריד גיבוי קודם.', 'מחק הכול', true)) { await resetAll(); applyTheme(); location.hash = 'home'; location.reload(); } };
}
