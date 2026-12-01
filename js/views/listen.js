// שיעור האזנה (כמו פודקאסט) וחזרת דיבור על משפטים
import { LANGS } from '../content.js';
import { icon, esc, yx, pron, prLine, toast, shuffle, sample } from '../ui.js';
import { speak, speakHe, canSpeak, canSpeakHe, stopSpeaking } from '../speech.js';
import { methodLesson, sayByKey, allSay } from '../method.js';
import { Player, gen } from '../exercises.js';
import { addXP, store, bump } from '../store.js';
import { checkRewards } from '../rewards.js';
import { go } from '../app.js';
import { resultScreen } from './learn.js';
import * as srs from '../srs.js';

export function listenView(app, lang, uid, li) {
  const m = methodLesson(lang, +uid, +li);
  if (!m) return go('learn');
  const Lg = LANGS[lang], heVoice = canSpeakHe(), tVoice = canSpeak(lang);
  // בניית רצף הצעדים
  const steps = [];
  const he = (text, extra = {}) => steps.push({ k: 'he', text, ...extra });
  he(`שיעור האזנה: ${m.title}. ${m.scene}`);
  he('קודם נקשיב לשיחה.');
  m.lines.forEach(x => { if (x.note) he(x.note); else { steps.push({ k: 't', text: x.t, h: x.h, who: x.who }); if (heVoice) he(x.h, { small: true }); } });
  he(`עכשיו תורך. אשאל איך אומרים משהו ב${Lg.name}. אמור אותו בקול, לפני שאתה שומע את התשובה.`);
  const drill = list => list.forEach(s => {
    he(`איך אומרים: ${s.h}?`, { prompt: s });
    steps.push({ k: 'wait', ms: 5000, s });
    steps.push({ k: 't', text: s.t, h: s.h, ans: true });
    steps.push({ k: 'pause', ms: 1500 });
    steps.push({ k: 't', text: s.t, h: s.h, ans: true, slow: true });
    steps.push({ k: 'pause', ms: 1200 });
  });
  drill(m.say);
  he('עוד סיבוב, בסדר אחר.');
  drill(shuffle(m.say));
  he('כל הכבוד! סיימת את שיעור ההאזנה. מחר כדאי לשמוע אותו שוב.');

  let i = 0, playing = false, timer = null, token = 0;
  app.innerHTML = `<div class="player listen-player">
    <div class="player-top"><a class="icon-btn" href="#unit-${lang}-${uid}" data-exit aria-label="יציאה">${icon('x')}</a><div class="bar"><i data-prog style="width:0"></i></div></div>
    <div><span class="pill acc">${icon('headphones')} שיעור האזנה</span><h1 style="margin-top:8px">${esc(m.title)}</h1>
    <p class="muted small">${heVoice ? 'אפשר לשים אוזניות ולהקשיב בהליכה או בנסיעה – בלי להסתכל על המסך.' : 'בטלפון הזה אין קול עברי, אז ההוראות בעברית יופיעו כאן על המסך – והמשפטים יושמעו בקול.'}${tVoice ? '' : ' (אין קול זמין לשפה זו בדפדפן – יוצג טקסט בלבד.)'}</p></div>
    <div class="card listen-stage" data-stage><div class="muted">לחץ ▶ כדי להתחיל</div></div>
    <div class="listen-ctrl"><button class="icon-btn" data-prev aria-label="אחורה">${icon('chev')}</button><button class="play-big" data-play aria-label="נגן">${icon('play')}</button><button class="icon-btn" data-skip aria-label="קדימה" style="transform:scaleX(-1)">${icon('chev')}</button></div>
  </div>`;
  const stage = app.querySelector('[data-stage]'), prog = app.querySelector('[data-prog]'), playBtn = app.querySelector('[data-play]');
  const alive = () => document.body.contains(stage);
  const show = st => {
    if (st.k === 'he') stage.innerHTML = st.prompt ? `<div class="muted">איך אומרים:</div><div class="say-he">«${esc(st.prompt.h)}»</div>` : `<div class="${st.small ? 'muted' : 'listen-he'}">${esc(st.text)}</div>`;
    else if (st.k === 'wait') stage.innerHTML = `<div class="muted">איך אומרים:</div><div class="say-he">«${esc(st.s.h)}»</div><div class="say-think"><span class="ring"></span><span>אמור בקול עכשיו…</span></div>`;
    else if (st.k === 't') stage.innerHTML = `${st.who ? `<div class="muted small">${esc(st.who)}</div>` : ''}<div class="big-word" dir="${Lg.dir}">${esc(yx(st.text, lang))}</div>${prLine(pron(st.text, lang))}<div class="muted">${esc(st.h)}</div>${st.slow ? '<div class="muted small">(שוב, לאט)</div>' : ''}`;
  };
  const step = () => {
    clearTimeout(timer);
    if (!alive()) { stopSpeaking(); return; }
    if (i >= steps.length) { finish(); return; }
    prog.style.width = `${(i / steps.length) * 100}%`;
    const st = steps[i], my = ++token;
    const after = (ms = 350) => { if (my !== token || !playing) return; timer = setTimeout(() => { i++; step(); }, ms); };
    if (st.k !== 'pause') show(st);
    if (st.k === 'he') { if (!(heVoice && speakHe(st.text, { onend: () => after(300) }))) after(Math.min(6000, 1200 + st.text.length * 60)); }
    else if (st.k === 't') { if (!(tVoice && speak(st.text, lang, { rate: st.slow ? 0.65 : undefined, onend: () => after(600) }))) after(2500); }
    else after(st.ms);
  };
  const setPlay = v => { playing = v; playBtn.innerHTML = icon(v ? 'pause' : 'play'); if (!v) { token++; clearTimeout(timer); stopSpeaking(); } };
  playBtn.onclick = () => { if (playing) setPlay(false); else { setPlay(true); step(); } };
  app.querySelector('[data-skip]').onclick = () => { stopSpeaking(); token++; i = Math.min(steps.length, i + 1); if (playing) step(); else if (steps[i]) show(steps[i]); };
  app.querySelector('[data-prev]').onclick = () => { stopSpeaking(); token++; i = Math.max(0, i - 1); while (i > 0 && steps[i].k === 'pause') i--; if (playing) step(); else show(steps[i]); };
  app.querySelector('[data-exit]').onclick = () => { setPlay(false); };
  let done = false;
  const finish = () => {
    if (done) return; done = true; setPlay(false); prog.style.width = '100%';
    addXP(8); bump('listens'); checkRewards();
    stage.innerHTML = `<div class="listen-he">כל הכבוד! סיימת את שיעור ההאזנה</div><div class="muted">+8 XP · כדאי לשמוע אותו שוב מחר</div>
      <div class="row" style="justify-content:center"><a class="btn" href="#unit-${lang}-${uid}">ליחידה</a><a class="btn primary" href="#lesson-${lang}-${uid}-${li}">לשיעור המלא</a></div>`;
  };
}

