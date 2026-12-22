// Every sentence the CEO sees, in one table, and the way a date is said. A second language is a second table.

export const LANGUAGE = "tr";
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

const two = (n) => String(n).padStart(2, "0");
// A bare day (2026-12-21) is that day here, not midnight in London.
const asDate = (when) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(when) ? `${when}T00:00` : when);

/** "00:41" */
export function hour(when) {
  const d = asDate(when);
  return `${two(d.getHours())}:${two(d.getMinutes())}`;
}
/** "22 Aralık 2026" */
export function date(when) {
  const d = asDate(when);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
/** "22 Aralık 2026 00:41" */
export const dateAndHour = (when) => `${date(when)} ${hour(when)}`;
/** "22 Aralık", with the year only when it is not this one, and the hour when the moment has one */
export function shortDate(when, now = new Date()) {
  const d = asDate(when);
  const day = d.getFullYear() === now.getFullYear() ? `${d.getDate()} ${MONTHS[d.getMonth()]}` : date(when);
  return String(when).includes("T") ? `${day} ${hour(when)}` : day;
}
/** "1,4 MB" */
export function size(bytes) {
  const step = [["GB", 1e9], ["MB", 1e6], ["KB", 1e3]].find(([, n]) => bytes >= n);
  if (!step) return `${bytes} bayt`;
  const n = bytes / step[1];
  return `${n.toFixed(n < 10 ? 1 : 0).replace(".", ",").replace(",0", "")} ${step[0]}`;
}

export const TEXT = {
  file: { // the Markdown files of the talks
    ceo: "Siz",
    opening: "Açılış yazısı",
    engineer: "Mühendis",
    engineerWorking: "Mühendis, çalışırken",
    lastAnswer: "Son cevap",
    noAnswer: "Henüz cevap yok.",
    talk: "Konuşma",
    earlier: "önceki hâli",
    standsAbove: "(Bu cevap yukarıda, en başta duruyor.)",
    picture: "(resim)",
    untitled: "Adsız konuşma",
  },

  greeting: (h) => (h < 5 ? "İyi geceler" : h < 11 ? "Günaydın" : h < 17 ? "İyi günler" : h < 22 ? "İyi akşamlar" : "İyi geceler"),
  ceo: "Muhittin Bey",
  lost: (when) => `Bağlantı koptu. Gördükleriniz ${dateAndHour(when)} anından kalma; bağlantı gelince kendiliğinden yenilenir.`,
  brokenRecord: "İş kaydının dosyası okunamıyor. Dosyaya dokunulmadı; gördükleriniz son sağlam hâlidir. Bir konuşmada \"iş kaydı bozuldu\" demeniz yeter.",

  office: {
    all: "Bütün işler", add: "Yeni iş", toGlass: "Cama yürü", back: "Geri çekil",
    count: (n) => (n ? `${n} yarım\nkalan iş` : "Yarım kalan\niş yok"), // written in the sky, in two lines
    page: (name, from, to, all) => `${name} · ${from === to ? from : `${from}–${to}`} / ${all}`,
    leftOver: (n) => (n ? `${n} iş kaldı` : "Hepsi bitti"),
    nth: (n) => `Bugünün ${n}. işi`,
    turn: { soz: "Sözünüzü bekliyor", bak: "Gözünüzü bekliyor", biz: "Sıra bizde", sira: "Sırasını bekliyor" },
    working: "Şu anda çalışılıyor",
    live: { working: "Konuşması şu anda çalışıyor", waiting: "Konuşması açık", open: "Konuşması açık" },
    since: (n) => `${n} gündür duruyor`,
    over: (when) => (when ? `${shortDate(when)} tarihinde bitti` : "Bitti"),
    sendBack: "Yerine dön", putBack: "Yerine koy", open: "Aç",
    asking: (title) => `${title}: konuşması VS Code'da açılıyor`,
    picked: (title) => `Bugünün işlerine alındı: ${title}`,
    unpicked: (title) => `Bugünün işlerinden çıktı: ${title}`,
    seen: (time) => `Son bakış ${time}`,
    elsewhere: "Ofisiniz yeni bir pencerede açıldı. Bu pencereyi kapatabilirsiniz.",
    notYet: "Ofisin sunucusu henüz cevap vermiyor. Cevap verince ofis kendiliğinden açılır.",
    noDesktop: "Masaüstünüz şu anda okunamıyor.",
    noRoom: "Ofis açılamadı, odanın dosyaları yerinde değil. Bir konuşmada \"ofis açılmıyor\" demeniz yeter.",
  },

  today: { title: "Bugün" },
  add: { hint: "Aklınıza gelen işi buraya söyleyin", button: "Ekle" },
  tabs: { done: "Bitenler", desktop: "Masaüstüm" },
  emptyTab: { done: "Henüz biten iş yok. Bir işe \"Bitti\" deyince burada durur.", desktop: "Masaüstünüz boş." },

  job: {
    pickButton: "Bugüne al", unpickButton: "Bugünden çıkar", talk: "Bu işi konuşalım", back: "Açık konuşmaya dön", done: "Bitti", reopen: "Geri getir",
    next: "Sırada ne var",
    noLeft: "Nerede kaldığı henüz yazılmadı.",
    noNext: "Sıradaki adım henüz yazılmadı",
  },

  desktop: {
    kinds: { program: "Program", page: "Sayfa", film: "Film", document: "Belge", picture: "Resim", sound: "Ses", folder: "Klasör", other: "Dosya" },
    trash: "Çöpe at",
  },

  say: {
    opened: (title) => `Yeni konuşma VS Code'da açıldı: ${title}`,
    starting: (title) => `Konuşma VS Code'da açılıyor: ${title}. Birkaç saniye içinde hazır olur.`,
    front: (title) => `Açık konuşma öne geldi: ${title}`,
    finished: (title) => `Bitti: ${title}`,
    reopened: (title) => `Geri geldi: ${title}`,
    undo: "Geri al",
    thingOpened: (title) => `Açıldı: ${title}`,
    thingTrashed: (title) => `Çöpe atıldı: ${title}`,
    added: (title) => `Eklendi: ${title}`,
  },
  whyNot: {
    closed: "VS Code açılamadı ya da holdingin penceresi gelmedi. Bir daha basın.",
    silent: "VS Code isteği aldı ama cevap vermedi. Sekmelerinize bakın; açılmadıysa bir daha basın.",
    starting: "Bu işin konuşması zaten açılıyor. Birkaç saniye içinde VS Code'da görürsünüz.",
    elsewhere: "Bu konuşma açık, ama VS Code'un bu penceresinde değil. İsterseniz yeni bir konuşma başlatın.",
    refused: "Bu istek kabul edilmedi. Hiçbir şey değişmedi.",
    failed: "VS Code'da açılamadı. Bir daha basın.",
    unknown: "Bu artık yerinde değil.",
    broken: "İş kaydının dosyası okunamıyor, bu yüzden hiçbir şey yazılmadı.",
    busy: "Kayda şu anda başka biri yazıyor. Bir daha basın.",
    invalid: "Ekran bu isteği doğru gönderemedi. Hiçbir şey değişmedi; sayfayı yenileyip bir daha deneyin.",
    "too-long": "Bu çok uzun, yazılamadı. Yazdığınız yerinde duruyor; kısaltıp bir daha deneyin.",
    empty: "Henüz bir şey yazmadınız.",
    "finished-already": "Bu işe zaten \"Bitti\" demiştiniz.",
    "not-finished": "Bu iş zaten listede duruyor.",
    "not-tied": "Bu konuşma o işe bağlı değil artık.",
    taken: "Bu iş zaten listede.",
    "not-opened": "Bu açılamadı. Masaüstünüzden kendiniz açmayı deneyin.",
    "not-trashed": "Bu çöpe atılamadı, yerinde duruyor.",
    "not-restored": "Geri alınamadı. Aynı adla yeni bir şey gelmiş olabilir; çöp kutunuzda duruyor.",
    forbidden: "Bu ekran eskimiş. Sayfayı yenileyin.",
    changed: "Bu dosya az önce değişti, çöpe atılmadı. Kart yenilendi; bakıp bir daha deneyin.",
    unreachable: "Ofisin sunucusu cevap vermedi. İşlemin olup olmadığı bağlantı gelince burada görünür.",
  },
};
