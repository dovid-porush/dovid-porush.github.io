import { LANGS, unitOf, GLYPH } from '../content.js';
import { icon, esc, tgt, yx, sfx, modal, pron, prLine, autoplay, shuffle, sample, confetti, toast } from '../ui.js';
import { S, L, LS, unitProgress, isLessonDone, isUnitOpen, testPassed, nextLesson, completeLesson, completeTest, setLang, takeStreakUp } from '../core.js';
import { methodLesson, unitGoal } from '../method.js';
import { rewardsBlock, celebrate, checkRewards } from '../rewards.js';
import { bidi, buildMethodLesson, Player, buildLesson, buildUnitTest, gen, savedSession, clearSession } from '../exercises.js';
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
      ${!alphaDone(lang) && !ls.skipAlpha ? `<a class="card game-card" href="#alphabet-${lang}" style="outline:2.5px solid var(--accent)"><span class="gi" style="font-weight:800;font-size:22px">${GLYPH[lang]}</span><div><h3>שלב 0: ${esc(Lg.alphabetTitle)}</h3><p class="muted small">מתחילים כאן – לומדים לקרוא את האותיות</p></div></a>` : ''}
      ${(() => { const ca = currentActivity(lang); return ca ? `<a class="card game-card" href="${ca.href}" style="outline:2.5px solid var(--accent)"><span class="gi">${icon('play')}</span><div><h3>המשך מאיפה שעצרת</h3><p class="muted small">${esc(ca.label)} · שאלה ${ca.at} מתוך ${ca.total}</p></div></a>`
        : `<a class="card game-card" href="${nextHref(lang, nx)}"><span class="gi">${icon('play')}</span><div><h3>${ls.started ? 'השיעור הבא' : 'התחל מאפס'}</h3><p class="muted small">${nx ? (nx.li === 'test' ? 'מבחן יחידה ' + nx.unit.id : `יחידה ${nx.unit.id}, שיעור ${nx.li + 1}`) : 'סיימת את כל היחידות!'}</p></div></a>`; })()}
      ${!alphaDone(lang) && !ls.skipAlpha ? '' : `<a class="card game-card" href="#alphabet-${lang}"><span class="gi" style="font-weight:800;font-size:22px">${GLYPH[lang]}</span><div><h3>${esc(Lg.alphabetTitle)}</h3><p class="muted small">${Lg.alphabet.length} אותיות וצלילים + תרגול</p></div></a>`}
      <a class="card game-card" href="#placement-${lang}"><span class="gi">${icon('target')}</span><div><h3>מבחן רמה</h3><p class="muted small">${ls.placement != null ? `עשית: התחלה מיחידה ${ls.placement}` : 'יודע כבר משהו? נבדוק מאיפה להתחיל'}</p></div></a>
    </div>
    <div class="section-title"><h2>מסלול הלימוד</h2><span class="pill acc">${Math.round(Lg.units.reduce((a, u) => a + unitProgress(lang, u), 0) / Lg.units.length * 100)}%</span></div>
    <div class="path">${Lg.units.map(u => {
      const open = isUnitOpen(lang, u.id), p = unitProgress(lang, u), done = p >= 1;
      const X = [0, 56, 84, 56, 0, -56, -84, -56];
      const nodes = [...u.lessons.map((ws, i) => ({ i, href: `#lesson-${lang}-${u.id}-${i}`, d: isLessonDone(lang, u.id, i), label: `שיעור ${i + 1}`, sub: `${ws.length} מילים` })),
        { i: 'test', href: `#test-${lang}-${u.id}`, d: testPassed(lang, u.id), label: 'מבחן יחידה', sub: 'פותח את היחידה הבאה', test: true }];
      return `<div class="unit-banner ${done ? 'done' : open ? '' : 'locked'}">
          <div><div class="small">יחידה ${u.id} · ${u.level}</div><h3>${esc(u.title)}</h3><div class="small">${esc(u.desc)}</div>
          ${open ? `<div class="bar"><i style="width:${p * 100}%"></i></div>` : `<div class="small" style="margin-top:6px">${icon('lock')} נפתחת אחרי מבחן יחידה ${u.id - 1}</div>`}</div>
          <a class="btn" href="#unit-${lang}-${u.id}">${icon('book')} מילים ודקדוק</a></div>
        ${open ? `<div class="nodes">${nodes.map((n, k) => {
          const cur = nx && nx.unit.id === u.id && nx.li === n.i;
          return `<div class="node-wrap ${cur ? 'current' : ''}" style="--x:${X[k % X.length]}px">
            ${cur ? '<div class="start-bubble">התחל כאן</div>' : ''}
            <a class="node ${n.test ? 'test' : ''} ${n.d ? 'done' : ''} ${cur ? 'current' : ''}" href="${n.href}" aria-label="${n.label}">${icon(n.d ? 'check' : n.test ? 'trophy' : cur ? 'play' : 'star')}</a>
            <div class="node-label">${n.label}<br><span style="font-weight:400">${n.sub}</span></div></div>`;
        }).join('')}</div>` : ''}`;
    }).join('')}</div></div>`;
}

export function unitView(app, lang, id) {
  const u = unitOf(lang, id), Lg = LANGS[lang], showP = S().profile.showPron, canS = canSpeak(lang);
  if (!u) return go('learn');
  app.innerHTML = `<div class="stack">${back('#learn', 'מסלול הלימוד')}
    <div class="page-head"><span class="pill acc" style="align-self:flex-start">יחידה ${u.id} · ${u.level}</span><h1>${esc(u.title)}</h1><p class="muted">${esc(u.desc)}</p></div>
    ${unitGoal(lang, u.id) ? `<div class="goal-card">${icon('target')}<div><b>בסוף היחידה תדע</b><div>${esc(unitGoal(lang, u.id))}</div></div></div>` : ''}
    <div class="card lesson-list">${u.lessons.map((_, i) => { const m = methodLesson(lang, u.id, i), done = isLessonDone(lang, u.id, i); return `<div class="lesson-row"><a class="lr-main" href="#lesson-${lang}-${u.id}-${i}"><span class="lnum ${done ? 'done' : ''}">${done ? icon('check') : i + 1}</span><div style="flex:1"><b>${esc(m ? m.title : `שיעור ${i + 1}`)}</b><div class="muted small">${m ? bidi(m.pattern.title) : u.lessons[i].slice(0, 3).map(w => w.h).join(' · ')}</div></div></a>${m ? `<a class="icon-btn" href="#listen-${lang}-${u.id}-${i}" aria-label="שיעור האזנה" title="שיעור האזנה">${icon('headphones')}</a>` : ''}</div>`; }).join('')}
      <div class="lesson-row"><a class="lr-main" href="#test-${lang}-${u.id}"><span class="lnum">${icon('target')}</span><div style="flex:1"><b>מבחן יחידה</b><div class="muted small">70% ומעלה פותח את היחידה הבאה</div></div></a></div></div>
    <div class="grammar"><h3>דקדוק: ${esc(u.grammar.title)}</h3><p style="margin-top:6px">${esc(u.grammar.body)}</p></div>
    <div class="card"><div class="section-title" style="margin-top:0"><h2>מילים וביטויים (${u.words.length})</h2></div>
      ${u.words.map(w => `<div class="vocab-item">${canS ? `<button class="speak-btn" data-k="${w.key}" aria-label="השמע">${icon('sound')}</button>` : '<span></span>'}
        <div>${tgt(w.t, lang)}${showP && w.p ? ` <span class="muted small">· <bdi>${esc(w.p)}</bdi></span>` : ''}<div class="muted small">${esc(w.h)}${w.n ? ' · ' + esc(w.n) : ''}</div>${w.e ? `<div class="small" style="margin-top:2px"><span class="tgt" dir="${Lg.dir}">${esc(yx(w.e, lang))}</span> <span class="muted">– ${esc(w.eh)}</span>${prLine(pron(w.e, lang))}</div>` : ''}</div><span></span></div>`).join('')}
    </div>
    <div class="card"><h2>משפטים שימושיים</h2>${u.sentences.map(s => `<div class="vocab-item">${canS ? `<button class="speak-btn" data-s="${esc(s.t)}">${icon('sound')}</button>` : '<span></span>'}<div><span class="tgt" dir="${Lg.dir}" style="font-size:17px">${esc(yx(s.t, lang))}</span>${prLine(pron(s.t, lang))}<div class="muted small">${esc(s.h)}${s.l ? ` · <i>מילולית: ${esc(s.l)}</i>` : ''}</div></div><span></span></div>`).join('')}</div>
  </div>`;
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => speak(u.words.find(w => w.key === b.dataset.k), lang, { btn: b }));
  app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => speak(b.dataset.s, lang, { btn: b }));
}

export function resultScreen(app, { title, score, correct, total, xp, mistakes = [], lang, again, next, nextLabel = 'המשך', extra = '', onAgain, onNext }) {
  if (score >= 80) confetti();
  const uniq = [...new Map(mistakes.filter(m => m.w).map(m => [m.w.key, m.w])).values()];
  app.innerHTML = `<div class="player"><div class="result-hero">
      <div class="score">${score}%</div><h1>${esc(title)}</h1>
      <p class="muted">${correct} מתוך ${total} נכונות בניסיון הראשון${xp ? ` · +${xp} XP` : ''}${arguments[1].maxCombo >= 3 ? ` · ${arguments[1].maxCombo} ברצף` : ''}</p>${extra}</div>
    ${lang ? rewardsBlock(lang) : ''}
    ${uniq.length ? `<div class="card"><h3>מילים לחזרה</h3><p class="muted small">המילים האלה נוספו לחזרה החכמה.</p>${uniq.map(w => `<div class="vocab-item"><span></span><div>${tgt(w.t, lang)}<div class="muted small">${esc(w.h)}</div></div><span></span></div>`).join('')}</div>` : ''}
    <div class="player-actions">${again || onAgain ? `<a class="btn" href="${again || '#'}" data-again>שוב</a>` : ''}<a class="btn primary" href="${next || '#'}" data-next-btn>${esc(nextLabel)}</a></div></div>`;
  // קישור לאותה כתובת לא מפעיל מעבר – לכן מטפלים בזה ידנית
  const bind = (el, href, fn) => { if (!el) return; el.onclick = e => { if (fn) { e.preventDefault(); fn(); } else if (href && location.hash === href) { e.preventDefault(); go(href.slice(1)); } }; };
  bind(app.querySelector('[data-again]'), again, onAgain);
  bind(app.querySelector('[data-next-btn]'), next, onNext);
}

export function lessonView(app, lang, uid, li) {
  const u = unitOf(lang, uid); li = +li;
  if (!u || !u.lessons[li]) return go('learn');
  if (!isUnitOpen(lang, u.id)) { toast('היחידה עדיין נעולה'); return go('learn'); }
  const key = `lesson-${lang}-${u.id}-${li}`;
  if (u.id === 1 && li === 0 && !alphaDone(lang) && !LS(lang).skipAlpha && !savedSession(key)) {
    const why = { ru: 'ברוסית כותבים באלפבית קירילי. בכמה חלקים קצרים תלמד לזהות את האותיות ולקרוא מילים.', en: 'גם אם אתה מכיר חלק מהאותיות – באנגלית הכתיב לא תמיד כמו ההגייה. בכמה חלקים קצרים תלמד את האותיות והצלילים.', yi: 'יידיש כתובה באותיות עבריות, אבל חלקן נקראות אחרת (ע = אֶ, וו = ו, יי = ey). חלק קצר אחד או שניים.' }[lang];
    app.innerHTML = `<div class="player"><div class="result-hero"><span class="gi" style="width:80px;height:80px;border-radius:24px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent);font-size:40px;font-weight:800">${GLYPH[lang]}</span>
      <h1>כדאי להתחיל באותיות</h1><p class="muted">${why} בשיעורים יופיע תמיד גם תעתיק.</p></div>
      <div class="player-actions"><button class="btn" data-skip>דלג – ישר לשיעור</button><a class="btn primary" href="#alphabet-${lang}">ללמוד את האותיות</a></div></div>`;
    app.querySelector('[data-skip]').onclick = () => { LS(lang).skipAlpha = true; save(); lessonView(app, lang, uid, li); };
    return;
  }
  const start = resume => new Player(app, {
    lang, seq: methodLesson(lang, u.id, li) ? buildMethodLesson(lang, u, li, methodLesson(lang, u.id, li)) : buildLesson(lang, u, li), saveKey: key, resume,
    onExit: () => go('learn'),
    onFinish: r => {
      const xp = completeLesson(lang, u.id, li, r.score, r.secs);
      const su = takeStreakUp();
      if (su) celebrate({ icon: 'flame', title: su === 1 ? 'התחלת רצף!' : `${su} ימי רצף!`, text: su === 1 ? `למדת היום ${LANGS[lang].name}. חזור מחר כדי להמשיך את הרצף.` : `למדת ${LANGS[lang].name} ${su} ימים ברציפות. אל תשבור את הרצף מחר!`, color: 'var(--fire)', button: 'אני אחזור מחר' });
      const nx = nextLesson(lang);
      resultScreen(app, { title: r.score >= 80 ? 'שיעור מצוין!' : r.score >= 50 ? 'שיעור הושלם' : 'הושלם – כדאי לחזור עליו', ...r, xp, lang, again: `#lesson-${lang}-${u.id}-${li}`, next: nextHref(lang, nx), nextLabel: nx ? 'לשיעור הבא' : 'למסלול' });
    }
  });
  askResume(app, key, start, () => lessonIntro(app, lang, u, li, () => start(null)));
}

