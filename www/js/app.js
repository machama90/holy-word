(function () {
  "use strict";

  /* =========================================================
     Utilitários
     ========================================================= */
  const $ = (s, el) => (el || document).querySelector(s);
  const view = $("#view");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PERIODS = ["morning", "afternoon", "night"];
  const APP_NAME = "Holy Word";
  // Língua da app: a mesma em todo o lado (interface, devocionais, histórias, cânticos, Bíblia, calendário).
  // Inglês e português estão no código; as outras línguas vêm de js/i18n/<código>*.js.
  const LANG_OF = { en: "eng", pt: "por", fr: "fra", es: "spa", sw: "swh", ar: "arb", ru: "rus", zh: "cmn", ts: "tso", zu: "zul", de: "deu", id: "ind", tr: "tur", hi: "hin", ja: "jpn", ko: "kor", sn: "sna", ny: "nya", yo: "yor", ha: "hau", am: "amh", vmw: "vmw" };
  const UI_OF = Object.fromEntries(Object.entries(LANG_OF).map(([u, l]) => [l, u]));
  const UI = () => (LANG_OF[settings().ui] ? settings().ui : "en");
  const PACK = () => (window.I18N && window.I18N[UI()]) || {};
  const trCache = new Map();
  let trPatterns = null, trPatternsFor = "";
  function tr(en) {
    const P = PACK(), d = P.ui || {};
    if (d[en] != null) return d[en];
    const ck = UI() + "\u0001" + en;
    if (trCache.has(ck)) return trCache.get(ck);
    if (trPatternsFor !== UI()) {
      trPatternsFor = UI();
      trPatterns = Object.keys(d).filter((k) => /\{\d\}/.test(k)).map((k) => {
        const order = [];
        const re = new RegExp("^" + k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{(\d)\}/g, (_, n) => { order.push(+n); return "([\\s\\S]*?)"; }) + "$");
        return { re, order, out: d[k], lit: k.replace(/\{\d\}/g, "").length };
      }).sort((a, b) => b.lit - a.lit); // o padrão mais específico ganha

    }
    let res = en;
    for (const p of trPatterns) {
      const m = p.re.exec(en);
      if (m) { const v = {}; p.order.forEach((n, i) => (v[n] = m[i + 1])); res = p.out.replace(/\{(\d)\}/g, (_, n) => v[n] ?? ""); break; }
    }
    if (trCache.size > 500) trCache.clear();
    trCache.set(ck, res);
    return res;
  }
  const L = (en, pt) => { const u = UI(); return u === "en" ? en : u === "pt" ? pt : tr(en); };
  const MONTHS_ = {
    pt: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  };
  const MONTHS_SHORT_ = {
    pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  };
  const WEEKDAYS_ = {
    pt: ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  };
  const pick = (base, key) => PACK()[key] || base[UI()] || base.en;
  const MONTHS = new Proxy([], { get: (_, k) => pick(MONTHS_, "months")[k] });
  const MONTHS_SHORT = new Proxy([], { get: (_, k) => pick(MONTHS_SHORT_, "monthsShort")[k] });
  const MONTHS_DATE = new Proxy([], { get: (_, k) => (PACK().monthsDate || pick(MONTHS_, "months"))[k] }); // mês dentro de uma data (russo: "10 декабря")
  const WEEKDAYS = new Proxy([], { get: (_, k) => pick(WEEKDAYS_, "weekdays")[k] });
  const bookName = (b) => (UI() === "pt" ? BOOKS[b][1] : UI() === "en" ? BOOKS_EN[b][0] : ((PACK().books || [])[b] || BOOKS_EN[b])[0]);
  const bookShort = (b) => (UI() === "pt" ? BOOKS[b][2] : UI() === "en" ? BOOKS_EN[b][1] : ((PACK().books || [])[b] || BOOKS_EN[b])[1]);

  const store = {
    get(k, d) {
      try { const v = localStorage.getItem("life." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set(k, v) { try { localStorage.setItem("life." + k, JSON.stringify(v)); } catch (e) { /* armazenamento indisponível */ } }
  };

  const DEFAULTS = {
    name: "", theme: "auto", fontSize: 19, popup: true, ui: "en", lang: "", country: "", parallel: false,
    slots: {
      morning: { on: true, time: "06:30" },
      afternoon: { on: true, time: "13:00" },
      night: { on: true, time: "20:30" }
    }
  };
  function settings() {
    const s = store.get("settings", {}) || {};
    const slots = s.slots || {};
    return Object.assign({}, DEFAULTS, s, {
      slots: {
        morning: Object.assign({}, DEFAULTS.slots.morning, slots.morning),
        afternoon: Object.assign({}, DEFAULTS.slots.afternoon, slots.afternoon),
        night: Object.assign({}, DEFAULTS.slots.night, slots.night)
      }
    });
  }
  function saveSettings(patch) { const s = Object.assign(settings(), patch); store.set("settings", s); return s; }

  // Regra da app: nenhum travessão; o hífen só aparece onde a ortografia o exige (dentro das palavras, ex.: disse-lhe).
  function clean(s) { return String(s).replace(/\s*[—–]\s*/g, ", "); }

  const dayKey = (d) => Holidays.key(d);
  const dayNumber = (d) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  const dayOfYear = (d) => dayNumber(d) - dayNumber(new Date(d.getFullYear(), 0, 1)) + 1;
  const sameDay = (a, b) => dayNumber(a) === dayNumber(b);
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  function parseDay(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  const dateLong = (d) => L(`${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS_DATE[d.getMonth()]}`, `${WEEKDAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`);
  const dateShort = (d) => `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  function period(d) {
    const h = (d || new Date()).getHours();
    return h >= 5 && h < 12 ? "morning" : h >= 12 && h < 18 ? "afternoon" : "night";
  }
  const GREET = new Proxy({}, { get: (_, p) => ({ morning: L("Good morning", "Bom dia"), afternoon: L("Good afternoon", "Boa tarde"), night: L("Good night", "Boa noite") })[p] });
  const GREET_EMOJI = { morning: "☀️", afternoon: "🌤️", night: "🌙" };
  const PERIOD_LABEL = new Proxy({}, { get: (_, p) => ({ morning: L("Morning", "Manhã"), afternoon: L("Afternoon", "Tarde"), night: L("Night", "Noite") })[p] });

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* =========================================================
     Capacitor (versão Android)
     ========================================================= */
  const Native = (function () {
    const C = window.Capacitor;
    const isNative = !!(C && typeof C.isNativePlatform === "function" && C.isNativePlatform());
    function plugin(name) {
      if (!isNative) return null;
      try {
        const reg = (window.capacitorExports && window.capacitorExports.registerPlugin) || C.registerPlugin;
        if (reg) return reg(name);
        return (C.Plugins && C.Plugins[name]) || null;
      } catch (e) { return null; }
    }
    const platform = isNative && C.getPlatform ? C.getPlatform() : "web";
    return {
      isNative, platform, isIOS: platform === "ios", isAndroid: platform === "android", LN: plugin("LocalNotifications"), Share: plugin("Share"), App: plugin("App"),
      TTS: plugin("TextToSpeech"), FS: plugin("Filesystem"), Prefs: plugin("Preferences")
    };
  })();

  /* =========================================================
     Bíblia
     ========================================================= */
  // BASE: Bíblia na língua da interface (incluída na app): inglês = World English Bible, português = Almeida Corrigida Fiel.
  // LOCAL: Bíblia na língua escolhida para ler (descarregada uma vez e guardada no dispositivo).
  let BASE = null, BASE_ID = "";
  let LOCAL = null, LOCAL_NAMES = null, LOCAL_ID = "";
  let localFailed = false;
  const baseP = {};
  const W = window.WORLD || { regions: {}, countries: {}, langs: {} };
  // A Bíblia está sempre na língua da app.
  const curLang = () => LANG_OF[UI()];
  const baseLang = () => (UI() === "pt" ? "por" : "eng");
  const langInfo = (id) => W.langs[id || curLang()] || { n: id || "?", a: id || "?" };
  const hasBible = (id) => !!langInfo(id).s;
  const bibleReady = () => !!BASE && BASE_ID === baseLang() && curLang() === LOCAL_ID;
  function retryLocal() { if (localFailed) { localFailed = false; LOCAL_ID = ""; return loadBible().then(() => route(), () => route()); } }
  // Etiqueta BCP 47 (nomes das línguas e voz): código de 2 letras, a macrolíngua, ou o próprio código ISO 639-3
  const MACRO = { arb: "ar", cmn: "zh", pes: "fa", swh: "sw", ekk: "et", lvs: "lv", als: "sq", khk: "mn", npi: "ne", ory: "or", pbt: "ps", plt: "mg", ydd: "yi", azb: "az", ayr: "ay", gug: "gn", gax: "om", zsm: "ms", uzn: "uz", aeb: "ar" };
  const langTag = (id) => { id = id || curLang(); return langInfo(id).t || MACRO[id] || id; };
  // Nome da língua: na própria língua e, por baixo, na língua da interface.
  let DN = null;
  function langName(id) {
    const i = langInfo(id);
    if (UI() !== "en") {
      try {
        if (!DN || DN.l !== UI()) DN = { l: UI(), d: new Intl.DisplayNames([UI()], { type: "language" }) };
        const tg = langTag(id), n = DN.d.of(tg);
        if (n && n !== tg && n.toLowerCase() !== tg) return n.charAt(0).toUpperCase() + n.slice(1);
      } catch (e) { /* sem Intl.DisplayNames */ }
    }
    return i.n;
  }
  const langLabel = (id) => { const a = langInfo(id).a, n = langName(id); return a && a.toLowerCase() !== n.toLowerCase() ? `${a} (${n})` : n; };
  let RN = null;
  function countryName(cc) {
    const own = PACK().countries;
    if (own && own[cc]) return own[cc];
    try {
      if (!RN || RN.l !== UI()) RN = { l: UI(), d: new Intl.DisplayNames([UI()], { type: "region" }) };
      return RN.d.of(cc) || cc;
    } catch (e) { return cc; }
  }

  // Aceita [livro][capítulo][versículo] ou [{chapters}] (formato antigo do ficheiro português).
  const normBible = (j) => j.map((b) => (Array.isArray(b) ? b : b.chapters || []));
  function loadBase() {
    const id = baseLang();
    if (!baseP[id]) {
      baseP[id] = fetch(id === "por" ? "data/bible.json" : "data/bible-en.json")
        .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(normBible)
        .catch((e) => { delete baseP[id]; throw e; });
    }
    return baseP[id].then((b) => { BASE = b; BASE_ID = id; return b; });
  }

  // ---------- Fontes ----------
  const BIBLES_URL = "https://raw.githubusercontent.com/machama90/holy-word/main/bibles/";
  const BEBLIA_URL = "https://raw.githubusercontent.com/Beblia/Holy-Bible-XML-Format/master/";
  const HELLOAO_URL = "https://bible.helloao.org/api/";
  // Beblia XML (bible > testament > book > chapter > verse) → [livro][capítulo][versículo]
  function parseBeblia(xml) {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    const out = Array.from({ length: 66 }, () => []);
    doc.querySelectorAll("book").forEach((bk) => {
      const b = +bk.getAttribute("number") - 1;
      if (!(b >= 0 && b < 66)) return;
      bk.querySelectorAll("chapter").forEach((ch) => {
        const c = +ch.getAttribute("number") - 1;
        const vs = [];
        ch.querySelectorAll("verse").forEach((v) => { const n = +v.getAttribute("number"); if (n > 0) vs[n - 1] = v.textContent.trim(); });
        for (let i = 0; i < vs.length; i++) if (vs[i] == null) vs[i] = "";
        if (c >= 0 && vs.length) out[b][c] = vs;
      });
      for (let i = 0; i < out[b].length; i++) if (!out[b][i]) out[b][i] = [];
    });
    return { books: out };
  }
  // bible.helloao.org complete.simple.json → [livro][capítulo][versículo] + nomes dos livros na própria língua
  function parseHelloao(j) {
    const out = Array.from({ length: 66 }, () => []);
    const names = [];
    for (const bk of j.books || []) {
      const b = BOOK_USFM.indexOf(bk.id);
      if (b < 0) continue;
      names[b] = bk.name || bk.commonName || "";
      for (const ch of bk.chapters || []) {
        const c = ch.chapter || ch;
        const vs = [];
        for (const it of c.content || []) {
          if (it.type !== "verse") continue;
          const t = typeof it.text === "string" ? it.text : (it.content || []).filter((x) => typeof x === "string" || x.text).map((x) => (typeof x === "string" ? x : x.text)).join(" ");
          const n = +it.number;
          if (n > 0) vs[n - 1] = ((vs[n - 1] ? vs[n - 1] + " " : "") + t).replace(/\s+/g, " ").trim();
        }
        for (let i = 0; i < vs.length; i++) if (vs[i] == null) vs[i] = "";
        if (c.number > 0) out[b][c.number - 1] = vs;
      }
      for (let i = 0; i < out[b].length; i++) if (!out[b][i]) out[b][i] = [];
    }
    return { books: out, names };
  }
  // Algumas Bíblias (ex.: Sinodal russa) usam a numeração grega dos Salmos e contam os títulos como versículos.
  // Converte para a numeração habitual, para que "Salmo 23:1" seja o mesmo versículo em todas as línguas.
  const PS_VERSES = [6,12,8,8,12,10,17,9,20,18,7,8,6,7,5,11,15,50,14,9,13,31,6,10,22,12,14,9,11,12,24,11,22,22,28,12,40,22,13,17,13,11,5,26,17,11,9,14,20,23,19,9,6,7,23,13,11,11,17,12,8,12,11,10,13,20,7,35,36,5,24,20,28,23,10,12,20,72,13,19,16,8,18,12,13,17,7,18,52,17,16,15,5,23,11,13,12,9,9,5,8,28,22,35,45,48,43,13,31,7,10,10,9,8,18,19,2,29,176,7,8,9,4,8,5,6,5,6,8,8,3,18,3,3,21,26,9,8,24,13,10,7,12,15,21,10,20,14,9,6];
  function fixPsalms(books) {
    const L = books && books[18];
    if (!L || L.length < 150 || !L[8] || L[8].length < 35) return books; // já está na numeração habitual
    const ch = (n) => L[n - 1] || [];
    const H = [];
    for (let n = 1; n <= 8; n++) H[n] = ch(n);
    H[9] = ch(9).slice(0, 21); H[10] = ch(9).slice(21);
    for (let n = 11; n <= 113; n++) H[n] = ch(n - 1);
    H[114] = ch(113).slice(0, 8); H[115] = ch(113).slice(8);
    H[116] = ch(114).concat(ch(115));
    for (let n = 117; n <= 146; n++) H[n] = ch(n - 1);
    H[147] = ch(146).concat(ch(147));
    for (let n = 148; n <= 150; n++) H[n] = ch(n);
    // Tira os títulos contados como versículos no início
    books[18] = H.slice(1).map((vs, i) => { const extra = vs.length - PS_VERSES[i]; return extra > 0 && extra <= 2 ? vs.slice(extra) : vs; });
    return books;
  }
  async function fetchSource(src) {
    const r = await fetchSourceRaw(src);
    r.books = fixPsalms(r.books);
    return r;
  }
  async function fetchSourceRaw(src) {
    const [kind, id] = [src.slice(0, src.indexOf(":")), src.slice(src.indexOf(":") + 1)];
    if (kind === "e") {
      const r = await fetch(BIBLES_URL + id + ".json");
      if (!r.ok) throw new Error("HTTP " + r.status);
      return { books: normBible(await r.json()) };
    }
    if (kind === "h") {
      const r = await fetch(HELLOAO_URL + id + "/complete.simple.json");
      if (!r.ok) throw new Error("HTTP " + r.status);
      return parseHelloao(await r.json());
    }
    if (kind === "b") {
      const parts = [];
      for (const f of id.split("+")) {
        const r = await fetch(BEBLIA_URL + f + ".xml");
        if (!r.ok) throw new Error("HTTP " + r.status);
        parts.push(parseBeblia(await r.text()).books);
      }
      // Para cada livro usa a primeira fonte que o tenha
      return { books: Array.from({ length: 66 }, (_, b) => (parts.find((p) => p[b] && p[b].some((ch) => ch && ch.length)) || [])[b] || []) };
    }
    throw new Error("fonte desconhecida");
  }

  // ---------- Armazenamento no dispositivo (IndexedDB: funciona em Android, iPhone e navegadores) ----------
  let dbP = null;
  function db() {
    if (!dbP) {
      dbP = new Promise((res, rej) => {
        if (!window.indexedDB) return rej(new Error("no idb"));
        const rq = indexedDB.open("holyword", 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore("bibles");
        rq.onsuccess = () => res(rq.result);
        rq.onerror = () => rej(rq.error);
      }).catch((e) => { dbP = null; throw e; });
    }
    return dbP;
  }
  async function idb(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const tx = d.transaction("bibles", mode);
      const rq = fn(tx.objectStore("bibles"));
      tx.oncomplete = () => res(rq && rq.result);
      tx.onerror = () => rej(tx.error);
      tx.onabort = () => rej(tx.error);
    });
  }
  const storeKey = (id) => id + "|" + langInfo(id).s;
  async function savedGet(id) { try { return (await idb("readonly", (s) => s.get(storeKey(id)))) || null; } catch (e) { return null; } }
  async function savedPut(id, data) { try { await idb("readwrite", (s) => s.put(data, storeKey(id))); } catch (e) { /* sem espaço: fica em memória */ } }
  async function savedClear() { try { await idb("readwrite", (s) => s.clear()); } catch (e) { /* nada */ } }

  const memBibles = {}, inflight = {};
  function fetchLang(id, onStatus) {
    if (!inflight[id]) inflight[id] = fetchLangOnce(id, onStatus).finally(() => delete inflight[id]);
    return inflight[id];
  }
  async function fetchLangOnce(id, onStatus) {
    if (memBibles[id]) return memBibles[id];
    const src = langInfo(id).s;
    let data = null;
    if (src === "p") data = { books: normBible(await (await fetch(id === "por" ? "data/bible.json" : "data/bible-en.json")).json()) };
    else {
      data = await savedGet(id);
      if (data) data.books = fixPsalms(data.books); // cópias guardadas antes da correção dos Salmos
      if (!data) {
        if (onStatus) onStatus(L(`Downloading the Bible in ${esc(langLabel(id))}…<br><span class="small">This only happens once. Afterwards it works offline.</span>`,
          `A descarregar a Bíblia em ${esc(langLabel(id))}…<br><span class="small">Só acontece uma vez. Depois funciona sem internet.</span>`));
        data = await fetchSource(src);
        await savedPut(id, data);
      }
    }
    memBibles[id] = data;
    return data;
  }
  async function isDownloaded(id) { const s = langInfo(id).s; return s === "p" || !!memBibles[id] || !!(await savedGet(id)); }

  // Carrega a Bíblia base e, por cima, a língua escolhida. Se a descarga falhar, continua na língua base.
  async function loadBible(onStatus) {
    await loadBase();
    const id = curLang();
    if (id === LOCAL_ID) return BASE;
    searchIndex = null;
    if (id === baseLang() || !hasBible(id)) { LOCAL = null; LOCAL_NAMES = null; LOCAL_ID = id; return BASE; }
    try {
      const d = await fetchLang(id, onStatus);
      LOCAL = d.books; LOCAL_NAMES = d.names || null; LOCAL_ID = id; localFailed = false;
    } catch (e) {
      console.warn("Bible", e);
      // Sem mistura de línguas: em vez de mostrar outra língua, pede para tentar de novo
      LOCAL = null; LOCAL_NAMES = null; LOCAL_ID = ""; localFailed = true;
      throw e;
    }
    return BASE;
  }
  // Capítulo na língua ativa; local=false quando o livro ainda não existe nessa língua.
  function chapterOf(b, c) {
    const loc = LOCAL && LOCAL[b] && LOCAL[b][c - 1];
    if (loc && loc.length) return { verses: loc, local: true };
    return { verses: (BASE && BASE[b] && BASE[b][c - 1]) || [], local: false };
  }
  const bookLocal = (b) => !!(LOCAL && LOCAL[b] && LOCAL[b].some((ch) => ch && ch.length));
  const baseCredit = () => (UI() === "pt" ? "Almeida Corrigida Fiel" : UI() === "en" ? "World English Bible (public domain)" : sourceCredit(curLang()));
  // De onde vem o texto da língua escolhida
  function sourceCredit(id) {
    const s = langInfo(id).s || "";
    if (s[0] === "h") return "bible.helloao.org";
    if (s[0] === "b") return "Beblia (github.com/Beblia)";
    if (s[0] === "e") return "eBible.org";
    return "";
  }
  function bibleSub() {
    if (!LOCAL) return curLang() === baseLang() || !hasBible(curLang()) ? baseCredit() + L(" · 66 books", " · 66 livros") : L("Showing English for now", "A mostrar em Português por agora");
    const n = BOOKS.filter((_, b) => bookLocal(b)).length;
    return `${langName(curLang())} · ${n === 66 ? L("complete Bible", "Bíblia completa") : L(n + " of 66 books", n + " de 66 livros")}`;
  }
  // Título do livro: na língua da Bíblia, quando a fonte traz os nomes
  const readerBookName = (b) => bookName(b);
  const tidy = (t, local) => (local && langInfo().nd ? String(t) : clean(t));
  const BOOK_INDEX = {};
  BOOKS.forEach((b, i) => (BOOK_INDEX[b[0]] = i));

  function parseRef(ref) {
    const m = /^(\S+)\s+(\d+)(?::([\d,\-\s]+))?$/.exec(String(ref).trim());
    if (!m || BOOK_INDEX[m[1]] == null) return null;
    let ranges = null;
    if (m[3]) {
      ranges = m[3].split(",").map((p) => {
        const [a, b] = p.trim().split("-").map(Number);
        return [a, b || a];
      });
    }
    return { book: BOOK_INDEX[m[1]], chapter: +m[2], ranges };
  }
  function refLabel(r) {
    if (typeof r === "string") r = parseRef(r);
    if (!r) return "";
    const name = bookName(r.book);
    if (!r.ranges) return `${name} ${r.chapter}`;
    return `${name} ${r.chapter}:${r.ranges.map(([a, b]) => (a === b ? a : a + L(" to ", " a ") + b)).join(", ")}`;
  }
  function getVerses(r) {
    if (!BASE || !r) return [];
    const { verses: ch, local } = chapterOf(r.book, r.chapter);
    if (!ch.length) return [];
    if (!r.ranges) return ch.map((t, i) => ({ n: i + 1, text: tidy(t, local) })).filter((v) => v.text);
    const out = [];
    for (const [a, b] of r.ranges) for (let v = a; v <= b && v <= ch.length; v++) if (ch[v - 1]) out.push({ n: v, text: tidy(ch[v - 1], local) });
    return out;
  }
  // Sem aspas soltas no início/fim (algumas Bíblias abrem a fala de Jesus com aspas; a app já envolve o texto em aspas)
  function verseText(ref) { return getVerses(parseRef(ref)).map((v) => v.text).join(" ").trim().replace(/^["“”«»„'‘’]+/, "").replace(/["“”«»„'‘’]+$/, "").replace(/\s*[;,:；，：、]$/, (m) => /[；，：、]/.test(m) ? "。" : "."); }
  const readerHref = (book, chapter, verse) => `#/biblia/ler/${book}/${chapter}${verse ? "/" + verse : ""}`;

  /* =========================================================
     Conteúdo diário
     ========================================================= */
  const MZ_ONLY = ["02-03", "04-07", "06-25", "09-07", "09-25", "10-04"];
  function specialKey(d) {
    const k = dayKey(d).slice(5);
    if (SPECIAL_DEVOTIONALS[k] && (!MZ_ONLY.includes(k) || settings().country === "MZ")) return k;
    const diff = dayNumber(d) - dayNumber(Holidays.easter(d.getFullYear()));
    return { "-46": "ash", "-7": "palm", "-2": "goodfriday", "0": "easter", "39": "ascension", "49": "pentecost" }[diff] || null;
  }
  function devotionalFor(d) {
    const sk = specialKey(d);
    const n = DEVOTIONALS.length;
    const i = ((dayNumber(d) % n) + n) % n;
    const dev = sk ? SPECIAL_DEVOTIONALS[sk] : DEVOTIONALS[i];
    const P = PACK().content;
    const tx = (UI() === "en" ? (sk ? SPECIAL_DEVOTIONALS_EN[sk] : DEVOTIONALS_EN[i]) : P ? (sk ? P.special[sk] : P.devotionals[i]) : null) || dev;
    return { ref: dev.ref, title: clean(tx.title), explain: clean(tx.explain), prayer: clean(tx.prayer) };
  }
  function greetingFor(d, p) {
    const arr = GREETINGS[p];
    const i = (dayNumber(d) + PERIODS.indexOf(p) * 5) % arr.length;
    const P = PACK().content;
    const msg = (UI() === "en" ? GREETINGS_EN[p][i] : P ? P.greetings[p][i] : null) || arr[i].msg;
    return { ref: arr[i].ref, msg: clean(msg) };
  }
  // Tira a saudação do início da mensagem (já aparece no título)
  const stripGreeting = (msg) => {
    const g = PERIODS.map((p) => GREET[p].replace(/[.*+?^$()|[\]\\]/g, "\\$&")).join("|");
    return msg.replace(new RegExp("^¡?(" + g + ")([,،，、][^!.؟！。]{0,40})?\\s*[!.！。]\\s*", "i"), "");
  };
  function greetTitle(p) {
    const name = settings().name.trim();
    return (PACK().greetFmt || "{0}!").replace("{0}", GREET[p] + (name ? (PACK().comma || ", ") + name : ""));
  }

  // Plano "Bíblia num ano"
  const ALL_CHAPTERS = [];
  CHAPTER_COUNTS.forEach((n, b) => { for (let c = 1; c <= n; c++) ALL_CHAPTERS.push([b, c]); });
  function planDay(day) {
    const N = ALL_CHAPTERS.length;
    return ALL_CHAPTERS.slice(Math.floor(((day - 1) * N) / 365), Math.floor((day * N) / 365));
  }
  function planLabel(list) {
    const groups = [];
    for (const [b, c] of list) {
      const g = groups[groups.length - 1];
      if (g && g.b === b && g.to === c - 1) g.to = c; else groups.push({ b, from: c, to: c });
    }
    return groups.map((g) => `${bookName(g.b)} ${g.from}${g.to !== g.from ? L(" to ", " a ") + g.to : ""}`).join(" · ");
  }
  const planDayFor = (d) => Math.min(dayOfYear(d), 365);
  const planDone = () => store.get("plan.done", {});
  function togglePlan(year, day) {
    const done = planDone();
    const k = year + "-" + day;
    if (done[k]) delete done[k]; else done[k] = 1;
    store.set("plan.done", done);
    return !!done[k];
  }

  function touchStreak() {
    const t = dayNumber(new Date());
    const st = store.get("streak", { last: 0, count: 0 });
    if (st.last !== t) {
      st.count = st.last === t - 1 ? st.count + 1 : 1;
      st.last = t;
      store.set("streak", st);
    }
    return st.count;
  }

  // Favoritos e marcações
  const favs = () => store.get("favs", []);
  function isFav(ref) { return favs().some((f) => f.ref === ref); }
  function toggleFav(ref) {
    let list = favs();
    if (list.some((f) => f.ref === ref)) { list = list.filter((f) => f.ref !== ref); toast(L("Removed from favourites", "Removido dos favoritos")); }
    else { list.unshift({ ref, at: Date.now() }); toast(L("Saved to favourites ♥", "Guardado nos favoritos ♥")); }
    store.set("favs", list);
  }
  const marks = () => store.get("marks", {});
  function toggleMark(book, ch, v) {
    const m = marks();
    const k = `${book}.${ch}.${v}`;
    if (m[k]) delete m[k]; else m[k] = 1;
    store.set("marks", m);
    return !!m[k];
  }

  /* =========================================================
     Partilhar / copiar
     ========================================================= */
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e2) { /* sem suporte */ }
      ta.remove();
    }
    toast(L("Copied ✓", "Copiado ✓"));
  }
  async function shareText(title, text) {
    try {
      if (Native.Share) { await Native.Share.share({ title, text, dialogTitle: L("Share", "Partilhar") }); return; }
      if (navigator.share) { await navigator.share({ title, text }); return; }
    } catch (e) { return; /* cancelado */ }
    copyText(text);
  }

  /* =========================================================
     Áudio (ouvir capítulos, devocionais e histórias)
     ========================================================= */
  const Player = (function () {
    const webOK = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
    const available = !!Native.TTS || webOK;
    let queue = [], idx = 0, title = "", playing = false, token = 0, nativeLang = "en-US", want = "en-US";
    const baseTag = () => ({ en: "en-US", pt: "pt-PT", fr: "fr-FR", es: "es-ES", sw: "sw-KE", ar: "ar-SA", ru: "ru-RU", zh: "zh-CN", hi: "hi-IN", de: "de-DE", id: "id-ID", ja: "ja-JP", ko: "ko-KR", tr: "tr-TR", zu: "zu-ZA", ts: "ts-ZA", sn: "sn-ZW", ny: "ny-MW", yo: "yo-NG", ha: "ha-NG", am: "am-ET" })[UI()] || langTag();
    let rate = store.get("tts.rate", 1);

    function chunks(text) {
      const out = [];
      let cur = "";
      const push = (p) => {
        if (cur && (cur + " " + p).length > 220) { out.push(cur); cur = p; } else cur = cur ? cur + " " + p : p;
      };
      text.replace(/\s+/g, " ").trim().split(/(?<=[.!?;:»።፤])\s+|(?<=[。！？；])\s*/).forEach((s) => {
        if (s.length > 300) s.split(/(?<=[,፣])\s+/).forEach(push); else push(s);
      });
      if (cur) out.push(cur);
      return out;
    }
    function webVoice() {
      const vs = speechSynthesis.getVoices();
      const pre = want.slice(0, 2).toLowerCase(), base = baseTag().slice(0, 2);
      return vs.find((v) => v.lang.toLowerCase().replace("_", "-") === want.toLowerCase()) || vs.find((v) => v.lang.toLowerCase().startsWith(pre)) ||
        (base === "pt" ? vs.find((v) => /^pt[-_](PT|MZ)/i.test(v.lang)) : null) || vs.find((v) => v.lang.toLowerCase().startsWith(base)) || null;
    }
    function speakOne(text) {
      if (Native.TTS) {
        const opts = () => ({ text, lang: nativeLang, rate, pitch: 1, volume: 1, category: "playback" });
        return Native.TTS.speak(opts()).catch((e) => {
          if (nativeLang === "pt-BR" || (nativeLang === baseTag() && nativeLang !== "pt-PT")) throw e;
          nativeLang = nativeLang === baseTag() ? "pt-BR" : baseTag();
          return Native.TTS.speak(opts());
        });
      }
      return new Promise((resolve, reject) => {
        const u = new SpeechSynthesisUtterance(text);
        const v = webVoice();
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = want;
        u.rate = rate;
        u.onend = () => resolve();
        u.onerror = (e) => (e.error === "interrupted" || e.error === "canceled" ? resolve() : reject(e));
        speechSynthesis.speak(u);
      });
    }
    function hush() {
      try { if (Native.TTS) Native.TTS.stop(); else speechSynthesis.cancel(); } catch (e) { /* nada a parar */ }
    }
    async function run() {
      const my = ++token;
      playing = true;
      render();
      while (idx < queue.length) {
        try { await speakOne(queue[idx]); }
        catch (e) {
          if (my === token) { playing = false; render(); toast(L("Audio could not be played on this device", "Não foi possível reproduzir o áudio neste dispositivo")); }
          return;
        }
        if (my !== token) return;
        idx++;
        render();
      }
      if (my === token) close();
    }
    function start(t, text, tag) { hush(); token++; title = t; want = nativeLang = tag || baseTag(); queue = chunks(text); idx = 0; run(); }
    function pause() { token++; playing = false; hush(); render(); }
    function resume() { if (queue.length) run(); }
    function close() { token++; playing = false; hush(); queue = []; idx = 0; render(); }
    function cycleRate() {
      rate = rate === 1 ? 1.25 : rate === 1.25 ? 0.8 : 1;
      store.set("tts.rate", rate);
      if (playing) { token++; hush(); run(); } else render();
    }
    function render() {
      let el = document.getElementById("player");
      if (!queue.length) {
        if (el) el.remove();
        document.body.classList.remove("has-player");
        return;
      }
      if (!el) {
        el = document.createElement("div");
        el.id = "player";
        el.setAttribute("role", "region");
        el.setAttribute("aria-label", L("Audio player", "Leitor de áudio"));
        document.body.appendChild(el);
        el.addEventListener("click", (e) => {
          const b = e.target.closest("[data-p]");
          if (!b) return;
          if (b.dataset.p === "toggle") { if (playing) pause(); else resume(); }
          if (b.dataset.p === "rate") cycleRate();
          if (b.dataset.p === "close") close();
        });
      }
      document.body.classList.add("has-player");
      el.innerHTML = `
        <div class="pl-info"><div class="pl-t">🔊 ${esc(title)}</div><div class="pl-bar"><i style="width:${Math.round((idx / queue.length) * 100)}%"></i></div></div>
        <button data-p="rate" class="pl-btn pl-rate" aria-label="${L("Speed", "Velocidade")}">${UI() === "en" || UI() === "sw" ? rate : String(rate).replace(".", ",")}x</button>
        <button data-p="toggle" class="pl-btn pl-main" aria-label="${playing ? L("Pause", "Pausar") : L("Play", "Continuar")}">${playing ? "❚❚" : "▶"}</button>
        <button data-p="close" class="pl-btn" aria-label="${L("Close", "Fechar")}">✕</button>`;
    }
    return { available, start, close };
  })();
  /* =========================================================
     Imagem do versículo (estado do WhatsApp, redes sociais)
     ========================================================= */
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function wrapLines(g, text, maxW) {
    const lines = [];
    let cur = "";
    for (const w of text.split(/\s+/)) {
      const t = cur ? cur + " " + w : w;
      if (cur && g.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function drawVerseImage(text, label, format) {
    const story = format === "story";
    const W = 1080, H = story ? 1920 : 1080;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");

    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#070D2B"); bg.addColorStop(0.45, "#1A1F5C"); bg.addColorStop(0.8, "#4A2468"); bg.addColorStop(1, "#A2475E");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    const ch = story ? 250 : 160;
    const cx = W / 2, cy = story ? 360 : 190; // centro do braço da cruz
    g.save();
    g.translate(cx, cy);
    for (let i = 0; i < 32; i++) {
      g.rotate((Math.PI * 2) / 32);
      g.fillStyle = `rgba(255,231,163,${i % 2 ? 0.05 : 0.09})`;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(H * 1.3, -H * 0.045); g.lineTo(H * 1.3, H * 0.045); g.closePath(); g.fill();
    }
    g.restore();
    const glow = g.createRadialGradient(cx, cy, 0, cx, cy, W * 0.42);
    glow.addColorStop(0, "rgba(255,246,220,.8)"); glow.addColorStop(0.35, "rgba(255,200,97,.28)"); glow.addColorStop(1, "rgba(255,200,97,0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);

    const cw = ch * 0.175, arm = ch * 0.7, top = cy - ch * 0.3;
    const cg = g.createLinearGradient(0, top, 0, top + ch);
    cg.addColorStop(0, "#FFFDF2"); cg.addColorStop(0.35, "#FFE39A"); cg.addColorStop(0.7, "#F2B84B"); cg.addColorStop(1, "#C9822A");
    g.fillStyle = cg;
    g.shadowColor = "rgba(255,210,120,.6)"; g.shadowBlur = 40;
    roundRect(g, cx - cw / 2, top, cw, ch, cw * 0.22); g.fill();
    roundRect(g, cx - arm / 2, cy - cw / 2, arm, cw, cw * 0.22); g.fill();
    g.shadowBlur = 0;

    const pad = 110, maxW = W - pad * 2;
    const yTop = top + ch + (story ? 120 : 70), yBottom = H - (story ? 300 : 170);
    let fs = story ? 78 : 62, lines, lh;
    const quoted = "“" + text + "”";
    for (;;) {
      g.font = `italic 500 ${fs}px Georgia, "Noto Serif", "Times New Roman", serif`;
      lines = wrapLines(g, quoted, maxW);
      lh = fs * 1.32;
      if (lines.length * lh <= yBottom - yTop || fs <= 30) break;
      fs -= 2;
    }
    const block = lines.length * lh;
    let y = yTop + (yBottom - yTop - block) / 2 + fs;
    g.fillStyle = "#FFF8EA";
    g.textAlign = "center";
    g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 12;
    for (const ln of lines) { g.fillText(ln, cx, y); y += lh; }
    g.shadowBlur = 0;
    g.font = `700 ${story ? 44 : 38}px system-ui, Roboto, "Segoe UI", sans-serif`;
    g.fillStyle = "#FFE6A6";
    g.fillText(label, cx, y + (story ? 50 : 30));
    g.font = `600 ${story ? 32 : 28}px system-ui, Roboto, "Segoe UI", sans-serif`;
    g.fillStyle = "rgba(255,255,255,.65)";
    g.fillText("✝ " + APP_NAME, cx, H - (story ? 110 : 60));
    return c;
  }
  async function exportImage(canvas, mode) {
    const dataUrl = canvas.toDataURL("image/png");
    const name = "holyword-verse-" + Date.now() + ".png";
    try {
      if (Native.FS && Native.Share) {
        const res = await Native.FS.writeFile({ path: name, data: dataUrl.split(",")[1], directory: "CACHE" });
        await Native.Share.share({ title: L("Verse", "Versículo"), files: [res.uri], dialogTitle: L("Share or save image", "Partilhar ou guardar imagem") });
        return;
      }
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], name, { type: "image/png" });
      if (mode === "share" && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: L("Verse", "Versículo") });
        return;
      }
      const a = document.createElement("a");
      a.href = dataUrl; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      toast(mode === "share" ? L("Image downloaded. Share it from your gallery.", "Imagem descarregada. Partilha-a a partir da galeria.") : L("Image saved", "Imagem guardada"));
    } catch (e) {
      if (e && e.name === "AbortError") return;
      toast(L("The image could not be exported", "Não foi possível exportar a imagem"));
    }
  }
  function verseImageSheet(text, label) {
    let fmt = store.get("img.fmt", "story");
    const bd = openModal(`
      <h2>${L("Verse image", "Imagem do versículo")}</h2>
      <p class="small muted" style="margin:4px 0 0">${L("Ready for your WhatsApp status or to send to someone.", "Pronta para o estado do WhatsApp ou para enviar a alguém.")}</p>
      <div class="seg" style="margin:12px 0"><button data-f="story">${L("Status (vertical)", "Estado (vertical)")}</button><button data-f="square">${L("Square", "Quadrado")}</button></div>
      <img id="vi-prev" class="vi-prev" alt="${L("Image preview", "Pré-visualização da imagem")}">
      <div class="actions">
        <button class="btn btn-gold" data-f-act="share" style="flex:1">${Native.isNative ? L("Share or save", "Partilhar ou guardar") : L("Share", "Partilhar")}</button>
        ${Native.isNative ? "" : `<button class="btn" data-f-act="save" style="flex:1">${L("Download", "Descarregar")}</button>`}
      </div>`);
    let canvas = null;
    const draw = () => {
      canvas = drawVerseImage(text, label, fmt);
      $("#vi-prev", bd).src = canvas.toDataURL("image/jpeg", 0.8);
      bd.querySelectorAll("[data-f]").forEach((b) => b.classList.toggle("on", b.dataset.f === fmt));
    };
    draw();
    bd.addEventListener("click", (e) => {
      const f = e.target.closest("[data-f]");
      if (f) { fmt = f.dataset.f; store.set("img.fmt", fmt); draw(); return; }
      const a = e.target.closest("[data-f-act]");
      if (a) exportImage(canvas, a.dataset.fAct);
    });
  }

  /* =========================================================
     Widget do ecrã principal (Android): versículo do dia para os próximos 31 dias
     ========================================================= */
  async function updateWidget() {
    if (!Native.Prefs || !BASE) return;
    const data = {};
    const now = new Date();
    for (let i = 0; i < 31; i++) {
      const d = addDays(now, i);
      const g = greetingFor(d, "morning");
      data[dayKey(d)] = { title: L("✝ VERSE OF THE DAY", "✝ VERSÍCULO DO DIA"), text: verseText(g.ref), ref: refLabel(g.ref) };
    }
    try { await Native.Prefs.set({ key: "widget", value: JSON.stringify(data) }); } catch (e) { /* sem widget */ }
  }

  // Referências lidas em voz alta de forma natural: "Salmos 23:1 a 6" passa a "Salmos 23, versículos 1 a 6".
  // «João 3:16» lido em voz alta: «João 3, versículo 16»
  const speakRef = (label) => label.replace(/(\d+):(\d+)/g, (_, c, v) => `${c}, ${L("verse", "versículo")} ${v}`);

  /* =========================================================
     Notificações
     ========================================================= */
  function notificationContent(d, p) {
    const g = greetingFor(d, p);
    const vt = verseText(g.ref);
    const label = refLabel(g.ref);
    const title = `${GREET_EMOJI[p]} ${greetTitle(p)}`;
    const body = `${stripGreeting(g.msg)} “${vt}” (${label})`;
    let largeBody = `${stripGreeting(g.msg)}\n\n“${vt}”\n${label}`;
    if (p === "morning") {
      const dev = devotionalFor(d);
      largeBody += `\n\n📖 ${L("Today's devotional", "Devocional de hoje")}: ${dev.title} (${refLabel(dev.ref)})`;
    }
    return { title, body, largeBody, extra: { date: dayKey(d), period: p } };
  }
  function buildSchedule(days) {
    const s = settings();
    const now = new Date();
    const items = [];
    for (let i = 0; i < days; i++) {
      const d = addDays(now, i);
      PERIODS.forEach((p, idx) => {
        const slot = s.slots[p];
        if (!slot.on) return;
        const [hh, mm] = slot.time.split(":").map(Number);
        const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh, mm, 0);
        if (at <= now) return;
        items.push(Object.assign({ id: dayNumber(d) * 10 + idx + 1, at }, notificationContent(d, p)));
      });
    }
    return items;
  }

  async function notifPermission() {
    if (Native.LN) {
      try { return (await Native.LN.checkPermissions()).display; } catch (e) { return "unknown"; }
    }
    if (!("Notification" in window)) return "unsupported";
    return Notification.permission;
  }
  async function requestNotifPermission() {
    let state = "denied";
    try {
      if (Native.LN) state = (await Native.LN.requestPermissions()).display;
      else if ("Notification" in window) state = await Notification.requestPermission();
      else state = "unsupported";
    } catch (e) { /* recusado */ }
    await reschedule();
    if (state === "granted") toast(L("Notifications turned on 🙏", "Notificações ativadas 🙏"));
    else if (state === "unsupported") toast(L("This browser does not support notifications", "Este navegador não suporta notificações"));
    else toast(L("Notification permission denied", "Permissão de notificações recusada"));
    return state;
  }

  async function scheduleNative() {
    const LN = Native.LN;
    if ((await notifPermission()) !== "granted") return 0;
    try {
      await LN.createChannel({
        id: "life-daily", name: L("Daily messages", "Mensagens diárias"), description: L("Good morning, good afternoon and good night verses", "Versículos de bom dia, boa tarde e boa noite"),
        importance: 4, visibility: 1, vibration: true
      });
    } catch (e) { /* canal já existe ou Android antigo */ }
    const pending = await LN.getPending();
    if (pending.notifications && pending.notifications.length) {
      await LN.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    }
    // O iPhone só guarda 64 notificações agendadas: 21 dias × 3 = 63.
    const items = buildSchedule(Native.isIOS ? 21 : 30);
    if (items.length) {
      await LN.schedule({
        notifications: items.map((n) => ({
          id: n.id, title: n.title, body: n.body, largeBody: n.largeBody, summaryText: APP_NAME,
          channelId: "life-daily", smallIcon: "ic_stat_life", iconColor: "#E8B04B",
          schedule: { at: n.at, allowWhileIdle: true }, extra: n.extra
        }))
      });
    }
    return items.length;
  }

  let webTimers = [];
  async function showWebNotification(it) {
    const opts = { body: it.largeBody, icon: "icons/icon-192.png", badge: "icons/badge-96.png", tag: "life-" + it.id, data: { url: "./#/hoje" } };
    try {
      const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : null;
      if (reg) await reg.showNotification(it.title, opts); else new Notification(it.title, opts);
    } catch (e) { /* sem suporte */ }
  }
  async function scheduleWeb() {
    webTimers.forEach(clearTimeout);
    webTimers = [];
    if (!("Notification" in window) || Notification.permission !== "granted") return 0;
    const items = buildSchedule(3);
    try {
      const c = await caches.open("life-state");
      const url = new URL("./__schedule", document.baseURI).href;
      const old = await c.match(url);
      const shown = old ? ((await old.json()).shown || []) : [];
      await c.put(url, new Response(JSON.stringify({ items: items.map((i) => Object.assign({}, i, { at: +i.at })), shown }),
        { headers: { "Content-Type": "application/json" } }));
    } catch (e) { /* cache indisponível */ }
    for (const it of items) {
      const ms = it.at - Date.now();
      if (ms > 0 && ms < 2147483647) webTimers.push(setTimeout(() => showWebNotification(it), ms));
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      if ("periodicSync" in reg) await reg.periodicSync.register("life-daily", { minInterval: 60 * 60 * 1000 });
    } catch (e) { /* periodic sync indisponível */ }
    return items.length;
  }
  async function reschedule() {
    try {
      await loadBible();
      updateWidget();
      return Native.LN ? await scheduleNative() : await scheduleWeb();
    } catch (e) { console.warn("Holy Word: falha ao agendar notificações", e); return 0; }
  }
  async function testNotification() {
    await loadBible();
    const p = period();
    const n = notificationContent(new Date(), p);
    if ((await notifPermission()) !== "granted") {
      const st = await requestNotifPermission();
      if (st !== "granted") return;
    }
    if (Native.LN) {
      await Native.LN.schedule({
        notifications: [{
          id: 7, title: n.title, body: n.body, largeBody: n.largeBody, summaryText: APP_NAME, channelId: "life-daily",
          smallIcon: "ic_stat_life", iconColor: "#E8B04B", schedule: { at: new Date(Date.now() + 3000), allowWhileIdle: true }, extra: n.extra
        }]
      });
      toast(L("The notification will arrive in 3 seconds…", "A notificação chega em 3 segundos…"));
    } else {
      await showWebNotification(Object.assign({ id: 7 }, n));
    }
  }

  /* =========================================================
     Modais
     ========================================================= */
  const modals = [];
  function openModal(html, opts) {
    opts = opts || {};
    const bd = document.createElement("div");
    bd.className = "backdrop" + (opts.center ? " center" : "");
    bd.innerHTML = `<div class="sheet ${opts.cls || ""}" role="dialog" aria-modal="true">${html}</div>`;
    bd.addEventListener("click", (e) => {
      if (e.target === bd || e.target.closest("[data-close]")) closeModal(bd);
    });
    document.body.appendChild(bd);
    modals.push({ bd, onClose: opts.onClose });
    return bd;
  }
  function closeModal(bd) {
    const i = modals.findIndex((m) => m.bd === bd);
    if (i < 0) return;
    const m = modals.splice(i, 1)[0];
    m.bd.remove();
    if (m.onClose) m.onClose();
  }
  function closeTopModal() {
    if (!modals.length) return false;
    closeModal(modals[modals.length - 1].bd);
    return true;
  }

  function heroBlock(p, d, inner) {
    return `<div class="hero hero-${p}">${p === "night" ? '<div class="stars"></div>' : ""}${inner}</div>`;
  }
  function showPopup(p, d) {
    d = d || new Date();
    const g = greetingFor(d, p);
    const html = heroBlock(p, d, `
      <p class="eyebrow">${GREET_EMOJI[p]} ${esc(dateLong(d))}</p>
      <h1>${esc(greetTitle(p))}</h1>
      <blockquote class="hero-verse">
        <p class="msg">${esc(stripGreeting(g.msg))}</p>
        <p class="vt">“${esc(verseText(g.ref))}”</p>
        <cite>${esc(refLabel(g.ref))}</cite>
      </blockquote>`) + `
      <div class="popup-actions">
        <button class="btn" data-close>${L("Amen 🙏", "Ámen 🙏")}</button>
        <a class="btn btn-gold" href="#/hoje" data-close>${L("Devotional", "Devocional")}</a>
      </div>`;
    openModal(html, { center: true, cls: "popup" });
  }
  async function maybePopup() {
    if (!settings().popup || modals.length) return;
    const p = period();
    const k = dayKey(new Date()) + "-" + p;
    if (store.get("popup.last") === k) return;
    try { await loadBible(); } catch (e) { return; }
    store.set("popup.last", k);
    showPopup(p);
  }

  /* ---------- Escolha da língua da app, região (continente → país) e língua da Bíblia ---------- */
  const CONTINENTS = [["af", "Africa", "África", "🌍"], ["am", "Americas", "Américas", "🌎"], ["as", "Asia", "Ásia", "🌏"], ["eu", "Europe", "Europa", "🏰"], ["oc", "Oceania", "Oceânia", "🏝️"]];
  const flag = (cc) => String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)));
  const continentOf = (cc) => (CONTINENTS.find(([k]) => (W.regions[k] || []).includes(cc)) || [])[0];
  function setUI(ui) {
    return loadPack(ui).then(() => {
      saveSettings({ ui, lang: LANG_OF[ui] });
      applyDir();
      syncHolidays();
      applyTabLabels();
    });
  }
  function applyDir() {
    document.documentElement.lang = UI();
    document.documentElement.dir = UI() === "ar" ? "rtl" : "ltr";
  }
  // Nomes dos feriados na língua do país quando a app está numa das línguas oficiais desse país
  function syncHolidays() {
    const cc = settings().country;
    const official = (W.countries[cc] || []).filter((x) => x[0] === "*").map((x) => x.slice(1));
    Holidays.setCountry(cc, UI(), official[0] === curLang()); // os nomes locais vêm só na 1.ª língua oficial
  }
  // Pacotes de língua (francês, espanhol, swahili, árabe): carregados só quando escolhidos
  const packP = {};
  function loadPack(u) {
    if (u === "en" || u === "pt" || !LANG_OF[u] || (window.I18N && I18N[u] && I18N[u].stories)) return Promise.resolve();
    if (!packP[u]) {
      packP[u] = Promise.all(["", ".content", ".stories"].map((f) => new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = `js/i18n/${u}${f}.js`;
        s.onload = res;
        s.onerror = () => { s.remove(); rej(new Error("pack " + u + f)); };
        document.head.appendChild(s);
      }))).catch((e) => { delete packP[u]; throw e; });
    }
    return packP[u];
  }
  function uiPicker(onDone) {
    const bd = openModal(`
      <img class="about-logo" src="icons/icon-192.png" alt="">
      <h2 class="center" style="margin-top:0">Holy Word</h2>
      <p class="center muted small">Choose a language · Escolhe uma língua</p>
      <button class="lp-opt" data-u="en"><b>English</b><span>Continue in English</span></button>
      <button class="lp-opt" data-u="pt"><b>Português</b><span>Continuar em Português</span></button>`, { onClose: () => { if (onDone) onDone(); } });
    bd.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-u]");
      if (!b) return;
      await setUI(b.dataset.u);
      store.set("ui.asked", true);
      closeModal(bd);
    });
  }
  // Frase de cada língua, escrita na própria língua
  const ALL_IN = { eng: "The whole app in English", por: "Toda a app em Português", fra: "Toute l'application en français", spa: "Toda la aplicación en español", swh: "Programu yote kwa Kiswahili", arb: "التطبيق كله باللغة العربية", rus: "Всё приложение на русском", cmn: "整个应用使用中文", tso: "App hinkwayo hi Xitsonga", zul: "Yonke i-app ngesiZulu", deu: "Die ganze App auf Deutsch", ind: "Seluruh aplikasi dalam bahasa Indonesia", tur: "Uygulamanın tamamı Türkçe", hin: "पूरा ऐप हिन्दी में", jpn: "アプリ全体を日本語で", kor: "앱 전체를 한국어로", sna: "App yose muchiShona", nya: "App yonse m'Chichewa", yor: "Gbogbo app ní èdè Yorùbá", hau: "Dukkan app da Hausa", amh: "መተግበሪያው በሙሉ በአማርኛ", vmw: "App yoothene mu Emakhuwa" };
  function langPicker(onDone, opts) {
    opts = opts || {};
    let cont = continentOf(settings().country) || "";
    let cc = settings().country || "";
    const bd = openModal(`<div id="lp"></div>`, { onClose: () => { if (!opts.done) { store.set("lang.asked", true); if (opts.onSkip) opts.onSkip(); } } });
    const box = $("#lp", bd);
    const langBtn = (id) => `<button class="lp-opt${curLang() === id ? " on" : ""}" data-l="${id}"${langInfo(id).r ? ' dir="rtl"' : ""}><b>${esc(langLabel(id))}</b><span>${esc(ALL_IN[id])}</span></button>`;
    function continents() {
      box.innerHTML = `
        <h2 class="center" style="margin-top:0">🌍 ${L("Where are you from?", "De onde és?")}</h2>
        <p class="center muted small">${L("Choose your region to see its languages. The calendar will also show your country's holidays.", "Escolhe a tua região para veres as línguas. O calendário passa a mostrar os feriados do teu país.")}</p>
        <div class="lp-grid">${CONTINENTS.map(([k, en, pt, ic]) => `<button class="lp-reg${cont === k ? " on" : ""}" data-c="${k}">${ic} ${L(en, pt)}</button>`).join("")}</div>
        ${opts.first ? "" : `<button class="btn btn-block" style="margin-top:12px" data-x>${L("Cancel", "Cancelar")}</button>`}`;
    }
    function countries() {
      const list = (W.regions[cont] || []).map((c) => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], UI()));
      const row = ([c, n]) => `<button class="lp-cty${cc === c ? " on" : ""}" data-cc="${c}" data-n="${esc(n.toLowerCase())}"><span>${flag(c)}</span>${esc(n)}</button>`;
      const [, en, pt] = CONTINENTS.find(([k]) => k === cont);
      box.innerHTML = `
        <h2 class="center" style="margin-top:0">${L(en, pt)}</h2>
        <input class="input" id="lp-q" type="search" placeholder="${L("Search country…", "Procurar país…")}" style="width:100%;margin:6px 0 10px" autocomplete="off">
        <div class="lp-list">${list.map(row).join("")}</div>
        <button class="btn btn-block" style="margin-top:12px" data-back="c">‹ ${L("Other region", "Outra região")}</button>`;
      $("#lp-q", box).addEventListener("input", (e) => {
        const q = e.target.value.trim().toLowerCase();
        box.querySelectorAll(".lp-cty").forEach((b) => (b.style.display = !q || b.dataset.n.includes(q) ? "" : "none"));
      });
    }
    function langs() {
      // Só as línguas em que a app inteira está traduzida
      const SUP = Object.values(LANG_OF);
      const all = W.countries[cc] || [];
      const main = all.filter((x) => x[0] === "*").map((x) => x.slice(1)).filter((x) => SUP.includes(x));
      const local = all.filter((x) => x[0] !== "*" && SUP.includes(x));
      const extra = SUP.filter((x) => !main.includes(x) && !local.includes(x));
      box.innerHTML = `
        <h2 class="center" style="margin-top:0">${flag(cc)} ${esc(countryName(cc))}</h2>
        <p class="center muted small">${L("Choose the language of the app. Everything will appear in it: menus, Bible, devotionals, stories and calendar.", "Escolhe a língua da app. Tudo vai aparecer nela: menus, Bíblia, devocionais, histórias e calendário.")}</p>
        ${main.length ? `<div class="testament" style="margin:8px 0 6px">${L("Main language of the country", "Língua principal do país")}</div>${main.map(langBtn).join("")}` : ""}
        ${local.length ? `<div class="testament" style="margin:14px 0 6px">${L("Local languages", "Línguas locais")}</div>${local.map(langBtn).join("")}` : ""}
        <div class="testament" style="margin:14px 0 6px">${L("Other languages", "Outras línguas")}</div>
        ${extra.map(langBtn).join("")}
        <p class="center muted small" style="margin-top:12px">${L("More languages will be added as their translation is completed.", "Mais línguas serão acrescentadas à medida que a tradução ficar completa.")}</p>
        <button class="btn btn-block" style="margin-top:8px" data-back="k">‹ ${L("Other country", "Outro país")}</button>`;
    }
    async function choose(id) {
      opts.done = true;
      closeModal(bd);
      loading();
      try { await setUI(UI_OF[id]); }
      catch (e) { toast(L("Connect to the internet to download this language.", "Liga-te à internet para descarregar esta língua.")); route(); return; }
      saveSettings({ country: cc });
      store.set("lang.asked", true);
      syncHolidays();
      Holidays.ensure([new Date().getFullYear(), new Date().getFullYear() + 1]);
      if (!(await isDownloaded(id))) loading(L(`Downloading the Bible in ${esc(langLabel(id))}…<br><span class="small">This only happens once. Afterwards it works offline.</span>`,
        `A descarregar a Bíblia em ${esc(langLabel(id))}…<br><span class="small">Só acontece uma vez. Depois funciona sem internet.</span>`));
      await loadBible().catch(() => {});
      reschedule();
      if (onDone) onDone(); else route();
    }
    box.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.c) { cont = t.dataset.c; countries(); }
      else if (t.dataset.cc) {
        cc = t.dataset.cc;
        if (opts.countryOnly) {
          saveSettings({ country: cc });
          syncHolidays();
          opts.done = true;
          closeModal(bd);
          Holidays.ensure([new Date().getFullYear(), new Date().getFullYear() + 1]).finally(() => { if (onDone) onDone(); else route(); });
          return;
        }
        langs();
      }
      else if (t.dataset.l) { choose(t.dataset.l); return; }
      else if (t.dataset.back === "c") continents();
      else if (t.dataset.back === "k") countries();
      else if (t.hasAttribute("data-x")) { closeModal(bd); return; }
      bd.querySelector(".sheet").scrollTop = 0;
    });
    if (cc && opts.langs) langs(); else if (cont) countries(); else continents();
  }

  function showWelcome() {
    uiPicker(() => langPicker(showWelcomeName, { first: true, onSkip: showWelcomeName }));
  }
  function showWelcomeName() {
    const bd = openModal(`
      <img class="about-logo" src="icons/icon-192.png" alt="">
      <h2 class="center">${L(`Hello! This is ${APP_NAME}`, `Olá! Este é o ${APP_NAME}`)}</h2>
      <p class="center muted">${L("Every day: a good morning, good afternoon and good night message, a devotional with an explanation and a prayer, and the whole Bible with you.", "Todos os dias: uma mensagem de bom dia, boa tarde e boa noite, um devocional com explicação e oração, e a Bíblia completa contigo.")}</p>
      <label class="small muted" for="welcome-name">${L("What should we call you?", "Como gostas de ser chamado?")}</label>
      <input id="welcome-name" class="input" style="width:100%;margin:6px 0 14px" placeholder="${L("Your name (optional)", "O teu nome (opcional)")}" autocomplete="given-name">
      <button class="btn btn-gold btn-block" id="welcome-go">${L("Turn on daily notifications", "Ativar notificações diárias")}</button>
      <button class="btn btn-block" style="margin-top:8px" id="welcome-skip">${L("Not now", "Agora não")}</button>
      <p class="small muted center">${L("You can change the times at any moment in Settings.", "Podes mudar os horários a qualquer momento em Definições.")}</p>
    `, { onClose: () => { store.set("welcomed", true); route(); setTimeout(maybePopup, 400); } });
    const finish = async (ask) => {
      saveSettings({ name: $("#welcome-name", bd).value.trim() });
      if (ask) await requestNotifPermission();
      closeModal(bd);
    };
    $("#welcome-go", bd).onclick = () => finish(true);
    $("#welcome-skip", bd).onclick = () => finish(false);
  }

  /* =========================================================
     Vistas
     ========================================================= */
  function loading(msg) { view.innerHTML = `<div class="loading"><div class="spinner"></div><div class="center">${msg || L("Opening the Word…", "A abrir a Palavra…")}</div></div>`; }
  function loadError(e) {
    view.innerHTML = `<div class="empty"><div class="big">📖</div><p>${L("The Bible could not be loaded.", "Não foi possível carregar a Bíblia.")}</p>
      <p class="small">${L("Connect to the internet once to download the Bible in this language. Afterwards it works offline.", "Liga-te à internet uma vez para descarregar a Bíblia nesta língua. Depois funciona sem internet.")}</p><button class="btn btn-gold" onclick="location.reload()">${L("Try again", "Tentar de novo")}</button></div>`;
  }

  // ---------- Hoje ----------
  async function viewToday(arg) {
    const today = new Date();
    const d = parseDay(arg) || today;
    const isToday = sameDay(d, today);
    const p = period(today);
    const g = greetingFor(today, p);
    const dev = devotionalFor(d);
    const r = parseRef(dev.ref);
    const verses = getVerses(r);
    const hol = Holidays.on(d);
    const next = Holidays.next(today);
    const streak = touchStreak();
    const pd = planDayFor(d);
    const reading = planDay(pd);
    const readingDone = !!planDone()[d.getFullYear() + "-" + pd];
    const prov = Math.min(d.getDate(), 31);
    const daysTo = next ? dayNumber(next.date) - dayNumber(today) : 0;
    const prayerList = prayers();
    const prayersAnswered = prayerList.filter((x) => x.answered).length;
    const prayersOpen = prayerList.length - prayersAnswered;

    const flagCC = settings().country ? " " + flag(settings().country) : "";
    view.innerHTML = `
      ${heroBlock(p, today, `
        <div class="hero-row">
          <div><p class="eyebrow">${esc(dateLong(today))}</p><h1>${esc(greetTitle(p))}</h1></div>
          <div class="streak" title="${L("Days in a row in the Word", "Dias seguidos na Palavra")}">🔥 ${streak} ${streak === 1 ? L("day", "dia") : L("days", "dias")}</div>
        </div>
        <blockquote class="hero-verse">
          <p class="msg">${esc(stripGreeting(g.msg))}</p>
          <p class="vt">“${esc(verseText(g.ref))}”</p>
          <cite>${esc(refLabel(g.ref))}</cite>
        </blockquote>
        <button class="hero-btn" data-act="img-greet">🖼 ${L("Create status image", "Criar imagem para o estado")}</button>`)}

      <section class="card">
        <div class="day-nav">
          <a class="icon-btn" href="#/hoje/${dayKey(addDays(d, -1))}" aria-label="${L("Previous day", "Dia anterior")}">‹</a>
          <span>${isToday ? L("Today's devotional", "Devocional de hoje") : esc(dateLong(d))}</span>
          <a class="icon-btn" href="#/hoje/${dayKey(addDays(d, 1))}" aria-label="${L("Next day", "Dia seguinte")}">›</a>
        </div>
        ${hol.length ? `<div class="chips">${hol.map((h) => `<span class="chip chip-${h.type}">${esc(h.name)}</span>`).join("")}</div>` : ""}
        <h2>${esc(dev.title)}</h2>
        <p class="ref">${esc(refLabel(r))}</p>
        <div class="scripture"${langInfo().r && chapterOf(r.book, r.chapter).local ? ' dir="rtl"' : ""}>${verses.map((v) => `<sup>${v.n}</sup>${esc(v.text)} `).join("")}</div>
        <div class="section-label">✦ ${L("Explanation", "Explicação")}</div>
        <p class="explain">${esc(dev.explain)}</p>
        <div class="prayer">
          <div class="section-label" style="margin-top:0">🙏 ${L("Prayer", "Oração")}</div>
          <p>${esc(dev.prayer)}</p>
        </div>
        <div class="actions">
          ${Player.available ? `<button class="btn btn-gold" data-act="listen-devo" data-day="${dayKey(d)}">🔊 ${L("Listen", "Ouvir")}</button>` : ""}
          <button class="btn ${Player.available ? "" : "btn-gold"}" data-act="share-devo" data-day="${dayKey(d)}">${L("Share", "Partilhar")}</button>
          <button class="btn" data-act="fav" data-ref="${esc(dev.ref)}">${isFav(dev.ref) ? L("♥ Saved", "♥ Guardado") : L("♡ Save", "♡ Guardar")}</button>
          <a class="btn" href="${readerHref(r.book, r.chapter, r.ranges ? r.ranges[0][0] : 0)}">${L("Read chapter", "Ler capítulo")}</a>
          ${!isToday ? `<a class="btn" href="#/hoje">${L("Back to today", "Voltar a hoje")}</a>` : ""}
        </div>
      </section>

      <section class="card">
        <div class="card-title"><h3>${L("Today's reading · Bible in a year", "Leitura do dia · Bíblia num ano")}</h3><span class="small muted">${L("Day", "Dia")} ${pd}</span></div>
        <div class="row-link" style="padding-top:0">
          <a class="grow" href="${readerHref(reading[0][0], reading[0][1])}" style="text-decoration:none">
            <div class="t">${esc(planLabel(reading))}</div>
            <div class="s">${reading.length} ${L("chapters · tap to read", "capítulos · toca para ler")}</div>
          </a>
          <button class="check ${readingDone ? "on" : ""}" data-act="plan-toggle" data-year="${d.getFullYear()}" data-day="${pd}" aria-label="${L("Mark as read", "Marcar como lido")}">✓</button>
        </div>
        <a class="row-link" href="${readerHref(19, prov)}">
          <span class="badge">${esc(bookShort(19))}</span>
          <span class="grow"><span class="t">${L("Proverb of the day", "Provérbio do dia")}</span><br><span class="s">${L(`Proverbs ${prov}: a chapter of wisdom for each day of the month`, `Provérbios ${prov}: um capítulo de sabedoria para cada dia do mês`)}</span></span>
          <span class="muted">›</span>
        </a>
      </section>

      <section class="card">
        <a class="row-link" href="#/oracao" style="padding:0">
          <span class="badge">🙏</span>
          <span class="grow"><span class="t">${L("Prayer journal", "Diário de oração")}</span><br>
            <span class="s">${L(`${prayersOpen} in prayer · ${prayersAnswered} answered`, `${prayersOpen} em oração · ${prayersAnswered} ${prayersAnswered === 1 ? "respondida" : "respondidas"}`)}</span></span>
          <span class="muted">›</span>
        </a>
      </section>

      ${next ? `
      <section class="card">
        <div class="card-title"><h3>${L("Next holiday", "Próximo feriado")}${flagCC}</h3></div>
        <a class="row-link" href="#/calendario/${dayKey(next.date)}" style="padding:0">
          <span class="badge">${next.date.getDate()}</span>
          <span class="grow"><span class="t">${esc(next.name)}</span><br>
            <span class="s">${esc(dateLong(next.date))} · ${daysTo === 0 ? L("it's today! 🎉", "é hoje! 🎉") : daysTo === 1 ? L("tomorrow", "amanhã") : L(`in ${daysTo} days`, `faltam ${daysTo} dias`)}</span></span>
          <span class="muted">›</span>
        </a>
      </section>` : ""}
    `;
  }

  // ---------- Bíblia ----------
  function bibleTabs(active) {
    return `<div class="seg">
      <a href="#/biblia" class="${active === "livros" ? "on" : ""}">${L("Books", "Livros")}</a>
      <a href="#/biblia/pesquisa" class="${active === "pesquisa" ? "on" : ""}">${L("Search", "Pesquisar")}</a>
      <a href="#/biblia/favoritos" class="${active === "favoritos" ? "on" : ""}">${L("Favourites", "Favoritos")}</a>
    </div>`;
  }
  function viewBooks() {
    const last = store.get("last");
    const loc = !!LOCAL;
    const tile = (i) => `<a href="#/biblia/livro/${i}" class="${loc && !bookLocal(i) ? "pt-only" : ""}"><b>${esc(bookShort(i))}</b><span>${esc(readerBookName(i))}</span></a>`;
    const idx = (a, z) => Array.from({ length: z - a }, (_, k) => a + k);
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>${L("Holy Bible", "Bíblia Sagrada")}</h1><div class="sub">${esc(bibleSub())}</div></div></header>
      ${bibleTabs("livros")}
      <button class="lang-chip" data-act="pick-lang">🌍 ${esc(langLabel(curLang()))}<span>${L("Change language ›", "Mudar língua ›")}</span></button>
      ${loc && langInfo().c !== "f" ? `<p class="small muted" style="padding:0 18px;margin:-4px 0 8px">${L("Only part of the Bible exists in this language. The faded books appear in English.", "Nesta língua só existe parte da Bíblia. Os livros esbatidos aparecem em Português.")}</p>` : ""}
      ${last ? `<section class="card" style="padding:14px 18px">
        <a class="row-link" style="padding:0" href="${readerHref(last.book, last.chapter)}">
          <span class="badge">📖</span><span class="grow"><span class="s">${L("Continue reading", "Continuar a ler")}</span><br><span class="t">${esc(readerBookName(last.book))} ${last.chapter}</span></span><span class="muted">›</span>
        </a></section>` : ""}
      <div class="testament">${L("Old Testament", "Antigo Testamento")}</div>
      <div class="book-grid">${idx(0, OT_COUNT).map(tile).join("")}</div>
      <div class="testament">${L("New Testament", "Novo Testamento")}</div>
      <div class="book-grid">${idx(OT_COUNT, 66).map(tile).join("")}</div>
    `;
  }
  function viewChapters(bookIdx) {
    const b = +bookIdx;
    if (!BOOKS[b]) return viewBooks();
    const last = store.get("last");
    let cells = "";
    for (let c = 1; c <= CHAPTER_COUNTS[b]; c++) {
      cells += `<a href="${readerHref(b, c)}" class="${last && last.book === b && last.chapter === c ? "last" : ""}">${c}</a>`;
    }
    view.innerHTML = `
      <header class="page-head">
        <a class="icon-btn" href="#/biblia" aria-label="${L("Back", "Voltar")}">‹</a>
        <div style="flex:1"><h1>${esc(readerBookName(b))}</h1><div class="sub">${CHAPTER_COUNTS[b]} ${CHAPTER_COUNTS[b] === 1 ? L("chapter", "capítulo") : L("chapters", "capítulos")}</div></div>
      </header>
      <div class="ch-grid">${cells}</div>`;
  }
  async function viewReader(bookIdx, chapter, verse) {
    let b = +bookIdx, c = +chapter;
    if (!BOOKS[b]) return viewBooks();
    c = Math.max(1, Math.min(c || 1, CHAPTER_COUNTS[b]));
    store.set("last", { book: b, chapter: c });
    const verses = getVerses({ book: b, chapter: c, ranges: null });
    const isLocal = chapterOf(b, c).local;
    const lang = curLang();
    const par = null;
    const rtl = isLocal && langInfo().r;
    const m = marks();
    const prev = c > 1 ? [b, c - 1] : b > 0 ? [b - 1, CHAPTER_COUNTS[b - 1]] : null;
    const next = c < CHAPTER_COUNTS[b] ? [b, c + 1] : b < BOOKS.length - 1 ? [b + 1, 1] : null;
    const name = esc(langName(lang));
    const note = lang === baseLang() ? "" : isLocal
      ? ""
      : `<div class="lang-note warn">${hasBible(lang) && !localFailed
          ? L(`This book is not yet translated into ${name}. Showing English.`, `Este livro ainda não está traduzido em ${name}. A mostrar em Português.`)
          : localFailed ? L(`${name} could not be downloaded. Showing English.`, `Não foi possível descarregar ${name}. A mostrar em Português.`) + ` <button class="linkish" data-act="retry-lang">${L("Try again", "Tentar de novo")}</button>`
          : L(`There is no digital Bible in ${name} yet. Showing English.`, `Ainda não existe Bíblia digital em ${name}. A mostrar em Português.`)}</div>`;
    view.innerHTML = `
      <div class="reader-head">
        <a class="icon-btn" href="#/biblia/livro/${b}" aria-label="${L("Chapters", "Capítulos")}">‹</a>
        <a class="title" href="#/biblia/livro/${b}">${esc(readerBookName(b))} ${c}</a>
        ${Player.available ? `<button class="icon-btn" data-act="listen-chapter" data-b="${b}" data-c="${c}" aria-label="${L("Listen to chapter", "Ouvir capítulo")}">🔊</button>` : ""}
        <button class="icon-btn" data-act="font" data-d="-1" aria-label="${L("Smaller text", "Diminuir letra")}" style="font-size:13px;font-weight:800">A</button>
        <button class="icon-btn" data-act="font" data-d="1" aria-label="${L("Larger text", "Aumentar letra")}" style="font-size:20px;font-weight:800">A</button>
      </div>
      ${note}
      <article class="reader"${rtl ? ' dir="rtl"' : ""}>
        <div class="ch-title">${c}</div>
        ${verses.map((v) => `<p class="v${m[`${b}.${c}.${v.n}`] ? " mark" : ""}" id="v${v.n}" data-act="verse" data-b="${b}" data-c="${c}" data-v="${v.n}"><sup>${v.n}</sup>${esc(v.text)}${par && par[v.n - 1] ? `<span class="pt-par" dir="ltr">${esc(clean(par[v.n - 1]))}</span>` : ""}</p>`).join("")}
      </article>
      <div class="reader-nav">
        ${prev ? `<a class="btn" href="${readerHref(prev[0], prev[1])}">‹ ${esc(bookShort(prev[0]))} ${prev[1]}</a>` : ""}
        ${next ? `<a class="btn btn-gold" href="${readerHref(next[0], next[1])}">${esc(bookShort(next[0]))} ${next[1]} ›</a>` : ""}
      </div>
      <p class="center small muted" style="padding:0 16px">${L("Tap a verse to save, highlight, copy or share it.", "Toca num versículo para guardar, marcar, copiar ou partilhar.")}</p>`;
    if (+verse) {
      const el = $("#v" + +verse);
      if (el) { el.classList.add("flash"); setTimeout(() => el.scrollIntoView({ block: "center" }), 50); }
    } else window.scrollTo(0, 0);
  }
  function verseSheet(b, c, v) {
    const ref = `${BOOKS[b][0]} ${c}:${v}`;
    const text = verseText(`${BOOKS[b][0]} ${c}:${v}`);
    const label = `${readerBookName(b)} ${c}:${v}`;
    const marked = !!marks()[`${b}.${c}.${v}`];
    const bd = openModal(`
      <p class="ref" style="margin-top:0">${esc(label)}</p>
      <p style="font-family:var(--serif);font-size:19px;margin:0 0 12px">${esc(text)}</p>
      <div class="list">
        <button data-a="fav">${isFav(ref) ? L("♥ Remove from favourites", "♥ Remover dos favoritos") : L("♡ Save to favourites", "♡ Guardar nos favoritos")}</button>
        <button data-a="mark">${marked ? L("✎ Remove highlight", "✎ Remover marcação") : L("✎ Highlight in gold", "✎ Marcar a dourado")}</button>
        <button data-a="image">🖼 ${L("Create status image", "Criar imagem para o estado")}</button>
        <button data-a="copy">⧉ ${L("Copy", "Copiar")}</button>
        <button data-a="share">↗ ${L("Share", "Partilhar")}</button>
      </div>`);
    bd.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-a]");
      if (!btn) return;
      const a = btn.dataset.a;
      const full = `“${text}”\n${label}`;
      if (a === "fav") toggleFav(ref);
      if (a === "mark") { const on = toggleMark(b, c, v); const el = $("#v" + v); if (el) el.classList.toggle("mark", on); }
      if (a === "copy") copyText(full);
      if (a === "image") { closeModal(bd); verseImageSheet(text, label); return; }
      if (a === "share") shareText(label, full + L(`\n\nShared from the ${APP_NAME} app ✝`, `\n\nPartilhado pela app ${APP_NAME} ✝`));
      closeModal(bd);
    });
  }

  let searchIndex = null;
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/-/g, " ").toLowerCase();
  function viewSearch() {
    const lastQ = store.get("lastSearch", "");
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>${L("Search", "Pesquisar")}</h1><div class="sub">${L("Find words in the whole Bible", "Procura palavras em toda a Bíblia")}${curLang() !== baseLang() ? " (" + esc(langName(curLang())) + ")" : ""}</div></div></header>
      ${bibleTabs("pesquisa")}
      <form class="search-box" id="search-form">
        <input type="search" id="q" placeholder="${L("e.g. love, peace, hope…", "Ex.: amor, paz, esperança…")}" value="${esc(lastQ)}" enterkeyhint="search" autocomplete="off">
        <button class="btn btn-gold" type="submit">${L("Go", "Ir")}</button>
      </form>
      <div id="results"></div>`;
    $("#search-form").addEventListener("submit", (e) => { e.preventDefault(); runSearch($("#q").value); });
    if (lastQ) runSearch(lastQ);
  }
  function runSearch(q) {
    q = q.trim();
    store.set("lastSearch", q);
    const out = $("#results");
    if (!out) return;
    if (q.length < 2) { out.innerHTML = `<div class="empty">${L("Type at least 2 letters.", "Escreve pelo menos 2 letras.")}</div>`; return; }
    if (!searchIndex) {
      searchIndex = [];
      BASE.forEach((bk, b) => bk.forEach((_, c) => chapterOf(b, c + 1).verses.forEach((t, v) => { if (t) searchIndex.push([b, c + 1, v + 1, t, norm(t)]); })));
    }
    const nq = norm(q);
    const hits = [];
    let total = 0;
    for (const row of searchIndex) {
      if (row[4].includes(nq)) { total++; if (hits.length < 200) hits.push(row); }
    }
    if (!hits.length) { out.innerHTML = `<div class="empty"><div class="big">🔍</div>${L("No results for", "Nenhum resultado para")} “${esc(q)}”.</div>`; return; }
    const hl = (raw, n) => {
      const t = langInfo().nd ? String(raw) : clean(raw);
      if (n.length !== t.length) return esc(t);
      const i = n.indexOf(nq);
      return esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + nq.length)) + "</mark>" + esc(t.slice(i + nq.length));
    };
    out.innerHTML = `<p class="small muted" style="padding:0 16px">${total} ${total === 1 ? L("verse", "versículo") : L("verses", "versículos")}${total > 200 ? L(" (showing the first 200)", " (a mostrar os primeiros 200)") : ""}</p>` +
      hits.map(([b, c, v, t, n]) => `<a class="result" href="${readerHref(b, c, v)}"><b>${esc(readerBookName(b))} ${c}:${v}</b><p>${hl(t, n)}</p></a>`).join("");
  }
  function viewFavorites() {
    const list = favs();
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>${L("Favourites", "Favoritos")}</h1><div class="sub">${L("The verses you saved", "Os versículos que guardaste")}</div></div></header>
      ${bibleTabs("favoritos")}
      ${list.length ? list.map((f) => {
        const r = parseRef(f.ref);
        if (!r) return "";
        return `<div class="result" style="display:flex;gap:10px;align-items:flex-start">
          <a href="${readerHref(r.book, r.chapter, r.ranges ? r.ranges[0][0] : 0)}" style="flex:1;text-decoration:none"><b>${esc(refLabel(r))}</b><p>${esc(verseText(f.ref))}</p></a>
          <button class="icon-btn" data-act="unfav" data-ref="${esc(f.ref)}" aria-label="${L("Remove", "Remover")}">✕</button></div>`;
      }).join("") : `<div class="empty"><div class="big">♡</div>${L("You have not saved any verses yet.<br>Tap a verse in the Bible and choose “Save”.", "Ainda não guardaste versículos.<br>Toca num versículo da Bíblia e escolhe «Guardar».")}</div>`}`;
  }

  // ---------- Diário de oração ----------
  const prayers = () => store.get("prayers", []);
  const savePrayers = (list) => store.set("prayers", list);
  let prayerTab = "open";
  const fmtDate = (ts) => { const d = new Date(ts); return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`; };
  function viewPrayers() {
    const list = prayers();
    const open = list.filter((p) => !p.answered);
    const answered = list.filter((p) => p.answered).sort((a, b) => b.answered - a.answered);
    const shown = prayerTab === "open" ? open : answered;
    const item = (p) => {
      const days = p.answered ? Math.max(0, dayNumber(new Date(p.answered)) - dayNumber(new Date(p.created))) : 0;
      return `<article class="card prayer-item">
        <p class="pi-text">${esc(p.text)}</p>
        <p class="small muted" style="margin:6px 0 0">${L("Since", "Desde")} ${fmtDate(p.created)}${p.answered ? ` · ${L("answered on", "respondida a")} ${fmtDate(p.answered)}${days ? ` (${days} ${days === 1 ? L("day", "dia") : L("days", "dias")})` : ""}` : ""}</p>
        ${p.answered && p.note ? `<div class="prayer" style="margin-top:12px"><div class="section-label" style="margin-top:0">✦ ${L("How God answered", "Como Deus respondeu")}</div><p>${esc(p.note)}</p></div>` : ""}
        <div class="actions">
          ${p.answered
            ? `<button class="btn" data-act="prayer-reopen" data-id="${p.id}">${L("Pray again", "Voltar a orar")}</button>`
            : `<button class="btn btn-gold" data-act="prayer-answer" data-id="${p.id}">✓ ${L("God answered", "Deus respondeu")}</button>`}
          <button class="btn" data-act="prayer-del" data-id="${p.id}">${L("Delete", "Apagar")}</button>
        </div>
      </article>`;
    };
    view.innerHTML = `
      <header class="page-head">
        <a class="icon-btn" href="#/hoje" aria-label="${L("Back", "Voltar")}">‹</a>
        <div style="flex:1"><h1>${L("Prayer journal", "Diário de oração")}</h1><div class="sub">${L("Write your requests and see what God has already done", "Escreve os teus pedidos e vê o que Deus já fez")}</div></div>
      </header>
      <section class="card">
        <form id="prayer-form">
          <label class="small muted" for="prayer-text">${L("New prayer request", "Novo pedido de oração")}</label>
          <textarea id="prayer-text" class="input" rows="3" placeholder="${L("Who or what do you want to pray for?", "Por quem ou pelo quê queres orar?")}" style="width:100%;resize:vertical;margin-top:6px"></textarea>
          <button class="btn btn-gold btn-block" type="submit" style="margin-top:10px">${L("Add request", "Adicionar pedido")}</button>
        </form>
      </section>
      <div class="seg">
        <button data-act="prayer-tab" data-v="open" class="${prayerTab === "open" ? "on" : ""}">${L("Praying", "Em oração")} (${open.length})</button>
        <button data-act="prayer-tab" data-v="answered" class="${prayerTab === "answered" ? "on" : ""}">${L("Answered", "Respondidas")} (${answered.length})</button>
      </div>
      ${shown.length ? shown.map(item).join("") : `<div class="empty"><div class="big">${prayerTab === "open" ? "🙏" : "✨"}</div>${prayerTab === "open"
        ? L("You have no requests yet. Write the first one above.", "Ainda não tens pedidos. Escreve o primeiro acima.")
        : L("When God answers a request, mark it and it will appear here as a testimony.", "Quando Deus responder a um pedido, marca-o e ele aparece aqui como testemunho.")}</div>`}
      <p class="center small muted" style="padding:0 24px">“${esc(verseText("fp 4:6"))}” ${esc(refLabel("fp 4:6"))}</p>`;
    $("#prayer-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const t = $("#prayer-text").value.trim();
      if (!t) return;
      const l = prayers();
      l.unshift({ id: Date.now().toString(36), text: t, created: Date.now() });
      savePrayers(l);
      prayerTab = "open";
      toast(L("Request saved 🙏", "Pedido guardado 🙏"));
      viewPrayers();
    });
  }
  function answerPrayer(id) {
    const bd = openModal(`
      <h2>${L("God answered! 🙌", "Deus respondeu! 🙌")}</h2>
      <p class="small muted" style="margin:4px 0 10px">${L("Write how God answered, so you always remember (optional).", "Escreve como Deus respondeu, para te lembrares sempre (opcional).")}</p>
      <textarea id="answer-note" class="input" rows="4" style="width:100%;resize:vertical" placeholder="${L("What happened?", "O que aconteceu?")}"></textarea>
      <button class="btn btn-gold btn-block" id="answer-save" style="margin-top:12px">${L("Save testimony", "Guardar testemunho")}</button>`);
    $("#answer-save", bd).onclick = () => {
      const l = prayers();
      const p = l.find((x) => x.id === id);
      if (p) { p.answered = Date.now(); p.note = $("#answer-note", bd).value.trim(); }
      savePrayers(l);
      closeModal(bd);
      prayerTab = "answered";
      toast(L("Glory to God! ✨", "Glória a Deus! ✨"));
      viewPrayers();
    };
  }

  // ---------- Histórias ----------
  const storiesRead = () => store.get("stories.read", {});
  const storyRefs = (s) => s.refs.map((r) => refLabel(r)).join(" · ");
  const stx = (s) => (UI() === "en" ? window.STORIES_EN && STORIES_EN[s.id] : UI() !== "pt" ? (PACK().stories || {})[s.id] : null) || s;
  function viewStories() {
    const read = storiesRead();
    const n = STORIES.length;
    const done = STORIES.filter((s) => read[s.id]).length;
    const pct = Math.round((done / n) * 100);
    const card = (s) => `<a class="story-card" href="#/historias/${s.id}">
        <span class="story-icon">${s.icon}</span>
        <span class="grow"><span class="t">${esc(clean(stx(s).title))}</span><span class="s">${esc(clean(stx(s).summary))}</span><span class="r">${esc(storyRefs(s))}</span></span>
        ${read[s.id] ? `<span class="check on" aria-label="${L("Read", "Lida")}">✓</span>` : `<span class="muted">›</span>`}
      </a>`;
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>${L("Bible Stories", "Histórias da Bíblia")}</h1><div class="sub">${L(`${n} complete stories, clearly told`, `${n} histórias completas, contadas com clareza`)}</div></div></header>
      ${storyTabs("historias")}
      <section class="card">
        <div class="card-title"><h3>${L("Stories read", "Histórias lidas")}</h3><b style="color:var(--gold)">${done} ${L("of", "de")} ${n}</b></div>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <p class="small muted" style="margin:0">${L("Each story has the full narrative, a lesson for today and the complete Bible text.", "Cada história traz a narração completa, uma lição para hoje e o texto bíblico integral.")}</p>
      </section>
      <div class="testament">${L("Old Testament", "Antigo Testamento")}</div>
      <div class="story-list">${STORIES.filter((s) => s.t === "ot").map(card).join("")}</div>
      <div class="testament">${L("New Testament", "Novo Testamento")}</div>
      <div class="story-list">${STORIES.filter((s) => s.t === "nt").map(card).join("")}</div>`;
  }
  const storyTabs = (active) => `<div class="seg">
      <a href="#/historias" class="${active === "historias" ? "on" : ""}">${L("Stories", "Histórias")}</a>
      <a href="#/canticos" class="${active === "canticos" ? "on" : ""}">${L("Canticles", "Cânticos")}</a>
    </div>`;

  // ---------- Cânticos ----------
  const ctx = (c) => (UI() === "pt" ? null : UI() === "en" ? c.en : (PACK().canticles || {})[c.id]);
  const ctitle = (c) => (ctx(c) || [c.title])[0];
  const cintro = (c) => (ctx(c) || [0, c.intro])[1];
  const ptitle = (p) => (UI() === "pt" ? p.title : UI() === "en" ? p.en : (PACK().psalms || {})[p.ref]) || p.title;
  function viewCanticles() {
    const card = (c) => `<a class="story-card" href="#/canticos/${c.id}">
        <span class="story-icon">${c.icon}</span>
        <span class="grow"><span class="t">${esc(ctitle(c))}</span><span class="r">${esc(refLabel(c.ref))}</span></span>
        <span class="muted">›</span>
      </a>`;
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>${L("Canticles", "Cânticos")}</h1><div class="sub">${L("The songs God's people sang", "Os hinos que o povo de Deus cantou")}${curLang() !== baseLang() ? " · " + esc(langName(curLang())) : ""}</div></div></header>
      ${storyTabs("canticos")}
      <div class="testament">${L("Old Testament", "Antigo Testamento")}</div>
      <div class="story-list">${CANTICLES.filter((c) => c.t === "ot").map(card).join("")}</div>
      <div class="testament">${L("New Testament", "Novo Testamento")}</div>
      <div class="story-list">${CANTICLES.filter((c) => c.t === "nt").map(card).join("")}</div>
      <div class="testament">${L("Psalms to sing", "Salmos para cantar")}</div>
      <section class="card" style="padding:6px 18px">
        ${PSALMS_SING.map((p) => { const r = parseRef(p.ref); return `<a class="row-link" href="${readerHref(r.book, r.chapter)}">
          <span class="badge">${r.chapter}</span><span class="grow"><span class="t">${esc(ptitle(p))}</span><br><span class="s">${L("Psalm", "Salmo")} ${r.chapter}</span></span><span class="muted">›</span></a>`; }).join("")}
      </section>`;
  }
  function viewCanticle(id) {
    const i = CANTICLES.findIndex((c) => c.id === id);
    if (i < 0) return viewCanticles();
    const c = CANTICLES[i];
    const r = parseRef(c.ref);
    const vs = getVerses(r);
    const local = chapterOf(r.book, r.chapter).local;
    const prev = CANTICLES[i - 1], next = CANTICLES[i + 1];
    view.innerHTML = `
      <header class="page-head">
        <a class="icon-btn" href="#/canticos" aria-label="${L("Back", "Voltar")}">‹</a><div style="flex:1"></div>
        <button class="icon-btn" data-act="share-canticle" data-id="${c.id}" aria-label="${L("Share", "Partilhar")}">↗</button>
      </header>
      <div class="story-hero">
        <div class="story-icon big">${c.icon}</div>
        <p class="eyebrow">${L("Canticle", "Cântico")} ${i + 1} ${L("of", "de")} ${CANTICLES.length} · ${esc(refLabel(r))}</p>
        <h1>${esc(ctitle(c))}</h1>
      </div>
      <section class="card"><p style="margin:0">${esc(clean(cintro(c)))}</p>
        <div class="actions">
          ${Player.available ? `<button class="btn btn-gold" data-act="listen-canticle" data-id="${c.id}">🔊 ${L("Listen", "Ouvir")}</button>` : ""}
          <a class="btn" href="${readerHref(r.book, r.chapter, r.ranges[0][0])}">📖 ${L("Read in the chapter", "Ler no capítulo")}</a>
        </div>
      </section>
      ${curLang() !== baseLang() && !local ? `<div class="lang-note warn">${L(`This text does not yet exist in ${esc(langName(curLang()))}. Showing English.`, `Este texto ainda não existe em ${esc(langName(curLang()))}. A mostrar em Português.`)}</div>` : ""}
      <article class="card canticle"${local && langInfo().r ? ' dir="rtl"' : ""}>${vs.map((v) => `<p><sup>${v.n}</sup>${esc(v.text)}</p>`).join("")}</article>
      <div class="reader-nav">
        ${prev ? `<a class="btn" href="#/canticos/${prev.id}">‹ ${L("Previous", "Anterior")}</a>` : ""}
        ${next ? `<a class="btn btn-gold" href="#/canticos/${next.id}">${L("Next", "Próximo")} ›</a>` : ""}
      </div>`;
  }

  function viewStory(id) {
    const i = STORIES.findIndex((s) => s.id === id);
    if (i < 0) return viewStories();
    const s = STORIES[i];
    const x = stx(s);
    const read = !!storiesRead()[s.id];
    const prev = STORIES[i - 1], next = STORIES[i + 1];
    const full = s.refs.map((ref) => {
      const r = parseRef(ref);
      return `<h4 class="story-ref">${esc(refLabel(r))}</h4><p${chapterOf(r.book, r.chapter).local && langInfo().r ? ' dir="rtl"' : ""}>${getVerses(r).map((v) => `<sup>${v.n}</sup>${esc(v.text)} `).join("")}</p>`;
    }).join("");
    view.innerHTML = `
      <header class="page-head">
        <a class="icon-btn" href="#/historias" aria-label="${L("Back", "Voltar")}">‹</a><div style="flex:1"></div>
        <button class="icon-btn" data-act="share-story" data-id="${s.id}" aria-label="${L("Share", "Partilhar")}">↗</button>
      </header>
      <div class="story-hero">
        <div class="story-icon big">${s.icon}</div>
        <p class="eyebrow">${s.t === "ot" ? L("Old Testament", "Antigo Testamento") : L("New Testament", "Novo Testamento")} · ${L("story", "história")} ${i + 1} ${L("of", "de")} ${STORIES.length}</p>
        <h1>${esc(clean(x.title))}</h1>
        <p class="ref">${esc(storyRefs(s))}</p>
      </div>
      <section class="card">
        <div class="section-label" style="margin-top:0">📖 ${L("The story", "A história")}</div>
        <div class="story-text">${x.story.map((p) => `<p>${esc(clean(p))}</p>`).join("")}</div>
        <div class="prayer">
          <div class="section-label" style="margin-top:0">✦ ${L("Lesson for today", "Lição para hoje")}</div>
          <p>${esc(clean(x.lesson))}</p>
        </div>
        <div class="actions">
          ${Player.available ? `<button class="btn btn-gold" data-act="listen-story" data-id="${s.id}">🔊 ${L("Listen", "Ouvir")}</button>` : ""}
          <button class="btn ${read || Player.available ? "" : "btn-gold"}" data-act="story-read" data-id="${s.id}">${read ? L("✓ Read", "✓ Lida") : L("Mark as read", "Marcar como lida")}</button>
          <button class="btn" data-act="share-story" data-id="${s.id}">${L("Share", "Partilhar")}</button>
        </div>
      </section>
      <section class="card">
        <details class="story-full">
          <summary>${L("Read the full Bible text", "Ler o texto bíblico completo")}${curLang() !== baseLang() ? " · " + esc(langName(curLang())) : ""}</summary>
          <div class="scripture" style="margin:14px 0 0">${full}</div>
        </details>
      </section>
      <div class="reader-nav">
        ${prev ? `<a class="btn" href="#/historias/${prev.id}">‹ ${L("Previous", "Anterior")}</a>` : ""}
        ${next ? `<a class="btn btn-gold" href="#/historias/${next.id}">${L("Next", "Próxima")} ›</a>` : ""}
      </div>`;
  }

  // ---------- Plano ----------
  function viewPlan() {
    const today = new Date();
    const y = today.getFullYear();
    const done = planDone();
    const count = Object.keys(done).filter((k) => k.startsWith(y + "-")).length;
    const pct = Math.round((count / 365) * 100);
    const td = planDayFor(today);
    let rows = "";
    let lastMonth = -1;
    for (let day = 1; day <= 365; day++) {
      const date = new Date(y, 0, day);
      if (date.getMonth() !== lastMonth) { lastMonth = date.getMonth(); rows += `<div class="month-label">${MONTHS[lastMonth]}</div>`; }
      const list = planDay(day);
      const on = !!done[y + "-" + day];
      rows += `<div class="plan-row${day === td ? " today" : ""}" id="pd${day}">
        <a class="grow" href="${readerHref(list[0][0], list[0][1])}"><div class="t">${esc(planLabel(list))}</div><div class="s">${L("Day", "Dia")} ${day} · ${dateShort(date)}${day === td ? L(" · today", " · hoje") : ""}</div></a>
        <button class="check ${on ? "on" : ""}" data-act="plan-toggle" data-year="${y}" data-day="${day}" aria-label="${L("Mark day", "Marcar dia")} ${day}">✓</button>
      </div>`;
    }
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>${L("Bible in a year", "Bíblia num ano")}</h1><div class="sub">${L("About 3 chapters a day", "Cerca de 3 capítulos por dia")} · ${y}</div></div></header>
      <section class="card">
        <div class="card-title"><h3>${L("Your progress", "O teu progresso")}</h3><b style="color:var(--gold)">${pct}%</b></div>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <p class="small muted" style="margin:0">${L(`${count} of 365 days read.`, `${count} de 365 dias lidos.`)} ${count && pct < 100 ? L("Keep going, every chapter counts! 💪", "Continua, cada capítulo conta! 💪") : pct >= 100 ? L("You read the whole Bible this year! Glory to God! 🎉", "Leste a Bíblia toda este ano! Glória a Deus! 🎉") : L("Start your journey through the Word today.", "Começa hoje a tua jornada pela Palavra.")}</p>
        <div class="actions"><button class="btn btn-gold" data-act="goto-plan-today">${L(`Go to today (day ${td})`, `Ir para hoje (dia ${td})`)}</button></div>
      </section>
      <div>${rows}</div>`;
  }

  // ---------- Calendário ----------
  let calMonth = null;
  const holType = (t) => ({ national: L("Public holiday", "Feriado nacional"), christian: L("Christian date", "Data cristã"), local: L("Regional holiday", "Feriado local"), observance: L("Observance", "Comemoração") })[t] || "";
  function viewCalendar(arg) {
    const today = new Date();
    const sel = parseDay(arg) || today;
    if (!calMonth || arg) calMonth = new Date(sel.getFullYear(), sel.getMonth(), 1);
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    // Descarrega os feriados do país (uma vez por ano) e volta a desenhar quando chegarem
    Holidays.ensure([y]).then((ch) => { if (ch && currentRoute === "calendario") viewCalendar(arg); });
    const cc = settings().country;
    const first = new Date(y, m, 1);
    const offset = (first.getDay() + 6) % 7; // segunda = 0
    let cells = L("Mon Tue Wed Thu Fri Sat Sun", "Seg Ter Qua Qui Sex Sáb Dom").split(" ").map((w) => `<div class="wd">${w}</div>`).join("");
    for (let i = 0; i < 42; i++) {
      const d = new Date(y, m, 1 - offset + i);
      if (i >= 35 && d.getMonth() !== m) break;
      const hs = Holidays.on(d);
      const types = [...new Set(hs.map((h) => h.type))];
      const cls = ["cal-day", d.getMonth() !== m ? "out" : "", d.getDay() === 0 ? "sun" : "", sameDay(d, today) ? "today" : "",
        sameDay(d, sel) ? "sel" : "", types.includes("national") ? "hol-national" : ""].join(" ");
      cells += `<button class="${cls}" data-act="cal-day" data-day="${dayKey(d)}" aria-label="${esc(dateLong(d))}${hs.length ? ": " + esc(hs.map((h) => h.name).join(", ")) : ""}">
        ${d.getDate()}<span class="dots">${types.map((t) => `<i class="${t}"></i>`).join("")}</span></button>`;
    }
    const selHol = Holidays.on(sel);
    const dev = devotionalFor(sel);
    const monthList = Holidays.forYear(y).list.filter((h) => h.date.getMonth() === m);
    const sub = cc ? L(`${flag(cc)} Holidays in ${countryName(cc)} and Christian dates`, `${flag(cc)} Feriados de ${countryName(cc)} e datas cristãs`) : L("Christian dates · choose your country to see its holidays", "Datas cristãs · escolhe o teu país para veres os feriados");
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>${L("Calendar", "Calendário")}</h1><div class="sub">${esc(sub)}</div></div></header>
      <button class="lang-chip" data-act="pick-country">${cc ? flag(cc) + " " + esc(countryName(cc)) : "🌍 " + L("Choose country", "Escolher país")}<span>${L("Change ›", "Mudar ›")}</span></button>
      ${Holidays.unavailable(y) ? `<p class="small muted" style="padding:0 18px;margin:-4px 0 8px">${navigator.onLine === false ? L("Connect to the internet once to download this country's holidays.", "Liga-te à internet uma vez para descarregar os feriados deste país.") : L("Public holidays for this country are not available yet. Christian dates are shown.", "Os feriados deste país ainda não estão disponíveis. Mostram-se as datas cristãs.")}</p>` : ""}
      <div class="cal">
        <div class="cal-head">
          <button class="icon-btn" data-act="cal-month" data-d="-1" aria-label="${L("Previous month", "Mês anterior")}">‹</button>
          <h2>${MONTHS[m]} ${y}</h2>
          <button class="icon-btn" data-act="cal-month" data-d="1" aria-label="${L("Next month", "Mês seguinte")}">›</button>
        </div>
        <div class="cal-grid">${cells}</div>
      </div>
      <div class="legend">
        <span class="chip chip-national">${holType("national")}</span><span class="chip chip-christian">${holType("christian")}</span>
        <span class="chip chip-local">${holType("local")}</span><span class="chip chip-observance">${holType("observance")}</span>
      </div>
      <section class="card">
        <div class="card-title"><h3>${esc(dateLong(sel))}</h3>${!sameDay(sel, today) ? `<a class="small" href="#/calendario">${L("Today", "Hoje")}</a>` : ""}</div>
        ${selHol.length ? `<div class="chips">${selHol.map((h) => `<span class="chip chip-${h.type}">${esc(h.name)}</span>`).join("")}</div>` : `<p class="small muted" style="margin-top:0">${L("No holidays on this day.", "Sem feriados neste dia.")}</p>`}
        <a class="row-link" href="#/hoje/${dayKey(sel)}" style="padding-bottom:0">
          <span class="badge">✝</span><span class="grow"><span class="s">${L("Devotional for this day", "Devocional deste dia")}</span><br><span class="t">${esc(dev.title)}</span> <span class="s">· ${esc(refLabel(dev.ref))}</span></span><span class="muted">›</span>
        </a>
      </section>
      <section class="card">
        <div class="card-title"><h3>${L(`Dates in ${MONTHS[m]}`, `Datas de ${MONTHS[m]}`)}</h3></div>
        ${monthList.length ? monthList.map((h) => `<a class="row-link" href="#/calendario/${dayKey(h.date)}">
          <span class="badge">${h.date.getDate()}</span><span class="grow"><span class="t">${esc(h.name)}</span><br>
          <span class="s">${esc(WEEKDAYS[h.date.getDay()])} · ${holType(h.type)}</span></span></a>`).join("")
          : `<p class="small muted" style="margin:0">${L("There are no holidays or special dates this month.", "Não há feriados nem datas especiais neste mês.")}</p>`}
      </section>`;
  }

  // ---------- Definições ----------
  async function viewSettings() {
    if (!bibleReady()) loadBible().then(() => { if (currentRoute === "definicoes") viewSettings(); }).catch(() => {});
    const s = settings();
    const perm = await notifPermission();
    const permOk = perm === "granted";
    let exact = null;
    if (Native.LN && Native.isAndroid && permOk) {
      try { exact = (await Native.LN.checkExactNotificationSetting()).exact_alarm; } catch (e) { exact = null; }
    }
    const slotRow = (p) => `
      <div class="set-row">
        <span style="font-size:22px">${GREET_EMOJI[p]}</span>
        <div class="grow"><div class="t">${GREET[p]}</div><div class="s">${PERIOD_LABEL[p]} · ${L("message with a verse", "mensagem com versículo")}</div></div>
        <input type="time" value="${s.slots[p].time}" data-slot-time="${p}" aria-label="${L("Time", "Hora")} ${GREET[p]}">
        <label class="switch"><input type="checkbox" ${s.slots[p].on ? "checked" : ""} data-slot-on="${p}" aria-label="${L("Turn on", "Ativar")} ${GREET[p]}"><span></span></label>
      </div>`;
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    const cur = curLang();
    const credit = "";
    const ctry = s.country ? `${flag(s.country)} ${esc(countryName(s.country))}` : L("No country chosen", "País não escolhido");
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>${L("Settings", "Definições")}</h1><div class="sub">${L(`Make ${APP_NAME} yours`, `Personaliza o teu ${APP_NAME}`)}</div></div></header>

      <div class="set-group">
        <h3>${L("Profile", "Perfil")}</h3>
        <div class="set-row"><div class="grow"><div class="t">${L("Your name", "O teu nome")}</div><div class="s">${L("Used in greetings: “Good morning, …!”", "Usado nas saudações: «Bom dia, …!»")}</div></div></div>
        <div class="set-row" style="border-top:0;padding-top:0"><input class="input" id="set-name" value="${esc(s.name)}" placeholder="${L("Optional", "Opcional")}" autocomplete="given-name"></div>
      </div>

      <div class="set-group">
        <h3>${L("Region and language", "Região e língua")}</h3>
        <div class="set-row">
          <div class="grow"><div class="t">${ctry}</div><div class="s">${L("Holidays in the calendar", "Feriados no calendário")}</div></div>
          <button class="btn" data-act="pick-country">${L("Change", "Mudar")}</button>
        </div>
        <div class="set-row">
          <div class="grow"><div class="t">${esc(langLabel(cur))}</div><div class="s">${esc(bibleSub())}</div></div>
          <button class="btn btn-gold" data-act="pick-lang">${L("Change", "Mudar")}</button>
        </div>
        <div class="set-row"><div class="grow s">${L("The whole app appears in the chosen language: menus, Bible, devotionals, stories, canticles, calendar and notifications.", "A app inteira aparece na língua escolhida: menus, Bíblia, devocionais, histórias, cânticos, calendário e notificações.")}</div></div>
      </div>

      <div class="set-group">
        <h3>${L("Daily notifications", "Notificações diárias")}</h3>
        <div class="set-row">
          <div class="grow"><div class="t">${L("Permission", "Permissão")}</div><div class="s">${permOk ? L("Messages arrive even when the app is closed.", "As mensagens chegam mesmo com a app fechada.") : perm === "unsupported" ? L("This browser does not support notifications.", "Este navegador não suporta notificações.") : L("Turn on to receive good morning, good afternoon and good night.", "Ativa para receber bom dia, boa tarde e boa noite.")}</div></div>
          ${permOk ? `<span class="status ok">${L("On", "Ativas")}</span>` : perm === "unsupported" ? `<span class="status no">${L("Unavailable", "Indisponível")}</span>` : `<button class="btn btn-gold" data-act="perm">${L("Turn on", "Ativar")}</button>`}
        </div>
        ${PERIODS.map(slotRow).join("")}
        ${exact && exact !== "granted" ? `<div class="set-row"><div class="grow"><div class="t">${L("Exact time", "Horário exato")}</div><div class="s">${L("Lets messages arrive at the exact minute.", "Permite que as mensagens cheguem ao minuto certo.")}</div></div><button class="btn" data-act="exact">${L("Allow", "Permitir")}</button></div>` : ""}
        <div class="set-row"><div class="grow"><div class="t">${L("Test now", "Testar agora")}</div><div class="s">${L("Sends a sample notification.", "Envia uma notificação de exemplo.")}</div></div><button class="btn" data-act="test-notif">${L("Test", "Testar")}</button></div>
        ${!Native.isNative ? `<div class="set-row"><div class="grow s">${L("In the web version, notifications depend on the browser and may be late when the app is closed. For reliable notifications, install the Android or iPhone app.", "Na versão web, as notificações dependem do navegador e podem atrasar quando a app está fechada. Para notificações garantidas, instala a app Android ou iPhone.")}</div></div>` : ""}
        ${Native.isIOS ? `<div class="set-row"><div class="grow s">${L("On iPhone, open the app at least once every 3 weeks so the next messages are scheduled.", "No iPhone, abre a app pelo menos uma vez a cada 3 semanas para as próximas mensagens ficarem marcadas.")}</div></div>` : ""}
      </div>

      <div class="set-group">
        <h3>${L("Verse window", "Janela de versículo")}</h3>
        <div class="set-row">
          <div class="grow"><div class="t">${L("Show when opening the app", "Mostrar ao abrir a app")}</div><div class="s">${L("Once in the morning, afternoon and night.", "Uma vez de manhã, à tarde e à noite.")}</div></div>
          <label class="switch"><input type="checkbox" id="set-popup" ${s.popup ? "checked" : ""} aria-label="${L("Verse window on opening", "Janela de versículo ao abrir")}"><span></span></label>
        </div>
        <div class="set-row"><div class="grow"><div class="t">${L("See it now", "Ver agora")}</div></div><button class="btn" data-act="popup-now">${L("Open", "Abrir")}</button></div>
      </div>

      <div class="set-group">
        <h3>${L("Appearance", "Aparência")}</h3>
        <div class="set-row"><div class="grow"><div class="t">${L("Theme", "Tema")}</div></div></div>
        <div class="seg" style="margin:0 16px 14px">
          ${[["auto", L("Automatic", "Automático")], ["light", L("Light", "Claro")], ["dark", L("Dark", "Escuro")]].map(([k, l]) => `<button class="${s.theme === k ? "on" : ""}" data-act="theme" data-v="${k}">${l}</button>`).join("")}
        </div>
        <div class="set-row"><div class="grow"><div class="t">${L("Bible text size", "Tamanho do texto bíblico")}</div>
          <input type="range" min="15" max="28" step="1" value="${s.fontSize}" id="set-font" aria-label="${L("Text size", "Tamanho do texto")}">
          <p class="s" style="font-family:var(--serif);font-size:var(--reader-size);color:var(--text);margin:6px 0 0">“${esc(verseText("sl 119:105") || L("Your word is a lamp to my feet.", "Lâmpada para os meus pés é tua palavra."))}”</p></div></div>
      </div>

      <div class="set-group">
        <h3>${L("Home screen widget", "Widget no ecrã principal")}</h3>
        <div class="set-row"><div class="grow s">
          ${Native.isAndroid
            ? L("Long-press an empty spot on the home screen → <b>Widgets</b> → find <b>Holy Word</b> and drag “Verse of the day” to the screen. It changes by itself every day.",
              "Mantém o dedo num espaço vazio do ecrã principal → <b>Widgets</b> → procura <b>Holy Word</b> e arrasta o «Versículo do dia» para o ecrã. Ele muda sozinho todos os dias.")
            : Native.isIOS
              ? L("The verse of the day widget is not available on iPhone yet. The daily notifications bring the verse to you.", "O widget do versículo do dia ainda não está disponível no iPhone. As notificações diárias trazem-te o versículo.")
              : L("The verse of the day widget is available in the Android app (APK).", "O widget do versículo do dia está disponível na app Android (APK).")}
        </div></div>
      </div>

      ${!Native.isNative && !isStandalone ? `
      <div class="set-group">
        <h3>${L("Install on your device", "Instalar no dispositivo")}</h3>
        <div class="set-row"><div class="grow s">
          <b>Android (Chrome):</b> ${L("menu ⋮ → “Install app” or “Add to Home screen”.", "menu ⋮ → «Instalar app» ou «Adicionar ao ecrã principal».")}<br>
          <b>iPhone / iPad (Safari):</b> ${L("Share button → “Add to Home Screen”.", "botão Partilhar → «Adicionar ao ecrã principal».")}<br>
          <b>${L("Computer", "Computador")} (Chrome/Edge):</b> ${L("install icon in the address bar.", "ícone de instalar na barra de endereço.")}
        </div></div>
      </div>` : ""}

      <div class="set-group" style="padding:18px 16px">
        <img class="about-logo" src="icons/icon-192.png" alt="${L("Icon of", "Ícone do")} ${APP_NAME}">
        <p class="center" style="margin:0;font-family:var(--serif);font-size:24px">${APP_NAME}</p>
        <p class="center small muted" style="margin:4px 0 0">${L("Version", "Versão")} 1.6 · ${L("Bible text", "Texto bíblico")}: ${esc(baseCredit())}${credit ? " · " + esc(credit) : ""}<br>${L("Holidays: date.nager.at · Works offline. Your data stays on this device only.", "Feriados: date.nager.at · Funciona sem internet. Os teus dados ficam só neste dispositivo.")}</p>
        <p class="center small" style="margin:10px 0 0;font-family:var(--serif);font-style:italic">${L("“Your word is a lamp to my feet, and a light for my path.”<br>Psalm 119:105", "“Lâmpada para os meus pés é tua palavra, e luz para o meu caminho.”<br>Salmos 119:105")}</p>
      </div>`;

    $("#set-name").addEventListener("change", (e) => { saveSettings({ name: e.target.value.trim() }); reschedule(); toast(L("Name saved", "Nome guardado")); });
    $("#set-popup").addEventListener("change", (e) => saveSettings({ popup: e.target.checked }));
    $("#set-font").addEventListener("input", (e) => { saveSettings({ fontSize: +e.target.value }); applyAppearance(); });
    view.querySelectorAll("[data-slot-time], [data-slot-on]").forEach((el) => el.addEventListener("change", async () => {
      const slots = settings().slots;
      PERIODS.forEach((p) => {
        const t = view.querySelector(`[data-slot-time="${p}"]`).value || slots[p].time;
        slots[p] = { time: t, on: view.querySelector(`[data-slot-on="${p}"]`).checked };
      });
      saveSettings({ slots });
      await reschedule();
      toast(L("Times updated ✓", "Horários atualizados ✓"));
    }));
  }

  function applyAppearance() {
    const s = settings();
    if (s.theme === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", s.theme);
    document.documentElement.style.setProperty("--reader-size", s.fontSize + "px");
    const dark = s.theme === "dark" || (s.theme === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0A0F2C" : "#FBF7EF");
  }

  /* =========================================================
     Ações (delegação de cliques)
     ========================================================= */
  const actions = {
    "share-devo"(el) {
      const d = parseDay(el.dataset.day) || new Date();
      const dev = devotionalFor(d);
      const text = `✝ ${dev.title}\n📖 ${refLabel(dev.ref)}\n\n“${verseText(dev.ref)}”\n\n✦ ${L("Explanation", "Explicação")}\n${dev.explain}\n\n🙏 ${L("Prayer", "Oração")}\n${dev.prayer}\n\n${L("Shared from the app", "Partilhado pela app")} ${APP_NAME}`;
      shareText(dev.title, text);
    },
    fav(el) { toggleFav(el.dataset.ref); el.textContent = isFav(el.dataset.ref) ? L("♥ Saved", "♥ Guardado") : L("♡ Save", "♡ Guardar"); },
    unfav(el) { toggleFav(el.dataset.ref); viewFavorites(); },
    "plan-toggle"(el) { el.classList.toggle("on", togglePlan(+el.dataset.year, +el.dataset.day)); if (currentRoute === "plano") viewPlan(); },
    "goto-plan-today"() { const el = $("#pd" + planDayFor(new Date())); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" }); },
    verse(el) { verseSheet(+el.dataset.b, +el.dataset.c, +el.dataset.v); },
    font(el) {
      const s = settings();
      saveSettings({ fontSize: Math.max(15, Math.min(28, s.fontSize + +el.dataset.d)) });
      applyAppearance();
    },
    "cal-day"(el) { location.hash = "#/calendario/" + el.dataset.day; },
    "cal-month"(el) { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + +el.dataset.d, 1); viewCalendar(); },
    async perm() { await requestNotifPermission(); viewSettings(); },
    async exact() {
      try { await Native.LN.changeExactNotificationSetting(); } catch (e) { toast(L("Could not open the setting", "Não foi possível abrir a definição")); }
      setTimeout(() => { reschedule(); viewSettings(); }, 1500);
    },
    "test-notif"() { testNotification(); },
    "prayer-tab"(el) { prayerTab = el.dataset.v; viewPrayers(); },
    "prayer-answer"(el) { answerPrayer(el.dataset.id); },
    "prayer-reopen"(el) {
      const l = prayers();
      const p = l.find((x) => x.id === el.dataset.id);
      if (p) { delete p.answered; delete p.note; }
      savePrayers(l);
      prayerTab = "open";
      viewPrayers();
    },
    "prayer-del"(el) {
      if (!window.confirm(L("Delete this prayer request?", "Apagar este pedido de oração?"))) return;
      savePrayers(prayers().filter((x) => x.id !== el.dataset.id));
      viewPrayers();
    },
    "listen-chapter"(el) {
      const b = +el.dataset.b, c = +el.dataset.c;
      const text = getVerses({ book: b, chapter: c, ranges: null }).map((v) => v.text).join(" ");
      const local = chapterOf(b, c).local, nm = local ? readerBookName(b) : bookName(b);
      Player.start(`${nm} ${c}`, `${nm}, ${local ? "" : L("chapter ", "capítulo ")}${c}. ${text}`, local ? langTag() : baseTag());
    },
    "listen-devo"(el) {
      const dev = devotionalFor(parseDay(el.dataset.day) || new Date());
      Player.start(dev.title, `${dev.title}. ${speakRef(refLabel(dev.ref))}. ${verseText(dev.ref)} ${L("Explanation", "Explicação")}. ${dev.explain} ${L("Prayer", "Oração")}. ${dev.prayer}`);
    },
    "listen-story"(el) {
      const o = STORIES.find((x) => x.id === el.dataset.id);
      if (!o) return;
      const s = stx(o);
      Player.start(clean(s.title), `${clean(s.title)}. ${s.story.map(clean).join(" ")} ${L("Lesson for today", "Lição para hoje")}. ${clean(s.lesson)}`);
    },
    "img-greet"() {
      const g = greetingFor(new Date(), period());
      verseImageSheet(verseText(g.ref), refLabel(g.ref));
    },
    "story-read"(el) {
      const read = storiesRead();
      if (read[el.dataset.id]) delete read[el.dataset.id]; else { read[el.dataset.id] = 1; toast(L("Story marked as read ✓", "História marcada como lida ✓")); }
      store.set("stories.read", read);
      viewStory(el.dataset.id);
    },
    "share-story"(el) {
      const o = STORIES.find((x) => x.id === el.dataset.id);
      if (!o) return;
      const s = stx(o);
      const text = `${o.icon} ${clean(s.title)}\n📖 ${storyRefs(o)}\n\n${s.story.map(clean).join("\n\n")}\n\n✦ ${L("Lesson for today", "Lição para hoje")}\n${clean(s.lesson)}\n\n${L("Shared from the app", "Partilhado pela app")} ${APP_NAME}`;
      shareText(clean(s.title), text);
    },
    async "popup-now"() { try { await loadBible(); } catch (e) { return; } showPopup(period()); },
    "listen-canticle"(el) {
      const c = CANTICLES.find((x) => x.id === el.dataset.id);
      if (!c) return;
      const r = parseRef(c.ref);
      Player.start(ctitle(c), getVerses(r).map((v) => v.text).join(" "), chapterOf(r.book, r.chapter).local ? langTag() : baseTag());
    },
    "share-canticle"(el) {
      const c = CANTICLES.find((x) => x.id === el.dataset.id);
      if (c) shareText(ctitle(c), `${c.icon} ${ctitle(c)}\n📖 ${refLabel(c.ref)}\n\n${verseText(c.ref)}\n\n${L("Shared from the app", "Partilhado pela app")} ${APP_NAME}`);
    },
    "pick-lang"() { langPicker(null, { langs: true }); },
    "pick-country"() { langPicker(null, { countryOnly: true }); },
    "retry-lang"() { retryLocal(); },
    theme(el) { saveSettings({ theme: el.dataset.v }); applyAppearance(); viewSettings(); }
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el || !actions[el.dataset.act]) return;
    e.preventDefault();
    actions[el.dataset.act](el, e);
  });

  /* =========================================================
     Navegação
     ========================================================= */
  let currentRoute = "";
  async function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
    const name = parts[0] || "hoje";
    currentRoute = name;
    const tab = name === "canticos" ? "historias" : name;
    document.querySelectorAll(".tabbar a").forEach((a) => a.classList.toggle("active", a.dataset.tab === tab));
    const needsBible = name === "hoje" || (name === "historias" && parts[1]) || (name === "canticos" && parts[1]) ||
      name === "biblia" || name === "oracao";
    if (needsBible && !bibleReady()) {
      loading();
      try { await loadBible(loading); } catch (e) { return loadError(e); }
    }
    const isReader = name === "biblia" && parts[1] === "ler";
    switch (name) {
      case "biblia":
        if (parts[1] === "livro") viewChapters(parts[2]);
        else if (parts[1] === "ler") await viewReader(parts[2], parts[3], parts[4]);
        else if (parts[1] === "pesquisa") viewSearch();
        else if (parts[1] === "favoritos") viewFavorites();
        else viewBooks();
        break;
      case "historias": if (parts[1]) viewStory(parts[1]); else viewStories(); break;
      case "canticos": if (parts[1]) viewCanticle(parts[1]); else viewCanticles(); break;
      case "oracao": viewPrayers(); break;
      case "plano": viewPlan(); break;
      case "calendario": viewCalendar(parts[1]); break;
      case "definicoes": await viewSettings(); break;
      default: await viewToday(parts[1]);
    }
    if (!isReader) window.scrollTo(0, 0);
    if (name === "plano") setTimeout(() => actions["goto-plan-today"](), 60);
  }
  window.addEventListener("hashchange", route);

  /* =========================================================
     Arranque
     ========================================================= */
  function onResume() {
    retryLocal();
    reschedule();
    maybePopup();
    if (currentRoute === "hoje" || currentRoute === "") route();
    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage("check-due");
  }

  // Nomes das abas na língua da app
  function applyTabLabels() {
    const T = { hoje: ["Today", "Hoje"], biblia: ["Bible", "Bíblia"], historias: ["Stories", "Histórias"], plano: ["Plan", "Plano"], calendario: ["Calendar", "Calendário"], definicoes: ["Settings", "Definições"] };
    document.querySelectorAll(".tabbar a").forEach((a) => {
      const t = T[a.dataset.tab], sp = a.querySelector("span");
      if (t && sp) sp.textContent = L(t[0], t[1]);
    });
  }

  // Definições da versão 1.3 (línguas de Moçambique com códigos curtos e província) → 1.4 (mundo inteiro)
  function migrateSettings() {
    const raw = store.get("settings");
    if (!raw || raw.v === 5) return;
    const map = { pt: "por", en: "eng", ts: "tso", sn: "sna", ny: "nya", sw: "swh", cco: "cce" };
    let ui = raw.ui || "pt"; // quem já usava a app antes da 1.4, usava em Português
    const lang = map[raw.lang] || raw.lang;
    // 1.5: a língua escolhida é a língua da app inteira (quando está traduzida)
    if (UI_OF[lang]) ui = UI_OF[lang];
    const s = saveSettings({ v: 5, ui, lang: LANG_OF[ui] || "eng", country: raw.country || (raw.region ? "MZ" : "") });
    delete s.region; delete s.parallel;
    store.set("settings", s);
  }

  async function boot() {
    migrateSettings();
    try { await loadPack(UI()); } catch (e) { saveSettings({ ui: "en", lang: "eng" }); }
    applyDir();
    applyTabLabels();
    syncHolidays();
    const y = new Date().getFullYear();
    Holidays.ensure([y, y + 1]).then((changed) => { if (changed && currentRoute === "calendario") route(); }).catch(() => {});
    applyAppearance();
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyAppearance);

    if (!Native.isNative && "serviceWorker" in navigator && location.protocol !== "file:") {
      navigator.serviceWorker.register("sw.js").then(() => {
        if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage("check-due");
      }).catch((e) => console.warn("SW", e));
    }

    if (Native.LN) {
      Native.LN.addListener("localNotificationActionPerformed", (ev) => {
        const ex = (ev && ev.notification && ev.notification.extra) || {};
        location.hash = "#/hoje";
        loadBible().then(() => showPopup(ex.period || period()));
        if (ex.period) store.set("popup.last", dayKey(new Date()) + "-" + ex.period);
      });
    }
    if (Native.App) {
      Native.App.addListener("resume", onResume);
      Native.App.addListener("backButton", (ev) => {
        if (closeTopModal()) return;
        if (ev && ev.canGoBack && location.hash && location.hash !== "#/hoje") history.back();
        else Native.App.exitApp();
      });
    } else {
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") onResume(); });
    }

    route().then(() => {
      if (!store.get("welcomed")) showWelcome();
      else if (!store.get("ui.asked")) uiPicker(() => { route(); if (!settings().country) langPicker(() => { route(); maybePopup(); }, { first: true, onSkip: maybePopup }); else maybePopup(); });
      else if (!settings().country && !store.get("lang.asked")) langPicker(() => { route(); maybePopup(); }, { first: true, onSkip: maybePopup });
      else { maybePopup(); reschedule(); }
    });
  }

  boot();
})();
