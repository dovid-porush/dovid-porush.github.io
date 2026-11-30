import { LANGS, wordByKey } from '../content.js';
import { icon, esc, tgt, shuffle, sample, confetti, sfx, pron, prLine, autoplay } from '../ui.js';
import { S, LS, checkAchievements } from '../core.js';
import { Player, gen } from '../exercises.js';
import * as srs from '../srs.js';
import { speak, canSpeak, canListen, listenReason } from '../speech.js';
import { save, addXP, today, recordAnswer, bump } from '../store.js';
import { checkRewards } from '../rewards.js';
import { go } from '../app.js';
import { resultScreen } from './learn.js';

const GAMES = [
  { id: 'daily', title: 'חידון יומי', desc: '10 שאלות, פעם ביום, בונוס XP', icon: 'star' },
  { id: 'match', title: 'התאמת מילים', desc: 'שלושה סבבים של התאמת זוגות', icon: 'link' },
  { id: 'memory', title: 'משחק זיכרון', desc: 'הפוך קלפים ומצא מילה ותרגום', icon: 'grid' },
  { id: 'race', title: 'מרוץ נגד הזמן', desc: 'כמה תשובות נכונות ב-60 שניות?', icon: 'clock' },
  { id: 'ten', title: 'אתגר 10 מילים', desc: 'המילים הקשות שלך, בכתיבה', icon: 'target' },
  { id: 'fill', title: 'השלמת משפטים', desc: 'בחר את המילה החסרה', icon: 'pen' },
  { id: 'listen', title: 'אתגר האזנה', desc: 'שמע ובחר את המילה', icon: 'ear' },
  { id: 'speak', title: 'אתגר דיבור', desc: 'אמור מילים בקול', icon: 'mic' }
];

// מאגר מילים למשחקים: מילים שתורגלו, ואם אין מספיק – מהיחידות הפתוחות
function pool(lang, min = 12) {
  const Lg = LANGS[lang];
  const studied = srs.keysFor(lang).map(wordByKey).filter(Boolean);
  if (studied.length >= min) return studied;
  const open = Lg.units.filter(u => u.id <= Math.max(2, LS(lang).unlocked)).flatMap(u => u.words);
  return [...new Map([...studied, ...open].map(w => [w.key, w])).values()];
}
function hardest(lang) {
  const cards = S().cards;
  const ks = srs.keysFor(lang).sort((a, b) => (srs.isHard(cards[b]) - srs.isHard(cards[a])) || (cards[b].w - cards[a].w) || (cards[a].due - cards[b].due));
  const ws = ks.map(wordByKey).filter(Boolean);
  return ws.length >= 10 ? ws : [...ws, ...pool(lang)].filter((w, i, a) => a.findIndex(x => x.key === w.key) === i);
}

export function gamesView(app) {
  const lang = S().activeLang, Lg = LANGS[lang], quizDone = LS().quizDay === today();
  app.innerHTML = `<div class="stack"><div class="page-head"><h1>משחקים ואתגרים</h1><p class="muted">תרגול מהיר ב${Lg.name} עם המילים שלמדת. כל משחק מעדכן את החזרה החכמה.</p></div>
    <div class="grid g2">${GAMES.map(g => {
      const off = (g.id === 'listen' && !canSpeak(lang)) ;
      const note = g.id === 'daily' && quizDone ? ' · הושלם היום' : g.id === 'race' && LS().raceBest ? ` · שיא: ${LS().raceBest}` : off ? ' · דורש קול (לא זמין)' : g.id === 'speak' && !canListen(lang) ? ' · בהערכה עצמית' : '';
      return `<a class="card game-card" href="#game-${g.id}" style="${off ? 'opacity:.55' : ''}"><span class="gi">${icon(g.icon)}</span><div><h3>${g.title}</h3><p class="muted small">${g.desc}${note}</p></div></a>`;
    }).join('')}</div></div>`;
}

export function gameView(app, id) {
  const lang = S().activeLang, P = pool(lang), g = GAMES.find(x => x.id === id);
  if (!g) return go('games');
  const done = (r, xp, extra = '') => { addXP(xp); bump('games'); S().games.played++; save(); checkAchievements(); checkRewards(); resultScreen(app, { title: g.title, ...r, xp, lang, again: `#game-${id}`, next: '#games', nextLabel: 'למשחקים', extra }); };
  const run = (seq, after) => new Player(app, { lang, seq: seq.filter(Boolean), retry: false, onExit: () => go('games'), onFinish: after });

  if (id === 'daily') {
    const seq = sample(P, 10).map((w, i) => [gen.mc_t2h, gen.mc_h2t, gen.listen][i % 3](w, P));
    return run(seq, r => { const first = LS().quizDay !== today(); LS().quizDay = today(); done(r, first ? 15 + r.correct : r.correct, first ? '<span class="pill ok">בונוס יומי +15</span>' : '<span class="pill">הבונוס היומי כבר התקבל</span>'); });
  }
  if (id === 'match') return run([0, 1, 2].map(() => gen.match(sample(P, 5))), r => done(r, 5 + r.correct * 2));
  if (id === 'fill') return run(shuffle(P).map(w => gen.fill(w, P)).filter(Boolean).slice(0, 8), r => done(r, 4 + r.correct));
  if (id === 'ten') return run(hardest(lang).slice(0, 10).map((w, i) => (i % 2 ? gen.type(w) : null) || gen.mc_h2t(w, P)), r => done(r, 5 + r.correct));
  if (id === 'listen') {
    if (!canSpeak(lang)) { app.innerHTML = `<div class="player"><div class="result-hero"><h1>אתגר האזנה לא זמין</h1><p class="muted">${lang === 'yi' ? 'לא נמצא במכשיר קול גרמני, שבעזרתו האתר מקריא יידיש בקירוב. בדוק בהגדרות.' : 'הדפדפן הזה לא מספק קול לשפה. נסה Safari באייפון או Chrome במחשב.'}</p></div><div class="player-actions"><a class="btn" href="#games">חזרה</a><a class="btn primary" href="#settings">להגדרות</a></div></div>`; return; }
    return run(sample(P, 8).map(w => gen.listen(w, P)), r => done(r, 4 + r.correct));
  }
  if (id === 'speak') return run(sample(P.filter(w => !w.t.includes('...')), 6).map(w => gen.speak(w, lang)), r => done(r, 4 + r.correct, canListen(lang) ? '' : `<span class="pill warn">${esc(listenReason(lang).split('.')[0])}</span>`));
  if (id === 'memory') return memory(app, lang, P, done);
  if (id === 'race') return race(app, lang, P, done);
}