// מסך פתיחה לשיעור: מה לומדים ואיך זה עובד
function lessonIntro(app, lang, u, li, begin) {
  const ws = u.lessons[li], Lg = LANGS[lang], m = methodLesson(lang, u.id, li);
  if (m) return methodIntro(app, lang, u, li, m, begin);
  app.innerHTML = `<div class="player"><div class="player-top"><a class="icon-btn" href="#learn" aria-label="חזרה">${icon('x')}</a><div class="bar"><i style="width:0"></i></div></div>
    <div><span class="pill acc">יחידה ${u.id} · שיעור ${li + 1} מתוך ${u.lessons.length}</span><h1 style="margin-top:8px">${esc(u.title)}</h1><p class="muted">כ-10 דקות · ${ws.length} מילים חדשות</p></div>
    <div class="card stack"><h3>מה נלמד בשיעור</h3>
      <div class="wordlist">${ws.map(w => `<div>${tgt(w.t, lang)}${prLine(pron(w, lang))}<div class="small muted">${esc(w.h)}</div></div>`).join('')}</div></div>
    <div class="card lesson-plan"><h3>איך השיעור בנוי</h3>
      <div class="step"><span class="num">1</span><span>מכירים כל מילה: איך כותבים, איך אומרים ומה הפירוש</span></div>
      <div class="step"><span class="num">2</span><span>מתרגלים: בחירה, האזנה, התאמה, השלמה וכתיבה</span></div>
      <div class="step"><span class="num">3</span><span>מבחן קצר של 3 שאלות. טעויות חוזרות בסוף – בלי לחץ</span></div></div>
    ${li === 0 && u.grammar ? `<div class="grammar"><h3>טיפ דקדוק: ${esc(u.grammar.title)}</h3><p style="margin-top:6px">${esc(u.grammar.body)}</p></div>` : ''}
    <div class="player-actions"><button class="btn primary block" data-begin>${icon('play')} התחל שיעור</button></div></div>`;
  app.querySelector('[data-begin]').onclick = begin;
}

