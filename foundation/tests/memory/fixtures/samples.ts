// All examples are invented. The marker is the private part of a caught
// sentence, never a public word like "secret" in the name of the rule.
type Sample = { text: string; caught: boolean; marker: string };
export const prefix = "sk" + "-";
const tail = "zqvwx7" + "zqvwx7" + "zqvw"; // 16
export const risky = prefix + tail;
export const card = "3" + "8".repeat(11) + "5"; // 13, checksum checked independently
export const value = "Qx" + "9zVw"; // 6
const short = "Qx" + "9zV"; // 5
export const edge = "\u00a0\u00ad\u061c\u1680\u180e\u2000\u200a\u200b\u200f\u202a\u202e\u202f\u205f\u2060\u206f\u3000\ufeff";
export const controls = "\x01\t\n\v\f\r\x1f\x7f\x85\x9f\u2028\u2029";
export const badLines = ["", " a", "a ", ...[...edge].flatMap(c => [c + "a", "a" + c]), ...[...controls].map(c => "a" + c + "b")];
export const tagged = ["\u{E0000}", "\u{E0041}", "\u{E007F}"].flatMap(tag =>
  [tag + "Visible", "Vis" + tag + "ible", "Visible" + tag]);

export function samples() {
  const cases: Sample[] = [];
  const hit = (text: string, marker: string) => cases.push({ text, marker, caught: true });
  const pass = (...texts: string[]) => texts.forEach(text => cases.push({ text, marker: "", caught: false }));

  const start = "-----" + "BEGIN ";
  const end = "PRIVATE" + " KEY";
  hit(start + end, "-----"); // 0 optional characters
  hit("Here " + start + "Q9 Z".repeat(10) + end, "Q9 Z"); // 40
  hit("Bir " + start + "Q9 Z " + end + " var", "Q9 Z");
  pass("----" + "BEGIN " + end, start + end.slice(0, -1), start + "Q".repeat(41) + end, start + "z" + end);

  const addedPrefix = "sb_" + "secret_";
  for (const p of [prefix, addedPrefix, "sk_" + "live_", "sk_" + "test_", "rk_" + "live_", "gh" + "p_", "gh" + "o_",
    "gh" + "s_", "github_" + "pat_", "gl" + "pat-", "xo" + "xb-", "xo" + "xp-", "AI" + "za", "wh" + "sec_"]) {
    hit(p + tail, tail);
    hit("Bir (" + p + tail + ") var", tail);
    pass(p + tail.slice(1), "x" + p + tail, "_" + p + tail, "-" + p + tail, p.toUpperCase() + tail); // 15
  }
  hit('"' + addedPrefix + tail + '"', tail);
  pass('"' + addedPrefix.toUpperCase() + tail + '"');
  hit(prefix + tail + "q", tail); // 17
  hit(prefix + "Q_9-" + "Q_9-".repeat(3), "Q_9-"); // 16
  const aws = "AK" + "IA";
  const upper = "QW9Z".repeat(4); // 16
  hit(aws + upper, upper);
  hit("Bir (" + aws + upper + ") var", upper);
  pass(aws + upper.slice(1), aws + "a" + upper.slice(1), "9" + aws + upper, aws.toLowerCase() + upper); // 15

  const head = "ey" + "J";
  const segment = "Q_9-" + "Q_9-"; // 8
  const jwt = head + [segment, segment, segment].join(".");
  hit(jwt, segment);
  hit(head + [segment + "Z", segment + "9", segment + "X"].join("."), segment); // 9 each
  hit("Bir (" + jwt + ") var", segment);
  for (const i of [0, 1, 2]) {
    const parts = [segment, segment, segment];
    parts[i] = segment.slice(1); // 7
    pass(head + parts.join("."));
  }
  pass("a" + jwt, "-" + jwt, jwt.toLowerCase());
  const scheme = "x" + "://";
  hit(scheme + ":z@", "/:z@"); // no name, one password character
  hit(scheme + "q" + ":" + "z" + "@", "q:z@"); // one each
  hit("Link HtTpS" + "://" + "q:" + value + ":x@host here", value);
  pass(scheme + "q:@", scheme + "q:z", scheme + "x/y:z@", scheme + "q:z/x@");

  const turkish = ["şŞ", "iİIı", "fF", "rR", "eE"].reduce(
    (starts, letters) => starts.flatMap(s => [...letters].map(c => s + c)), [""]);
  const addedWords = ["passwort", "kennwort", "contraseña", "mot de passe", "senha", "пароль", "كلمة المرور"];
  const passwords = ["password", "passwd", "pwd", "parola", "Şifresi", ...turkish, ...addedWords];
  const addedLabels = ["secret key", "access key"];
  const labels = ["secret", ...["api key", "access token", "auth token", ...addedLabels].flatMap(label =>
    [" ", "_", "-", "", "\t", "\u00a0"].map(join => label.replace(" ", join)))];
  for (const word of [...passwords, ...labels]) {
    hit(word + "=" + value, value);
    hit("Bir db_" + word + ": " + value + " var", value);
    pass(word + ":" + short, "y" + word + "=" + value); // 5
  }
  const letters = "Qxz" + "VwZ"; // 6, no digit
  for (const word of labels) pass(word + "=" + letters);
  for (const label of [...addedWords, ...addedLabels]) {
    for (const word of new Set([label, label.toUpperCase()])) {
      if (addedWords.includes(label)) hit(word + "=" + letters, letters);
      for (const quote of ["", '"', "'", "”", "’"]) {
        hit("Field " + word + quote + " : " + value, value);
      }
      pass(word + '"=' + short);
    }
  }
  for (const word of ["SECRET_KEY", "AWS_SECRET_ACCESS_KEY"]) {
    hit(word + "=" + value, value);
    hit(word + '"=' + value, value);
    pass(word + "=" + short, word + "=" + letters);
  }
  hit('{"password"' + ':"' + value + '"}', value);
  hit("Şifresi" + "’ = " + value, value);
  hit("ACCESS-KEY" + "çğİöşü”=" + value, value);
  pass("ACCESS-KEY" + "çğİöşüa”=" + value, "password" + "''=" + value);
  for (const word of ["PASSWORD", "AUTH-TOKEN", "SECRET", "API KEY", "ACCESS_TOKEN", "ŞİFRE"]) {
    hit("my-" + word + "çğİöşü = " + value, value); // 6 suffix letters
    pass(word + "çğİöşüa=" + value); // 7
  }
  for (const letter of "çÇğĞıİöÖşŞüÜaZ8") pass(letter + risky, letter + "pwd" + "=" + value);
  hit("ж" + risky, tail);
  hit("ж" + "pwd" + "=" + value, value);
  for (const blank of [" ", "\t", "\u00a0"]) hit("pwd" + blank + ":" + blank + value, value);
  for (const space of "\t\n\v\f\r \u00a0") {
    pass("pwd" + "=" + short + space + "z", scheme + "x:" + short + space + "z@");
  }
  hit("password" + ": " + "minimum eight", "minimum");
  hit("secret" + "=" + "QxzVwZ" + "9", "QxzVwZ9");

  const sixteen = "4" + "8".repeat(14) + "7";
  hit(card, card);
  hit("Bir " + sixteen + " var", sixteen);
  hit("5" + "8".repeat(15) + "3", "8888"); // 17
  hit("6" + "8".repeat(17) + "7", "8888"); // 19
  for (const number of ["2" + "8".repeat(14) + "1", "9" + "8".repeat(14) + "6"]) hit(number, number);
  hit(sixteen + " 12/34", sixteen);
  hit(sixteen + " 123", sixteen);
  hit("1 " + card, card);
  hit("1-" + card, card);
  hit("1 " + sixteen + " 123", sixteen);
  pass("+" + sixteen + " 123", sixteen + "123", "2" + "8".repeat(14) + "0", "9" + "8".repeat(14) + "7");
  for (const separator of [" ", "-", "\t", "\u00a0"]) {
    const grouped = ["4888", "8888", "8888", "8887"].join(separator);
    hit(grouped, grouped);
    hit(grouped + separator + "123", grouped);
    pass("+" + grouped, "+" + grouped + separator + "123");
  }
  pass("+" + card, "4" + "8".repeat(10) + "7", "4" + "8".repeat(18) + "7", // 12, 20
    "3" + "8".repeat(11) + "6", "7" + "8".repeat(14) + "0",
    "1" + card, "sifre" + "=" + value,
    "Color token: yellow", "the secret: an old recipe", "the client changed its password page",
    "şifre ekranı koyu olsun", "+49 30 1234 5678", "€ 4.500,00", "https://example.test/blue",
    "İşin ilk aşamasında müşterinin ölçüsünü aldık. Çizim için koyu yeşil, başlık için açık gri seçti.");
  return cases;
}
