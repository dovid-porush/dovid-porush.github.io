// קול: הקראה (SpeechSynthesis) וזיהוי דיבור (SpeechRecognition) – יכולות מובנות בדפדפן, ללא שירות בתשלום.
import { store } from './store.js';
import { LANGS } from './content.js';
import { romanizeYi } from './yiddish.js';

const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
let voices = [];
function loadVoices() { if (synth) voices = synth.getVoices() || []; }
loadVoices();
if (synth) synth.onvoiceschanged = loadVoices;

export const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isStandalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

const PREFS = { 'ru-RU': ['Milena', 'Google русский', 'Yuri'], 'en-US': ['Samantha', 'Google US English', 'Alex', 'Aaron'], 'de-DE': ['Anna', 'Google Deutsch'] };
export function voiceFor(bcp) {
  if (!voices.length) loadVoices();
  const pre = bcp.slice(0, 2).toLowerCase();
  const list = voices.filter(v => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith(pre));
  if (!list.length) return null;
  for (const name of PREFS[bcp] || []) { const v = list.find(x => x.name.includes(name)); if (v) return v; }
  return list.find(v => v.lang.replace('_', '-') === bcp && v.localService) || list.find(v => v.lang.replace('_', '-') === bcp) || list[0];
}

// האם אפשר להשמיע שפה מסוימת
export function canSpeak(lang) {
  if (!synth) return false;
  if (lang === 'yi') return store.state.profile.yiVoice !== false && (!voices.length || !!voiceFor('de-DE'));
  const bcp = LANGS[lang].tts;
  if (!voices.length) return true; // ברשימות שנטענות מאוחר (Chrome) – ננסה
  return !!voiceFor(bcp);
}
export const speechSupport = () => ({ synth: !!synth, recog: !!SR, voices: voices.length });

// המרה גסה של תעתיק לטיני של יידיש לכתיב גרמני, כדי שקול גרמני יקרא אותו בקירוב. ניסיוני בלבד.
export function yiToGerman(p) {
  let s = String(p || '').split('(')[0].split(' / ')[0].trim().toLowerCase();
  s = s.replace(/tsh/g, '§1').replace(/sh/g, '§2').replace(/kh/g, '§3').replace(/zh/g, '§4').replace(/ts/g, '§5')
    .replace(/ay/g, '§6').replace(/ey/g, '§7').replace(/oy/g, '§8')
    .replace(/z/g, 's').replace(/v/g, 'w').replace(/y/g, 'j')
    .replace(/§1/g, 'tsch').replace(/§2/g, 'sch').replace(/§3/g, 'ch').replace(/§4/g, 'sch').replace(/§5/g, 'z')
    .replace(/§6/g, 'ai').replace(/§7/g, 'ej').replace(/§8/g, 'eu');
  return s;
}

let currentBtn = null;
// item: {t, p} או טקסט; lang: ru/en/yi
export function speak(textOrItem, lang, { rate, btn, onend } = {}) {
  if (!synth) return false;
  let text = typeof textOrItem === 'string' ? textOrItem : textOrItem.t;
  let bcp = LANGS[lang]?.tts;
  if (lang === 'yi') {
    // אין קול יידיש בדפדפנים: קול גרמני קורא תעתיק לטיני (ההגייה החסידית של המילה, או תעתיק אוטומטי של המשפט)
    if (store.state.profile.yiVoice === false) return false;
    const p = typeof textOrItem === 'string' ? null : textOrItem.p;
    text = yiToGerman(p || romanizeYi(text)); bcp = 'de-DE';
  }
  text = text.replace(/\.\.\./g, ',').replace(/\s\/\s/g, ', ');
  try {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = bcp; const v = voiceFor(bcp); if (v) u.voice = v;
    u.rate = rate ?? store.state.profile.rate ?? 0.9;
    if (currentBtn) currentBtn.classList.remove('playing');
    if (btn) { btn.classList.add('playing'); currentBtn = btn; }
    u.onend = u.onerror = () => { btn?.classList.remove('playing'); onend && onend(); };
    synth.speak(u);
    return true;
  } catch { return false; }
}
export const stopSpeaking = () => { try { synth?.cancel(); } catch { } };