// פתיחת שיעור בשיטה: מה המטרה, מה הסיטואציה ו-5 השלבים
function methodIntro(app, lang, u, li, m, begin) {
  const ws = u.lessons[li], goal = unitGoal(lang, u.id);
  const steps = [['sound', 'שמע', 'שיחה קצרה מהחיים – קודם מקשיבים ומנסים להבין'], ['bulb', 'הבן', `הכלל של השיעור: ${m.pattern.title}`], ['learn', 'מילים', `${ws.length} מילים חדשות מהשיחה`], ['puzzle', 'בנה', 'בונים משפטים בעצמך מהמילים והכלל'], ['mic', 'דבר', `${m.say.length} משפטים שאומרים בקול – החלק הכי חשוב`]];
  app.innerHTML = `<div class="player"><div class="player-top"><a class="icon-btn" href="#learn" aria-label="חזרה">${icon('x')}</a><div class="bar"><i style="width:0"></i></div></div>
    <div><span class="pill acc">יחידה ${u.id} · שיעור ${li + 1} מתוך ${u.lessons.length}</span><h1 style="margin-top:8px">${esc(m.title)}</h1><p class="muted">${esc(m.scene)}</p></div>
    ${goal ? `<div class="goal-card">${icon('target')}<div><b>המטרה של היחידה</b><div>בסוף "${esc(u.title)}" תדע ${esc(goal)}</div></div></div>` : ''}
    <div class="card method-steps"><h3>השיעור ב-5 שלבים · כ-12 דקות</h3>
      ${steps.map(([ic, t, x], i) => `<div class="mstep"><span class="mnum">${icon(ic)}</span><div><b>${i + 1}. ${t}</b><div class="muted small">${bidi(x)}</div></div></div>`).join('')}</div>
    <details class="card"><summary style="cursor:pointer;font-weight:600">המילים של השיעור (${ws.length})</summary><div class="wordlist" style="margin-top:10px">${ws.map(w => `<div>${tgt(w.t, lang)}${prLine(pron(w, lang))}<div class="small muted">${esc(w.h)}</div></div>`).join('')}</div></details>
    <div class="player-actions"><a class="btn" href="#listen-${lang}-${u.id}-${li}">${icon('headphones')} שיעור האזנה</a><button class="btn primary" data-begin>${icon('play')} התחל שיעור</button></div></div>`;
  app.querySelector('[data-begin]').onclick = begin;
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
  const qs = Lg.units.flatMap(u => sample(u.words.filter(w => !w.t.includes('...')), 2).map(w => ({ w, u: u.id, opts: shuffle([w, ...sample(u.words.filter(x => x !== w && x.h.replace(/\(.*?\)/g, '').trim() !== w.h.replace(/\(.*?\)/g, '').trim()), 3)]) })));
  let i = 0; const right = {};
  const draw = () => {
    if (i >= qs.length) return finish();
    const q = qs[i];
    app.innerHTML = `<div class="player"><div class="player-top"><button class="icon-btn" data-x>${icon('x')}</button><div class="bar"><i style="width:${i / qs.length * 100}%"></i></div></div>
      <div class="ex-kind">מבחן רמה · שאלה ${i + 1} מתוך ${qs.length}</div>
      <div class="card word-card"><div class="big-word">${tgt(q.w.t, lang)}</div>${prLine(pron(q.w, lang))}<div class="muted">מה הפירוש?</div></div>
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

// ---------- אלפבית: חלקים קצרים (הכרה + תרגול) ----------
const PART = 7;
export const alphaParts = lang => { const a = LANGS[lang].alphabet, out = []; for (let i = 0; i < a.length; i += PART) out.push(a.slice(i, i + PART)); if (out.length > 1 && out[out.length - 1].length < 4) out[out.length - 2].push(...out.pop()); return out; };
export const alphaDone = lang => (LS(lang).alphabet || 0) >= 70 || alphaParts(lang).every((_, g) => (LS(lang).alphaParts || {})[g] != null);
const readHelp = (a, lang) => (a[4] || pron(a[2], lang) || '');

export function alphabetView(app, lang) {
  const Lg = LANGS[lang], parts = alphaParts(lang), done = LS(lang).alphaParts || {};
  const nextG = parts.findIndex((_, g) => !(done[g] >= 60));
  app.innerHTML = `<div class="stack">${back('#learn', 'מסלול הלימוד')}
    <div class="page-head"><h1>${esc(Lg.alphabetTitle)}</h1><p class="muted">${esc(Lg.alphabetIntro)}</p></div>
    <div class="note info small">כל חלק מלמד כמה אותיות: רואים את האות, שומעים מילה לדוגמה (בלחיצה על הרמקול) ומתרגלים. ${lang === 'yi' ? 'ביידיש האותיות עבריות – כאן לומדים את מה שנקרא אחרת מבעברית.' : 'בשיעורים יופיע תמיד גם תעתיק בעברית.'}</div>
    <div class="stack">${parts.map((pt, g) => `<a class="card game-card" href="#alphapart-${lang}-${g}" data-g="${g}" style="${g === nextG ? 'outline:2.5px solid var(--accent)' : ''}">
      <span class="gi" style="font-weight:800">${done[g] >= 60 ? icon('check') : g + 1}</span>
      <div style="flex:1"><h3>חלק ${g + 1}: <span dir="${Lg.dir}">${pt.map(a => esc(a[0].split(' ')[0])).join(' ')}</span></h3><p class="muted small">${pt.length} אותיות${done[g] != null ? ` · ציון ${done[g]}%` : g === nextG ? ' · הבא בתור' : ''}</p></div></a>`).join('')}</div>
    <div class="row"><button class="btn" data-quiz>${icon('target')} מבחן על כל האותיות</button></div>
    <h2>כל האותיות</h2>
    <div class="letters">${Lg.alphabet.map((a, i) => `<button class="letter" data-i="${i}"><span class="L" dir="${Lg.dir}">${esc(a[0])}</span><span class="small"><b>${esc(a[1])}</b></span><span class="small muted"><span class="tgt" dir="${Lg.dir}">${esc(a[2])}</span>${readHelp(a, lang) ? ` (${esc(readHelp(a, lang))})` : ''} – ${esc(a[3])}</span></button>`).join('')}</div></div>`;
  app.querySelectorAll('.letter').forEach(b => b.onclick = () => canSpeak(lang) && speak(Lg.alphabet[+b.dataset.i][2], lang));
  app.querySelector('[data-quiz]').onclick = () => alphaQuiz(app, lang);
}

export function alphaPartView(app, lang, g) {
  g = +g; if (!alphaParts(lang)[g]) return go(`alphabet-${lang}`);
  const key = `alpha-${lang}-${g}`;
  askResume(app, key, ss => alphaPart(app, lang, g, ss));
}
function alphaPart(app, lang, g, resume = null) {
  const Lg = LANGS[lang], pt = alphaParts(lang)[g], all = Lg.alphabet, canS = canSpeak(lang);
  const steps = [];
  pt.forEach(a => steps.push({ k: 'intro', a }));
  shuffle(pt).forEach(a => steps.push({ k: 'sound', a, opts: shuffle([a, ...sample(all.filter(x => x !== a && x[1] !== a[1]), 3)]) }));
  shuffle(pt).forEach(a => steps.push({ k: 'letter', a, opts: shuffle([a, ...sample(all.filter(x => x !== a), 3)]) }));
  shuffle(pt).slice(0, 3).forEach(a => steps.push({ k: 'read', a, opts: shuffle([a, ...sample(all.filter(x => x !== a && x[2] !== a[2]), 3)]) }));
  let i = 0, ok = 0;
  const all_ = all, key = `alpha-${lang}-${g}`;
  if (resume) { // חזרה בדיוק לאותה שאלה
    steps.length = 0; resume.seq.forEach(x => steps.push({ k: x.k, a: all_[x.a], opts: x.opts ? x.opts.map(n => all_[n]) : undefined }));
    i = resume.i; ok = resume.ok || 0;
  }
  const total = steps.filter(s => s.k !== 'intro').length;
  const persist = () => { try { localStorage.setItem('lingoheb-session', JSON.stringify({ key, ts: Date.now(), i, ok, seq: steps.map(s => ({ k: s.k, a: all_.indexOf(s.a), opts: s.opts ? s.opts.map(o => all_.indexOf(o)) : undefined })) })); } catch { } };
  const draw = () => {
    if (i < steps.length) persist();
    if (i >= steps.length) {
      clearSession();
      const score = Math.round(ok / total * 100), ls = LS(lang); ls.alphaParts = ls.alphaParts || {}; ls.alphaParts[g] = Math.max(score, ls.alphaParts[g] || 0); ls.started = true;
      addXP(5 + ok); save(); checkRewards();
      const more = g + 1 < alphaParts(lang).length;
      return resultScreen(app, { title: `חלק ${g + 1} באלפבית הושלם`, score, correct: ok, total, xp: 5 + ok, lang,
        onAgain: () => alphaPart(app, lang, g), next: more ? `#alphapart-${lang}-${g + 1}` : `#lesson-${lang}-1-0`,
        nextLabel: more ? `לחלק ${g + 2}` : 'לשיעור הראשון', extra: score < 60 ? '<span class="pill warn">כדאי לחזור על החלק הזה (צריך 60%)</span>' : '' });
    }
    const st = steps[i], a = st.a;
    const top = `<div class="player-top"><button class="icon-btn" data-x>${icon('x')}</button><div class="bar"><i style="width:${i / steps.length * 100}%"></i></div></div>`;
    if (st.k === 'intro') {
      app.innerHTML = `<div class="player">${top}<div class="ex-kind">אות חדשה</div>
        <div class="card word-card"><div class="big-word" style="font-size:64px" dir="${Lg.dir}">${esc(a[0])}</div>
          <div class="mean">נשמעת כמו: ${esc(a[1])}</div>
          <div class="example"><div style="flex:1"><span class="tgt" dir="${Lg.dir}" style="font-size:20px">${esc(a[2])}</span>${prLine(readHelp(a, lang))}<span class="muted small">${esc(a[3])}</span></div>${canS ? `<button class="speak-btn" data-say>${icon('sound')}</button>` : ''}</div></div>
        <div class="player-actions"><button class="btn primary block" data-n>הבנתי, המשך</button></div></div>`;
      const sb = app.querySelector('[data-say]'); if (sb) sb.onclick = () => speak(a[2], lang, { btn: sb });
      app.querySelector('[data-n]').onclick = () => { i++; draw(); };
    } else {
      const q = st.k === 'sound' ? { p: `<div class="big-word" style="font-size:56px" dir="${Lg.dir}">${esc(a[0])}</div><div class="muted">איך נשמעת האות?</div>`, o: x => esc(x[1]) }
        : st.k === 'letter' ? { p: `<div class="mean">איזו אות נשמעת כמו: ${esc(a[1])}?</div>`, o: x => `<span dir="${Lg.dir}" style="font-size:24px">${esc(x[0])}</span>` }
        : lang === 'yi' ? { p: `<div class="big-word" dir="rtl">${esc(yx(a[2], lang))}</div><div class="muted">מה פירוש המילה?</div>`, o: x => esc(x[3]) }
        : { p: `<div class="big-word" dir="${Lg.dir}">${esc(a[2])}</div><div class="muted">איך קוראים את המילה?</div>`, o: x => esc(readHelp(x, lang)) };
      app.innerHTML = `<div class="player">${top}<div class="ex-kind">${st.k === 'read' ? 'תרגול קריאה' : 'תרגול אותיות'}</div>
        <div class="card word-card">${q.p}</div><div class="options">${st.opts.map((x, k) => `<button class="opt" data-k="${k}">${q.o(x)}</button>`).join('')}</div><div data-fb></div><div class="player-actions" data-a></div></div>`;
      app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        const good = st.opts[+b.dataset.k] === a; if (good) ok++; sfx(good);
        app.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (st.opts[+x.dataset.k] === a) x.classList.add('right'); });
        if (!good) b.classList.add('wrong');
        app.querySelector('[data-fb]').innerHTML = `<div class="feedback ${good ? 'ok' : 'bad'}"><h3>${good ? 'נכון!' : 'לא בדיוק'}</h3><div class="small"><span dir="${Lg.dir}">${esc(a[0])}</span> = ${esc(a[1])}. דוגמה: <span class="tgt" dir="${Lg.dir}">${esc(a[2])}</span>${readHelp(a, lang) ? ` (${esc(readHelp(a, lang))})` : ''} – ${esc(a[3])}</div></div>`;
        app.querySelector('[data-a]').innerHTML = `<button class="btn ${good ? 'ok' : 'bad'} block">המשך</button>`;
        app.querySelector('[data-a] button').onclick = () => { i++; draw(); };
      });
    }
    app.querySelector('[data-x]').onclick = () => go(`alphabet-${lang}`);
  };
  draw();
}
function alphaQuiz(app, lang) {
  const Lg = LANGS[lang], qs = sample(Lg.alphabet, Math.min(10, Lg.alphabet.length));
  let i = 0, ok = 0;
  const draw = () => {
    if (i >= qs.length) {
      const score = Math.round(ok / qs.length * 100); LS(lang).alphabet = Math.max(LS(lang).alphabet, score); addXP(5 + ok);
      return resultScreen(app, { title: 'תרגול אותיות הושלם', score, correct: ok, total: qs.length, xp: 5 + ok, lang, onAgain: () => alphaQuiz(app, lang), onNext: () => alphabetView(app, lang), nextLabel: 'חזרה לאותיות' });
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
      if (canSpeak(lang) && autoplay()) speak(q[2], lang);
    });
  };
  draw();
}

