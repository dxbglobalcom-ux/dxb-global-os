// Which words of a sentence are a password or a pin he, or the engineer, spoke of. What is done with them stands in secrets.mjs.

const NAMES = /(?:[şsŞS][iıİI]fre|parola|password|passwort)|(?<![\p{L}\p{N}])pin(?!terest|n|g|point|board)(?![\p{N}])(?=[\p{L}'’]{0,8}(?![\p{L}\p{N}]))/giu;
// "şifreleme", "şifreli", "şifresiz": about encoding, or about having none; no pin and no given value follows it.
const NOT_ITS_OWN = /^(?:le[mnyd]|l[iı](?![mk])|s[iı]z|less)/iu;
const NEAR = 120; // characters from the word to a value
const NEAR_DIGITS = 3; // words from the word to a value of digits alone
const QUOTES = "\"'`“”„‘’«»";
const OUTER = /^["'`“”„‘’«»()[\]{}<>*_,:;?…]+|["'`“”„‘’«»()[\]{}<>*_,:;?…]+$/gu;

const UNITS = "tl|try|usd|eur|euro|dolar|lira|[kmgt]b|[kmg]?hz|px|piksel|fps|ms|sn|dk|mm|cm|km|kg|saat|dakika|saniye|gün|tane|adet|bit|byte|watt|kişi";
const COUNTED = new RegExp(`^(?:${UNITS}|kere|kez|defa|kelime|karakter|satır|sayfa|dosya|hane|yıl|port|takipçi)`, "iu");
const COUNTER = /^(?:port|saat|satır|sayfa|yıl|pid)\p{L}{0,3}:?$/iu;

const NEVER = [
  /^\d{1,4}[./-]\d{1,2}[./-]\d{1,4}/, // a date
  /^\d{1,2}[:.]\d{2}/, // an hour
  /^20[23]\d$/, // the years of every date
  /^v?\d+(\.\d+)+/i, // a version
  /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,
  /^(?:https?:|www\.|[~.]?\/|\.\.\/|~|[a-z]:\\)|[/\\].*[/\\]/i, // an address or a path
  /^[^@\s]+@[\w-]+(\.[\w-]+)*\.[a-z]{2,}$/i, // a mail address
  /\.(md|txt|pdf|png|jpe?g|webp|gif|svg|html?|css|m?js|cjs|tsx?|jsonl?|py|sh|sql|csv|tsv|xlsx?|docx?|zip|mp[34]|mov|wav|ya?ml|toml|log|env|service)$/i,
  /^\d[\d.,]*[x×]\d+$/i, // a size, 3440x1440
  /^[a-z_-]+\d*=\d*$/i, // a setting, or a count: restarts=0
  new RegExp(`^\\d[\\d.,]*(?:${UNITS})\\p{Ll}{0,5}$`, "iu"), // an amount, 10.000TL
  // Words of our own work and its tools: they stand in every talk, and must never be hidden there.
  /^dxb-|^localhost\b|^[\w.-]+:\d{2,5}$|^(?:B|C|LV|YE)\d{1,3}$/,
  /^(gpt|claude|opus|sonnet|haiku|fable|gemini|sol|astra|kling|flux|codex|veo|seedance|sora|qwen|llama|deepseek|mistral|whisper|nano)[-\d]/i,
  /^(?:rtx|gtx|rx|sha|md|aes|rsa|utf|base|wpa|ipv|usb|hdmi|ddr|oauth)[-_]?\d{1,4}(?:[-_]?(?:ti|super|xt|psk|gb|cbc|gcm))*$/i,
  /^(?:web|mp|win|windows|iphone|ubuntu|node|python|php)[-_]?\d{1,2}$|^(?:1password|h\.?26[45]|n8n|k8s)$/i,
];
const NOT_FAR = [ // only right beside the word such a value may be a password
  /[/\\@]/,
  /^[0-9a-f]{7,40}$/, // a commit, perhaps
  /^\d[\d.,]*\p{Ll}{0,5}$/iu,
];
/** A commit's hash, though it stands beside the word: long, or letters and digits by turns (79f3297f, not cafe2024). */
const isHash = (core) => /^[0-9a-f]{7,40}$/.test(core) && (core.length > 13 || /\d[a-f]+\d|[a-f]\d+[a-f]/.test(core));

// What is often said after "şifre:" and is no password. The stems take any ending, the words stand alone.
const STEMS = ["değiş", "gerek", "isten", "istiyor", "istemi", "sorul", "soruyor", "sormuyor", "unut", "bilin", "bilmi", "hatırla", "kayıt", "kaydet",
  "girildi", "girilme", "yazıl", "verildi", "verilme", "bekli", "kasada", "telefon", "ekran", "bizde", "sizde", "bende", "sende", "onda", "nerede",
  "require", "option", "string", "undefined", "unknown", "change", "missing", "example", "default", "incorrect", "correct", "reset", "input", "process\\.", "keine"];
const ALONE = ["yoktu", "vardı", "evet", "hayır", "aynı", "aynısı", "eski", "eskisi", "yeni", "yenisi", "doğru", "yanlış", "lazım", "hazır", "tamam",
  "gizli", "açık", "kapalı", "zorunlu", "nedir", "neydi", "kimde", "hangi", "hangisi", "sonra", "önce", "şimdi", "benim", "senin", "bizim", "için", "olan",
  "burada", "orada", "şöyle", "böyle", "none", "null", "true", "false", "text", "number", "hidden", "secret", "wrong", "empty", "same", "this", "that",
  "your", "their", "field", "value", "test", "here", "with", "from", "leer", "nicht"];
const ORDINARY = new RegExp(`^(?:(?:${STEMS.join("|")}).*|${ALONE.join("|")})$`, "iu");

/** A word without what stands around it and without an ending after an apostrophe: "Zorb7'yi" is Zorb7. */
const bare = (word) => word.replace(OUTER, "").replace(/(?<=\S)['’]\p{Ll}{1,6}$/u, "").replace(OUTER, "");
/** The same without the full stop or exclamation mark that may close it. */
export const coreOf = (word) => bare(word).replace(/[.!]+$/, "");
const isMixed = (core) => /\p{L}/u.test(core) && /\d/.test(core);
const isDigits = (core) => /^\d{4,12}$/.test(core);
const isOneOf = (shapes, core) => shapes.some((shape) => shape.test(core));
/** A word with letters and digits that is nothing else by its looks. */
export const looksLikeOne = (core) => core.length >= 5 && core.length <= 64 && isMixed(core) && !isOneOf(NEVER, core) && !isOneOf(NOT_FAR, core);

// After the word: its ending, "bu" or "is", then ":" or "=" and the value, on this line or alone on the next; or the value in quotes.
const NEXT_LINE = `(?:\\n[ \\t${QUOTES}*]*(?=\\S+[ \\t]*(?:\\n|$)))?`;
const GIVEN = new RegExp(`^[\\p{L}'’]*(?:[ \\t]+(?:[bş]u(?:dur)?|is|ist))?[${QUOTES}*_]*[ \\t]*`
  + `(?:[:=][ \\t${QUOTES}*]*${NEXT_LINE}|(?<=[ \\t])[${QUOTES}](?=\\S+[${QUOTES}]))([^\\s${QUOTES}*]+)`, "iu");

/** The value given directly after the word, with its place in `rest`, or null. */
function givenAfter(rest) {
  const found = rest.match(GIVEN);
  if (!found || NOT_ITS_OWN.test(rest)) return null;
  const value = bare(found[1]);
  const core = coreOf(value);
  if (core.length < 4 || value.length > 64 || isOneOf(NEVER, core) || isHash(core)) return null;
  if (!/\d/.test(core) && (ORDINARY.test(core) || !/\p{L}{3}/u.test(core) || /[$(){}<>]/.test(core))) return null;
  return { value, at: found[0].length - found[1].length + found[1].indexOf(value) };
}

/**
 * The passwords and pins a text speaks of, in order. `onlyGiven`: only values given directly (`şifresi: …`) with a digit
 * in them, for the engineer's words, who writes about passwords all day.
 */
export function spokenSecrets(text, { onlyGiven = false } = {}) {
  const names = [...text.matchAll(NAMES)].map((m) => ({ from: m.index, to: m.index + m[0].length }));
  if (!names.length) return [];
  const found = []; // { at, value }
  for (const { to } of names) {
    const given = givenAfter(text.slice(to, to + 200));
    if (given && (!onlyGiven || /\d/.test(given.value))) found.push({ value: given.value, at: to + given.at });
  }
  if (!onlyGiven) found.push(...besideOrNear(text, names));
  return [...new Set(found.sort((a, b) => a.at - b.at).map(({ value }) => value))];
}

/** The values that only stand beside the word, or not far from it. */
function besideOrNear(text, names) {
  const words = [...text.matchAll(/\S+/g)].map((m) => ({ word: m[0], from: m.index, to: m.index + m[0].length }));
  let at = 0;
  const placed = names.map((name) => { // with the number of the word it stands in
    while (words[at].to < name.to) at += 1;
    return { ...name, word: at };
  });
  let first = 0; // of `placed`: the first name that is not yet too far behind
  return words.flatMap(({ word, from }, i) => {
    const value = bare(word);
    const core = coreOf(value);
    const start = from + word.indexOf(value);
    const end = start + value.length;
    while (first < placed.length && start - placed[first].to > NEAR) first += 1;
    let until = first;
    while (until < placed.length && placed[until].from - end <= NEAR) until += 1;
    const near = placed.slice(first, until);
    const others = near.filter((n) => n.to <= start || n.from >= end); // "Parola12" is not beside itself
    const isGiven = near.some((n) => n.word === i) && /[:=]/.test(word); // "parola:zorblat", read by givenAfter
    if (!others.length || isGiven || value.length > 64 || isOneOf(NEVER, core)) return [];
    const steps = Math.min(...others.filter((n) => n.word !== i).map((n) => Math.abs(n.word - i)));
    if (isDigits(core)) {
      const isMeant = others.some((n) => !NOT_ITS_OWN.test(text.slice(n.to, n.to + 12)));
      const counts = COUNTED.test(words[i + 1]?.word ?? "") || COUNTER.test(words[i - 1]?.word ?? "");
      return steps <= NEAR_DIGITS && isMeant && !counts ? [{ value, at: start }] : [];
    }
    if (steps === 1 && isMixed(core)) return core.length >= 4 && !isHash(core) ? [{ value, at: start }] : [];
    return value.length >= 6 && looksLikeOne(core) ? [{ value, at: start }] : [];
  });
}

/** Finds the words in a text, whatever their capitals, with a full stop that closes one; digits not inside a longer number or date. */
export function patternOf(cores) {
  const literal = [...cores].sort((a, b) => b.length - a.length).map((core) => {
    const plain = core.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return isDigits(core) ? `(?<!\\d[.,:/-])${plain}(?![.,:/-]\\d)` : plain;
  });
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${literal.join("|")})(?![\\p{L}\\p{N}])[.!]?`, "giu");
}
