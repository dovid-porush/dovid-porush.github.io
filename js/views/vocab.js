import { LANGS, wordByKey } from '../content.js';
import { icon, esc, tgt, yx, toast, sfx, pron, prLine, autoplay } from '../ui.js';
import { S } from '../core.js';
import { sayDue, sayLearned } from './listen.js';
import * as srs from '../srs.js';
import { speak, canSpeak } from '../speech.js';
import { addXP, recordAnswer, bump } from '../store.js';
import { checkRewards } from '../rewards.js';
import { go } from '../app.js';

let filter = 'all', query = '';
const FILTERS = [['all', 'הכול'], ['due', 'לחזרה'], ['hard', 'מילים קשות'], ['learned', 'נלמדו'], ['seen', 'בתרגול'], ['new', 'חדשות']];

export function vocabView(app) {
  const lang = S().activeLang, Lg = LANGS[lang], cards = S().cards;
  const due = srs.dueKeys(lang).length, sd = sayDue(lang).length, sl = sayLearned(lang).length;
  const counts = { learned: 0, hard: 0, seen: 0 };
  Lg.allWords.forEach(w => { const c = cards[w.key]; if (srs.isLearned(c)) counts.learned++; if (srs.isHard(c)) counts.hard++; if (c) counts.seen++; });
  app.innerHTML = `<div class="stack">
    <div class="page-head"><h1>אוצר מילים – ${Lg.name}</h1><p class="muted">${Lg.allWords.length} מילים בקורס · ${counts.seen} בתרגול · ${counts.learned} נלמדו · ${counts.hard} קשות</p></div>
    ${sd || sl ? `<div class="card row" style="justify-content:space-between">
      <div class="row" style="flex-wrap:nowrap"><span class="gi" style="width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)">${icon('brain')}</span>
      <div><h3>חזרה חכמה</h3><p class="muted small">${due ? `${due} מילים מחכות לחזרה לפי לוח הזמנים שלך` : counts.seen ? 'אין מילים לחזרה כרגע – כל הכבוד!' : 'מילים נכנסות לחזרה אחרי שלומדים אותן בשיעורים'}</p></div></div>
      <a class="btn ${due ? 'primary' : ''}" href="#review">${due ? 'התחל חזרה' : 'חזרה חופשית'}</a></div>
    <div class="card row" style="justify-content:space-between">
      <div class="row" style="flex-wrap:nowrap"><span class="gi" style="width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--ok) 16%,transparent);color:var(--ok)">${icon('mic')}</span>
      <div><h3>חזרת דיבור</h3><p class="muted small">${sd ? `${sd} משפטים מחכים – אומרים אותם בקול` : sl ? 'אין משפטים לחזרה כרגע. אפשר לתרגל חופשי.' : 'משפטים מהשלב "דבר" בשיעורים נכנסים לכאן'}</p></div></div>
      <a class="btn ${sd ? 'primary' : ''}" href="#saydrill">${sd ? 'התחל' : 'תרגול חופשי'}</a></div>` : ''}
    <div class="seg" role="tablist">${FILTERS.map(([k, t]) => `<button class="${filter === k ? 'on' : ''}" data-f="${k}">${t}</button>`).join('')}</div>
    <input type="search" data-q placeholder="חיפוש מילה בעברית או ב${Lg.name}…" value="${esc(query)}">
    <div class="card" data-list></div></div>`;
  const list = app.querySelector('[data-list]');
  const draw = () => {
    const q = query.trim().toLowerCase();
    const ws = Lg.allWords.filter(w => {
      const c = cards[w.key];
      if (filter === 'due' && !srs.isDue(c)) return false;
      if (filter === 'hard' && !srs.isHard(c)) return false;
      if (filter === 'learned' && !srs.isLearned(c)) return false;
      if (filter === 'seen' && !c) return false;
      if (filter === 'new' && c) return false;
      return !q || w.t.toLowerCase().includes(q) || w.h.includes(q);
    });
    const canS = canSpeak(lang), showP = S().profile.showPron;
    list.innerHTML = ws.length ? ws.slice(0, 400).map(w => {
      const c = cards[w.key], lv = srs.level(c);
      return `<div class="vocab-item" data-k="${w.key}">
        ${canS ? `<button class="speak-btn" data-say aria-label="השמע">${icon('sound')}</button>` : '<span></span>'}
        <div><div>${tgt(w.t, lang)} ${srs.isHard(c) ? '<span class="pill bad">קשה</span>' : srs.isLearned(c) ? '<span class="pill ok">נלמדה</span>' : c?.flag === 'review' ? '<span class="pill warn">לחזרה</span>' : ''}</div>
          <div class="muted small">${esc(w.h)}${showP && w.p ? ' · <bdi>' + esc(w.p) + '</bdi>' : ''}</div>
          ${w.e ? `<div class="small" style="margin-top:3px"><span class="tgt" dir="${Lg.dir}">${esc(yx(w.e, lang))}</span> <span class="muted">– ${esc(w.eh)}</span>${prLine(pron(w.e, lang))}</div>` : ''}
          <div class="row" style="margin-top:8px;gap:6px">
            <button class="btn sm" data-a="known">${icon('check')} אני מכיר</button>
            <button class="btn sm" data-a="hard">עדיין מתקשה</button>
            <button class="btn sm" data-a="review">${icon('refresh')} לחזור עליה</button></div></div>
        <span class="lvl" title="רמת שליטה">${[1, 2, 3, 4, 5].map(n => `<i class="${lv >= n ? 'on' : ''}"></i>`).join('')}</span></div>`;
    }).join('') : `<p class="muted" style="padding:20px;text-align:center">${filter === 'due' ? 'אין מילים לחזרה כרגע.' : filter === 'hard' ? 'אין מילים קשות – יפה!' : filter === 'learned' ? 'עוד אין מילים שנלמדו היטב. מילה נחשבת נלמדה אחרי כמה חזרות מוצלחות בהפרש של ימים.' : 'לא נמצאו מילים.'}</p>`;
    list.querySelectorAll('.vocab-item').forEach(row => {
      const w = wordByKey(row.dataset.k);
      row.querySelector('[data-say]')?.addEventListener('click', e => speak(w, lang, { btn: e.currentTarget }));
      row.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
        const a = b.dataset.a;
        if (a === 'known') { srs.markKnown(w.key); toast('סומנה כמילה מוכרת'); }
        if (a === 'hard') { srs.markHard(w.key); toast('נוספה למילים הקשות'); }
        if (a === 'review') { srs.markReview(w.key); toast('תופיע בחזרה הבאה'); }
        draw();
      });
    });
  };
  app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; vocabView(app); });
  app.querySelector('[data-q]').oninput = e => { query = e.target.value; draw(); };
  draw();
}

