// Every sentence the CEO sees, in one table, and the way a date is said. A second language is a second table.

export const LANGUAGE = "tr";
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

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
/** "22 Aralık 2026 Salı" */
export const dateAndDay = (when) => `${date(when)} ${DAYS[asDate(when).getDay()]}`;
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

  page: "İşlerim",
  greeting: (h) => (h < 5 ? "İyi geceler" : h < 11 ? "Günaydın" : h < 17 ? "İyi günler" : h < 22 ? "İyi akşamlar" : "İyi geceler"),
  ceo: "Muhittin Bey",
  waiting: (n) => (n ? [`${n} iş`, " sizden söz bekliyor."] : ["Hiçbir iş", " sizden söz beklemiyor."]),
  toLookAt: (n) => [`${n} iş`, " bakmanız için hazır."],
  working: (n) => [`${n} konuşma`, " şu anda çalışıyor."],
  nobodyWorks: ["Hiçbir konuşma", " şu anda çalışmıyor."],
  lastLook: (when) => `Son bakış: ${dateAndHour(when)}`,
  reading: (done, total) => `Eski konuşmalar okunuyor: ${total} konuşmanın ${done} tanesi okundu.`,
  lost: (when) => `Bağlantı koptu: bu ekran ${dateAndHour(when)} anından beri yeni bir şey göremiyor. Gördükleriniz o andan kalma. Bağlantı gelince kendiliğinden yenilenir.`,
  brokenRecord: "İş kaydının dosyası okunamıyor. Dosyaya dokunulmadı; gördükleriniz son sağlam hâlidir. Bir konuşmada \"iş kaydı bozuldu\" demeniz yeter.",
  brokenUnknown: "İş kaydının dosyası okunamıyor, bu yüzden işler şu anda gösterilemiyor. Dosyaya dokunulmadı. Bir konuşmada \"iş kaydı bozuldu\" demeniz yeter.",
  brokenDetail: "Mühendise not:",
  dark: "Koyu görünüm",
  light: "Açık görünüm",

  today: {
    title: "Bugün",
    empty: "Bugün için henüz bir iş seçmediniz.",
    emptyHow: "Aşağıdaki işlerden birinin yanındaki yuvarlağa basın. İlk bastığınız 1, sonraki 2 olur.",
    emptyNoJobs: "Aklınıza gelen ilk işi aşağıya yazın.",
    allDone: "Bugün için seçtiğiniz işlerin hepsi bitti.",
    earlier: "Öne al",
    earlierOf: (title) => `Öne al: ${title}`,
    removeOf: (title) => `Bugünden çıkar: ${title}`,
    left: "Önceki günlerde seçip bitirmedikleriniz duruyor:",
    takeAll: "Hepsini bugüne al",
    take: (title) => `Bugüne al: ${title}`,
    dropAll: "Hepsini bırak",
  },

  add: {
    label: "Yeni bir iş",
    hint: "Aklınıza gelen işi buraya söyleyin",
    button: "Ekle",
    today: "Bugüne de seç",
  },

  tabs: { his: "Sizi bekliyor", ours: "Bizde", later: "Sırası gelecek", done: "Bitenler", talks: "Konuşmalar", desktop: "Masaüstüm" },
  tabsLabel: "İşler ve konuşmalar",
  emptyTab: {
    his: "Sizi bekleyen iş yok.",
    ours: "Şu anda bizim elimizde iş yok.",
    later: "Sırasını bekleyen iş yok.",
    done: "Henüz biten iş yok. Bir iş bitince \"Bitti\" dersiniz, tarihiyle burada durur.",
    talks: "Henüz okunan bir konuşma yok.",
    desktop: "Masaüstünüz boş.",
  },
  forHisEye: "Bakmanız için hazır",
  areas: {
    temel: "Holdingin temeli", linkler: "Linkler", gelir: "Gelir", studyo: "Web stüdyosu", duzen: "Çalışma düzeni", bilgisayar: "Bilgisayar", diger: "Diğer işler",
  },

  live: { working: "Şu anda çalışıyor", waiting: "Açık, sizi bekliyor", open: "Açık" },
  liveJob: { working: "Konuşması şu anda çalışıyor", waiting: "Konuşması açık, sizi bekliyor", open: "Konuşması açık" },
  // A talk that belongs to several jobs lights them all, so it is named.
  liveShared: {
    working: (title) => `Şu anda çalışan konuşma: ${title}`, waiting: (title) => `Açık, sizi bekleyen konuşma: ${title}`, open: (title) => `Açık konuşma: ${title}`,
  },
  loose: { title: "Açık, ama hiçbir işe bağlı değil", read: "Oku", front: "Öne getir" },

  job: {
    pick: (n, title) => `Bugünün ${n}. işi yap: ${title}`,
    picked: (n, title) => `Bugünün ${n}. işi. Bugünden çıkar: ${title}`,
    pickButton: "Bugüne seç",
    unpickButton: "Bugünden çıkar",
    talk: "Bu işi konuşalım",
    talkOf: (title) => `Bu işi konuşalım: ${title}`,
    back: "Açık konuşmaya dön",
    backOf: (title) => `Açık konuşmaya dön: ${title}`,
    fresh: "Yeni konuşma başlat",
    done: "Bitti",
    doneOf: (title) => `Bitti: ${title}`,
    drop: "Listeden çıkar",
    dropOf: (title) => `Listeden çıkar: ${title}`,
    reopen: "Geri getir",
    finishedOn: (when) => `${shortDate(when)} tarihinde bitti`,
    talkedOn: (when) => `Son konuşma ${shortDate(when)}`,
    left: "Nerede kaldı",
    next: "Sırada ne var",
    noLeft: "Nerede kaldığı henüz yazılmadı.",
    noNext: "Sıradaki adım henüz yazılmadı. Bu işi konuşunca yazılır.",
    started: (when) => `${date(when)} tarihinde başladı`,
    note: "Bu işe bir not",
    noteHint: "Bu iş için bir not söyleyin",
    noteButton: "Not düş",
    talks: "Konuşmaları",
    noTalks: "Bu işe bağlı konuşma yok.",
    untie: "Bu işten ayır",
    untieOf: (title) => `Bu işten ayır: ${title}`,
    sources: "Dosyaları",
    history: "Neler oldu",
    close: "Kapat",
  },

  talk: {
    noAnswer: "Bu konuşmada henüz biten bir cevap yok.",
    hisLast: "Sizin son sözünüz",
    whole: "Konuşmanın tamamını göster",
    lastOnly: "Yalnız son cevabı göster",
    openFile: "Dosyasını VS Code'da aç",
    read: (title) => `Oku: ${title}`,
    loading: "Konuşma getiriliyor",
    failed: "Bu konuşma şu anda getirilemedi.",
    again: "Yeniden dene",
    from: "Okuduğunuz konuşma",
    alsoOf: "Aynı konuşma şu işlere de bağlı:",
    ofJobs: "Bağlı olduğu işler",
    noJob: "Hiçbir işe bağlı değil.",
    tie: "Bir işe bağla",
    tieButton: "Bağla",
    began: (when) => `${dateAndHour(when)} başladı`,
    last: (when) => `son yazı ${dateAndHour(when)}`,
    picture: "Konuşmadaki resim",
    archived: "Bu eski konuşma, saklanan dosyasından okunuyor.",
    empty: "Henüz bir şey konuşulmadı.",
    noTime: "Henüz söz yok",
  },

  who: { ceo: "Siz", session: "Mühendis" },
  // What happened to a job, by the change's name in the record: as he did it, and as a session did.
  log: {
    ceo: {
      added: "işi eklediniz", linked: "bir konuşma bağladınız", unlinked: "bir konuşmayı ayırdınız", finished: "\"bitti\" dediniz",
      reopened: "geri getirdiniz", picked: "bugüne seçtiniz", unpicked: "bugünden çıkardınız", note: "not düştünüz",
    },
    session: {
      added: "işi ekledi", changed: "işin yazısını yeniledi", ready: "\"bakmanız için hazır\" dedi", linked: "konuşmasını bağladı",
    },
    other: "bir değişiklik oldu",
  },

  dropped: "Listeden çıkardıklarınız",
  desktop: {
    kinds: { program: "Programlar", page: "Sayfalar", film: "Filmler", document: "Belgeler", picture: "Resimler", sound: "Sesler", folder: "Klasörler", other: "Diğer dosyalar" },
    openOf: (title) => `Aç: ${title}`,
    opening: "Açılıyor",
    trash: "Çöpe at",
    trashOf: (title) => `Çöpe at: ${title}`,
    trashed: "Çöpe attıklarınız",
  },

  say: {
    asking: "VS Code'a soruluyor",
    opened: (title) => `Yeni konuşma VS Code'da açıldı: ${title}`,
    starting: (title) => `Konuşma VS Code'da açılıyor: ${title}. Birkaç saniye içinde hazır olur.`,
    front: (title) => `Açık konuşma öne geldi: ${title}`,
    shown: "Dosya VS Code'da açıldı.",
    finished: (title) => `Bitti: ${title}`,
    reopened: (title) => `Geri geldi: ${title}`,
    undo: "Geri al",
    undoOf: (title) => `Geri al: ${title}`,
    dropped: (title) => `Listeden çıktı: ${title}`,
    thingOpened: (title) => `Açıldı: ${title}`,
    thingTrashed: (title) => `Çöpe atıldı: ${title}`,
    added: (title) => `Eklendi: ${title}`,
    noted: "Notunuz işe yazıldı.",
    tied: (title) => `Konuşma bağlandı: ${title}`,
    untied: "Konuşma bu işten ayrıldı.",
    dismiss: "Bildirimi kapat",
  },
  whyNot: {
    closed: "VS Code açık değil ya da holdingin penceresi kapalı. Onu açıp bir daha basın.",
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
    unreachable: "Ekranın sunucusu cevap vermiyor. Hiçbir şey değişmedi.",
  },
};
