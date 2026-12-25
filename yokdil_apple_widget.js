// ============================================================================
// ARSLANOĞLU GROUP • YÖKDİL SOSYAL 80+ CANLI KELİME WIDGET'I (Scriptable)
// iPhone • iPad • MacBook (Ana Ekran + Kilit Ekranı)
// Canlı "Bilmiyorum ⭐" listeni buluttan otomatik çeker ve gün boyu hatırlatır!
// ============================================================================

const APP_URL = "https://aliemrearslan.github.io/yokdil-sosyal-80/";
const API_URL = "https://api.github.com/repos/aliemrearslan/yokdil-sync-state/contents/sync.json";
const RAW_URL = "https://raw.githubusercontent.com/aliemrearslan/yokdil-sync-state/main/sync.json";
const CACHE_NAME = "yokdil_80_widget_cache_v1.json";

const FALLBACK_WORDS = [
  {
    id: "g2_3",
    day: 2,
    word: "delicate",
    pos: "sıfat (adj)",
    tr: "hassas, narin, kırılgan",
    syn: "fragile, weak, sensitive",
    ant: "robust, sturdy",
    colloc: "delicate balance / delicate issue",
    en: "Early treaties required a delicate balance between rival states.",
    en_tr: "Erken dönem antlaşmalar, rakip devletler arasında hassas bir denge gerektiriyordu."
  }
];

async function loadSyncData() {
  const fm = FileManager.local();
  const cachePath = fm.joinPath(fm.documentsDirectory(), CACHE_NAME);

  // 1) Önce anlık (cache'siz) GitHub API'den çek
  try {
    const req = new Request(API_URL);
    req.timeoutInterval = 10;
    req.headers = {
      "Accept": "application/vnd.github.raw+json",
      "User-Agent": "YOKDIL-80-Apple-Widget"
    };
    const data = await req.loadJSON();
    if (data && Array.isArray(data.widgetWords)) {
      try { fm.writeString(cachePath, JSON.stringify(data)); } catch (_) {}
      return { data, source: "live" };
    }
  } catch (_) {}

  // 2) Yedek: GitHub Raw CDN
  try {
    const req2 = new Request(RAW_URL + "?t=" + Math.floor(Date.now() / 60000));
    req2.timeoutInterval = 10;
    const data2 = await req2.loadJSON();
    if (data2 && Array.isArray(data2.widgetWords)) {
      try { fm.writeString(cachePath, JSON.stringify(data2)); } catch (_) {}
      return { data: data2, source: "cdn" };
    }
  } catch (_) {}

  // 3) Çevrimdışı (uçak modu vb.): Son yerel önbellek
  if (fm.fileExists(cachePath)) {
    try {
      const cached = JSON.parse(fm.readString(cachePath));
      if (cached && Array.isArray(cached.widgetWords)) {
        return { data: cached, source: "offline" };
      }
    } catch (_) {}
  }

  return { data: { widgetWords: FALLBACK_WORDS, streakDays: [] }, source: "fallback" };
}

function makeGoldObsidianBg() {
  const g = new LinearGradient();
  g.locations = [0, 0.55, 1];
  g.colors = [
    new Color("#0C0A09"),
    new Color("#171412"),
    new Color("#241C11")
  ];
  g.startPoint = new Point(0, 0);
  g.endPoint = new Point(1, 1);
  return g;
}

function truncate(str, maxLen) {
  if (!str) return "";
  const s = String(str).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  return s.length > maxLen ? s.slice(0, maxLen - 1) + "…" : s;
}

