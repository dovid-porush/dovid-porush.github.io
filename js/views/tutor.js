import { LANGS } from '../content.js';
import { icon, esc, tgt, yx, confetti, sfx, pron, prLine, autoplay } from '../ui.js';
import { S, LS, checkAchievements } from '../core.js';
import { ScenarioTutor } from '../tutor-engine.js';
import { speak, canSpeak, canListen, listen, listenReason, stopSpeaking, isIOS, isStandalone } from '../speech.js';
import { save, addXP, bump } from '../store.js';
import { checkRewards } from '../rewards.js';
import { go } from '../app.js';

const level = () => S().profile.tutorLevel || 'beginner';

export function tutorView(app) {
  const lang = S().activeLang, Lg = LANGS[lang], done = LS().convoDone || {};
  const ttsOk = canSpeak(lang), asrOk = canListen(lang);
  app.innerHTML = `<div class="stack">
    <div class="page-head"><h1>מורה לשיחה – ${Lg.name}</h1>
    <p class="muted">המורה פותח בשאלה, אתה עונה בקול או בכתב, ומקבל תיקון והסבר בעברית.</p></div>
    <div class="note info small"><b>איך זה עובד:</b> זה מורה תרגול מבוסס תרחישים – לא בינה מלאכותית. כל שיחה בנויה מראש, והתשובות שלך נבדקות לפי דמיון לתשובות צפויות ולמילות מפתח. אפשר לענות בניסוח שלך, אבל המורה לא "מבין" כל משפט חופשי.</div>
    <div class="card stack">
      <div class="spread"><h3>רמת השיחה</h3><div class="seg">${[['beginner', 'מתחיל'], ['advanced', 'מתקדם']].map(([k, t]) => `<button class="${level() === k ? 'on' : ''}" data-lv="${k}">${t}</button>`).join('')}</div></div>
      <p class="muted small">${level() === 'beginner' ? 'מתחיל: דיבור איטי, תרגום לעברית מוצג, הצעות תשובה מוכנות.' : 'מתקדם: מהירות רגילה, התרגום מוסתר עד שמבקשים, בלי הצעות מוכנות.'}</p>
      <div class="row small">
        <span class="pill ${ttsOk ? 'ok' : 'warn'}">${icon('sound')} הקראה: ${ttsOk ? (lang === 'yi' ? 'משוערת' : 'זמינה') : 'לא זמינה בדפדפן'}</span>
        <span class="pill ${asrOk ? 'ok' : 'warn'}">${icon('mic')} זיהוי דיבור: ${asrOk ? 'זמין' : 'לא זמין – אפשר להקליד'}</span></div>
      ${!asrOk ? `<p class="muted small">${esc(listenReason(lang))}</p>` : ''}
      ${lang === 'yi' ? `<p class="muted small">${ttsOk ? 'הקול ביידיש הוא קירוב: אין קול יידיש אמיתי באף דפדפן, ולכן קול גרמני קורא תעתיק של המשפט. ההגייה קרובה אבל לא מדויקת.' : 'כדי לשמוע יידיש צריך קול גרמני במכשיר (באייפון הוא קיים כברירת מחדל). אפשר לבדוק בהגדרות.'}</p>` : ''}
      ${isIOS && isStandalone && asrOk ? '<p class="muted small">באייפון, כשהאתר פתוח מהמסך הראשי, זיהוי הדיבור לפעמים לא עובד. אם זה קורה – פתח את האתר ב-Safari.</p>' : ''}
    </div>
    <div class="grid g2">${Lg.scenarios.map(sc => `<a class="card game-card" href="#talk-${lang}-${sc.id}"><span class="gi">${icon(done[sc.id] ? 'check' : 'tutor')}</span><div><h3>${esc(sc.title)}</h3><p class="muted small">${esc(sc.desc)} · ${sc.turns.length} שלבים${done[sc.id] ? ` · הושלם (${done[sc.id]}%)` : ''}</p></div></a>`).join('')}</div>
  </div>`;
  app.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { S().profile.tutorLevel = b.dataset.lv; S().profileAt = Date.now(); save(); tutorView(app); });
}