// זיהוי דיבור
// באייפון, כשהאתר נפתח מאייקון במסך הבית, אפל חוסמת זיהוי דיבור – אז עוברים להקלטה והשוואה
export const isStandaloneIOS = isIOS && (navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));
const ASR_BLOCK = 'lingoheb-asr-blocked';
export const asrBlocked = () => { try { return !!localStorage.getItem(ASR_BLOCK); } catch { return false; } };
export const setAsrBlocked = v => { try { v ? localStorage.setItem(ASR_BLOCK, '1') : localStorage.removeItem(ASR_BLOCK); } catch { } };
export function canListen(lang) { return !!SR && !!LANGS[lang]?.asr && !isStandaloneIOS && !asrBlocked(); }
export function listenReason(lang) {
  if (lang === 'yi') return 'זיהוי דיבור ביידיש אינו נתמך באף דפדפן.';
  if (SR && isStandaloneIOS) return 'באפליקציה שבמסך הבית אפל לא מאפשרת למחשב לשמוע ולבדוק אותך (ב-Safari הרגיל זה כן עובד).';
  if (SR && asrBlocked()) return 'זיהוי הדיבור חסום בטלפון הזה, אז המחשב לא יכול לבדוק אותך.';
  if (!SR) return isIOS ? 'הדפדפן הזה לא מאפשר זיהוי דיבור. באייפון נסה לפתוח ב-Safari (ולא מתוך אפליקציה אחרת), וודא ש-Siri והכתבה מופעלים בהגדרות.' : 'הדפדפן הזה לא תומך בזיהוי דיבור. ב-Chrome או ב-Edge במחשב, וב-Safari באייפון, זה בדרך כלל עובד.';
  return '';
}
const ERR = {
  'not-allowed': 'אין הרשאה למיקרופון. אשר גישה למיקרופון בהגדרות הדפדפן ונסה שוב.',
  'service-not-allowed': 'זיהוי הדיבור חסום במכשיר הזה. באייפון: הגדרות ← Siri ← הפעל, וגם הכתבה במקלדת.',
  'no-speech': 'לא שמעתי כלום. נסה לדבר קרוב יותר למיקרופון.',
  'audio-capture': 'לא נמצא מיקרופון.',
  'network': 'זיהוי הדיבור דורש חיבור לאינטרנט.',
  'language-not-supported': 'הדפדפן לא תומך בזיהוי דיבור בשפה הזו.',
  'aborted': 'ההקלטה הופסקה.'
};
let active = null;
export function listen(lang, { onStart } = {}) {
  return new Promise((resolve, reject) => {
    if (!canListen(lang)) return reject(new Error(listenReason(lang)));
    stopSpeaking();
    try { active?.abort(); } catch { }
    const r = new SR(); active = r;
    r.lang = LANGS[lang].asr; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    let done = false;
    const to = setTimeout(() => { try { r.stop(); } catch { } }, 9000);
    r.onstart = () => onStart && onStart();
    r.onresult = e => {
      done = true; clearTimeout(to);
      const res = e.results[0]; const alts = [...res].map(a => a.transcript);
      resolve({ transcript: alts[0] || '', alternatives: alts });
    };
    r.onerror = e => { clearTimeout(to); if (e.error === 'service-not-allowed') setAsrBlocked(true); if (!done) { done = true; const er = new Error(ERR[e.error] || 'שגיאה בזיהוי הדיבור: ' + e.error); er.code = e.error; reject(er); } };
    r.onend = () => { clearTimeout(to); if (!done) { done = true; reject(new Error(ERR['no-speech'])); } };
    try { r.start(); } catch (err) { clearTimeout(to); reject(new Error('לא ניתן להפעיל את המיקרופון: ' + err.message)); }
  });
}
export const stopListening = () => { try { active?.stop(); } catch { } };

// הקראה בעברית (לשיעור האזנה). אם אין קול עברי – מחזיר false ומאפשר להציג טקסט במקום
export const canSpeakHe = () => !!synth && !!voiceFor('he-IL');
export function speakHe(text, { onend, rate = 1 } = {}) {
  const v = synth && voiceFor('he-IL');
  if (!v) return false;
  try {
    const u = new SpeechSynthesisUtterance(text); u.lang = 'he-IL'; u.voice = v; u.rate = rate;
    u.onend = u.onerror = () => onend && onend();
    synth.speak(u); return true;
  } catch { return false; }
}

// ---------- הקלטה עצמית (עובדת גם כשזיהוי הדיבור חסום) ----------
export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
export function recordClip({ maxMs = 4000, onStart } = {}) {
  return new Promise(async (resolve, reject) => {
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { return reject(new Error('אין הרשאה למיקרופון. אשר גישה למיקרופון ונסה שוב.')); }
    stopSpeaking();
    const chunks = [], rec = new MediaRecorder(stream);
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); resolve(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/mp4' }))); };
    rec.start(); onStart && onStart(() => rec.state === 'recording' && rec.stop());
    setTimeout(() => rec.state === 'recording' && rec.stop(), maxMs);
  });
}
