// מנוע התרגילים: יצירת תרגילים מתוך יחידות ונגן שמריץ רצף תרגילים עם משוב מיידי
import { LANGS, wordByKey } from './content.js';
import { icon, esc, tgt, yx, sfx, pron, prLine, autoplay, shuffle, sample, pick, toast } from './ui.js';
import { speak, canSpeak, canListen, listen, listenReason, canRecord, recordClip, isStandaloneIOS, asrBlocked, setAsrBlocked } from './speech.js';
import { judgeTyped, variants, similarity, normalize, tokens, missingWords } from './text.js';
import * as srs from './srs.js';
import { store, recordAnswer, setMax } from './store.js';

const KIND = {
  intro: 'מילה חדשה', mc_t2h: 'מה הפירוש?', mc_h2t: 'בחר את התרגום', listen: 'תרגול האזנה', match: 'התאמת זוגות',
  fill: 'השלמת משפט', type: 'תרגום מעברית', build: 'בניית משפט', sent: 'תרגום לעברית', speak: 'תרגול הגייה',
  dialogue: 'שלב 1 · שמע', comp: 'שלב 1 · הבנת השיחה', pattern: 'שלב 2 · הבן', say: 'שלב 5 · דבר'
};
const S_HOW = () => store.state.profile.hideHow !== true;
const HOW = {
  intro: 'קרא את המילה, לחץ על הרמקול כדי לשמוע, ועבור הלאה כשאתה מוכן.', mc_t2h: 'בחר את התרגום הנכון לעברית.', mc_h2t: 'בחר איך אומרים את זה בשפה החדשה.',
  listen: 'לחץ על הרמקול, הקשב, ובחר את המילה ששמעת.', match: 'לחץ על מילה, ואחר כך על התרגום שלה.', fill: 'בחר את המילה שחסרה במשפט.',
  type: 'כתוב את המילה במקלדת ולחץ "בדוק". לא בטוח? יש כפתור רמז.', build: 'לחץ על המילים לפי הסדר הנכון כדי לבנות את המשפט.', sent: 'קרא את המשפט ובחר מה הוא אומר בעברית.',
  speak: 'לחץ על המיקרופון ואמור את המילה בקול.',
  dialogue: 'הקשב לשיחה. לחץ על ▶ כדי לשמוע הכול, או על שורה אחת. לחץ על מילה כדי לראות מה פירושה. נסה להבין לפני שאתה מציג את התרגום.',
  comp: 'מה פירוש השורה הזו מהשיחה?',
  pattern: 'זה הכלל של השיעור. קרא, שמע את הדוגמאות – ועוד מעט תשתמש בו כדי לדבר.',
  say: 'אמור את המשפט בקול – לפני שאתה רואה את התשובה. ואז בדוק את עצמך. זה התרגיל הכי חשוב בשיטה.'
};
const sp = lang => (LANGS[lang].dir === 'rtl' ? 'rtl' : 'ltr');