// חזרה בכרטיסיות לפי לוח הזמנים
export function reviewView(app) {
  const lang = S().activeLang, Lg = LANGS[lang];
  let keys = srs.dueKeys(lang);
  let free = false;
  if (!keys.length) { // חזרה חופשית על מילים שנלמדו/קשות
    keys = srs.keysFor(lang).sort((a, b) => (S().cards[b].w - S().cards[b].c) - (S().cards[a].w - S().cards[a].c)).slice(0, 15); free = true;
  }
  keys = keys.slice(0, 20).filter(k => wordByKey(k));
  if (!keys.length) {
    app.innerHTML = `<div class="player"><div class="result-hero"><h1>עוד אין מילים לחזרה</h1><p class="muted">מילים נכנסות לחזרה החכמה אחרי שלומדים אותן בשיעור. התחל שיעור ראשון והן יופיעו כאן.</p></div><div class="player-actions"><a class="btn primary" href="#learn">לשיעורים</a></div></div>`;
    return;
  }
  let i = 0, ok = 0;
  const draw = () => {
    if (i >= keys.length) {
      addXP(ok + 3); checkRewards();
      app.innerHTML = `<div class="player"><div class="result-hero"><div class="score">${ok}/${keys.length}</div><h1>החזרה הושלמה</h1><p class="muted">+${ok + 3} XP. המערכת תזמן כל מילה מחדש לפי התשובה שלך.</p></div><div class="player-actions"><a class="btn" href="#vocab">לאוצר המילים</a><a class="btn primary" href="#home">לבית</a></div></div>`;
      return;
    }
    const w = wordByKey(keys[i]), showP = S().profile.showPron;
    app.innerHTML = `<div class="player"><div class="player-top"><button class="icon-btn" data-x>${icon('x')}</button><div class="bar"><i style="width:${i / keys.length * 100}%"></i></div><span class="muted small">${i + 1}/${keys.length}</span></div>
      <div class="ex-kind">${free ? 'חזרה חופשית' : 'חזרה חכמה'} · נסה להיזכר בפירוש ואז הפוך את הכרטיס</div>
      <div class="card flash" data-flip>
        <div class="big-word">${tgt(w.t, lang)}</div>
        ${canSpeak(lang) ? `<button class="speak-btn" data-say>${icon('sound')}</button>` : ''}
        <div data-back hidden class="stack" style="align-items:center">
          ${showP && w.p ? `<div class="muted"><bdi>${esc(w.p)}</bdi></div>` : ''}<div style="font-size:22px;font-weight:600">${esc(w.h)}</div>
          ${w.e ? `<div class="example"><div><span class="tgt" dir="${Lg.dir}">${esc(yx(w.e, lang))}</span><span class="muted small" style="display:block">${esc(w.eh)}</span></div></div>` : ''}</div>
        <div data-tap class="muted small">הקש כדי לראות את התשובה</div></div>
      <div class="player-actions" data-a><button class="btn primary block" data-show>הצג תשובה</button></div></div>`;
    app.querySelector('[data-x]').onclick = () => go('vocab');
    const sb = app.querySelector('[data-say]'); if (sb) { sb.onclick = e => { e.stopPropagation(); speak(w, lang, { btn: sb }); }; if (autoplay()) speak(w, lang); }
    const show = () => {
      app.querySelector('[data-back]').hidden = false; app.querySelector('[data-tap]').hidden = true;
      app.querySelector('[data-a]').innerHTML = `<div class="rate" style="width:100%">
        <button class="btn bad" data-q="1">שוב<small style="color:#fff">לא זכרתי</small></button>
        <button class="btn" data-q="3">קשה<small>בקושי</small></button>
        <button class="btn" data-q="4">טוב<small>זכרתי</small></button>
        <button class="btn ok" data-q="5">קל<small style="color:#fff">מיד</small></button></div>`;
      app.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const q = +b.dataset.q; srs.review(w.key, q); recordAnswer(q >= 3); bump('reviews'); sfx(q >= 3); if (q >= 3) ok++; i++; draw(); });
    };
    app.querySelector('[data-flip]').onclick = show; app.querySelector('[data-show]').onclick = e => { e.stopPropagation(); show(); };
  };
  draw();
}
