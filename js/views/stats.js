import { LANGS, LANG_ORDER, GLYPH, wordByKey } from '../content.js';
import { icon, esc, tgt, fmtMin } from '../ui.js';
import { S, ACH, hasAch, studiedCount, unitProgress, langProgress, currentStreak, totalLessons, setLang } from '../core.js';
import * as srs from '../srs.js';
import { today } from '../store.js';

const DAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];

// כל הנתונים בדף הזה שייכים לשפה שנבחרה בלבד
export default function statsView(app) {
  const s = S(), lang = s.activeLang, Lg = LANGS[lang], ls = s.langs[lang];
  const dayOf = k => s.days[k]?.byLang?.[lang] || { xp: 0, secs: 0, lessons: 0, correct: 0, wrong: 0 };
  const recs = Object.keys(s.days).map(k => [k, dayOf(k)]).filter(([, d]) => d.xp || d.secs || d.correct || d.wrong);
  const tot = recs.reduce((a, [, d]) => ({ c: a.c + d.correct, w: a.w + d.wrong }), { c: 0, w: 0 });
  const acc = tot.c + tot.w ? Math.round(tot.c / (tot.c + tot.w) * 100) : 0;
  const last14 = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = today(d); return { k, d, rec: dayOf(k) }; });
  const maxXp = Math.max(10, ...last14.map(x => x.rec.xp));
  const ks = srs.keysFor(lang), learned = ks.filter(k => srs.isLearned(s.cards[k])).length;
  const hard = ks.filter(k => srs.isHard(s.cards[k])).map(k => ({ w: wordByKey(k), c: s.cards[k] })).filter(x => x.w).sort((a, b) => b.c.w - a.c.w).slice(0, 12);
  const history = recs.sort((a, b) => b[0].localeCompare(a[0])).slice(0, 10);
  const totalLs = Lg.units.reduce((a, u) => a + u.lessons.length, 0);
  const got = ACH.filter(a => hasAch(lang, a.id)).length;

  app.innerHTML = `<div class="stack">
    <div class="page-head"><h1>ההתקדמות שלך</h1><p class="muted">הנתונים כאן הם של ${Lg.name} בלבד. אפשר לעבור בין השפות:</p></div>
    <div class="lang-tabs">${LANG_ORDER.map(l => `<button class="lang-tab ${l === lang ? 'on' : ''}" data-l="${l}" style="--lc:var(--${l})"><span>${GLYPH[l]}</span>${LANGS[l].name}</button>`).join('')}</div>

    <div class="stat-tiles stats6">
      <div class="tile">${icon('flame')}<b>${currentStreak(lang)}</b><span>ימי רצף (שיא: ${ls.streak.best || 0})</span></div>
      <div class="tile">${icon('star')}<b>${ls.xp || 0}</b><span>נקודות XP</span></div>
      <div class="tile">${icon('book')}<b>${totalLessons(lang)}<small>/${totalLs}</small></b><span>שיעורים</span></div>
      <div class="tile">${icon('cards')}<b>${studiedCount(lang)}</b><span>מילים שתורגלו (${learned} נלמדו היטב)</span></div>
      <div class="tile">${icon('target')}<b>${acc}%</b><span>הצלחה (${tot.c + tot.w} תשובות)</span></div>
      <div class="tile">${icon('clock')}<b>${fmtMin(ls.time || 0)}</b><span>זמן לימוד</span></div>
    </div>

    <div class="grid g2">
      <div class="widget"><div class="widget-title">${icon('stats')} XP ב-14 הימים האחרונים</div>
        <div class="chart" role="img" aria-label="גרף XP">${last14.map(x => `<div class="col"><b>${x.rec.xp || ''}</b><i class="${x.rec.xp ? '' : 'zero'}" style="height:${Math.max(3, x.rec.xp / maxXp * 100)}%"></i><span>${DAYS[x.d.getDay()]}</span></div>`).join('')}</div></div>
      <div class="widget"><div class="widget-title">${icon('learn')} התקדמות ביחידות · ${Math.round(langProgress(lang) * 100)}%</div>
        <div class="stack" style="gap:8px">${Lg.units.map(u => `<div class="row" style="flex-wrap:nowrap;gap:10px"><span class="small muted" style="width:20px">${u.id}</span><span class="small" style="width:120px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(u.title)}</span><div class="bar" style="flex:1;height:8px"><i style="width:${unitProgress(lang, u) * 100}%"></i></div></div>`).join('')}</div>
        <div class="small muted">מבחנים שעברת: ${Object.values(ls.tests).filter(v => v >= 70).length} / ${Lg.units.length} · שיחות עם המורה: ${ls.convos || 0}</div></div>
    </div>

    <div class="grid g2">
      <div class="widget"><div class="widget-title">${icon('brain')} מילים שאתה מתקשה בהן</div>${hard.length ? hard.map(x => `<div class="vocab-item"><span></span><div>${tgt(x.w.t, lang)}<div class="muted small">${esc(x.w.h)}</div></div><span class="pill bad">${x.c.w} טעויות</span></div>`).join('') + '<a class="btn sm" href="#review" style="align-self:flex-start">חזרה עכשיו</a>' : `<p class="muted">עוד אין מילים קשות ב${Lg.name}.</p>`}</div>
      <div class="widget"><div class="widget-title">${icon('clock')} היסטוריית למידה</div>${history.length ? history.map(([k, d]) => `<div class="kv"><span>${new Date(k + 'T12:00').toLocaleDateString('he-IL', { weekday: 'short', day: 'numeric', month: 'numeric' })}</span><span class="muted small">${d.lessons} שיעורים · ${fmtMin(d.secs)} · ${d.correct}/${d.correct + d.wrong} נכון</span><b>${d.xp} XP</b></div>`).join('') : `<p class="muted">עוד לא למדת ${Lg.name}.</p>`}</div>
    </div>

    <div class="section-title"><h2>הישגים ב${Lg.name}</h2><span class="pill acc">${got} / ${ACH.length}</span></div>
    <div class="grid g3">${ACH.map(a => { const has = hasAch(lang, a.id), cur = Math.min(a.cur(s, lang), a.goal);
      return `<div class="ach ${has ? 'got' : ''}"><span class="badge">${icon(a.icon)}</span><div style="flex:1"><b>${a.title}</b><div class="muted small">${a.desc}</div>${has ? '' : `<div class="bar" style="height:6px;margin-top:6px"><i style="width:${cur / a.goal * 100}%"></i></div>`}</div></div>`; }).join('')}</div>

    <details class="card"><summary style="cursor:pointer;font-weight:600">סיכום כל השפות יחד</summary>
      <div class="stack" style="margin-top:12px">${LANG_ORDER.map(l => `<div class="kv"><span><b style="color:var(--${l})">${GLYPH[l]}</b> ${LANGS[l].name}</span><span class="muted small">${totalLessons(l)} שיעורים · ${studiedCount(l)} מילים · רצף ${currentStreak(l)}</span><b>${s.langs[l].xp || 0} XP</b></div>`).join('')}</div></details>
  </div>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { setLang(b.dataset.l); statsView(app); document.dispatchEvent(new Event('lingoheb-lang')); });
}
