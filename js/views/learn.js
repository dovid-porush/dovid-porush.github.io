import { LANGS, unitOf, GLYPH } from '../content.js';
import { icon, esc, tgt, yx, sfx, modal, shuffle, sample, confetti, toast } from '../ui.js';
import { S, L, LS, unitProgress, isLessonDone, isUnitOpen, testPassed, nextLesson, completeLesson, completeTest, setLang } from '../core.js';
import { Player, buildLesson, buildUnitTest, gen, savedSession, clearSession } from '../exercises.js';
import { speak, canSpeak } from '../speech.js';
import { save, addXP } from '../store.js';
import { go } from '../app.js';
import { nextHref } from './home.js';

const back = (href, label) => `<a class="back" href="${href}">${icon('chev')} ${label}</a>`;

export function learnView(app) {
  const lang = S().activeLang, Lg = L(), ls = LS(), nx = nextLesson(lang);
  app.innerHTML = `<div class="stack">
    <div class="page-head"><h1>${Lg.name}</h1><p class="muted">${esc(Lg.tagline)} · ${Lg.units.length} יחידות · ${Lg.allWords.length} מילים וביטויים</p></div>
    ${Lg.dialectNote ? `<div class="note info small">${esc(Lg.dialectNote)}</div>` : ''}
    <div class="grid g3">
      <a class="card game-card" href="${nextHref(lang, nx)}"><span class="gi">${icon('play')}</span><div><h3>${ls.started ? 'המשך מאיפה שעצרת' : 'התחל מאפס'}</h3><p class="muted small">${nx ? (nx.li === 'test' ? 'מבחן יחידה ' + nx.unit.id : `יחידה ${nx.unit.id}, שיעור ${nx.li + 1}`) : 'סיימת את כל היחידות!'}</p></div></a>
      <a class="card game-card" href="#alphabet-${lang}"><span class="gi" style="font-weight:800;font-size:22px">${GLYPH[lang]}</span><div><h3>${esc(Lg.alphabetTitle)}</h3><p class="muted small">${Lg.alphabet.length} אותיות וצלילים + תרגול</p></div></a>
      <a class="card game-card" href="#placement-${lang}"><span class="gi">${icon('target')}</span><div><h3>מבחן רמה</h3><p class="muted small">${ls.placement != null ? `עשית: התחלה מיחידה ${ls.placement}` : 'יודע כבר משהו? נבדוק מאיפה להתחיל'}</p></div></a>
    </div>
    <div class="section-title"><h2>מסלול הלימוד</h2><span class="pill acc">${Math.round(Lg.units.reduce((a, u) => a + unitProgress(lang, u), 0) / Lg.units.length * 100)}%</span></div>
    <div class="stack">${Lg.units.map(u => {
      const open = isUnitOpen(lang, u.id), p = unitProgress(lang, u), done = p >= 1;
      return `<div class="card unit ${done ? 'done' : open ? 'open' : 'locked'}">
        <div class="unit-num">${done ? icon('check') : open ? u.id : icon('lock')}</div>
        <div><div class="spread"><a href="#unit-${lang}-${u.id}" style="color:inherit;text-decoration:none"><h3>${esc(u.title)}</h3></a><span class="pill">${u.level}</span></div>
          <p class="muted small">${esc(u.desc)} · ${u.words.length} מילים</p>
          ${open ? `<div class="lessons">${u.lessons.map((_, i) => {
            const d = isLessonDone(lang, u.id, i), isNext = nx && nx.unit.id === u.id && nx.li === i;
            return `<a class="lesson-chip ${d ? 'done' : isNext ? 'next' : ''}" href="#lesson-${lang}-${u.id}-${i}">${d ? icon('check') : ''}שיעור ${i + 1}</a>`;
          }).join('')}<a class="lesson-chip ${testPassed(lang, u.id) ? 'done' : nx && nx.unit.id === u.id && nx.li === 'test' ? 'next' : ''}" href="#test-${lang}-${u.id}">${icon('target')}מבחן</a>
          <a class="lesson-chip" href="#unit-${lang}-${u.id}">${icon('book')}מילים ודקדוק</a></div>`
          : `<p class="small muted" style="margin-top:6px">נפתח אחרי מעבר המבחן של יחידה ${u.id - 1} (70% ומעלה). <a href="#test-${lang}-${u.id - 1}">למבחן</a></p>`}
        </div></div>`;
    }).join('')}</div></div>`;
}