function buildWidget(words, idx, family, source) {
  const w = new ListWidget();
  w.url = APP_URL;
  // 20 dakikada bir sıradaki zor kelimeye geç
  w.refreshAfterDate = new Date(Date.now() + 20 * 60 * 1000);

  const cur = words[idx % words.length];
  const total = words.length;
  const posNo = (idx % total) + 1;
  const dayBadge = cur.day ? ("G" + cur.day) : "ÖZEL";

  // -------- KİLİT EKRANI: ÜST SATIR (accessoryInline) --------
  if (family === "accessoryInline") {
    w.addText("⭐ " + cur.word + " — " + truncate(cur.tr, 24));
    return w;
  }

  // -------- KİLİT EKRANI: DİKDÖRTGEN (accessoryRectangular) --------
  if (family === "accessoryRectangular") {
    w.setPadding(2, 4, 2, 4);
    const t1 = w.addText("🦁 " + cur.word + " (" + dayBadge + ")");
    t1.font = Font.boldSystemFont(14);
    t1.lineLimit = 1;

    const t2 = w.addText(truncate(cur.tr, 38));
    t2.font = Font.semiboldSystemFont(12);
    t2.lineLimit = 1;

    if (cur.syn && cur.syn !== "—") {
      const t3 = w.addText("Eş: " + truncate(cur.syn, 34));
      t3.font = Font.systemFont(10.5);
      t3.textOpacity = 0.85;
      t3.lineLimit = 1;
    }
    return w;
  }

  // -------- ANA EKRAN ORTAK ARSLANOĞLU ALTIN & OBSİDYEN TEMA --------
  w.backgroundGradient = makeGoldObsidianBg();
  const GOLD = new Color("#D4AF37");
  const GOLD_LIGHT = new Color("#FDE68A");
  const WHITE = new Color("#FAFAF9");
  const MUTED = new Color("#A8A29E");
  const TEAL = new Color("#5EEAD4");
  const CORAL = new Color("#FDA4AF");

  if (family === "small") {
    w.setPadding(12, 13, 12, 13);

    const hdr = w.addStack();
    hdr.centerAlignContent();
    const brand = hdr.addText("🦁 YÖKDİL 80+");
    brand.font = Font.boldSystemFont(9.5);
    brand.textColor = GOLD;
    hdr.addSpacer();
    const cnt = hdr.addText("⭐" + total);
    cnt.font = Font.boldSystemFont(10);
    cnt.textColor = GOLD_LIGHT;

    w.addSpacer(6);

    const wordTxt = w.addText(cur.word);
    wordTxt.font = Font.boldSystemFont(19);
    wordTxt.textColor = WHITE;
    wordTxt.minimumScaleFactor = 0.65;
    wordTxt.lineLimit = 1;

    const metaTxt = w.addText(dayBadge + " • " + (cur.pos || "kelime"));
    metaTxt.font = Font.mediumSystemFont(9.5);
    metaTxt.textColor = MUTED;
    metaTxt.lineLimit = 1;

    w.addSpacer(5);

    const trTxt = w.addText(cur.tr || "");
    trTxt.font = Font.semiboldSystemFont(13);
    trTxt.textColor = GOLD_LIGHT;
    trTxt.lineLimit = 2;
    trTxt.minimumScaleFactor = 0.8;

    w.addSpacer();

    if (cur.syn && cur.syn !== "—") {
      const synTxt = w.addText("Eş: " + truncate(cur.syn, 30));
      synTxt.font = Font.systemFont(10);
      synTxt.textColor = TEAL;
      synTxt.lineLimit = 1;
    }
    return w;
  }

  // -------- MEDIUM & LARGE --------
  w.setPadding(13, 15, 13, 15);

  const hdr = w.addStack();
  hdr.centerAlignContent();
  const brand = hdr.addText("🦁 ARSLANOĞLU • YÖKDİL 80+");
  brand.font = Font.boldSystemFont(10);
  brand.textColor = GOLD;
  hdr.addSpacer();
  const statusDot = source === "offline" ? " • Çevrimdışı" : "";
  const badge = hdr.addText(dayBadge + " • ⭐ " + posNo + "/" + total + statusDot);
  badge.font = Font.boldSystemFont(10);
  badge.textColor = GOLD_LIGHT;

  w.addSpacer(6);

  const wordRow = w.addStack();
  wordRow.centerAlignContent();
  const wordTxt = wordRow.addText(cur.word);
  wordTxt.font = Font.boldSystemFont(22);
  wordTxt.textColor = WHITE;
  wordTxt.minimumScaleFactor = 0.7;
  wordTxt.lineLimit = 1;
  wordRow.addSpacer(7);
  if (cur.pos) {
    const posPill = wordRow.addStack();
    posPill.backgroundColor = new Color("#D4AF37", 0.18);
    posPill.cornerRadius = 5;
    posPill.setPadding(2, 6, 2, 6);
    const pt = posPill.addText(cur.pos);
    pt.font = Font.semiboldSystemFont(9.5);
    pt.textColor = GOLD_LIGHT;
  }

  w.addSpacer(3);

  const trTxt = w.addText(cur.tr || "");
  trTxt.font = Font.semiboldSystemFont(14);
  trTxt.textColor = GOLD_LIGHT;
  trTxt.lineLimit = 2;

  w.addSpacer(5);

  if (cur.syn && cur.syn !== "—") {
    const r1 = w.addText("Eş: " + truncate(cur.syn, 58));
    r1.font = Font.mediumSystemFont(11);
    r1.textColor = TEAL;
    r1.lineLimit = 1;
  }
  if (cur.ant) {
    const r2 = w.addText("Zıt: " + truncate(cur.ant, 55));
    r2.font = Font.mediumSystemFont(11);
    r2.textColor = CORAL;
    r2.lineLimit = 1;
  } else if (cur.colloc) {
    const r2 = w.addText("Kalıp: " + truncate(cur.colloc, 55));
    r2.font = Font.mediumSystemFont(11);
    r2.textColor = new Color("#FCD34D");
    r2.lineLimit = 1;
  }

  if (cur.en) {
    w.addSpacer(5);
    const ex = w.addText("“" + truncate(cur.en, family === "large" ? 130 : 88) + "”");
    ex.font = Font.italicSystemFont(10.5);
    ex.textColor = new Color("#D6D3D1");
    ex.lineLimit = family === "large" ? 3 : 2;
  }

  // -------- LARGE: EKSTRA ÇEVİRİ + SIRADAKİ 4 ZOR KELİME --------
  if (family === "large") {
    if (cur.en_tr) {
      w.addSpacer(3);
      const exTr = w.addText("🇹🇷 " + truncate(cur.en_tr, 130));
      exTr.font = Font.systemFont(10.5);
      exTr.textColor = MUTED;
      exTr.lineLimit = 2;
    }

    w.addSpacer(9);
    const sep = w.addStack();
    sep.size = new Size(0, 1);
    sep.backgroundColor = new Color("#D4AF37", 0.35);
    w.addSpacer(8);

    const subH = w.addText("⭐ SIRADAKİ BİLMEDİĞİM KELİMELER");
    subH.font = Font.boldSystemFont(9.5);
    subH.textColor = GOLD;
    w.addSpacer(5);

    const extraCount = Math.min(4, Math.max(0, total - 1));
    for (let i = 1; i <= extraCount; i++) {
      const nw = words[(idx + i) % total];
      const row = w.addStack();
      row.centerAlignContent();
      const nwW = row.addText("• " + nw.word);
      nwW.font = Font.boldSystemFont(12);
      nwW.textColor = WHITE;
      nwW.lineLimit = 1;
      row.addSpacer(6);
      const nwTr = row.addText(truncate(nw.tr, 34));
      nwTr.font = Font.systemFont(11.5);
      nwTr.textColor = GOLD_LIGHT;
      nwTr.lineLimit = 1;
      row.addSpacer();
      w.addSpacer(4);
    }
  }

  w.addSpacer();
  return w;
}

const { data, source } = await loadSyncData();
const words = (data.widgetWords && data.widgetWords.length) ? data.widgetWords : FALLBACK_WORDS;
const param = (args.widgetParameter || "").trim().toLowerCase();
const slot = param === "random"
  ? Math.floor(Math.random() * words.length)
  : Math.floor(Date.now() / (20 * 60 * 1000));

const family = config.widgetFamily || "medium";
const widget = buildWidget(words, slot, family, source);

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