export function talkView(app, lang, scId) {
  const Lg = LANGS[lang], sc = Lg.scenarios.find(s => s.id === scId);
  if (!sc) return go('tutor');
  const lv = level(), beginner = lv === 'beginner', rate = beginner ? 0.75 : 0.95;
  const T = new ScenarioTutor(sc, lang, lv), dir = Lg.dir;
  const ttsOk = canSpeak(lang), asrOk = canListen(lang);
  app.innerHTML = `<div class="stack" style="max-width:720px;margin:0 auto">
    <div class="spread"><a class="back" href="#tutor">${icon('chev')} כל התרחישים</a><span class="pill acc">${beginner ? 'מתחיל' : 'מתקדם'}</span></div>
    <div><h2>${esc(sc.title)}</h2><p class="muted small">${esc(sc.desc)}</p></div>
    <div class="chat" data-chat></div>
    <div class="composer" data-comp>
      <div class="suggest" data-sug></div>
      <div class="row">
        ${asrOk ? `<button class="mic-sm" data-mic aria-label="דבר">${icon('mic')}</button>` : ''}
        <input type="text" data-in dir="${dir}" lang="${lang}" placeholder="${asrOk ? 'דבר או הקלד' : 'הקלד'} תשובה ב${Lg.name}…" autocomplete="off" autocorrect="off" spellcheck="false">
        <button class="icon-btn" data-send aria-label="שלח" style="width:48px;height:48px">${icon('send')}</button></div>
      <div class="row small"><button class="btn sm ghost" data-hint>${icon('bulb')} רמז</button><button class="btn sm ghost" data-skip>${icon('skip')} דלג</button><span class="muted" data-st></span></div>
    </div></div>`;
  const chat = app.querySelector('[data-chat]'), inp = app.querySelector('[data-in]'), st = app.querySelector('[data-st]');
  const add = m => {
    const el = document.createElement('div');
    if (m.role === 'tutor') {
      el.className = 'msg tutor';
      el.innerHTML = `${tgt(m.t, lang)}${prLine(pron(m.t, lang))}<div class="he" ${beginner ? '' : 'hidden'}>${esc(m.h)}</div>
        <div class="msg-tools">${ttsOk ? `<button data-a="say">${icon('sound')} השמע</button><button data-a="slow">${icon('turtle')} לאט</button>` : ''}${beginner ? '' : `<button data-a="tr">${icon('translate')} תרגום</button>`}</div>`;
      el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
        if (b.dataset.a === 'say') speak(m.t, lang, { rate });
        if (b.dataset.a === 'slow') speak(m.t, lang, { rate: 0.55 });
        if (b.dataset.a === 'tr') el.querySelector('.he').hidden = false;
      });
      if (ttsOk && autoplay()) setTimeout(() => speak(m.t, lang, { rate }), 200);
    } else if (m.role === 'user') { el.className = 'msg user'; el.innerHTML = tgt(m.t, lang); }
    else if (m.role === 'teach') { el.className = 'msg fb mid'; el.innerHTML = `<b>מילה חדשה:</b> ${tgt(m.t, lang)} = ${esc(m.h)}${prLine(pron(m.t, lang))}`; }
    else { el.className = `msg fb ${m.kind}`; el.textContent = m.text; if (m.kind !== 'mid') sfx(m.kind === 'ok'); }
    chat.appendChild(el);
    el.scrollIntoView({ behavior: 'smooth', block: 'end' });
  };
  const sug = () => {
    const box = app.querySelector('[data-sug]');
    box.innerHTML = beginner && !T.done ? T.suggestions().map(s => `<button lang="${lang}" dir="${dir}" data-raw="${esc(s)}">${esc(yx(s, lang))}</button>`).join('') : '';
    box.querySelectorAll('button').forEach(b => b.onclick = () => { inp.value = b.dataset.raw; inp.focus(); });
  };
  const finish = () => {
    const total = sc.turns.length, pct = Math.round(T.score.ok / total * 100);
    const ls = LS(lang); ls.convos++; ls.started = true; ls.convoDone = ls.convoDone || {}; ls.convoDone[sc.id] = Math.max(pct, ls.convoDone[sc.id] || 0);
    const xp = 8 + T.score.ok * 2; addXP(xp); bump('convos'); checkAchievements(); checkRewards(); if (pct >= 80) confetti();
    app.querySelector('[data-comp]').innerHTML = `<div class="card stack"><h3>השיחה הסתיימה · ${pct}% תשובות טובות · +${xp} XP</h3>
      ${T.learned.length ? `<div><span class="muted small">מילים חדשות מהשיחה:</span> ${T.learned.map(w => `${tgt(w.t, lang)} (${esc(w.h)})`).join(' · ')}</div>` : ''}
      <div class="row"><a class="btn" href="#tutor">לתרחיש אחר</a><button class="btn primary" data-again>שוב</button></div></div>`;
    app.querySelector('[data-again]').onclick = () => talkView(app, lang, scId);
  };
  const send = text => {
    text = (text || '').trim(); if (!text || T.done) return;
    add({ role: 'user', t: text }); inp.value = '';
    const r = T.reply(text); r.messages.forEach(add); sug();
    if (T.done) finish();
  };
  app.querySelector('[data-send]').onclick = () => send(inp.value);
  inp.onkeydown = e => { if (e.key === 'Enter') send(inp.value); };
  app.querySelector('[data-hint]').onclick = () => add({ role: 'fb', kind: 'mid', text: 'רמז: ' + T.hint() });
  app.querySelector('[data-skip]').onclick = () => { if (T.done) return; T.skip().messages.forEach(add); sug(); if (T.done) finish(); };
  const mic = app.querySelector('[data-mic]');
  if (mic) mic.onclick = async () => {
    stopSpeaking(); mic.classList.add('rec'); st.textContent = 'מקשיב…';
    try { const r = await listen(lang); st.textContent = ''; mic.classList.remove('rec'); send(r.transcript); }
    catch (e) { mic.classList.remove('rec'); st.textContent = e.message; }
  };
  T.start().forEach(add); sug();
}