export function unitView(app, lang, id) {
  const u = unitOf(lang, id), Lg = LANGS[lang], showP = S().profile.showPron, canS = canSpeak(lang);
  if (!u) return go('learn');
  app.innerHTML = `<div class="stack">${back('#learn', 'מסלול הלימוד')}
    <div class="page-head"><span class="pill acc" style="align-self:flex-start">יחידה ${u.id} · ${u.level}</span><h1>${esc(u.title)}</h1><p class="muted">${esc(u.desc)}</p></div>
    <div class="grammar"><h3>דקדוק: ${esc(u.grammar.title)}</h3><p style="margin-top:6px">${esc(u.grammar.body)}</p></div>
    <div class="row">${u.lessons.map((_, i) => `<a class="btn ${isLessonDone(lang, u.id, i) ? '' : 'primary'} sm" href="#lesson-${lang}-${u.id}-${i}">שיעור ${i + 1}</a>`).join('')}<a class="btn sm" href="#test-${lang}-${u.id}">${icon('target')} מבחן יחידה</a></div>
    <div class="card"><div class="section-title" style="margin-top:0"><h2>מילים וביטויים (${u.words.length})</h2></div>
      ${u.words.map(w => `<div class="vocab-item">${canS ? `<button class="speak-btn" data-k="${w.key}" aria-label="השמע">${icon('sound')}</button>` : '<span></span>'}
        <div>${tgt(w.t, lang)}${showP && w.p ? ` <span class="muted small">· <bdi>${esc(w.p)}</bdi></span>` : ''}<div class="muted small">${esc(w.h)}${w.n ? ' · ' + esc(w.n) : ''}</div>${w.e ? `<div class="small" style="margin-top:2px"><span class="tgt" dir="${Lg.dir}">${esc(yx(w.e, lang))}</span> <span class="muted">– ${esc(w.eh)}</span></div>` : ''}</div><span></span></div>`).join('')}
    </div>
    <div class="card"><h2>משפטים שימושיים</h2>${u.sentences.map(s => `<div class="vocab-item">${canS ? `<button class="speak-btn" data-s="${esc(s.t)}">${icon('sound')}</button>` : '<span></span>'}<div><span class="tgt" dir="${Lg.dir}" style="font-size:17px">${esc(yx(s.t, lang))}</span><div class="muted small">${esc(s.h)}${s.l ? ` · <i>מילולית: ${esc(s.l)}</i>` : ''}</div></div><span></span></div>`).join('')}</div>
  </div>`;
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => speak(u.words.find(w => w.key === b.dataset.k), lang, { btn: b }));
  app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => speak(b.dataset.s, lang, { btn: b }));
}

export function resultScreen(app, { title, score, correct, total, xp, mistakes = [], lang, again, next, nextLabel = 'המשך', extra = '' }) {
  if (score >= 80) confetti();
  const uniq = [...new Map(mistakes.filter(m => m.w).map(m => [m.w.key, m.w])).values()];
  app.innerHTML = `<div class="player"><div class="result-hero">
      <div class="score">${score}%</div><h1>${esc(title)}</h1>
      <p class="muted">${correct} מתוך ${total} נכונות בניסיון הראשון${xp ? ` · +${xp} XP` : ''}</p>${extra}</div>
    ${uniq.length ? `<div class="card"><h3>מילים לחזרה</h3><p class="muted small">המילים האלה נוספו לחזרה החכמה.</p>${uniq.map(w => `<div class="vocab-item"><span></span><div>${tgt(w.t, lang)}<div class="muted small">${esc(w.h)}</div></div><span></span></div>`).join('')}</div>` : ''}
    <div class="player-actions">${again ? `<a class="btn" href="${again}" data-again>שוב</a>` : ''}<a class="btn primary" href="${next}">${esc(nextLabel)}</a></div></div>`;
  const a = app.querySelector('[data-again]'); if (a && location.hash === again) a.onclick = e => { e.preventDefault(); go(again.slice(1)); };
}