// ---------- מחוללים ----------
// משמעות בסיסית (בלי הסוגריים) – כדי לא להציג שתי תשובות שנכונות באותה מידה
const meaning = h => normalize(String(h || '').replace(/\(.*?\)/g, ''), 'he');
const distract = (w, pool, field, n = 3) => {
  const seen = new Set([normalize(w[field])]), seenM = new Set([meaning(w.h)]);
  const out = [];
  for (const x of shuffle(pool)) {
    const k = normalize(x[field]), m = meaning(x.h);
    if (!seen.has(k) && !seenM.has(m) && normalize(x.t) !== normalize(w.t)) { seen.add(k); seenM.add(m); out.push(x); }
    if (out.length >= n) break;
  }
  if (out.length < n && pool !== LANGS[w.lang].allWords) return [...out, ...distract({ ...w, h: w.h }, LANGS[w.lang].allWords.filter(x => !out.includes(x)), field, n - out.length).filter(x => !out.includes(x))];
  return out;
};
// מציאת הצורה של המילה בתוך משפט (גם בהטיה: комната → комнаты)
function findForm(w) {
  const e = w.e || '';
  const exact = variants(w.t).map(x => x.replace(/[?!.]/g, '').trim()).find(x => x.length > 1 && !x.includes('...') && e.toLowerCase().includes(x.toLowerCase()));
  if (exact) { const i = e.toLowerCase().indexOf(exact.toLowerCase()); return { form: e.slice(i, i + exact.length), i, inflected: false }; }
  if (w.lang === 'en' || /\s/.test(w.t.trim())) return null;
  const stem = normalize(variants(w.t)[0], w.lang); if (stem.length < 4) return null;
  const pre = stem.slice(0, Math.max(3, Math.min(stem.length - 2, 5)));
  const m = [...e.matchAll(/[\p{L}'-]+/gu)].find(t => normalize(t[0], w.lang).startsWith(pre));
  return m ? { form: m[0], i: m.index, inflected: true } : null;
}
export const gen = {
  intro: w => ({ type: 'intro', w }),
  mc_t2h: (w, pool) => ({ type: 'mc_t2h', w, opts: shuffle([w, ...distract(w, pool, 'h')]) }),
  mc_h2t: (w, pool) => ({ type: 'mc_h2t', w, opts: shuffle([w, ...distract(w, pool, 't')]) }),
  listen: (w, pool) => canSpeak(w.lang) ? { type: 'listen', w, opts: shuffle([w, ...distract(w, pool, 't')]) } : gen.mc_t2h(w, pool),
  match: ws => ({ type: 'match', ws: ws.slice(0, 5) }),
  fill: (w, pool) => {
    if (!w.e) return null;
    const f = findForm(w); if (!f) return null;
    const before = w.e.slice(0, f.i), after = w.e.slice(f.i + f.form.length);
    const others = distract(w, pool.filter(x => !x.t.includes('...') && !x.t.includes('?')), 't').map(x => variants(x.t)[0]).filter(x => normalize(x) !== normalize(f.form));
    return { type: 'fill', w, before, after, answer: f.form, inflected: f.inflected, opts: shuffle([f.form, ...others]) };
  },
  type: w => (w.t.includes('...') ? null : { type: 'type', w }),
  build: (s, sentences) => {
    const tk = tokens(s.t);
    if (tk.length < 2 || tk.length > 10) return null;
    const extra = sample(sentences.filter(x => x !== s).flatMap(x => tokens(x.t)).filter(x => !tk.map(t => t.toLowerCase()).includes(x.toLowerCase())), 2);
    return { type: 'build', s, tiles: shuffle([...tk, ...extra]) };
  },
  sent: (s, sentences) => {
    const others = sample(sentences.filter(x => x.h !== s.h), 2);
    if (others.length < 2) return null;
    return { type: 'sent', s, opts: shuffle([s, ...others]) };
  },
  speak: (itemOrSent, lang) => ({ type: 'speak', x: itemOrSent, lang }),
  dialogue: m => ({ type: 'dialogue', d: { title: m.title, scene: m.scene, lines: m.lines } }),
  comp: (line, lines) => { const g = gen.sent(line, lines.filter(x => x.t && x.h)); return g && { ...g, type: 'comp' }; },
  pattern: p => ({ type: 'pattern', p }),
  say: s => ({ type: 'say', s, key: s.key })
};

// ---------- שיעור בשיטה: שמע ← הבן ← מילים ← בנה ← דבר ----------
export function buildMethodLesson(lang, unit, li, m) {
  const words = unit.lessons[li], pool = unit.words.length >= 6 ? unit.words : LANGS[lang].allWords;
  const seq = [gen.dialogue(m)];
  const lines = m.lines.filter(x => x.t);
  shuffle(lines.filter(x => tokens(x.t).length >= 2)).slice(0, 2).forEach(l => { const c = gen.comp(l, lines); if (c) seq.push(c); });
  seq.push(gen.pattern(m.pattern));
  for (let i = 0; i < words.length; i += 2) {
    const a = words[i], b = words[i + 1];
    seq.push(gen.intro(a)); if (b) seq.push(gen.intro(b));
    seq.push(gen.mc_t2h(a, pool)); if (b) seq.push(gen.mc_h2t(b, pool));
  }
  const W = shuffle(words);
  seq.push(gen.match(W), gen.listen(W[0], pool));
  shuffle(m.say).map(s => gen.build(s, m.say)).filter(Boolean).slice(0, 2).forEach(b => seq.push(b));
  m.say.forEach(s => seq.push(gen.say(s)));
  const quiz = [gen.mc_t2h(W[1 % W.length], pool), gen.mc_h2t(W[2 % W.length], pool), gen.say(pick(m.say))].map(x => ({ ...x, quiz: true }));
  seq.push(...quiz);
  return seq.filter(Boolean);
}
// עטיפת קטעים בכתב לטיני/קירילי בתוך טקסט עברי, כדי שהכיוון לא יתבלגן
export const bidi = txt => String(txt || '').split(/([A-Za-zА-яЁё][A-Za-zА-яЁё0-9'’\-\s,.?!…—]*[A-Za-zА-яЁё0-9.?!…])/).map((part, n) => (n % 2 ? `<bdi dir="ltr" class="fx">${esc(part)}</bdi>` : esc(part))).join('');
// מילון מהיר: מילה בודדת ← פירוש (ללחיצה על מילה בדיאלוג)
const dictCache = {};
function lookup(lang, token) {
  if (!dictCache[lang]) {
    const d = dictCache[lang] = new Map();
    const words = LANGS[lang].allWords;
    for (const w of words) for (const v of variants(w.t)) { const k = normalize(v.replace(/[?!.,]/g, ''), lang); if (k && !d.has(k)) d.set(k, w); }
    // מילה שהיא חלק מביטוי (доброе ← доброе утро)
    for (const w of words) for (const v of variants(w.t)) for (const part of v.split(/\s+/)) { const k = normalize(part.replace(/[?!.,]/g, ''), lang); if (k.length > 1 && !d.has(k)) d.set(k, { ...w, part: part.replace(/[?!.,]/g, '') }); }
  }
  return dictCache[lang].get(normalize(token.replace(/[?!.,—«»"]/g, ''), lang));
}

// בניית שיעור
export function buildLesson(lang, unit, li) {
  const words = unit.lessons[li], pool = unit.words.length >= 6 ? unit.words : LANGS[lang].allWords;
  const seq = [];
  for (let i = 0; i < words.length; i += 2) {
    const a = words[i], b = words[i + 1];
    seq.push(gen.intro(a)); if (b) seq.push(gen.intro(b));
    seq.push(gen.mc_t2h(a, pool)); if (b) seq.push(gen.mc_h2t(b, pool));
  }
  const W = shuffle(words);
  seq.push(gen.listen(W[0], pool), gen.match(W), gen.listen(W[1 % W.length], pool));
  const fills = W.map(w => gen.fill(w, pool)).filter(Boolean).slice(0, 2); seq.push(...fills);
  const types = W.map(gen.type).filter(Boolean).slice(0, 2); seq.push(...types);
  const sents = unit.sentences;
  const rel = sents.filter(s => words.some(w => variants(w.t).some(v => s.t.toLowerCase().includes(v.toLowerCase().replace(/[?!.]/g, '').trim()))));
  const s1 = pick(rel.length ? rel : sents), s2 = pick(sents.filter(s => s !== s1)) || s1;
  const b = gen.build(s1, sents); if (b) seq.push(b);
  const st = gen.sent(s2, sents); if (st) seq.push(st);
  seq.push(gen.speak(pick(words), lang));
  // מבחן קצר בסיום
  const quiz = sample(words, 3).map((w, i) => ({ ...(i === 1 ? gen.mc_h2t(w, pool) : i === 2 ? (gen.type(w) || gen.mc_t2h(w, pool)) : gen.mc_t2h(w, pool)), quiz: true }));
  seq.push(...quiz);
  return seq.filter(Boolean);
}
export function buildUnitTest(lang, unit) {
  const pool = unit.words, W = shuffle(pool), s = unit.sentences, seq = [];
  W.slice(0, 4).forEach(w => seq.push(gen.mc_t2h(w, pool)));
  W.slice(4, 7).forEach(w => seq.push(gen.mc_h2t(w, pool)));
  W.slice(7, 9).forEach(w => seq.push(gen.listen(w, pool)));
  W.slice(9, 20).map(w => gen.fill(w, pool)).filter(Boolean).slice(0, 2).forEach(x => seq.push(x));
  W.slice(12, 24).map(gen.type).filter(Boolean).slice(0, 2).forEach(x => seq.push(x));
  shuffle(s).slice(0, 2).map(x => gen.build(x, s)).filter(Boolean).forEach(x => seq.push(x));
  const st = gen.sent(pick(s), s); if (st) seq.push(st);
  return seq.map(x => ({ ...x, quiz: true }));
}

// ---------- נגן ----------
const keyOf = ex => ex.w?.key || ex.key;
const RU_KBD = ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбюё'];

export class Player {
  constructor(el, { lang, seq, onExit, onFinish, retry = true, label, saveKey = null, resume = null }) {
    Object.assign(this, { el, lang, seq: [...seq], onExit, onFinish, retry, label, saveKey });
    this.i = 0; this.results = []; this.mistakes = []; this.retried = new Set();
    if (resume) { // המשך שיעור שנעצר באמצע
      this.seq = resume.seq.map(deser); this.i = resume.i; this.results = resume.results;
      this.seq.forEach((x, n) => { if (resume.retried.includes(n)) this.retried.add(x); });
      this.mistakes = resume.mistakes.map(k => ({ w: wordByKey(k) })).filter(m => m.w);
    }
    this.graded = seq.filter(x => !['intro', 'dialogue', 'pattern'].includes(x.type)).length;
    this.started = Date.now();
    this.render();
  }
  get dir() { return sp(this.lang); }
  render() {
    const ex = this.seq[this.i];
    if (!ex) return this.finish();
    this.persist();
    this.locked = false;
    const done = Math.min(this.i, this.seq.length);
    this.el.innerHTML = `<div class="player">
      <div class="player-top"><button class="icon-btn" data-exit aria-label="יציאה">${icon('x')}</button>
      <div class="bar"><i style="width:${(done / this.seq.length) * 100}%"></i></div></div>
      <div class="ex-kind">${ex.quiz ? 'מבחן · ' : ''}${KIND[ex.type]}</div>
      ${S_HOW() ? `<div class="ex-how">${HOW[ex.type] || ''}</div>` : ''}
      <div data-body class="stack"></div>
      <div data-fb></div>
      <div class="player-actions" data-actions></div></div>`;
    this.el.querySelector('[data-exit]').onclick = () => this.onExit && this.onExit();
    this.body = this.el.querySelector('[data-body]');
    this.fb = this.el.querySelector('[data-fb]');
    this.actions = this.el.querySelector('[data-actions]');
    this['r_' + ex.type](ex);
    this.showCombo();
    window.scrollTo({ top: 0 });
  }
  speakBtn(item, big = false) {
    const can = canSpeak(this.lang);
    return `<button class="speak-btn ${big ? 'lg' : ''}" data-say ${can ? '' : 'disabled title="אין קול זמין לשפה זו"'} aria-label="השמע">${icon('sound')}</button>`;
  }
  bindSay(item, root = this.el) {
    root.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); speak(item, this.lang, { btn: b }); });
  }
  setActions(html, bind) { this.actions.innerHTML = html; bind && bind(this.actions); }

  // תשובה: ok, הסבר, האם להמשיך
  answer(ex, ok, { right, explain = '', q } = {}) {
    if (this.locked) return; this.locked = true;
    const k = keyOf(ex);
    if (k) srs.review(k, q ?? (ok ? 4 : 1));
    recordAnswer(ok); sfx(ok);
    if (!['intro', 'dialogue', 'pattern'].includes(ex.type)) { this.combo = ok ? (this.combo || 0) + 1 : 0; this.maxCombo = Math.max(this.maxCombo || 0, this.combo); setMax('combo', this.combo); this.showCombo(); }
    if (!this.retried.has(ex)) this.results.push(ok);
    if (!ok) {
      this.mistakes.push(ex);
      if (this.retry && !this.retried.has(ex) && ex.type !== 'speak') { const copy = { ...ex }; this.retried.add(copy); this.seq.push(copy); }
    }
    const praise = pick(['מצוין!', 'נכון!', 'יפה מאוד!', 'כל הכבוד!', 'בדיוק!']);
    this.fb.innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><h3>${ok ? praise : 'לא בדיוק'}</h3>
      ${!ok && right ? `<div><span class="muted">התשובה הנכונה:</span> ${right}</div>` : ''}
      ${explain ? `<div class="small">${explain}</div>` : ''}</div>`;
    this.setActions(`<button class="btn ${ok ? 'ok' : 'bad'} block" data-next>המשך</button>`, a => {
      const b = a.querySelector('[data-next]'); b.onclick = () => this.next(); b.focus({ preventScroll: true });
    });
    this.fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    // השמעה אוטומטית של התשובה הנכונה
    if (ex.w && canSpeak(this.lang) && autoplay()) speak(ex.w, this.lang);
  }
  next() { this.i++; this.render(); }
  showCombo() {
    const top = this.el.querySelector('.player-top'); if (!top) return;
    let c = top.querySelector('.combo'); if (!c) { c = document.createElement('span'); c.className = 'combo'; top.appendChild(c); }
    c.innerHTML = this.combo >= 3 ? `${icon('flame')}${this.combo}` : ''; c.hidden = this.combo < 3;
    if (this.combo >= 3 && this.combo % 5 === 0) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
  }
  wordExplain(w) {
    let s = `${tgt(w.t, this.lang)} = ${esc(w.h)}`;
    if (w.p && store.state.profile.showPron) s += ` <span class="muted">(<bdi>${esc(w.p)}</bdi>)</span>`;
    if (w.n) s += `<br>הערה: ${esc(w.n)}`;
    if (w.alts?.length) s += `<br>אפשר גם: ${w.alts.map(a => tgt(a, this.lang)).join(' · ')}`;
    return s;
  }

  // ---------- סוגי תרגילים ----------
  r_intro(ex) {
    const w = ex.w, showP = store.state.profile.showPron;
    this.body.innerHTML = `<div class="card word-card">
      ${this.speakBtn(w, true)}
      <div class="big-word">${tgt(w.t, this.lang)}</div>
      ${showP && w.p ? `<div class="pron"><bdi>${esc(w.p)}</bdi></div>` : ''}
      <div class="mean">${esc(w.h)}</div>
      ${w.n ? `<div class="note info small">הערה: ${esc(w.n)}</div>` : ''}
      ${w.alts?.length ? `<div class="small muted">אפשר גם: ${w.alts.map(a => tgt(a, this.lang)).join(' · ')}</div>` : ''}
      ${w.e ? `<div class="example"><div style="flex:1"><span class="tgt" dir="${this.dir}">${esc(yx(w.e, this.lang))}</span>${prLine(pron(w.e, this.lang))}<span class="muted small">${esc(w.eh)}</span></div><button class="speak-btn" data-say-ex ${canSpeak(this.lang) ? '' : 'disabled'} aria-label="השמע משפט">${icon('sound')}</button></div>` : ''}
    </div>`;
    this.bindSay(w);
    const exb = this.body.querySelector('[data-say-ex]');
    if (exb) exb.onclick = () => speak(w.e, this.lang, { btn: exb });
    if (canSpeak(this.lang) && autoplay()) setTimeout(() => speak(w, this.lang), 250);
    srs.ensure(w.key);
    this.setActions(`<button class="btn primary block" data-next>הבנתי, המשך</button>`, a => a.querySelector('[data-next]').onclick = () => this.next());
  }
  mc(ex, prompt, optText, isRight, rightText, explainWrong) {
    const texts = ex.opts.map(optText), two = ex.opts.length === 4 && texts.every(t => t.replace(/<[^>]+>/g, '').length <= 14);
    this.body.innerHTML = prompt + `<div class="options ${two ? 'two' : ''}">${texts.map((t, i) => `<button class="opt" data-i="${i}">${t}</button>`).join('')}</div>`;
    this.body.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (this.locked) return;
      const o = ex.opts[+b.dataset.i], ok = isRight(o);
      this.body.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (isRight(ex.opts[+x.dataset.i])) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      this.answer(ex, ok, { right: rightText, explain: ok ? this.wordExplain(ex.w) : explainWrong(o) });
    });
    this.setActions('');
  }
  r_mc_t2h(ex) {
    const w = ex.w;
    this.mc(ex, `<div class="card word-card"><div class="row" style="justify-content:center">${this.speakBtn(w)}<div class="big-word">${tgt(w.t, this.lang)}</div></div>${prLine(pron(w, this.lang))}<div class="muted">מה פירוש המילה?</div></div>`,
      o => esc(o.h), o => o === w, esc(w.h), o => `בחרת «${esc(o.h)}» – זה התרגום של ${tgt(o.t, this.lang)}.<br>${this.wordExplain(w)}`);
    this.bindSay(w);
  }
  r_mc_h2t(ex) {
    const w = ex.w;
    this.mc(ex, `<div class="ex-prompt">איך אומרים «${esc(w.h)}»?</div>`, o => tgt(o.t, this.lang) + prLine(pron(o, this.lang)), o => o === w, tgt(w.t, this.lang),
      o => `${tgt(o.t, this.lang)} פירושו «${esc(o.h)}».<br>${this.wordExplain(w)}`);
  }
  r_listen(ex) {
    const w = ex.w;
    this.mc(ex, `<div class="card word-card">${this.speakBtn(w, true)}<div class="muted">לחץ על הרמקול, הקשב ובחר את המילה ששמעת</div><button class="btn sm ghost" data-slow>${icon('turtle')} לאט</button></div>`,
      o => tgt(o.t, this.lang) + prLine(pron(o, this.lang)), o => o === w, tgt(w.t, this.lang), o => `שמעת ${tgt(w.t, this.lang)} (${esc(w.h)}), ולא ${tgt(o.t, this.lang)} (${esc(o.h)}).`);
    this.bindSay(w);
    this.body.querySelector('[data-slow]').onclick = e => speak(w, this.lang, { rate: 0.55 });
    if (autoplay()) setTimeout(() => speak(w, this.lang), 300);
  }
  r_match(ex) {
    const left = shuffle(ex.ws), right = shuffle(ex.ws);
    this.body.innerHTML = `<div class="ex-prompt">התאם כל מילה לתרגום שלה</div><div class="match">
      <div class="options">${left.map(w => `<button class="opt" data-k="${w.key}" data-side="t">${tgt(w.t, this.lang)}${prLine(pron(w, this.lang))}</button>`).join('')}</div>
      <div class="options">${right.map(w => `<button class="opt" data-k="${w.key}" data-side="h">${esc(w.h)}</button>`).join('')}</div></div>`;
    let sel = null, left_n = ex.ws.length, errors = 0;
    this.body.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (b.classList.contains('gone')) return;
      if (b.dataset.side === 't' && autoplay()) { const w = ex.ws.find(x => x.key === b.dataset.k); if (canSpeak(this.lang)) speak(w, this.lang); }
      if (!sel || sel.dataset.side === b.dataset.side) { this.body.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); return; }
      if (sel.dataset.k === b.dataset.k) {
        [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('right'); setTimeout(() => x.classList.add('gone'), 250); });
        srs.review(b.dataset.k, 4); if (left_n > 1) sfx(true);
        if (--left_n === 0) this.answer(ex, errors <= 1, { explain: errors ? `היו ${errors} טעויות בהתאמה.` : 'כל הזוגות הותאמו בלי טעויות.' });
      } else {
        errors++; sfx(false); const a = sel; a.classList.add('wrong'); b.classList.add('wrong');
        setTimeout(() => { a.classList.remove('wrong', 'sel'); b.classList.remove('wrong'); }, 450);
        const w = ex.ws.find(x => x.key === a.dataset.k); toast(`${w.t} = ${w.h}`);
      }
      sel = null;
    });
    this.setActions('');
  }
  r_fill(ex) {
    const w = ex.w;
    this.mc(ex, `<div class="ex-prompt">השלם את המשפט</div>${ex.inflected ? `<div class="muted small">רמז: המילה החסרה היא ${tgt(w.t, this.lang)} – כאן היא מופיעה בצורה אחרת (הטיה)</div>` : ''}<div class="card"><div class="tgt" dir="${this.dir}" style="font-size:21px">${esc(yx(ex.before, this.lang))}<span style="border-bottom:3px solid var(--accent);padding:0 26px">&nbsp;</span>${esc(yx(ex.after, this.lang))}</div>${prLine(pron(ex.before + '…' + ex.after, this.lang))}<div class="muted small" style="margin-top:6px">${esc(w.eh)}</div></div>`,
      o => tgt(o, this.lang) + prLine(pron(o, this.lang)), o => o === ex.answer, tgt(w.e, this.lang), o => `המשפט המלא: ${tgt(w.e, this.lang)} – ${esc(w.eh)}.<br>${this.wordExplain(w)}${ex.inflected ? `<br>במשפט הזה המילה מופיעה בצורה: ${tgt(ex.answer, this.lang)}` : ''}`);
  }
  r_type(ex) {
    const w = ex.w, kbd = this.lang === 'ru';
    this.body.innerHTML = `<div class="ex-prompt">כתוב ב${LANGS[this.lang].name}: «${esc(w.h)}»</div>
      <input type="text" data-in dir="${this.dir}" lang="${this.lang}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="הקלד כאן…">
      ${kbd ? `<details><summary class="muted small" style="cursor:pointer;padding:6px 0">${icon('keyboard', 'small')} מקלדת קירילית</summary><div class="kbd" style="margin-top:8px">${RU_KBD.map(r => [...r].map(c => `<button type="button" data-c="${c}">${c}</button>`).join('')).join('')}<button type="button" data-c=" " style="min-width:120px">רווח</button><button type="button" data-bs>⌫</button></div></details>` : ''}
      ${store.state.profile.showPron && w.p ? `<button class="btn sm ghost" data-hint style="align-self:flex-start">${icon('bulb')} רמז</button>` : ''}`;
    const inp = this.body.querySelector('[data-in]');
    setTimeout(() => inp.focus(), 50);
    this.body.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { inp.value += b.dataset.c; inp.focus(); });
    const bs = this.body.querySelector('[data-bs]'); if (bs) bs.onclick = () => { inp.value = inp.value.slice(0, -1); inp.focus(); };
    const hint = this.body.querySelector('[data-hint]'); if (hint) hint.onclick = () => { hint.outerHTML = `<div class="muted">הגייה: <bdi>${esc(w.p)}</bdi> · אות ראשונה: ${tgt(w.t[0], this.lang)}</div>`; };
    const check = () => {
      if (!inp.value.trim()) return;
      const j = judgeTyped(inp.value, w.t, this.lang); inp.disabled = true; inp.classList.add(j === 'wrong' ? 'in-bad' : 'in-ok');
      const alt = j === 'wrong' && (w.alts || []).find(a => judgeTyped(inp.value, a, this.lang) !== 'wrong');
      if (alt) { inp.classList.remove('in-bad'); inp.classList.add('in-ok'); return this.answer(ex, true, { q: 4, explain: `נכון! ${tgt(alt, this.lang)} היא תשובה טובה. בשיעור למדנו גם: ${this.wordExplain(w)}` }); }
      if (j === 'wrong') {
        const base = h => normalize(String(h).replace(/\(.*?\)/g, ''), 'he');
        const syn = LANGS[this.lang].allWords.find(x => x !== w && base(x.h) === base(w.h) && judgeTyped(inp.value, x.t, this.lang) !== 'wrong');
        if (syn) { inp.classList.remove('in-bad'); inp.classList.add('in-ok'); return this.answer(ex, true, { q: 3, explain: `גם ${tgt(syn.t, this.lang)} פירושו «${esc(syn.h)}» – נכון! בשיעור הזה למדנו: ${tgt(w.t, this.lang)}${w.n ? ' (' + esc(w.n) + ')' : ''}` }); }
      }
      if (j === 'close') this.answer(ex, true, { q: 3, explain: `כמעט מושלם! שים לב לכתיב המדויק: ${tgt(w.t, this.lang)}` });
      else this.answer(ex, j === 'exact', { right: tgt(w.t, this.lang), explain: j === 'exact' ? this.wordExplain(w) : `כתבת: ${tgt(inp.value, this.lang)}.<br>${this.wordExplain(w)}` });
    };
    inp.onkeydown = e => { if (e.key === 'Enter') check(); };
    this.setActions(`<button class="btn ghost" data-skip>לא יודע</button><button class="btn primary" data-check>בדוק</button>`, a => {
      a.querySelector('[data-check]').onclick = check;
      a.querySelector('[data-skip]').onclick = () => { inp.disabled = true; this.answer(ex, false, { right: tgt(w.t, this.lang), explain: this.wordExplain(w) }); };
    });
  }
  r_build(ex) {
    const s = ex.s, chosen = [];
    this.body.innerHTML = `<div class="ex-prompt">תרגם: «${esc(s.h)}»</div>
      ${s.l ? `<div class="note info small">מילולית: «${esc(s.l)}»</div>` : ''}
      <div class="tiles answer" data-ans dir="${this.dir}"></div>
      <div class="tiles" data-bank dir="${this.dir}">${ex.tiles.map((t, i) => `<button class="tile-w" data-i="${i}" lang="${this.lang}">${esc(yx(t, this.lang))}${prLine(pron(t, this.lang))}</button>`).join('')}</div>`;
    const ans = this.body.querySelector('[data-ans]'), bank = this.body.querySelector('[data-bank]');
    const draw = () => { ans.innerHTML = chosen.map((i, n) => `<button class="tile-w" data-n="${n}" lang="${this.lang}">${esc(yx(ex.tiles[i], this.lang))}${prLine(pron(ex.tiles[i], this.lang))}</button>`).join(''); bank.querySelectorAll('.tile-w').forEach(b => b.classList.toggle('used', chosen.includes(+b.dataset.i))); ans.querySelectorAll('.tile-w').forEach(b => b.onclick = () => { if (this.locked) return; chosen.splice(+b.dataset.n, 1); draw(); }); };
    bank.querySelectorAll('.tile-w').forEach(b => b.onclick = () => { if (this.locked || chosen.includes(+b.dataset.i)) return; chosen.push(+b.dataset.i); draw(); });
    this.setActions(`<button class="btn ghost" data-skip>לא יודע</button><button class="btn primary" data-check>בדוק</button>`, a => {
      a.querySelector('[data-check]').onclick = () => {
        if (!chosen.length) return;
        const said = chosen.map(i => ex.tiles[i]).join(' ');
        const ok = normalize(said, this.lang) === normalize(s.t, this.lang); ans.classList.add(ok ? 'ok' : 'bad');
        const miss = missingWords(said, s.t, this.lang);
        this.answer(ex, ok, { right: tgt(s.t, this.lang), explain: ok ? `${tgt(s.t, this.lang)} – ${esc(s.h)}${s.l ? ` (מילולית: ${esc(s.l)})` : ''}` : `בנית: ${tgt(said, this.lang)}.${miss.length ? ` חסר או לא במקום: ${miss.map(m => tgt(m, this.lang)).join(', ')}.` : ' סדר המילים שונה.'}` });
        if (canSpeak(this.lang) && autoplay()) speak(s.t, this.lang);
      };
      a.querySelector('[data-skip]').onclick = () => this.answer(ex, false, { right: tgt(s.t, this.lang), explain: esc(s.h) + (s.l ? ` (מילולית: ${esc(s.l)})` : '') });
    });
  }
  r_sent(ex) {
    const s = ex.s, can = canSpeak(this.lang);
    this.body.innerHTML = `<div class="ex-prompt">מה פירוש המשפט?</div><div class="card row" style="flex-wrap:nowrap">${can ? `<button class="speak-btn" data-ss>${icon('sound')}</button>` : ''}<div class="tgt" dir="${this.dir}" style="font-size:21px">${esc(yx(s.t, this.lang))}${prLine(pron(s.t, this.lang))}</div></div>
      <div class="options">${ex.opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.h)}</button>`).join('')}</div>`;
    const ss = this.body.querySelector('[data-ss]'); if (ss) { ss.onclick = () => speak(s.t, this.lang, { btn: ss }); if (autoplay()) setTimeout(() => speak(s.t, this.lang), 300); }
    this.body.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (this.locked) return;
      const o = ex.opts[+b.dataset.i], ok = o.t === s.t;
      this.body.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (ex.opts[+x.dataset.i].t === s.t) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      this.answer(ex, ok, { right: esc(s.h), explain: ok ? (s.l ? `מילולית: ${esc(s.l)}` : '') : `התרגום שבחרת שייך למשפט ${tgt(o.t, this.lang)}.` });
    });
    this.setActions('');
  }
  r_comp(ex) { this.r_sent(ex); this.body.querySelector('.ex-prompt').textContent = 'מה פירוש השורה מהשיחה?'; }

  // ---------- שלב 1: שמע – דיאלוג ----------
  r_dialogue(ex) {
    const d = ex.d, lang = this.lang, can = canSpeak(lang);
    const wordsHtml = t => t.split(/(\s+)/).map(tok => /\s/.test(tok) || !tok ? tok : `<span class="dw" data-w="${esc(tok)}">${esc(yx(tok, lang))}</span>`).join('');
    this.body.innerHTML = `<div class="dlg-head"><h2>${esc(d.title)}</h2>${d.scene ? `<p class="muted">${esc(d.scene)}</p>` : ''}</div>
      <div class="row">${can ? `<button class="btn primary sm" data-all>${icon('play')} השמע את כל השיחה</button>` : ''}<button class="btn sm" data-tr>${icon('eye')} הצג תרגום</button></div>
      <div class="dlg">${d.lines.map((x, i) => x.note ? `<div class="dlg-note">${esc(x.note)}</div>` : `<div class="bub s${x.side}" data-i="${i}">
        <div class="who">${esc(x.who)}</div>
        <div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:8px">${can ? `<button class="speak-btn sm" data-l="${i}" aria-label="השמע">${icon('sound')}</button>` : ''}<div style="flex:1"><div class="tgt" dir="${this.dir}">${wordsHtml(x.t)}</div>${prLine(pron(x.t, lang))}</div></div>
        <div class="tr" hidden>${esc(x.h)}</div></div>`).join('')}</div>`;
    const B = this.body;
    let showAll = false;
    B.querySelector('[data-tr]').onclick = e => { showAll = !showAll; B.querySelectorAll('.tr').forEach(t => t.hidden = !showAll); e.currentTarget.innerHTML = `${icon('eye')} ${showAll ? 'הסתר תרגום' : 'הצג תרגום'}`; };
    B.querySelectorAll('.bub').forEach(b => b.onclick = e => { if (e.target.closest('[data-w],[data-l]')) return; const t = b.querySelector('.tr'); t.hidden = !t.hidden; });
    B.querySelectorAll('[data-l]').forEach(b => b.onclick = e => { e.stopPropagation(); speak(d.lines[+b.dataset.l].t, lang, { btn: b }); });
    B.querySelectorAll('[data-w]').forEach(s => s.onclick = e => {
      e.stopPropagation();
      const w = lookup(lang, s.dataset.w);
      if (w) { toast(w.part ? `«${yx(w.part, lang)}» – חלק מהביטוי ${yx(w.t, lang)} = ${w.h}` : `${yx(w.t, lang)} = ${w.h}`, 2800); if (can) speak(w.part ? w.t : w, lang); }
      else { const t = s.closest('.bub').querySelector('.tr'); t.hidden = false; toast('המילה עוד לא נלמדה – הנה תרגום השורה', 2000); }
    });
    const all = B.querySelector('[data-all]');
    if (all) all.onclick = () => {
      const idx = d.lines.map((x, i) => (x.t ? i : -1)).filter(i => i >= 0);
      let n = 0;
      const playNext = () => {
        B.querySelectorAll('.bub.on').forEach(x => x.classList.remove('on'));
        if (n >= idx.length || !document.body.contains(B)) return;
        const i = idx[n++], el = B.querySelector(`.bub[data-i="${i}"]`); el?.classList.add('on');
        el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        speak(d.lines[i].t, lang, { onend: () => setTimeout(playNext, 450) });
      };
      playNext();
    };
    this.setActions(`<button class="btn primary block" data-next>הבנתי את השיחה, המשך</button>`, a => a.querySelector('[data-next]').onclick = () => this.next());
  }

  // ---------- שלב 2: הבן – תבנית ----------
  r_pattern(ex) {
    const p = ex.p, lang = this.lang, can = canSpeak(lang);
    this.body.innerHTML = `<div class="card pattern-card"><div class="pattern-tag">${icon('bulb')} איך זה עובד</div><h2>${bidi(p.title)}</h2><p>${bidi(p.body)}</p>
      <div class="pattern-ex">${p.ex.map((x, i) => `<div class="pex">${can ? `<button class="speak-btn sm" data-e="${i}" aria-label="השמע">${icon('sound')}</button>` : '<span></span>'}<div><div class="tgt" dir="${this.dir}">${esc(yx(x.t, lang))}</div>${prLine(pron(x.t, lang))}<div class="muted small">${esc(x.h)}</div></div></div>`).join('')}</div></div>`;
    this.body.querySelectorAll('[data-e]').forEach(b => b.onclick = () => speak(p.ex[+b.dataset.e].t, lang, { btn: b }));
    this.setActions(`<button class="btn primary block" data-next>הבנתי, בוא נתרגל</button>`, a => a.querySelector('[data-next]').onclick = () => this.next());
  }

  // ---------- שלב 5: דבר – "איך אומרים...?" ----------
  r_say(ex) {
    const s = ex.s, lang = this.lang, canT = canSpeak(lang), canL = canListen(lang);
    const all = [s.t, ...(s.alts || [])];
    this.body.innerHTML = `<div class="say-card card">
      <div class="muted">איך אומרים ב${LANGS[lang].name}:</div>
      <div class="say-he">«${esc(s.h)}»</div>
      <div class="say-think" data-think><span class="ring"></span><span>אמור את זה בקול עכשיו…</span></div>
      <div data-ans hidden class="say-ans">
        <div class="row" style="justify-content:center;flex-wrap:nowrap">${canT ? `<button class="speak-btn" data-ps aria-label="השמע">${icon('sound')}</button>` : ''}<div class="big-word" dir="${this.dir}">${esc(yx(s.t, lang))}</div></div>
        ${prLine(pron(s.t, lang))}
        ${s.alts?.length ? `<div class="muted small">אפשר גם: ${s.alts.map(a => tgt(a, lang)).join(' · ')}</div>` : ''}
      </div>
      <div class="muted small" data-st></div></div>`;
    const ans = this.body.querySelector('[data-ans]'), think = this.body.querySelector('[data-think]'), st = this.body.querySelector('[data-st]');
    const ps = this.body.querySelector('[data-ps]'); if (ps) ps.onclick = () => speak(s.t, lang, { btn: ps });
    const reveal = () => {
      ans.hidden = false; think.hidden = true;
      if (canT) speak(s.t, lang, { btn: ps });
      this.setActions(`<button class="btn" data-no>טעיתי / לא ידעתי</button><button class="btn ok" data-yes>אמרתי נכון</button>`, a => {
        a.querySelector('[data-yes]').onclick = () => this.answer(ex, true, { q: 4, explain: `${tgt(s.t, lang)} – ${esc(s.h)}` });
        a.querySelector('[data-no]').onclick = () => this.answer(ex, false, { q: 1, right: tgt(s.t, lang), explain: 'המשפט יחזור בסוף השיעור, ובחזרת הדיבור בימים הקרובים. הקשב וחזור עליו בקול.' });
      });
    };
    this.setActions(`${canL ? `<button class="btn" data-mic>${icon('mic')} אמור ואבדוק</button>` : ''}<button class="btn primary" data-show>הצג תשובה</button>`, a => {
      a.querySelector('[data-show]').onclick = reveal;
      const mic = a.querySelector('[data-mic]');
      if (mic) mic.onclick = async () => {
        mic.classList.add('rec'); st.textContent = 'מקשיב… דבר עכשיו';
        try {
          const r = await listen(lang); mic.classList.remove('rec');
          const best = Math.max(...r.alternatives.map(x => Math.max(...all.flatMap(v => variants(v)).map(v => similarity(x, v, lang)))));
          const pct = Math.round(best * 100);
          if (best >= 0.75) { ans.hidden = false; think.hidden = true; this.answer(ex, true, { q: 5, explain: `זוהה: ${tgt(r.transcript, lang)} · התאמה ${pct}%` }); if (canT) speak(s.t, lang); }
          else { st.innerHTML = `זוהה: ${tgt(r.transcript, lang)} (התאמה ${pct}%). נסה שוב, או לחץ "הצג תשובה".`; }
        } catch (e) { mic.classList.remove('rec'); st.textContent = e.message; }
      };
    });
  }

  r_speak(ex) {
    const x = ex.x, lang = this.lang, text = x.t, can = canListen(lang), canTTS = canSpeak(lang);
    this.body.innerHTML = `<div class="ex-prompt">אמור בקול:</div>
      <div class="card word-card">${canTTS ? this.speakBtn(x) : ''}<div class="big-word">${tgt(text, lang)}</div>
      ${pron(x, lang) ? `<div class="pron"><bdi>${esc(pron(x, lang))}</bdi></div>` : ''}<div class="muted">${esc(x.h || '')}</div></div>
      <div data-zone></div>`;
    this.bindSay(x);
    const zone = this.body.querySelector('[data-zone]');
    // מצב 1: המחשב שומע ובודק
    const asrMode = () => {
      zone.innerHTML = `<button class="mic" data-mic aria-label="הקלט">${icon('mic')}</button><div class="muted small" data-st style="text-align:center">לחץ על המיקרופון ודבר</div>`;
      const mic = zone.querySelector('[data-mic]'), st = zone.querySelector('[data-st]');
      let tries = 0;
      mic.onclick = async () => {
        if (this.locked) return;
        mic.classList.add('rec'); st.textContent = 'מקשיב… דבר עכשיו';
        try {
          const r = await listen(lang);
          mic.classList.remove('rec'); tries++;
          const best = Math.max(...r.alternatives.map(a => Math.max(...variants(text).map(v => similarity(a, v, lang)))));
          const pct = Math.round(best * 100);
          if (best >= 0.8) this.answer(ex, true, { explain: `זוהה: ${tgt(r.transcript, lang)} · התאמה ${pct}%` });
          else if (tries < 2) st.innerHTML = `זוהה: ${tgt(r.transcript, lang)} (התאמה ${pct}%). נסה שוב – הקשב להגייה ודבר לאט וברור.`;
          else this.answer(ex, false, { right: tgt(text, lang), explain: `זוהה: ${tgt(r.transcript, lang)} (התאמה ${pct}%). זיהוי דיבור בדפדפן אינו מושלם – אם אתה בטוח שאמרת נכון, המשך.` });
        } catch (e) {
          mic.classList.remove('rec');
          if (e.code === 'service-not-allowed' || e.code === 'not-allowed') { selfMode(true); return; }
          st.textContent = e.message;
        }
      };
      this.setActions(`<button class="btn ghost block" data-skip>${icon('skip')} דלג על תרגיל הדיבור</button>`, a => a.querySelector('[data-skip]').onclick = () => { this.results.push(true); this.next(); });
    };
    // מצב 2: מקליטים את עצמך, שומעים ומשווים להגייה הנכונה, ומדרגים
    const selfMode = justBlocked => {
      const why = listenReason(lang);
      const rec = canRecord();
      zone.innerHTML = `${rec ? `<button class="mic" data-rec aria-label="הקלט את עצמי">${icon('mic')}</button>
        <div class="muted small" data-st style="text-align:center">${justBlocked ? 'המחשב לא יכול לשמוע אותך בטלפון הזה – ' : ''}הקלט את עצמך, ואז השווה להגייה הנכונה</div>
        <div class="row" data-cmp hidden style="justify-content:center"><button class="btn sm" data-mine>${icon('play')} ההקלטה שלי</button>${canTTS ? `<button class="btn sm" data-ref>${icon('sound')} ההגייה הנכונה</button>` : ''}</div>`
        : `<div class="note small">${canTTS ? 'הקשב להגייה, ' : ''}אמור את המילה בקול, ודרג את עצמך בכנות.</div>`}
        ${why ? `<details class="note small" style="margin-top:6px"><summary style="cursor:pointer">למה המחשב לא בודק אותי?</summary><div style="margin-top:6px">${esc(why)}${!isStandaloneIOS && lang !== 'yi' ? ' באייפון אפשר לבדוק: הגדרות ← Siri והפעל את Siri, וגם הגדרות ← כללי ← מקלדת ← הפעל הכתבה.' : ''}${isStandaloneIOS && lang !== 'yi' ? ' כדי שהמחשב יבדוק אותך, פתח את האתר ב-Safari ולא מהאייקון.' : ''}${asrBlocked() && lang !== 'yi' ? ' <button class="btn sm ghost" data-retry-asr>נסה שוב את הבדיקה הקולית</button>' : ''}</div></details>` : ''}`;
      const ra = zone.querySelector('[data-retry-asr]'); if (ra) ra.onclick = () => { setAsrBlocked(false); if (canListen(lang)) asrMode(); };
      if (rec) {
        const btn = zone.querySelector('[data-rec]'), st = zone.querySelector('[data-st]'), cmp = zone.querySelector('[data-cmp]');
        let url = null, stopFn = null;
        btn.onclick = async () => {
          if (stopFn) { stopFn(); return; }
          btn.classList.add('rec'); st.textContent = 'מקליט… אמור את המילה (לחץ שוב לסיום)';
          try {
            if (url) URL.revokeObjectURL(url);
            url = await recordClip({ onStart: f => (stopFn = f) });
            stopFn = null; btn.classList.remove('rec'); cmp.hidden = false;
            st.textContent = 'עכשיו השווה: הקשב להקלטה שלך ולהגייה הנכונה';
            new Audio(url).play().catch(() => {});
          } catch (e) { stopFn = null; btn.classList.remove('rec'); st.textContent = e.message; }
        };
        zone.querySelector('[data-mine]').onclick = () => url && new Audio(url).play().catch(() => {});
        const rf = zone.querySelector('[data-ref]'); if (rf) rf.onclick = () => speak(x, lang, { btn: rf });
      }
      this.setActions(`<button class="btn" data-no>צריך עוד תרגול</button><button class="btn ok" data-yes>אמרתי נכון</button>`, a => {
        a.querySelector('[data-yes]').onclick = () => this.answer(ex, true, { q: 4, explain: 'הערכה עצמית – כדאי לחזור על המילה גם מחר.' });
        a.querySelector('[data-no]').onclick = () => this.answer(ex, false, { q: 2, explain: 'סימנתי את המילה לחזרה.' });
      });
    };
    can ? asrMode() : selfMode(false);
  }

  persist() {
    if (!this.saveKey) return;
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        key: this.saveKey, ts: Date.now(), i: this.i, results: this.results,
        seq: this.seq.map(ser), retried: this.seq.map((x, n) => (this.retried.has(x) ? n : -1)).filter(n => n >= 0),
        mistakes: this.mistakes.filter(m => m.w).map(m => m.w.key)
      }));
    } catch { }
  }
  finish() {
    if (this.saveKey) clearSession();
    const total = this.results.length, correct = this.results.filter(Boolean).length;
    const score = total ? Math.round((correct / total) * 100) : 100;
    this.onFinish && this.onFinish({ score, correct, total, maxCombo: this.maxCombo || 0, mistakes: this.mistakes, secs: Math.round((Date.now() - this.started) / 1000) });
  }
}

