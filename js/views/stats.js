import { LANGS, LANG_ORDER, GLYPH, wordByKey } from '../content.js';
import { icon, esc, tgt, fmtMin } from '../ui.js';
import { S, ACH, studiedCount, unitProgress, langProgress, currentStreak, totalLessons } from '../core.js';
import * as srs from '../srs.js';
import { today } from '../store.js';

const DAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];

export default function statsView(app) {
  const s = S(), days = s.days;
  const tot = Object.values(days).reduce((a, d) => ({ secs: a.secs + d.secs, c: a.c + d.correct, w: a.w + d.wrong, xp: a.xp + d.xp }), { secs: 0, c: 0, w: 0, xp: 0 });
  const acc = tot.c + tot.w ? Math.round(tot.c / (tot.c + tot.w) * 100) : 0;
  const last14 = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = today(d); return { k, d, rec: days[k] || { xp: 0, secs: 0 } }; });
  const maxXp = Math.max(10, ...last14.map(x => x.rec.xp));
  const hard = LANG_ORDER.flatMap(l => srs.keysFor(l).filter(k => srs.isHard(s.cards[k]))).map(k => ({ k, w: wordByKey(k), c: s.cards[k] })).filter(x => x.w).sort((a, b) => b.c.w - a.c.w).slice(0, 12);
  const history = Object.entries(days).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 10);

  app.innerHTML = `<div class="stack">
    <div class="page-head"><h1>ההתקדמות שלך</h1><p class="muted">כל הנתונים נשמרים במכשיר הזה בלבד.</p></div>
    <div class="grid g4">
      <div class="tile">${icon('flame')}<b>${currentStreak()}</b><span>ימי רצף (שיא: ${s.streak.best})</span></div>
      <div class="tile">${icon('star')}<b>${s.xp}</b><span>XP בסך הכול</span></div>
      <div class="tile">${icon('book')}<b>${totalLessons()}</b><span>שיעורים הושלמו</span></div>
      <div class="tile">${icon('clock')}<b>${fmtMin(tot.secs)}</b><span>זמן לימוד</span></div>
      <div class="tile">${icon('target')}<b>${acc}%</b><span>אחוז הצלחה (${tot.c + tot.w} תשובות)</span></div>
      <div class="tile">${icon('cards')}<b>${LANG_ORDER.reduce((a, l) => a + studiedCount(l), 0)}</b><span>מילים שתורגלו</span></div>
    </div>

    <div class="card"><div class="spread"><h2>14 הימים האחרונים</h2><span class="muted small">XP ליום</span></div>
      <div class="chart" role="img" aria-label="גרף XP ב-14 הימים האחרונים">${last14.map(x => `<div class="col"><b>${x.rec.xp || ''}</b><i class="${x.rec.xp ? '' : 'zero'}" style="height:${Math.max(3, x.rec.xp / maxXp * 100)}%"></i><span>${DAYS[x.d.getDay()]}</span></div>`).join('')}</div></div>

    <h2>לפי שפה</h2>
    <div class="grid g3">${LANG_ORDER.map(l => {
      const Lg = LANGS[l], ls = s.langs[l], ks = srs.keysFor(l);
      const learned = ks.filter(k => srs.isLearned(s.cards[k])).length;
      const c = ks.reduce((a, k) => a + s.cards[k].c, 0), w = ks.reduce((a, k) => a + s.cards[k].w, 0);
      return `<div class="card stack" style="--accent:var(--${l})"><div class="row"><span class="brand-mark" style="background:var(--${l})">${GLYPH[l]}</span><h3>${Lg.name}</h3><span class="pill acc" style="margin-inline-start:auto">${Math.round(langProgress(l) * 100)}%</span></div>
        <div><div class="kv"><span>מילים שתורגלו</span><b>${studiedCount(l)} / ${Lg.allWords.length}</b></div>
        <div class="kv"><span>מילים שנלמדו היטב</span><b>${learned}</b></div>
        <div class="kv"><span>שיעורים</span><b>${Object.keys(ls.lessons).length} / ${Lg.units.reduce((a, u) => a + u.lessons.length, 0)}</b></div>
        <div class="kv"><span>מבחנים שעברת</span><b>${Object.values(ls.tests).filter(v => v >= 70).length} / ${Lg.units.length}</b></div>
        <div class="kv"><span>הצלחה בתרגילים</span><b>${c + w ? Math.round(c / (c + w) * 100) : 0}%</b></div>
        <div class="kv"><span>שיחות עם המורה</span><b>${ls.convos}</b></div>
        <div class="kv"><span>זמן לימוד</span><b>${fmtMin(ls.time)}</b></div></div>
        <div class="stack" style="gap:6px">${Lg.units.map(u => `<div class="row" style="flex-wrap:nowrap;gap:8px"><span class="small muted" style="width:20px">${u.id}</span><div class="bar" style="flex:1;height:8px"><i style="width:${unitProgress(l, u) * 100}%"></i></div></div>`).join('')}</div></div>`;
    }).join('')}</div>

    <div class="grid g2">
      <div class="card"><h2>מילים שאתה מתקשה בהן</h2>${hard.length ? hard.map(x => `<div class="vocab-item"><span class="brand-mark" style="background:var(--${x.w.lang});width:26px;height:26px;font-size:12px">${GLYPH[x.w.lang]}</span><div>${tgt(x.w.t, x.w.lang)}<div class="muted small">${esc(x.w.h)}</div></div><span class="pill bad">${x.c.w} טעויות</span></div>`).join('') + '<a class="btn sm" href="#review" style="margin-top:8px">חזרה עכשיו</a>' : '<p class="muted">עוד אין מילים קשות. הן יופיעו כאן אחרי טעויות חוזרות.</p>'}</div>
      <div class="card"><h2>היסטוריית למידה</h2>${history.length ? history.map(([k, d]) => `<div class="kv"><span>${new Date(k + 'T12:00').toLocaleDateString('he-IL', { weekday: 'short', day: 'numeric', month: 'numeric' })}</span><span class="muted small">${d.lessons} שיעורים · ${fmtMin(d.secs)} · ${d.correct}/${d.correct + d.wrong} נכון</span><b>${d.xp} XP</b></div>`).join('') : '<p class="muted">ההיסטוריה תופיע אחרי יום הלימוד הראשון.</p>'}</div>
    </div>

    <h2>הישגים</h2>
    <div class="grid g3">${ACH.map(a => `<div class="ach ${s.achievements[a.id] ? 'got' : ''}"><span class="badge">${icon(a.icon)}</span><div><b>${a.title}</b><div class="muted small">${a.desc}${s.achievements[a.id] ? ' · ' + new Date(s.achievements[a.id]).toLocaleDateString('he-IL') : ''}</div></div></div>`).join('')}</div>
  </div>`;
}