export function lessonView(app, lang, uid, li) {
  const u = unitOf(lang, uid); li = +li;
  if (!u || !u.lessons[li]) return go('learn');
  if (!isUnitOpen(lang, u.id)) { toast('היחידה עדיין נעולה'); return go('learn'); }
  const key = `lesson-${lang}-${u.id}-${li}`;
  const start = resume => new Player(app, {
    lang, seq: buildLesson(lang, u, li), saveKey: key, resume,
    onExit: () => go('learn'),
    onFinish: r => {
      const xp = completeLesson(lang, u.id, li, r.score, r.secs);
      const nx = nextLesson(lang);
      resultScreen(app, { title: r.score >= 80 ? 'שיעור מצוין!' : r.score >= 50 ? 'שיעור הושלם' : 'הושלם – כדאי לחזור עליו', ...r, xp, lang, again: `#lesson-${lang}-${u.id}-${li}`, next: nextHref(lang, nx), nextLabel: nx ? 'לשיעור הבא' : 'למסלול' });
    }
  });
  askResume(app, key, start);
}

export function testView(app, lang, uid) {
  const u = unitOf(lang, uid);
  if (!u) return go('learn');
  if (!isUnitOpen(lang, u.id)) { toast('היחידה עדיין נעולה'); return go('learn'); }
  app.innerHTML = `<div class="player"><div class="result-hero"><span class="gi" style="width:72px;height:72px;border-radius:22px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)">${icon('target')}</span>
    <h1>מבחן יחידה ${u.id}: ${esc(u.title)}</h1><p class="muted">כ-15 שאלות מכל סוגי התרגול. ציון 70% ומעלה פותח את היחידה הבאה. בלי חזרות על טעויות במהלך המבחן.</p></div>
    <div class="player-actions"><a class="btn" href="#learn">לא עכשיו</a><button class="btn primary" data-go>התחל מבחן</button></div></div>`;
  const key = `test-${lang}-${u.id}`;
  const start = resume => new Player(app, {
    lang, seq: buildUnitTest(lang, u), retry: false, saveKey: key, resume, onExit: () => go('learn'),
    onFinish: r => {
      const xp = completeTest(lang, u.id, r.score), pass = r.score >= 70;
      const nxt = LANGS[lang].units.find(x => x.id === u.id + 1);
      resultScreen(app, { title: pass ? 'עברת את המבחן!' : 'כמעט – נסה שוב', ...r, xp, lang, again: `#test-${lang}-${u.id}`,
        next: pass && nxt ? `#unit-${lang}-${nxt.id}` : '#learn', nextLabel: pass && nxt ? `ליחידה ${nxt.id}` : 'למסלול',
        extra: pass && nxt ? `<span class="pill ok">נפתחה יחידה ${nxt.id}: ${esc(nxt.title)}</span>` : (!pass ? '<span class="pill warn">צריך 70% כדי לעבור</span>' : '') });
    }
  });
  app.querySelector('[data-go]').onclick = () => start(null);
  if (savedSession(key)) askResume(app, key, start);
}