function memory(app, lang, P, done) {
  const ws = sample(P, 6), cards = shuffle(ws.flatMap(w => [{ w, side: 't' }, { w, side: 'h' }]));
  let open = [], found = 0, moves = 0; const t0 = Date.now();
  app.innerHTML = `<div class="player"><div class="spread"><a class="back" href="#games">${icon('chev')} משחקים</a><span class="pill acc" data-m>מהלכים: 0</span></div>
    <h2>משחק זיכרון</h2><p class="muted small">מצא כל מילה יחד עם התרגום שלה.</p>
    <div class="memory">${cards.map((c, i) => `<button class="mem" data-i="${i}"><span>${c.side === 't' ? tgt(c.w.t, lang) + prLine(pron(c.w, lang)) : esc(c.w.h)}</span></button>`).join('')}</div></div>`;
  app.querySelectorAll('.mem').forEach(b => b.onclick = () => {
    if (b.classList.contains('up') || b.classList.contains('done') || open.length >= 2) return;
    const c = cards[+b.dataset.i]; b.classList.add('up'); open.push([b, c]);
    if (c.side === 't' && canSpeak(lang) && autoplay()) speak(c.w, lang);
    if (open.length === 2) {
      moves++; app.querySelector('[data-m]').textContent = `מהלכים: ${moves}`;
      const [[b1, c1], [b2, c2]] = open;
      if (c1.w.key === c2.w.key) {
        sfx(true); setTimeout(() => { b1.classList.add('done'); b2.classList.add('done'); open = []; srs.review(c1.w.key, 4); if (++found === ws.length) { const correct = Math.max(0, ws.length * 2 - moves) ; done({ score: Math.round(ws.length / moves * 100), correct: ws.length, total: moves, mistakes: [] }, 10 + Math.max(0, 12 - moves) , `<span class="pill">${moves} מהלכים · ${Math.round((Date.now() - t0) / 1000)} שניות</span>`); } }, 350);
      } else setTimeout(() => { b1.classList.remove('up'); b2.classList.remove('up'); open = []; }, 900);
    }
  });
}

function race(app, lang, P, done) {
  let left = 60, right = 0, wrong = 0, timer; const mistakes = [];
  const draw = () => {
    const w = P[Math.floor(Math.random() * P.length)], flip = Math.random() < .5;
    const opts = shuffle([w, ...sample(P.filter(x => x.key !== w.key && x.h !== w.h), 3)]);
    app.innerHTML = `<div class="player"><div class="spread"><button class="icon-btn" data-x>${icon('x')}</button><span class="timer" data-t>${left}</span><span class="pill ok">${right} נכונות</span></div>
      <div class="card word-card"><div class="big-word">${flip ? esc(w.h) : tgt(w.t, lang)}</div>${flip ? '' : prLine(pron(w, lang))}</div>
      <div class="options">${opts.map((o, i) => `<button class="opt" data-i="${i}">${flip ? tgt(o.t, lang) + prLine(pron(o, lang)) : esc(o.h)}</button>`).join('')}</div></div>`;
    app.querySelector('[data-x]').onclick = () => { clearInterval(timer); go('games'); };
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      const ok = opts[+b.dataset.i] === w; recordAnswer(ok); sfx(ok); srs.review(w.key, ok ? 4 : 1);
      if (ok) right++; else { wrong++; mistakes.push({ w }); }
      b.classList.add(ok ? 'right' : 'wrong'); setTimeout(draw, ok ? 150 : 600);
    });
  };
  timer = setInterval(() => {
    left--; const t = app.querySelector('[data-t]'); if (t) t.textContent = left;
    if (!document.body.contains(t) && left > 0 && !location.hash.includes('race')) { clearInterval(timer); return; }
    if (left <= 0) {
      clearInterval(timer);
      const best = (LS().raceBest || 0) < right; if (best) LS().raceBest = right; S().games.raceBest = Math.max(S().games.raceBest || 0, right);
      done({ score: right + wrong ? Math.round(right / (right + wrong) * 100) : 0, correct: right, total: right + wrong, mistakes }, 5 + right, best ? `<span class="pill ok">שיא חדש: ${right}!</span>` : `<span class="pill">השיא שלך: ${LS().raceBest}</span>`);
    }
  }, 1000);
  draw();
}