// ---------- שמירת שיעור באמצע ----------
const SESSION_KEY = 'lingoheb-session';
const isWord = x => x && typeof x === 'object' && typeof x.key === 'string' && x.key.includes('|');
function ser(ex) {
  const o = { ...ex };
  if (o.w) o.w = { k: o.w.key };
  if (o.ws) o.ws = o.ws.map(w => ({ k: w.key }));
  if (isWord(o.x)) o.x = { k: o.x.key };
  if (o.opts) o.opts = o.opts.map(x => (isWord(x) ? { k: x.key } : x));
  return o;
}
function deser(o) {
  const r = x => (x && typeof x === 'object' && x.k ? wordByKey(x.k) : x);
  const ex = { ...o };
  if (ex.w) ex.w = r(ex.w);
  if (ex.ws) ex.ws = ex.ws.map(r);
  if (ex.x) ex.x = r(ex.x);
  if (ex.opts) ex.opts = ex.opts.map(r);
  if (ex.type === 'sent' && ex.opts) ex.s = ex.opts.find(x => x.t === ex.s.t) || ex.s;
  return ex;
}
// שיעור שמור לאותו מפתח (עד 3 ימים)
export function savedSession(key) {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (!s || s.key !== key || Date.now() - s.ts > 3 * 864e5 || s.i <= 0) return null;
    if (s.seq.some(x => x.w && !wordByKey(x.w.k))) return null;
    return s;
  } catch { return null; }
}
export function clearSession() { try { localStorage.removeItem(SESSION_KEY); } catch { } }