// מבחן רמה: 2 שאלות מכל יחידה, מהקל לקשה
export function placementView(app, lang) {
  const Lg = LANGS[lang];
  app.innerHTML = `<div class="player">${back('#learn', 'חזרה')}<div class="result-hero"><h1>מבחן רמה – ${Lg.name}</h1>
    <p class="muted">20 שאלות מהקל אל הקשה. אם אינך יודע – בחר "לא יודע", זה בסדר גמור. בסוף נפתח לך את היחידות שאתה כבר שולט בהן.</p></div>
    <div class="player-actions"><button class="btn" data-zero>התחל מאפס</button><button class="btn primary" data-go>התחל מבחן</button></div></div>`;
  app.querySelector('[data-zero]').onclick = () => { LS(lang).placement = 1; LS(lang).started = true; save(); go(`lesson-${lang}-1-0`); };
  app.querySelector('[data-go]').onclick = () => runPlacement(app, lang);
}
function runPlacement(app, lang) {
  const Lg = LANGS[lang];
  const qs = Lg.units.flatMap(u => sample(u.words.filter(w => !w.t.includes('...')), 2).map(w => ({ w, u: u.id, opts: shuffle([w, ...sample(u.words.filter(x => x !== w && x.h !== w.h), 3)]) })));
  let i = 0; const right = {};
  const draw = () => {
    if (i >= qs.length) return finish();
    const q = qs[i];
    app.innerHTML = `<div class="player"><div class="player-top"><button class="icon-btn" data-x>${icon('x')}</button><div class="bar"><i style="width:${i / qs.length * 100}%"></i></div></div>
      <div class="ex-kind">מבחן רמה · שאלה ${i + 1} מתוך ${qs.length}</div>
      <div class="card word-card"><div class="big-word">${tgt(q.w.t, lang)}</div><div class="muted">מה הפירוש?</div></div>
      <div class="options">${q.opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o.h)}</button>`).join('')}<button class="opt" data-k="-1" style="color:var(--muted)">לא יודע</button></div></div>`;
    app.querySelector('[data-x]').onclick = () => go('learn');
    let done = false;
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      if (done) return; done = true;
      const k = +b.dataset.k, ok = k >= 0 && q.opts[k] === q.w;
      if (ok) right[q.u] = (right[q.u] || 0) + 1;
      app.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (+x.dataset.k >= 0 && q.opts[+x.dataset.k] === q.w) x.classList.add('right'); });
      if (!ok && k >= 0) b.classList.add('wrong');
      if (k >= 0) sfx(ok);
      setTimeout(() => { i++; draw(); }, ok ? 550 : 1100);
    });
  };
  const finish = () => {
    let start = 1;
    for (const u of Lg.units) { if ((right[u.id] || 0) >= 2) start = u.id + 1; else break; }
    start = Math.min(start, Lg.units.length);
    const ls = LS(lang); ls.placement = start; ls.unlocked = Math.max(ls.unlocked, start); ls.started = true;
    for (let k = 1; k < start; k++) ls.tests[k] = Math.max(ls.tests[k] || 0, 70);
    addXP(10); save();
    const total = Object.values(right).reduce((a, b) => a + b, 0);
    const su = Lg.units.find(u => u.id === start);
    app.innerHTML = `<div class="player"><div class="result-hero"><div class="score">${total}/${qs.length}</div><h1>מומלץ להתחיל ביחידה ${start}</h1>
      <p class="muted">${start === 1 ? 'נתחיל מההתחלה, בקצב שלך.' : `פתחנו לך את יחידות 1–${start} . אפשר תמיד לחזור ליחידות קודמות.`}</p></div>
      <div class="player-actions"><a class="btn" href="#learn">למסלול</a><a class="btn primary" href="#lesson-${lang}-${start}-0">התחל: ${esc(su.title)}</a></div></div>`;
  };
  draw();
}

export function alphabetView(app, lang) {
  const Lg = LANGS[lang], canS = canSpeak(lang);
  app.innerHTML = `<div class="stack">${back('#learn', 'מסלול הלימוד')}
    <div class="page-head"><h1>${esc(Lg.alphabetTitle)}</h1><p class="muted">${esc(Lg.alphabetIntro)}</p></div>
    <div class="row"><button class="btn primary" data-quiz>${icon('target')} תרגול אותיות</button>${canS ? '<span class="muted small">לחץ על כרטיס כדי לשמוע מילה לדוגמה</span>' : ''}</div>
    <div class="letters">${Lg.alphabet.map((a, i) => `<button class="letter" data-i="${i}"><span class="L" dir="${Lg.dir}">${esc(a[0])}</span><span class="small"><b>${esc(a[1])}</b></span><span class="small muted"><span class="tgt" dir="${Lg.dir}">${esc(a[2])}</span> – ${esc(a[3])}</span></button>`).join('')}</div></div>`;
  app.querySelectorAll('.letter').forEach(b => b.onclick = () => canS && speak(Lg.alphabet[+b.dataset.i][2], lang));
  app.querySelector('[data-quiz]').onclick = () => alphaQuiz(app, lang);
}
function alphaQuiz(app, lang) {
  const Lg = LANGS[lang], qs = sample(Lg.alphabet, Math.min(10, Lg.alphabet.length));
  let i = 0, ok = 0;
  const draw = () => {
    if (i >= qs.length) {
      const score = Math.round(ok / qs.length * 100); LS(lang).alphabet = Math.max(LS(lang).alphabet, score); addXP(5 + ok);
      return resultScreen(app, { title: 'תרגול אותיות הושלם', score, correct: ok, total: qs.length, xp: 5 + ok, lang, again: null, next: `#alphabet-${lang}`, nextLabel: 'חזרה לאותיות' });
    }
    const q = qs[i], opts = shuffle([q, ...sample(Lg.alphabet.filter(x => x !== q), 3)]);
    app.innerHTML = `<div class="player"><div class="player-top"><button class="icon-btn" data-x>${icon('x')}</button><div class="bar"><i style="width:${i / qs.length * 100}%"></i></div></div>
      <div class="ex-kind">איך נשמעת האות?</div><div class="card word-card"><div class="big-word" dir="${Lg.dir}">${esc(q[0])}</div></div>
      <div class="options">${opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o[1])}</button>`).join('')}</div><div data-fb></div><div class="player-actions" data-a></div></div>`;
    app.querySelector('[data-x]').onclick = () => go(`alphabet-${lang}`);
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      const good = opts[+b.dataset.k] === q; if (good) ok++; sfx(good);
      app.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (opts[+x.dataset.k] === q) x.classList.add('right'); });
      if (!good) b.classList.add('wrong');
      app.querySelector('[data-fb]').innerHTML = `<div class="feedback ${good ? 'ok' : 'bad'}"><h3>${good ? 'נכון!' : 'לא בדיוק'}</h3><div class="small">${esc(q[0])} = ${esc(q[1])}. דוגמה: <span class="tgt" dir="${Lg.dir}">${esc(q[2])}</span> – ${esc(q[3])}</div></div>`;
      app.querySelector('[data-a]').innerHTML = `<button class="btn ${good ? 'ok' : 'bad'} block">המשך</button>`;
      app.querySelector('[data-a] button').onclick = () => { i++; draw(); };
      if (canSpeak(lang)) speak(q[2], lang);
    });
  };
  draw();
}

// אם יש שיעור שנעצר באמצע – שואלים אם להמשיך
function askResume(app, key, start) {
  const ss = savedSession(key);
  if (!ss) return start(null);
  const total = ss.seq.length, at = Math.min(ss.i + 1, total);
  modal(`<h2>להמשיך מאיפה שעצרת?</h2><p class="muted">עצרת בשאלה ${at} מתוך ${total}.</p>
    <div class="bar"><i style="width:${Math.round(ss.i / total * 100)}%"></i></div>
    <div class="row"><button class="btn primary" data-cont style="flex:1">המשך מאיפה שעצרתי</button><button class="btn" data-new style="flex:1">התחל מחדש</button></div>`, {
    dismissible: false,
    onMount: (el, close) => {
      el.querySelector('[data-cont]').onclick = () => { close(); start(ss); };
      el.querySelector('[data-new]').onclick = () => { close(); clearSession(); start(null); };
    }
  });
}