// ---------- חזרת דיבור: משפטים שלמדת, לפי חזרה מרווחת ----------
export const sayDue = lang => Object.keys(store.state.cards).filter(k => k.startsWith(`S|${lang}|`) && srs.isDue(store.state.cards[k])).map(sayByKey).filter(Boolean);
export const sayLearned = lang => Object.keys(store.state.cards).filter(k => k.startsWith(`S|${lang}|`)).map(sayByKey).filter(Boolean);

export function sayDrillView(app) {
  const lang = store.state.activeLang;
  let list = sayDue(lang), free = false;
  if (!list.length) { list = sample(sayLearned(lang), 8); free = true; }
  if (!list.length) {
    app.innerHTML = `<div class="player"><div class="result-hero"><span class="gi" style="font-size:44px">${icon('mic')}</span><h1>עוד אין משפטים לחזרה</h1>
      <p class="muted">משפטים נכנסים לחזרת הדיבור אחרי שלב "דבר" בשיעורים. עשה שיעור אחד ותחזור לכאן.</p></div>
      <div class="player-actions"><a class="btn primary block" href="#learn">לשיעורים</a></div></div>`;
    return;
  }
  list = shuffle(list).slice(0, 12);
  new Player(app, {
    lang, seq: list.map(s => gen.say(s)), retry: true,
    onExit: () => go('vocab'),
    onFinish: r => {
      const xp = 4 + r.correct; addXP(xp); bump('reviews', r.total); checkRewards();
      resultScreen(app, { title: free ? 'תרגול דיבור הושלם' : 'חזרת הדיבור הושלמה', ...r, xp, lang, again: '#saydrill', next: '#vocab', nextLabel: 'סיום' });
    }
  });
  if (free) toast('אין משפטים שמחכים לחזרה – זה תרגול חופשי', 2200);
}
