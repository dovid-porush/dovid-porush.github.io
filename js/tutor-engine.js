// מנוע המורה לשיחה.
// גרסה 1: ScenarioTutor – מורה מבוסס תרחישים ומשוב חכם (לא בינה מלאכותית).
// הממשק (start / reply / repeat / hint) מאפשר להוסיף בעתיד מנוע מבוסס מודל שפה (למשל LLMTutor)
// עם אותו ממשק, בלי לשנות את מסך השיחה.
import { normalize, similarity, missingWords } from './text.js';

const SCRIPT = { ru: /[Ѐ-ӿ]/, en: /[a-z]/i, yi: /[א-ת]/ };

export class ScenarioTutor {
  constructor(scenario, lang, level = 'beginner') {
    Object.assign(this, { sc: scenario, lang, level });
    this.i = 0; this.attempts = 0; this.score = { ok: 0, mid: 0, bad: 0 }; this.learned = [];
  }
  get turn() { return this.sc.turns[this.i]; }
  get done() { return this.i >= this.sc.turns.length; }
  start() { return [this.tutorMsg(this.turn)]; }
  tutorMsg(t) { return { role: 'tutor', t: t.say.t, h: t.say.h }; }

  // הערכת תשובה: 'ok' | 'mid' | 'bad' | 'lang' (לא בשפת היעד)
  evaluate(text, turn = this.turn) {
    const n = normalize(text, this.lang);
    if (!n) return { kind: 'bad', sim: 0 };
    if (!SCRIPT[this.lang].test(text)) return { kind: 'lang', sim: 0 };
    let best = 0, model = turn.answers[0];
    for (const a of turn.answers) { const s = similarity(text, a.t, this.lang); if (s > best) { best = s; model = a; } }
    const keyHit = turn.keys.filter(k => n.includes(normalize(k, this.lang))).length;
    if (best >= 0.8) return { kind: 'ok', sim: best, model };
    if (keyHit >= 1 || turn.any) return { kind: best >= 0.55 || keyHit >= 2 || turn.any ? 'ok-free' : 'mid', sim: best, model };
    return { kind: best >= 0.5 ? 'mid' : 'bad', sim: best, model };
  }

  // מקבל טקסט מהמשתמש ומחזיר הודעות המשך
  reply(text) {
    const turn = this.turn, out = [], ev = this.evaluate(text);
    const model = turn.answers[0];
    if (ev.kind === 'lang') {
      out.push({ role: 'fb', kind: 'mid', text: `ענית בעברית או בשפה אחרת. נסה לענות ב${this.langName()}. ${turn.hint}` });
      return { messages: out, advanced: false };
    }
    if (ev.kind === 'ok' || ev.kind === 'ok-free') {
      this.score.ok++;
      let fb = ev.kind === 'ok' && ev.sim > 0.95 ? 'מצוין! תשובה טבעית ומדויקת.' : 'יפה, הבנתי אותך!';
      if (ev.kind === 'ok-free' && ev.sim < 0.8) fb += ` ניסוח טבעי נוסף: «${ev.model.t}» (${ev.model.h}).`;
      out.push({ role: 'fb', kind: 'ok', text: fb });
    } else {
      this.attempts++;
      const miss = missingWords(text, model.t, this.lang).slice(0, 4);
      if (this.attempts < 2) {
        out.push({ role: 'fb', kind: ev.kind === 'mid' ? 'mid' : 'bad', text: `${ev.kind === 'mid' ? 'כמעט!' : 'לא בדיוק.'} ${turn.hint}${miss.length ? ` חסרות מילים כמו: ${miss.join(', ')}.` : ''} נסה שוב.` });
        return { messages: out, advanced: false };
      }
      this.score[ev.kind === 'mid' ? 'mid' : 'bad']++;
      out.push({ role: 'fb', kind: 'bad', text: `אפשר לענות כך: «${model.t}» – ${model.h}. נמשיך הלאה.` });
    }
    if (turn.teach) { this.learned.push(turn.teach); out.push({ role: 'teach', t: turn.teach.t, h: turn.teach.h }); }
    this.attempts = 0; this.i++;
    if (this.done) { if (this.sc.end) out.push({ role: 'tutor', t: this.sc.end.t, h: this.sc.end.h, end: true }); }
    else out.push(this.tutorMsg(this.turn));
    return { messages: out, advanced: true };
  }
  skip() {
    const turn = this.turn, model = turn.answers[0];
    this.score.bad++; this.attempts = 0; this.i++;
    const out = [{ role: 'fb', kind: 'mid', text: `דילגת. תשובה אפשרית: «${model.t}» – ${model.h}` }];
    if (this.done) { if (this.sc.end) out.push({ role: 'tutor', t: this.sc.end.t, h: this.sc.end.h, end: true }); }
    else out.push(this.tutorMsg(this.turn));
    return { messages: out };
  }
  suggestions() { return this.done ? [] : this.turn.answers.map(a => a.t); }
  hint() { return this.done ? '' : this.turn.hint; }
  langName() { return { ru: 'רוסית', en: 'אנגלית', yi: 'יידיש' }[this.lang]; }
}

// דוגמה לממשק עתידי (לא פעיל):
// export class LLMTutor { constructor(scenario, lang, level, client) {...} start() {...} async reply(text) {...} }
