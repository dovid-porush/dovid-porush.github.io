// נרמול טקסט והשוואת תשובות
export function normalize(s, lang) {
  s = String(s || '').toLowerCase();
  s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); // הסרת סימני הטעמה (קירילית/לטינית)
  if (lang === 'ru') s = s.replace(/ё/g, 'е').replace(/й/g, 'й');
  if (lang === 'yi' || /[֐-׿]/.test(s)) {
    s = s.replace(/[֑-ׇ]/g, '') // ניקוד
      .replace(/װ/g, 'וו').replace(/ױ/g, 'וי').replace(/ײ/g, 'יי')
      .replace(/[׳']/g, "'").replace(/[״"]/g, '');
  }
  s = s.replace(/[’`]/g, "'").replace(/[.,!?¿¡;:«»„“”"()\[\]—–\-…]/g, ' ').replace(/\s+/g, ' ').trim();
  return s;
}

export function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i), cur = new Array(n + 1);
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}
export function similarity(a, b, lang) {
  a = normalize(a, lang); b = normalize(b, lang);
  if (!a && !b) return 1;
  return 1 - lev(a, b) / Math.max(a.length, b.length);
}
// חלופות: "мой / моя" או "children / kids"
export const variants = t => String(t).split(/\s+\/\s+/).map(x => x.trim()).filter(Boolean);
export function bestMatch(input, target, lang) {
  let best = 0;
  for (const v of variants(target)) best = Math.max(best, similarity(input, v, lang));
  return best;
}
// הגדרת מצבי תשובה בהקלדה
export function judgeTyped(input, target, lang) {
  const s = bestMatch(input, target, lang);
  if (s >= 0.999) return 'exact';
  if (s >= 0.84) return 'close';
  return 'wrong';
}
// מילים שחסרות בתשובה (לעזרה בהסבר)
export function missingWords(input, target, lang) {
  const have = new Set(normalize(input, lang).split(' '));
  return normalize(target, lang).split(' ').filter(w => w && !have.has(w));
}
export const tokens = (s) => String(s).replace(/[.,!?;:«»"]/g, ' ').split(/\s+/).filter(Boolean);
