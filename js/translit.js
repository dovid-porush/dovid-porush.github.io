// תעתיק אוטומטי של רוסית לאותיות עבריות – עזר קריאה למתחילים.
// זה קירוב: לא מסמן הטעמה ולא את ה-О שנשמעת כמו א כשהיא לא מוטעמת.
const CONS = { б: 'ב', в: 'ו', г: 'ג', д: 'ד', ж: "ז'", з: 'ז', й: 'י', к: 'ק', л: 'ל', м: 'מ', н: 'נ', п: 'פּ', р: 'ר', с: 'ס', т: 'ט', ф: 'פ', х: 'ח', ц: 'צ', ч: "צ'", ш: 'ש', щ: "שצ'" };
const VOW = 'аеёиоуыэюя';
const FINAL = { מ: 'ם', נ: 'ן', צ: 'ץ', פ: 'ף' };

function word(w) {
  const s = w.toLowerCase();
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], prev = s[i - 1] || '', start = i === 0, afterV = VOW.includes(prev) || prev === 'ъ' || prev === 'ь';
    if (c === 'в') { out += start ? 'ו' : 'ב'; continue; }
    if (CONS[c]) { out += CONS[c]; continue; }
    switch (c) {
      case 'а': out += 'א'; break;
      case 'о': out += start ? 'או' : 'ו'; break;
      case 'у': out += start ? 'או' : 'ו'; break;
      case 'и': case 'ы': out += start ? 'אי' : 'י'; break;
      case 'э': out += start ? 'א' : 'ע'; break;
      case 'е': out += start || afterV ? 'יע' : 'ע'; break;
      case 'ё': out += 'יו'; break;
      case 'ю': out += 'יו'; break;
      case 'я': out += start || afterV ? 'יא' : 'יא'; break;
      case 'ь': out += "'"; break;
      case 'ъ': break;
      default: out += c;
    }
  }
  // אות סופית
  out = out.replace(/([מנצפ])(['׳]?)$/, (m, a, b) => (FINAL[a] || a) + b);
  return out.replace(/'$/, '');
}

export function ruToHeb(text) {
  return String(text || '').replace(/[А-Яа-яЁё]+/g, word);
}
// תעתיק לתצוגה לפי שפה (רוסית בלבד; יידיש כתובה באותיות עבריות, ואנגלית בלטינית)
export const autoPron = (text, lang) => (lang === 'ru' ? ruToHeb(text) : '');
