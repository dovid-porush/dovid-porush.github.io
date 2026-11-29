// טעינת תוכן ופירוק פורמט הטקסט של יחידות ותרחישים
import { store } from './store.js';
import ru from './data/ru.js';
import en from './data/en.js';
import yi from './data/yi.js';
import scRu from './data/scenarios-ru.js';
import scEn from './data/scenarios-en.js';
import scYi from './data/scenarios-yi.js';

export const LESSON_SIZE = 7;
const raw = { ru, en, yi };
const rawSc = { ru: scRu, en: scEn, yi: scYi };
export const LANG_ORDER = ['ru', 'en', 'yi'];
export const GLYPH = { ru: 'Я', en: 'A', yi: 'א' };

function parseWords(lang, unitId, text) {
  return text.trim().split('\n').map((line, idx) => {
    const [t, p, h, e, eh, n, alt] = line.split('|').map(x => (x || '').trim());
    const w = { key: `${lang}|${unitId}|${idx}`, lang, unit: unitId, idx, t, h, e, eh, n, alts: (alt || '').split(';').map(x => x.trim()).filter(Boolean) };
    if (lang === 'yi') {
      // שתי הגיות: חסידית-הונגרית, וסטנדרטית (חב"ד/ירושלים) בסוגריים
      const m = (p || '').match(/^(.*?)\s*\((.*)\)\s*$/);
      w.ph = m ? m[1] : p; w.ps = m ? m[2] : p;
      Object.defineProperty(w, 'p', { get() { return store.state.profile.yiDialect === 'hasidic' ? this.ph : this.ps; }, enumerable: true });
    } else w.p = p;
    return w;
  }).filter(w => w.t && w.h);
}
function parseSentences(text) {
  return (text || '').trim().split('\n').map(l => { const [t, h, lit] = l.split('|').map(x => x.trim()); return { t, h, l: lit || '' }; }).filter(s => s.t && s.h);
}

export const LANGS = {};
for (const code of LANG_ORDER) {
  const L = raw[code];
  const units = L.units.map(u => {
    const words = parseWords(code, u.id, u.words);
    const sentences = parseSentences(u.sentences);
    const lessons = [];
    for (let i = 0; i < words.length; i += LESSON_SIZE) lessons.push(words.slice(i, i + LESSON_SIZE));
    // מיזוג שיעור אחרון קטן מדי
    if (lessons.length > 1 && lessons[lessons.length - 1].length < 4) { const last = lessons.pop(); lessons[lessons.length - 1].push(...last); }
    return { ...u, words, sentences, lessons };
  });
  LANGS[code] = { ...L, units, allWords: units.flatMap(u => u.words), scenarios: parseScenarios(rawSc[code]) };
}

export const wordByKey = key => { const [l, u, i] = key.split('|'); return LANGS[l]?.units.find(x => x.id === +u)?.words[+i]; };
export const unitOf = (lang, id) => LANGS[lang].units.find(u => u.id === +id);

// T/A/K/H/W/E – ראו קובצי התרחישים
function parseScenarios(text) {
  const out = [];
  for (const block of text.split(/^# /m).slice(1)) {
    const lines = block.split('\n');
    const [id, title, desc] = lines[0].split('|').map(s => s.trim());
    const sc = { id, title, desc, turns: [], end: null };
    let turn = null;
    for (const ln of lines.slice(1)) {
      const m = ln.match(/^([TAKHWE]):\s*(.*)$/); if (!m) continue;
      const [, tag, val] = m;
      const pair = () => { const [t, h] = val.split('|').map(s => s.trim()); return { t, h }; };
      if (tag === 'T') { turn = { say: pair(), answers: [], keys: [], hint: '', teach: null, any: false }; sc.turns.push(turn); }
      else if (tag === 'A' && turn) turn.answers.push(pair());
      else if (tag === 'K' && turn) { turn.keys = val.split(',').map(s => s.trim()).filter(Boolean); turn.any = turn.keys.includes('*'); turn.keys = turn.keys.filter(k => k !== '*'); }
      else if (tag === 'H' && turn) turn.hint = val;
      else if (tag === 'W' && turn) turn.teach = pair();
      else if (tag === 'E') sc.end = pair();
    }
    out.push(sc);
  }
  return out;
}