// אם יש שיעור שנעצר באמצע – שואלים אם להמשיך
function askResume(app, key, start, fresh) {
  const ss = savedSession(key);
  if (!ss) return fresh ? fresh() : start(null);
  const total = ss.seq.length, at = Math.min(ss.i + 1, total);
  modal(`<h2>להמשיך מאיפה שעצרת?</h2><p class="muted">עצרת בשאלה ${at} מתוך ${total}.</p>
    <div class="bar"><i style="width:${Math.round(ss.i / total * 100)}%"></i></div>
    <div class="row"><button class="btn primary" data-cont style="flex:1">המשך מאיפה שעצרתי</button><button class="btn" data-new style="flex:1">התחל מחדש</button></div>`, {
    dismissible: false,
    onMount: (el, close) => {
      el.querySelector('[data-cont]').onclick = () => { close(); start(ss); };
      el.querySelector('[data-new]').onclick = () => { close(); clearSession(); fresh ? fresh() : start(null); };
    }
  });
}

// פעילות שנעצרה באמצע (שיעור, מבחן או חלק באלפבית) – לכפתורי "המשך מאיפה שעצרת"
export function currentActivity(lang) {
  let ss; try { ss = JSON.parse(localStorage.getItem('lingoheb-session') || 'null'); } catch { return null; }
  if (!ss || !ss.key || ss.i <= 0 || Date.now() - ss.ts > 3 * 864e5) return null;
  const [kind, l, a, b] = ss.key.split('-');
  if (l !== lang) return null;
  const total = ss.seq?.length || 0, at = Math.min(ss.i + 1, total);
  if (kind === 'lesson') { const u = unitOf(l, a); return u ? { href: `#lesson-${l}-${a}-${b}`, label: `יחידה ${a} · שיעור ${+b + 1}: ${u.title}`, at, total } : null; }
  if (kind === 'test') { const u = unitOf(l, a); return u ? { href: `#test-${l}-${a}`, label: `מבחן יחידה ${a}: ${u.title}`, at, total } : null; }
  if (kind === 'alpha') return { href: `#alphapart-${l}-${a}`, label: `${LANGS[l].alphabetTitle} · חלק ${+a + 1}`, at, total };
  return null;
}
