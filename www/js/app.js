(function () {
  "use strict";

  /* =========================================================
     Utilitários
     ========================================================= */
  const $ = (s, el) => (el || document).querySelector(s);
  const view = $("#view");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PERIODS = ["morning", "afternoon", "night"];
  const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const MONTHS_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const WEEKDAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const APP_NAME = "Holy Word";

  const store = {
    get(k, d) {
      try { const v = localStorage.getItem("life." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set(k, v) { try { localStorage.setItem("life." + k, JSON.stringify(v)); } catch (e) { /* armazenamento indisponível */ } }
  };

  const DEFAULTS = {
    name: "", theme: "auto", fontSize: 19, popup: true, lang: "pt", region: "", parallel: false,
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
  const dateLong = (d) => `${WEEKDAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
  const dateShort = (d) => `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  function period(d) {
    const h = (d || new Date()).getHours();
    return h >= 5 && h < 12 ? "morning" : h >= 12 && h < 18 ? "afternoon" : "night";
  }
  const GREET = { morning: "Bom dia", afternoon: "Boa tarde", night: "Boa noite" };
  const GREET_EMOJI = { morning: "☀️", afternoon: "🌤️", night: "🌙" };
  const PERIOD_LABEL = { morning: "Manhã", afternoon: "Tarde", night: "Noite" };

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
    return {
      isNative, LN: plugin("LocalNotifications"), Share: plugin("Share"), App: plugin("App"),
      TTS: plugin("TextToSpeech"), FS: plugin("Filesystem"), Prefs: plugin("Preferences")
    };
  })();

  /* =========================================================
     Bíblia
     ========================================================= */
  let BIBLE = null;      // Português (sempre presente, base e alternativa)
  let LOCAL = null;      // língua escolhida: 66 livros, cada um [capítulos][versículos] ou []
  let LOCAL_ID = "pt";
  let localFailed = false;
  let bibleP = null;
  const bibleReady = () => !!BIBLE && curLang() === LOCAL_ID;
  function retryLocal() { if (localFailed) { localFailed = false; LOCAL_ID = "pt"; return loadBible().then(() => route()); } }
  const BIBLE_CACHE = "holyword-bibles";
  const curLang = () => settings().lang || "pt";
  const langInfo = (id) => LANGS[id || curLang()] || LANGS.pt;

  function loadPT() {
    if (!bibleP) {
      bibleP = fetch("data/bible.json")
        .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then((j) => (BIBLE = j))
        .catch((e) => { bibleP = null; throw e; });
    }
    return bibleP;
  }

  // Converte o XML do Beblia (bible > testament > book > chapter > verse) para [livro][capítulo][versículo].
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
    return out;
  }
  async function fetchSource(s) {
    const r = await fetch(LangData.srcUrl(s));
    if (!r.ok) throw new Error("HTTP " + r.status);
    return s.e ? r.json() : parseBeblia(await r.text());
  }
  async function cacheGet(id) {
    try {
      if (!window.caches) return null;
      const res = await (await caches.open(BIBLE_CACHE)).match("./__bible/" + id);
      return res ? res.json() : null;
    } catch (e) { return null; }
  }
  async function cachePut(id, data) {
    try { if (window.caches) await (await caches.open(BIBLE_CACHE)).put("./__bible/" + id, new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } })); }
    catch (e) { /* sem espaço: fica só em memória */ }
  }
  const memBibles = {}, inflight = {};
  function fetchLang(id, onStatus) {
    if (!inflight[id]) inflight[id] = fetchLangOnce(id, onStatus).finally(() => delete inflight[id]);
    return inflight[id];
  }
  async function fetchLangOnce(id, onStatus) {
    if (memBibles[id]) return memBibles[id];
    let data = await cacheGet(id);
    if (!data) {
      if (onStatus) onStatus(`A descarregar a Bíblia em ${langInfo(id).name}…<br><span class="small">Só acontece uma vez. Depois funciona sem internet.</span>`);
      const parts = [];
      for (const s of langInfo(id).src) parts.push(await fetchSource(s));
      data = Array.from({ length: 66 }, (_, b) => {
        const p = parts.find((x) => x[b] && x[b].some((ch) => ch && ch.length));
        return p ? p[b] : [];
      });
      await cachePut(id, data);
    }
    memBibles[id] = data;
    return data;
  }
  async function isDownloaded(id) { return id === "pt" || !!memBibles[id] || !!(await cacheGet(id)); }

  // Carrega o Português e, por cima, a língua escolhida. Se a descarga falhar, continua em Português.
  async function loadBible(onStatus) {
    await loadPT();
    const id = curLang();
    if (id === LOCAL_ID) return BIBLE;
    if (id === "pt" || !LangData.available(id)) { LOCAL = null; LOCAL_ID = id; searchIndex = null; return BIBLE; }
    try {
      LOCAL = await fetchLang(id, onStatus);
      LOCAL_ID = id;
      localFailed = false;
    } catch (e) {
      console.warn("Bíblia local", e);
      LOCAL = null;
      LOCAL_ID = id;
      localFailed = true;
      toast(`Sem internet para descarregar ${langInfo(id).name}. A mostrar em Português por agora.`);
    }
    searchIndex = null;
    return BIBLE;
  }
  // Capítulo na língua ativa; local=false quando o livro ainda não existe nessa língua.
  function chapterOf(b, c) {
    const loc = LOCAL && LOCAL[b] && LOCAL[b][c - 1];
    if (loc && loc.length) return { verses: loc, local: true };
    const pt = BIBLE && BIBLE[b] && BIBLE[b].chapters[c - 1];
    return { verses: pt || [], local: false };
  }
  const bookLocal = (b) => !!(LOCAL && LOCAL[b] && LOCAL[b].some((ch) => ch && ch.length));
  function bibleSub() {
    if (!LOCAL) return curLang() === "pt" ? "Almeida Corrigida Fiel · 66 livros" : "A mostrar em Português (Almeida Corrigida Fiel)";
    const n = BOOKS.filter((_, b) => bookLocal(b)).length;
    return `${langInfo().name} · ${n === 66 ? "Bíblia completa" : n + " de 66 livros"}`;
  }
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
    const name = BOOKS[r.book][1];
    if (!r.ranges) return `${name} ${r.chapter}`;
    return `${name} ${r.chapter}:${r.ranges.map(([a, b]) => (a === b ? a : a + " a " + b)).join(", ")}`;
  }
  function getVerses(r) {
    if (!BIBLE || !r) return [];
    const { verses: ch, local } = chapterOf(r.book, r.chapter);
    if (!ch.length) return [];
    if (!r.ranges) return ch.map((t, i) => ({ n: i + 1, text: tidy(t, local) })).filter((v) => v.text);
    const out = [];
    for (const [a, b] of r.ranges) for (let v = a; v <= b && v <= ch.length; v++) if (ch[v - 1]) out.push({ n: v, text: tidy(ch[v - 1], local) });
    return out;
  }
  function verseText(ref) { return getVerses(parseRef(ref)).map((v) => v.text).join(" "); }
  const readerHref = (book, chapter, verse) => `#/biblia/ler/${book}/${chapter}${verse ? "/" + verse : ""}`;

  /* =========================================================
     Conteúdo diário
     ========================================================= */
  function specialKey(d) {
    const k = dayKey(d).slice(5);
    if (SPECIAL_DEVOTIONALS[k]) return k;
    const diff = dayNumber(d) - dayNumber(Holidays.easter(d.getFullYear()));
    return { "-46": "ash", "-7": "palm", "-2": "goodfriday", "0": "easter", "39": "ascension", "49": "pentecost" }[diff] || null;
  }
  function devotionalFor(d) {
    const sk = specialKey(d);
    const n = DEVOTIONALS.length;
    const dev = sk ? SPECIAL_DEVOTIONALS[sk] : DEVOTIONALS[((dayNumber(d) % n) + n) % n];
    return { ref: dev.ref, title: clean(dev.title), explain: clean(dev.explain), prayer: clean(dev.prayer) };
  }
  function greetingFor(d, p) {
    const arr = GREETINGS[p];
    const g = arr[(dayNumber(d) + PERIODS.indexOf(p) * 5) % arr.length];
    return { ref: g.ref, msg: clean(g.msg) };
  }
  const stripGreeting = (msg) => msg.replace(/^(Bom dia|Boa tarde|Boa noite)(, amado de Deus)?!\s*/, "");
  function greetTitle(p) {
    const name = settings().name.trim();
    return `${GREET[p]}${name ? ", " + name : ""}!`;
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
    return groups.map((g) => `${BOOKS[g.b][1]} ${g.from}${g.to !== g.from ? " a " + g.to : ""}`).join(" · ");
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
    if (list.some((f) => f.ref === ref)) { list = list.filter((f) => f.ref !== ref); toast("Removido dos favoritos"); }
    else { list.unshift({ ref, at: Date.now() }); toast("Guardado nos favoritos ♥"); }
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
    toast("Copiado ✓");
  }
  async function shareText(title, text) {
    try {
      if (Native.Share) { await Native.Share.share({ title, text, dialogTitle: "Partilhar" }); return; }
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
    let queue = [], idx = 0, title = "", playing = false, token = 0, nativeLang = "pt-PT", want = "pt-PT";
    let rate = store.get("tts.rate", 1);

    function chunks(text) {
      const out = [];
      let cur = "";
      const push = (p) => {
        if (cur && (cur + " " + p).length > 220) { out.push(cur); cur = p; } else cur = cur ? cur + " " + p : p;
      };
      text.replace(/\s+/g, " ").trim().split(/(?<=[.!?;:»])\s+/).forEach((s) => {
        if (s.length > 300) s.split(/(?<=,)\s+/).forEach(push); else push(s);
      });
      if (cur) out.push(cur);
      return out;
    }
    function webVoice() {
      const vs = speechSynthesis.getVoices();
      const pre = want.slice(0, 2).toLowerCase();
      if (pre !== "pt") { const w = vs.find((v) => v.lang.toLowerCase().startsWith(pre)); if (w) return w; }
      return vs.find((v) => /^pt[-_](PT|MZ)/i.test(v.lang)) || vs.find((v) => /^pt/i.test(v.lang)) || null;
    }
    function speakOne(text) {
      if (Native.TTS) {
        const opts = () => ({ text, lang: nativeLang, rate, pitch: 1, volume: 1, category: "playback" });
        return Native.TTS.speak(opts()).catch((e) => {
          if (nativeLang === "pt-BR") throw e;
          nativeLang = nativeLang === "pt-PT" ? "pt-BR" : "pt-PT";
          return Native.TTS.speak(opts());
        });
      }
      return new Promise((resolve, reject) => {
        const u = new SpeechSynthesisUtterance(text);
        const v = webVoice();
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "pt-PT";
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
          if (my === token) { playing = false; render(); toast("Não foi possível reproduzir o áudio neste dispositivo"); }
          return;
        }
        if (my !== token) return;
        idx++;
        render();
      }
      if (my === token) close();
    }
    function start(t, text, tag) { hush(); token++; title = t; want = nativeLang = tag || "pt-PT"; queue = chunks(text); idx = 0; run(); }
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
        el.setAttribute("aria-label", "Leitor de áudio");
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
        <button data-p="rate" class="pl-btn pl-rate" aria-label="Velocidade">${String(rate).replace(".", ",")}x</button>
        <button data-p="toggle" class="pl-btn pl-main" aria-label="${playing ? "Pausar" : "Continuar"}">${playing ? "❚❚" : "▶"}</button>
        <button data-p="close" class="pl-btn" aria-label="Fechar">✕</button>`;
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
    const name = "holyword-versiculo-" + Date.now() + ".png";
    try {
      if (Native.FS && Native.Share) {
        const res = await Native.FS.writeFile({ path: name, data: dataUrl.split(",")[1], directory: "CACHE" });
        await Native.Share.share({ title: "Versículo", files: [res.uri], dialogTitle: "Partilhar ou guardar imagem" });
        return;
      }
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], name, { type: "image/png" });
      if (mode === "share" && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "Versículo" });
        return;
      }
      const a = document.createElement("a");
      a.href = dataUrl; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      toast(mode === "share" ? "Imagem descarregada. Partilha-a a partir da galeria." : "Imagem guardada");
    } catch (e) {
      if (e && e.name === "AbortError") return;
      toast("Não foi possível exportar a imagem");
    }
  }
  function verseImageSheet(text, label) {
    let fmt = store.get("img.fmt", "story");
    const bd = openModal(`
      <h2>Imagem do versículo</h2>
      <p class="small muted" style="margin:4px 0 0">Pronta para o estado do WhatsApp ou para enviar a alguém.</p>
      <div class="seg" style="margin:12px 0"><button data-f="story">Estado (vertical)</button><button data-f="square">Quadrado</button></div>
      <img id="vi-prev" class="vi-prev" alt="Pré-visualização da imagem">
      <div class="actions">
        <button class="btn btn-gold" data-f-act="share" style="flex:1">${Native.isNative ? "Partilhar ou guardar" : "Partilhar"}</button>
        ${Native.isNative ? "" : `<button class="btn" data-f-act="save" style="flex:1">Descarregar</button>`}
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
    if (!Native.Prefs || !BIBLE) return;
    const data = {};
    const now = new Date();
    for (let i = 0; i < 31; i++) {
      const d = addDays(now, i);
      const g = greetingFor(d, "morning");
      data[dayKey(d)] = { title: "✝ VERSÍCULO DO DIA", text: verseText(g.ref), ref: refLabel(g.ref) };
    }
    try { await Native.Prefs.set({ key: "widget", value: JSON.stringify(data) }); } catch (e) { /* sem widget */ }
  }

  // Referências lidas em voz alta de forma natural: "Salmos 23:1 a 6" passa a "Salmos 23, versículos 1 a 6".
  const speakRef = (label) => label.replace(/(\d+):(\d+)( a |, )/g, "$1, versículos $2$3").replace(/(\d+):(\d+)/g, "$1, versículo $2");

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
      largeBody += `\n\n📖 Devocional de hoje: ${dev.title} (${refLabel(dev.ref)})`;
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
    if (state === "granted") toast("Notificações ativadas 🙏");
    else if (state === "unsupported") toast("Este navegador não suporta notificações");
    else toast("Permissão de notificações recusada");
    return state;
  }

  async function scheduleNative() {
    const LN = Native.LN;
    if ((await notifPermission()) !== "granted") return 0;
    try {
      await LN.createChannel({
        id: "life-daily", name: "Mensagens diárias", description: "Versículos de bom dia, boa tarde e boa noite",
        importance: 4, visibility: 1, vibration: true
      });
    } catch (e) { /* canal já existe ou Android antigo */ }
    const pending = await LN.getPending();
    if (pending.notifications && pending.notifications.length) {
      await LN.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    }
    const items = buildSchedule(30);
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
      toast("A notificação chega em 3 segundos…");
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
        <button class="btn" data-close>Ámen 🙏</button>
        <a class="btn btn-gold" href="#/hoje" data-close>Devocional</a>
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

  /* ---------- Escolha de região e língua ---------- */
  function langPicker(onDone, opts) {
    opts = opts || {};
    const s = settings();
    let region = s.region;
    const bd = openModal(`<div id="lp"></div>`, { onClose: () => { if (!opts.done) { store.set("lang.asked", true); if (opts.onSkip) opts.onSkip(); } } });
    const box = $("#lp", bd);
    const langBtn = (id, sub) => {
      const L = LANGS[id];
      const ok = LangData.available(id);
      const cov = id === "pt" ? "Bíblia completa" : !ok ? (L.alt ? `Ainda sem Bíblia digital · podes usar ${LANGS[L.alt].name}` : "Ainda sem Bíblia digital · fica em Português")
        : L.cover === "nt" ? "Novo Testamento · o resto em Português" : "Bíblia completa";
      return `<button class="lp-opt${curLang() === id ? " on" : ""}" data-l="${id}"><b>${esc(L.name)}</b><span>${esc(sub || cov)}</span></button>`;
    };
    function regions() {
      box.innerHTML = `
        <h2 class="center" style="margin-top:0">🌍 De onde és?</h2>
        <p class="center muted small">Escolhe a tua província para veres as línguas da tua região.</p>
        <div class="lp-grid">${REGIONS.map((r) => `<button class="lp-reg${region === r.id ? " on" : ""}" data-r="${r.id}">${esc(r.name)}</button>`).join("")}</div>
        ${opts.first ? "" : `<button class="btn btn-block" style="margin-top:12px" data-x>Cancelar</button>`}`;
    }
    function langs() {
      const r = REGIONS.find((x) => x.id === region) || REGIONS[REGIONS.length - 1];
      box.innerHTML = `
        <h2 class="center" style="margin-top:0">${esc(r.name)}</h2>
        <p class="center muted small">Em que língua queres ler a Bíblia? Podes mudar quando quiseres em Definições.</p>
        <div class="testament" style="margin:8px 0 6px">Língua principal</div>
        ${langBtn("pt")}
        <div class="testament" style="margin:14px 0 6px">${region === "outro" ? "Outras línguas" : "Línguas locais da região"}</div>
        ${r.langs.map((id) => langBtn(id)).join("")}
        <button class="btn btn-block" style="margin-top:12px" data-back>‹ Outra província</button>`;
    }
    async function choose(id) {
      const L = LANGS[id];
      if (!LangData.available(id) && L.alt) {
        const alt = LANGS[L.alt];
        if (window.confirm(`Ainda não existe Bíblia digital em ${L.name}.\n\nQueres ler em ${alt.name}, uma língua próxima? (Cancelar = Português)`)) id = L.alt;
      }
      saveSettings({ lang: id, region });
      store.set("lang.asked", true);
      opts.done = true;
      closeModal(bd);
      if (!(await isDownloaded(id))) loading(`A descarregar a Bíblia em ${esc(LANGS[id].name)}…<br><span class="small">Só acontece uma vez. Depois funciona sem internet.</span>`);
      await loadBible().catch(() => {});
      if (LangData.available(id) && LOCAL) toast(`Bíblia em ${LANGS[id].name} ✓`);
      else if (id !== "pt" && !LangData.available(id)) toast(`${LANGS[id].name}: ainda sem Bíblia digital. Fica em Português.`);
      reschedule();
      if (onDone) onDone(); else route();
    }
    box.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.r) { region = t.dataset.r; langs(); }
      else if (t.dataset.l) choose(t.dataset.l);
      else if (t.hasAttribute("data-back")) regions();
      else if (t.hasAttribute("data-x")) closeModal(bd);
    });
    if (region && opts.langs) langs(); else regions();
  }

  function showWelcome() {
    langPicker(showWelcomeName, { first: true, onSkip: showWelcomeName });
  }
  function showWelcomeName() {
    const bd = openModal(`
      <img class="about-logo" src="icons/icon-192.png" alt="">
      <h2 class="center">Olá! Este é o ${APP_NAME}</h2>
      <p class="center muted">Todos os dias: uma mensagem de bom dia, boa tarde e boa noite, um devocional com explicação e oração, e a Bíblia completa contigo.</p>
      <label class="small muted" for="welcome-name">Como gostas de ser chamado?</label>
      <input id="welcome-name" class="input" style="width:100%;margin:6px 0 14px" placeholder="O teu nome (opcional)" autocomplete="given-name">
      <button class="btn btn-gold btn-block" id="welcome-go">Ativar notificações diárias</button>
      <button class="btn btn-block" style="margin-top:8px" id="welcome-skip">Agora não</button>
      <p class="small muted center">Podes mudar os horários a qualquer momento em Definições.</p>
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
  function loading(msg) { view.innerHTML = `<div class="loading"><div class="spinner"></div><div class="center">${msg || "A abrir a Palavra…"}</div></div>`; }
  function loadError(e) {
    view.innerHTML = `<div class="empty"><div class="big">📖</div><p>Não foi possível carregar a Bíblia.</p>
      <p class="small">${esc(e && e.message || "")}</p><button class="btn btn-gold" onclick="location.reload()">Tentar de novo</button></div>`;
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

    view.innerHTML = `
      ${heroBlock(p, today, `
        <div class="hero-row">
          <div><p class="eyebrow">${esc(dateLong(today))}</p><h1>${esc(greetTitle(p))}</h1></div>
          <div class="streak" title="Dias seguidos na Palavra">🔥 ${streak} ${streak === 1 ? "dia" : "dias"}</div>
        </div>
        <blockquote class="hero-verse">
          <p class="msg">${esc(stripGreeting(g.msg))}</p>
          <p class="vt">“${esc(verseText(g.ref))}”</p>
          <cite>${esc(refLabel(g.ref))}</cite>
        </blockquote>
        <button class="hero-btn" data-act="img-greet">🖼 Criar imagem para o estado</button>`)}

      <section class="card">
        <div class="day-nav">
          <a class="icon-btn" href="#/hoje/${dayKey(addDays(d, -1))}" aria-label="Dia anterior">‹</a>
          <span>${isToday ? "Devocional de hoje" : esc(dateLong(d))}</span>
          <a class="icon-btn" href="#/hoje/${dayKey(addDays(d, 1))}" aria-label="Dia seguinte">›</a>
        </div>
        ${hol.length ? `<div class="chips">${hol.map((h) => `<span class="chip chip-${h.type}">${esc(h.name)}</span>`).join("")}</div>` : ""}
        <h2>${esc(dev.title)}</h2>
        <p class="ref">${esc(refLabel(r))}</p>
        <div class="scripture">${verses.map((v) => `<sup>${v.n}</sup>${esc(v.text)} `).join("")}</div>
        <div class="section-label">✦ Explicação</div>
        <p class="explain">${esc(dev.explain)}</p>
        <div class="prayer">
          <div class="section-label" style="margin-top:0">🙏 Oração</div>
          <p>${esc(dev.prayer)}</p>
        </div>
        <div class="actions">
          ${Player.available ? `<button class="btn btn-gold" data-act="listen-devo" data-day="${dayKey(d)}">🔊 Ouvir</button>` : ""}
          <button class="btn ${Player.available ? "" : "btn-gold"}" data-act="share-devo" data-day="${dayKey(d)}">Partilhar</button>
          <button class="btn" data-act="fav" data-ref="${esc(dev.ref)}">${isFav(dev.ref) ? "♥ Guardado" : "♡ Guardar"}</button>
          <a class="btn" href="${readerHref(r.book, r.chapter, r.ranges ? r.ranges[0][0] : 0)}">Ler capítulo</a>
          ${!isToday ? `<a class="btn" href="#/hoje">Voltar a hoje</a>` : ""}
        </div>
      </section>

      <section class="card">
        <div class="card-title"><h3>Leitura do dia · Bíblia num ano</h3><span class="small muted">Dia ${pd}</span></div>
        <div class="row-link" style="padding-top:0">
          <a class="grow" href="${readerHref(reading[0][0], reading[0][1])}" style="text-decoration:none">
            <div class="t">${esc(planLabel(reading))}</div>
            <div class="s">${reading.length} capítulos · toca para ler</div>
          </a>
          <button class="check ${readingDone ? "on" : ""}" data-act="plan-toggle" data-year="${d.getFullYear()}" data-day="${pd}" aria-label="Marcar como lido">✓</button>
        </div>
        <a class="row-link" href="${readerHref(19, prov)}">
          <span class="badge">Pv</span>
          <span class="grow"><span class="t">Provérbio do dia</span><br><span class="s">Provérbios ${prov}: um capítulo de sabedoria para cada dia do mês</span></span>
          <span class="muted">›</span>
        </a>
      </section>

      <section class="card">
        <a class="row-link" href="#/oracao" style="padding:0">
          <span class="badge">🙏</span>
          <span class="grow"><span class="t">Diário de oração</span><br>
            <span class="s">${prayersOpen} em oração · ${prayersAnswered} ${prayersAnswered === 1 ? "respondida" : "respondidas"}</span></span>
          <span class="muted">›</span>
        </a>
      </section>

      ${next ? `
      <section class="card">
        <div class="card-title"><h3>Próximo feriado</h3></div>
        <a class="row-link" href="#/calendario/${dayKey(next.date)}" style="padding:0">
          <span class="badge">${next.date.getDate()}</span>
          <span class="grow"><span class="t">${esc(next.name)}</span><br>
            <span class="s">${esc(dateLong(next.date))} · ${daysTo === 0 ? "é hoje! 🇲🇿" : daysTo === 1 ? "amanhã" : "faltam " + daysTo + " dias"}</span></span>
          <span class="muted">›</span>
        </a>
      </section>` : ""}
    `;
  }

  // ---------- Bíblia ----------
  function bibleTabs(active) {
    return `<div class="seg">
      <a href="#/biblia" class="${active === "livros" ? "on" : ""}">Livros</a>
      <a href="#/biblia/pesquisa" class="${active === "pesquisa" ? "on" : ""}">Pesquisar</a>
      <a href="#/biblia/favoritos" class="${active === "favoritos" ? "on" : ""}">Favoritos</a>
    </div>`;
  }
  function viewBooks() {
    const last = store.get("last");
    const loc = curLang() !== "pt" && !!LOCAL;
    const tile = (b, i) => `<a href="#/biblia/livro/${i}" class="${loc && !bookLocal(i) ? "pt-only" : ""}"><b>${esc(b[2])}</b><span>${esc(b[1])}</span></a>`;
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>Bíblia Sagrada</h1><div class="sub">${esc(bibleSub())}</div></div></header>
      ${bibleTabs("livros")}
      <button class="lang-chip" data-act="pick-lang">🌍 ${esc(langInfo().name)}<span>Mudar língua ›</span></button>
      ${loc && !LangData.available(curLang()) ? "" : loc && langInfo().cover === "nt" ? `<p class="small muted" style="padding:0 18px;margin:-4px 0 8px">Nesta língua só existe o Novo Testamento. Os livros esbatidos aparecem em Português.</p>` : ""}
      ${last ? `<section class="card" style="padding:14px 18px">
        <a class="row-link" style="padding:0" href="${readerHref(last.book, last.chapter)}">
          <span class="badge">📖</span><span class="grow"><span class="s">Continuar a ler</span><br><span class="t">${esc(BOOKS[last.book][1])} ${last.chapter}</span></span><span class="muted">›</span>
        </a></section>` : ""}
      <div class="testament">Antigo Testamento</div>
      <div class="book-grid">${BOOKS.slice(0, OT_COUNT).map((b, i) => tile(b, i)).join("")}</div>
      <div class="testament">Novo Testamento</div>
      <div class="book-grid">${BOOKS.slice(OT_COUNT).map((b, i) => tile(b, i + OT_COUNT)).join("")}</div>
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
        <a class="icon-btn" href="#/biblia" aria-label="Voltar">‹</a>
        <div style="flex:1"><h1>${esc(BOOKS[b][1])}</h1><div class="sub">${CHAPTER_COUNTS[b]} ${CHAPTER_COUNTS[b] === 1 ? "capítulo" : "capítulos"}</div></div>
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
    const pt = isLocal && settings().parallel ? BIBLE[b].chapters[c - 1] || [] : null;
    const m = marks();
    const prev = c > 1 ? [b, c - 1] : b > 0 ? [b - 1, CHAPTER_COUNTS[b - 1]] : null;
    const next = c < CHAPTER_COUNTS[b] ? [b, c + 1] : b < BOOKS.length - 1 ? [b + 1, 1] : null;
    const note = lang === "pt" ? "" : isLocal
      ? `<div class="lang-note">🌍 ${esc(langInfo().name)} · <button class="linkish" data-act="toggle-parallel">${pt ? "Esconder Português" : "Ver também em Português"}</button></div>`
      : `<div class="lang-note warn">${LangData.available(lang) && !localFailed
          ? `Este livro ainda não está traduzido em ${esc(langInfo().name)}. A mostrar em Português.`
          : localFailed ? `Não foi possível descarregar ${esc(langInfo().name)}. A mostrar em Português. <button class="linkish" data-act="retry-lang">Tentar de novo</button>`
          : `Ainda não existe Bíblia digital em ${esc(langInfo().name)}. A mostrar em Português.`}</div>`;
    view.innerHTML = `
      <div class="reader-head">
        <a class="icon-btn" href="#/biblia/livro/${b}" aria-label="Capítulos">‹</a>
        <a class="title" href="#/biblia/livro/${b}">${esc(BOOKS[b][1])} ${c}</a>
        ${Player.available ? `<button class="icon-btn" data-act="listen-chapter" data-b="${b}" data-c="${c}" aria-label="Ouvir capítulo">🔊</button>` : ""}
        <button class="icon-btn" data-act="font" data-d="-1" aria-label="Diminuir letra" style="font-size:13px;font-weight:800">A</button>
        <button class="icon-btn" data-act="font" data-d="1" aria-label="Aumentar letra" style="font-size:20px;font-weight:800">A</button>
      </div>
      ${note}
      <article class="reader">
        <div class="ch-title">${c}</div>
        ${verses.map((v) => `<p class="v${m[`${b}.${c}.${v.n}`] ? " mark" : ""}" id="v${v.n}" data-act="verse" data-b="${b}" data-c="${c}" data-v="${v.n}"><sup>${v.n}</sup>${esc(v.text)}${pt && pt[v.n - 1] ? `<span class="pt-par">${esc(clean(pt[v.n - 1]))}</span>` : ""}</p>`).join("")}
      </article>
      <div class="reader-nav">
        ${prev ? `<a class="btn" href="${readerHref(prev[0], prev[1])}">‹ ${esc(BOOKS[prev[0]][2])} ${prev[1]}</a>` : ""}
        ${next ? `<a class="btn btn-gold" href="${readerHref(next[0], next[1])}">${esc(BOOKS[next[0]][2])} ${next[1]} ›</a>` : ""}
      </div>
      <p class="center small muted" style="padding:0 16px">Toca num versículo para guardar, marcar, copiar ou partilhar.</p>`;
    if (+verse) {
      const el = $("#v" + +verse);
      if (el) { el.classList.add("flash"); setTimeout(() => el.scrollIntoView({ block: "center" }), 50); }
    } else window.scrollTo(0, 0);
  }
  function verseSheet(b, c, v) {
    const ref = `${BOOKS[b][0]} ${c}:${v}`;
    const text = verseText(`${BOOKS[b][0]} ${c}:${v}`);
    const label = `${BOOKS[b][1]} ${c}:${v}`;
    const marked = !!marks()[`${b}.${c}.${v}`];
    const bd = openModal(`
      <p class="ref" style="margin-top:0">${esc(label)}</p>
      <p style="font-family:var(--serif);font-size:19px;margin:0 0 12px">${esc(text)}</p>
      <div class="list">
        <button data-a="fav">${isFav(ref) ? "♥ Remover dos favoritos" : "♡ Guardar nos favoritos"}</button>
        <button data-a="mark">${marked ? "✎ Remover marcação" : "✎ Marcar a dourado"}</button>
        <button data-a="image">🖼 Criar imagem para o estado</button>
        <button data-a="copy">⧉ Copiar</button>
        <button data-a="share">↗ Partilhar</button>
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
      if (a === "share") shareText(label, full + `\n\nPartilhado pela app ${APP_NAME} ✝`);
      closeModal(bd);
    });
  }

  let searchIndex = null;
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/-/g, " ").toLowerCase();
  function viewSearch() {
    const lastQ = store.get("lastSearch", "");
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>Pesquisar</h1><div class="sub">Procura palavras em toda a Bíblia${curLang() !== "pt" ? " (" + esc(langInfo().name) + ")" : ""}</div></div></header>
      ${bibleTabs("pesquisa")}
      <form class="search-box" id="search-form">
        <input type="search" id="q" placeholder="Ex.: amor, paz, esperança…" value="${esc(lastQ)}" enterkeyhint="search" autocomplete="off">
        <button class="btn btn-gold" type="submit">Ir</button>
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
    if (q.length < 2) { out.innerHTML = `<div class="empty">Escreve pelo menos 2 letras.</div>`; return; }
    if (!searchIndex) {
      searchIndex = [];
      BIBLE.forEach((bk, b) => bk.chapters.forEach((_, c) => chapterOf(b, c + 1).verses.forEach((t, v) => { if (t) searchIndex.push([b, c + 1, v + 1, t, norm(t)]); })));
    }
    const nq = norm(q);
    const hits = [];
    let total = 0;
    for (const row of searchIndex) {
      if (row[4].includes(nq)) { total++; if (hits.length < 200) hits.push(row); }
    }
    if (!hits.length) { out.innerHTML = `<div class="empty"><div class="big">🔍</div>Nenhum resultado para “${esc(q)}”.</div>`; return; }
    const hl = (raw, n) => {
      const t = langInfo().nd ? String(raw) : clean(raw);
      if (n.length !== t.length) return esc(t);
      const i = n.indexOf(nq);
      return esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + nq.length)) + "</mark>" + esc(t.slice(i + nq.length));
    };
    out.innerHTML = `<p class="small muted" style="padding:0 16px">${total} ${total === 1 ? "versículo" : "versículos"}${total > 200 ? " (a mostrar os primeiros 200)" : ""}</p>` +
      hits.map(([b, c, v, t, n]) => `<a class="result" href="${readerHref(b, c, v)}"><b>${esc(BOOKS[b][1])} ${c}:${v}</b><p>${hl(t, n)}</p></a>`).join("");
  }
  function viewFavorites() {
    const list = favs();
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>Favoritos</h1><div class="sub">Os versículos que guardaste</div></div></header>
      ${bibleTabs("favoritos")}
      ${list.length ? list.map((f) => {
        const r = parseRef(f.ref);
        if (!r) return "";
        return `<div class="result" style="display:flex;gap:10px;align-items:flex-start">
          <a href="${readerHref(r.book, r.chapter, r.ranges ? r.ranges[0][0] : 0)}" style="flex:1;text-decoration:none"><b>${esc(refLabel(r))}</b><p>${esc(verseText(f.ref))}</p></a>
          <button class="icon-btn" data-act="unfav" data-ref="${esc(f.ref)}" aria-label="Remover">✕</button></div>`;
      }).join("") : `<div class="empty"><div class="big">♡</div>Ainda não guardaste versículos.<br>Toca num versículo da Bíblia e escolhe «Guardar».</div>`}`;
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
        <p class="small muted" style="margin:6px 0 0">Desde ${fmtDate(p.created)}${p.answered ? ` · respondida a ${fmtDate(p.answered)}${days ? ` (${days} ${days === 1 ? "dia" : "dias"})` : ""}` : ""}</p>
        ${p.answered && p.note ? `<div class="prayer" style="margin-top:12px"><div class="section-label" style="margin-top:0">✦ Como Deus respondeu</div><p>${esc(p.note)}</p></div>` : ""}
        <div class="actions">
          ${p.answered
            ? `<button class="btn" data-act="prayer-reopen" data-id="${p.id}">Voltar a orar</button>`
            : `<button class="btn btn-gold" data-act="prayer-answer" data-id="${p.id}">✓ Deus respondeu</button>`}
          <button class="btn" data-act="prayer-del" data-id="${p.id}">Apagar</button>
        </div>
      </article>`;
    };
    view.innerHTML = `
      <header class="page-head">
        <a class="icon-btn" href="#/hoje" aria-label="Voltar">‹</a>
        <div style="flex:1"><h1>Diário de oração</h1><div class="sub">Escreve os teus pedidos e vê o que Deus já fez</div></div>
      </header>
      <section class="card">
        <form id="prayer-form">
          <label class="small muted" for="prayer-text">Novo pedido de oração</label>
          <textarea id="prayer-text" class="input" rows="3" placeholder="Por quem ou pelo quê queres orar?" style="width:100%;resize:vertical;margin-top:6px"></textarea>
          <button class="btn btn-gold btn-block" type="submit" style="margin-top:10px">Adicionar pedido</button>
        </form>
      </section>
      <div class="seg">
        <button data-act="prayer-tab" data-v="open" class="${prayerTab === "open" ? "on" : ""}">Em oração (${open.length})</button>
        <button data-act="prayer-tab" data-v="answered" class="${prayerTab === "answered" ? "on" : ""}">Respondidas (${answered.length})</button>
      </div>
      ${shown.length ? shown.map(item).join("") : `<div class="empty"><div class="big">${prayerTab === "open" ? "🙏" : "✨"}</div>${prayerTab === "open"
        ? "Ainda não tens pedidos. Escreve o primeiro acima."
        : "Quando Deus responder a um pedido, marca-o e ele aparece aqui como testemunho."}</div>`}
      <p class="center small muted" style="padding:0 24px">«Não estejais inquietos por coisa alguma; antes as vossas petições sejam em tudo conhecidas diante de Deus.» Filipenses 4:6</p>`;
    $("#prayer-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const t = $("#prayer-text").value.trim();
      if (!t) return;
      const l = prayers();
      l.unshift({ id: Date.now().toString(36), text: t, created: Date.now() });
      savePrayers(l);
      prayerTab = "open";
      toast("Pedido guardado 🙏");
      viewPrayers();
    });
  }
  function answerPrayer(id) {
    const bd = openModal(`
      <h2>Deus respondeu! 🙌</h2>
      <p class="small muted" style="margin:4px 0 10px">Escreve como Deus respondeu, para te lembrares sempre (opcional).</p>
      <textarea id="answer-note" class="input" rows="4" style="width:100%;resize:vertical" placeholder="O que aconteceu?"></textarea>
      <button class="btn btn-gold btn-block" id="answer-save" style="margin-top:12px">Guardar testemunho</button>`);
    $("#answer-save", bd).onclick = () => {
      const l = prayers();
      const p = l.find((x) => x.id === id);
      if (p) { p.answered = Date.now(); p.note = $("#answer-note", bd).value.trim(); }
      savePrayers(l);
      closeModal(bd);
      prayerTab = "answered";
      toast("Glória a Deus! ✨");
      viewPrayers();
    };
  }

  // ---------- Histórias ----------
  const storiesRead = () => store.get("stories.read", {});
  const storyRefs = (s) => s.refs.map((r) => refLabel(r)).join(" · ");
  function viewStories() {
    const read = storiesRead();
    const n = STORIES.length;
    const done = STORIES.filter((s) => read[s.id]).length;
    const pct = Math.round((done / n) * 100);
    const card = (s) => `<a class="story-card" href="#/historias/${s.id}">
        <span class="story-icon">${s.icon}</span>
        <span class="grow"><span class="t">${esc(clean(s.title))}</span><span class="s">${esc(clean(s.summary))}</span><span class="r">${esc(storyRefs(s))}</span></span>
        ${read[s.id] ? `<span class="check on" aria-label="Lida">✓</span>` : `<span class="muted">›</span>`}
      </a>`;
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>Histórias da Bíblia</h1><div class="sub">${n} histórias completas, contadas com clareza</div></div></header>
      ${storyTabs("historias")}
      <section class="card">
        <div class="card-title"><h3>Histórias lidas</h3><b style="color:var(--gold)">${done} de ${n}</b></div>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <p class="small muted" style="margin:0">Cada história traz a narração completa, uma lição para hoje e o texto bíblico integral.</p>
      </section>
      <div class="testament">Antigo Testamento</div>
      <div class="story-list">${STORIES.filter((s) => s.t === "ot").map(card).join("")}</div>
      <div class="testament">Novo Testamento</div>
      <div class="story-list">${STORIES.filter((s) => s.t === "nt").map(card).join("")}</div>`;
  }
  const storyTabs = (active) => `<div class="seg">
      <a href="#/historias" class="${active === "historias" ? "on" : ""}">Histórias</a>
      <a href="#/canticos" class="${active === "canticos" ? "on" : ""}">Cânticos</a>
    </div>`;

  // ---------- Cânticos ----------
  function viewCanticles() {
    const card = (c) => `<a class="story-card" href="#/canticos/${c.id}">
        <span class="story-icon">${c.icon}</span>
        <span class="grow"><span class="t">${esc(c.title)}</span><span class="r">${esc(refLabel(c.ref))}</span></span>
        <span class="muted">›</span>
      </a>`;
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>Cânticos</h1><div class="sub">Os hinos que o povo de Deus cantou${curLang() !== "pt" ? " · em " + esc(langInfo().name) : ""}</div></div></header>
      ${storyTabs("canticos")}
      <div class="testament">Antigo Testamento</div>
      <div class="story-list">${CANTICLES.filter((c) => c.t === "ot").map(card).join("")}</div>
      <div class="testament">Novo Testamento</div>
      <div class="story-list">${CANTICLES.filter((c) => c.t === "nt").map(card).join("")}</div>
      <div class="testament">Salmos para cantar</div>
      <section class="card" style="padding:6px 18px">
        ${PSALMS_SING.map((p) => { const r = parseRef(p.ref); return `<a class="row-link" href="${readerHref(r.book, r.chapter)}">
          <span class="badge">${r.chapter}</span><span class="grow"><span class="t">${esc(p.title)}</span><br><span class="s">Salmo ${r.chapter}</span></span><span class="muted">›</span></a>`; }).join("")}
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
        <a class="icon-btn" href="#/canticos" aria-label="Voltar">‹</a><div style="flex:1"></div>
        <button class="icon-btn" data-act="share-canticle" data-id="${c.id}" aria-label="Partilhar">↗</button>
      </header>
      <div class="story-hero">
        <div class="story-icon big">${c.icon}</div>
        <p class="eyebrow">Cântico ${i + 1} de ${CANTICLES.length} · ${esc(refLabel(r))}</p>
        <h1>${esc(c.title)}</h1>
      </div>
      <section class="card"><p style="margin:0">${esc(clean(c.intro))}</p>
        <div class="actions">
          ${Player.available ? `<button class="btn btn-gold" data-act="listen-canticle" data-id="${c.id}">🔊 Ouvir</button>` : ""}
          <a class="btn" href="${readerHref(r.book, r.chapter, r.ranges[0][0])}">📖 Ler no capítulo</a>
        </div>
      </section>
      ${curLang() !== "pt" && !local ? `<div class="lang-note warn">Este texto ainda não existe em ${esc(langInfo().name)}. A mostrar em Português.</div>` : ""}
      <article class="card canticle">${vs.map((v) => `<p><sup>${v.n}</sup>${esc(v.text)}</p>`).join("")}</article>
      <div class="reader-nav">
        ${prev ? `<a class="btn" href="#/canticos/${prev.id}">‹ Anterior</a>` : ""}
        ${next ? `<a class="btn btn-gold" href="#/canticos/${next.id}">Próximo ›</a>` : ""}
      </div>`;
  }

  function viewStory(id) {
    const i = STORIES.findIndex((s) => s.id === id);
    if (i < 0) return viewStories();
    const s = STORIES[i];
    const read = !!storiesRead()[s.id];
    const prev = STORIES[i - 1], next = STORIES[i + 1];
    const full = s.refs.map((ref) => {
      const r = parseRef(ref);
      return `<h4 class="story-ref">${esc(refLabel(r))}</h4><p>${getVerses(r).map((v) => `<sup>${v.n}</sup>${esc(v.text)} `).join("")}</p>`;
    }).join("");
    view.innerHTML = `
      <header class="page-head">
        <a class="icon-btn" href="#/historias" aria-label="Voltar">‹</a><div style="flex:1"></div>
        <button class="icon-btn" data-act="share-story" data-id="${s.id}" aria-label="Partilhar">↗</button>
      </header>
      <div class="story-hero">
        <div class="story-icon big">${s.icon}</div>
        <p class="eyebrow">${s.t === "ot" ? "Antigo Testamento" : "Novo Testamento"} · história ${i + 1} de ${STORIES.length}</p>
        <h1>${esc(clean(s.title))}</h1>
        <p class="ref">${esc(storyRefs(s))}</p>
      </div>
      <section class="card">
        <div class="section-label" style="margin-top:0">📖 A história</div>
        <div class="story-text">${s.story.map((p) => `<p>${esc(clean(p))}</p>`).join("")}</div>
        <div class="prayer">
          <div class="section-label" style="margin-top:0">✦ Lição para hoje</div>
          <p>${esc(clean(s.lesson))}</p>
        </div>
        <div class="actions">
          ${Player.available ? `<button class="btn btn-gold" data-act="listen-story" data-id="${s.id}">🔊 Ouvir</button>` : ""}
          <button class="btn ${read || Player.available ? "" : "btn-gold"}" data-act="story-read" data-id="${s.id}">${read ? "✓ Lida" : "Marcar como lida"}</button>
          <button class="btn" data-act="share-story" data-id="${s.id}">Partilhar</button>
        </div>
      </section>
      <section class="card">
        <details class="story-full">
          <summary>Ler o texto bíblico completo</summary>
          <div class="scripture" style="margin:14px 0 0">${full}</div>
        </details>
      </section>
      <div class="reader-nav">
        ${prev ? `<a class="btn" href="#/historias/${prev.id}">‹ Anterior</a>` : ""}
        ${next ? `<a class="btn btn-gold" href="#/historias/${next.id}">Próxima ›</a>` : ""}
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
        <a class="grow" href="${readerHref(list[0][0], list[0][1])}"><div class="t">${esc(planLabel(list))}</div><div class="s">Dia ${day} · ${dateShort(date)}${day === td ? " · hoje" : ""}</div></a>
        <button class="check ${on ? "on" : ""}" data-act="plan-toggle" data-year="${y}" data-day="${day}" aria-label="Marcar dia ${day}">✓</button>
      </div>`;
    }
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>Bíblia num ano</h1><div class="sub">Cerca de 3 capítulos por dia · ${y}</div></div></header>
      <section class="card">
        <div class="card-title"><h3>O teu progresso</h3><b style="color:var(--gold)">${pct}%</b></div>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <p class="small muted" style="margin:0">${count} de 365 dias lidos. ${count && pct < 100 ? "Continua, cada capítulo conta! 💪" : pct >= 100 ? "Leste a Bíblia toda este ano! Glória a Deus! 🎉" : "Começa hoje a tua jornada pela Palavra."}</p>
        <div class="actions"><button class="btn btn-gold" data-act="goto-plan-today">Ir para hoje (dia ${td})</button></div>
      </section>
      <div>${rows}</div>`;
  }

  // ---------- Calendário ----------
  let calMonth = null;
  function viewCalendar(arg) {
    const today = new Date();
    const sel = parseDay(arg) || today;
    if (!calMonth || arg) calMonth = new Date(sel.getFullYear(), sel.getMonth(), 1);
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    const first = new Date(y, m, 1);
    const offset = (first.getDay() + 6) % 7; // segunda = 0
    let cells = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((w) => `<div class="wd">${w}</div>`).join("");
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
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>Calendário</h1><div class="sub">Feriados de Moçambique 🇲🇿 e datas cristãs</div></div></header>
      <div class="cal">
        <div class="cal-head">
          <button class="icon-btn" data-act="cal-month" data-d="-1" aria-label="Mês anterior">‹</button>
          <h2>${MONTHS[m]} ${y}</h2>
          <button class="icon-btn" data-act="cal-month" data-d="1" aria-label="Mês seguinte">›</button>
        </div>
        <div class="cal-grid">${cells}</div>
      </div>
      <div class="legend">
        <span class="chip chip-national">Feriado nacional</span><span class="chip chip-christian">Data cristã</span>
        <span class="chip chip-local">Feriado local</span><span class="chip chip-observance">Comemoração</span>
      </div>
      <section class="card">
        <div class="card-title"><h3>${esc(dateLong(sel))}</h3>${!sameDay(sel, today) ? `<a class="small" href="#/calendario">Hoje</a>` : ""}</div>
        ${selHol.length ? `<div class="chips">${selHol.map((h) => `<span class="chip chip-${h.type}">${esc(h.name)}</span>`).join("")}</div>` : `<p class="small muted" style="margin-top:0">Sem feriados neste dia.</p>`}
        <a class="row-link" href="#/hoje/${dayKey(sel)}" style="padding-bottom:0">
          <span class="badge">✝</span><span class="grow"><span class="s">Devocional deste dia</span><br><span class="t">${esc(dev.title)}</span> <span class="s">· ${esc(refLabel(dev.ref))}</span></span><span class="muted">›</span>
        </a>
      </section>
      <section class="card">
        <div class="card-title"><h3>Datas de ${MONTHS[m]}</h3></div>
        ${monthList.length ? monthList.map((h) => `<a class="row-link" href="#/calendario/${dayKey(h.date)}">
          <span class="badge">${h.date.getDate()}</span><span class="grow"><span class="t">${esc(h.name)}</span><br>
          <span class="s">${esc(WEEKDAYS[h.date.getDay()])} · ${h.type === "national" ? "Feriado nacional" : h.type === "christian" ? "Data cristã" : h.type === "local" ? "Feriado local (Maputo)" : "Comemoração"}</span></span></a>`).join("")
          : `<p class="small muted" style="margin:0">Não há feriados nem datas especiais neste mês.</p>`}
      </section>`;
  }

  // ---------- Definições ----------
  async function viewSettings() {
    if (!bibleReady() && curLang() !== "pt") loadBible().then(() => { if (currentRoute === "definicoes") viewSettings(); }).catch(() => {});
    const s = settings();
    const perm = await notifPermission();
    const permOk = perm === "granted";
    let exact = null;
    if (Native.LN && permOk) {
      try { exact = (await Native.LN.checkExactNotificationSetting()).exact_alarm; } catch (e) { exact = null; }
    }
    const slotRow = (p) => `
      <div class="set-row">
        <span style="font-size:22px">${GREET_EMOJI[p]}</span>
        <div class="grow"><div class="t">${GREET[p]}</div><div class="s">${PERIOD_LABEL[p]} · mensagem com versículo</div></div>
        <input type="time" value="${s.slots[p].time}" data-slot-time="${p}" aria-label="Hora ${GREET[p]}">
        <label class="switch"><input type="checkbox" ${s.slots[p].on ? "checked" : ""} data-slot-on="${p}" aria-label="Ativar ${GREET[p]}"><span></span></label>
      </div>`;
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    view.innerHTML = `
      <header class="page-head"><div style="flex:1"><h1>Definições</h1><div class="sub">Personaliza o teu ${APP_NAME}</div></div></header>

      <div class="set-group">
        <h3>Perfil</h3>
        <div class="set-row"><div class="grow"><div class="t">O teu nome</div><div class="s">Usado nas saudações: «Bom dia, …!»</div></div></div>
        <div class="set-row" style="border-top:0;padding-top:0"><input class="input" id="set-name" value="${esc(s.name)}" placeholder="Opcional" autocomplete="given-name"></div>
      </div>

      <div class="set-group">
        <h3>Região e língua da Bíblia</h3>
        <div class="set-row">
          <div class="grow"><div class="t">${esc(langInfo().name)}</div><div class="s">${esc((REGIONS.find((r) => r.id === s.region) || { name: "Região não escolhida" }).name)} · ${esc(bibleSub())}</div></div>
          <button class="btn btn-gold" data-act="pick-lang">Mudar</button>
        </div>
        ${curLang() !== "pt" && LangData.available(curLang()) ? `<div class="set-row">
          <div class="grow"><div class="t">Mostrar também em Português</div><div class="s">Cada versículo com a tradução portuguesa por baixo.</div></div>
          <label class="switch"><input type="checkbox" id="set-parallel" ${s.parallel ? "checked" : ""} aria-label="Mostrar Português ao lado"><span></span></label>
        </div>` : ""}
        <div class="set-row"><div class="grow s">A Bíblia, o versículo do dia, as notificações, o widget e os cânticos aparecem na língua escolhida. As explicações e orações continuam em Português.${langInfo().credit ? `<br>Texto: ${esc(langInfo().credit)}.` : ""}</div></div>
      </div>

      <div class="set-group">
        <h3>Notificações diárias</h3>
        <div class="set-row">
          <div class="grow"><div class="t">Permissão</div><div class="s">${permOk ? "As mensagens chegam mesmo com a app fechada." : perm === "unsupported" ? "Este navegador não suporta notificações." : "Ativa para receber bom dia, boa tarde e boa noite."}</div></div>
          ${permOk ? `<span class="status ok">Ativas</span>` : perm === "unsupported" ? `<span class="status no">Indisponível</span>` : `<button class="btn btn-gold" data-act="perm">Ativar</button>`}
        </div>
        ${PERIODS.map(slotRow).join("")}
        ${exact && exact !== "granted" ? `<div class="set-row"><div class="grow"><div class="t">Horário exato</div><div class="s">Permite que as mensagens cheguem ao minuto certo.</div></div><button class="btn" data-act="exact">Permitir</button></div>` : ""}
        <div class="set-row"><div class="grow"><div class="t">Testar agora</div><div class="s">Envia uma notificação de exemplo.</div></div><button class="btn" data-act="test-notif">Testar</button></div>
        ${!Native.isNative ? `<div class="set-row"><div class="grow s">Na versão web, as notificações dependem do navegador e podem atrasar quando a app está fechada. Para notificações garantidas, instala a versão Android (APK).</div></div>` : ""}
      </div>

      <div class="set-group">
        <h3>Janela de versículo</h3>
        <div class="set-row">
          <div class="grow"><div class="t">Mostrar ao abrir a app</div><div class="s">Uma vez de manhã, à tarde e à noite.</div></div>
          <label class="switch"><input type="checkbox" id="set-popup" ${s.popup ? "checked" : ""} aria-label="Janela de versículo ao abrir"><span></span></label>
        </div>
        <div class="set-row"><div class="grow"><div class="t">Ver agora</div></div><button class="btn" data-act="popup-now">Abrir</button></div>
      </div>

      <div class="set-group">
        <h3>Aparência</h3>
        <div class="set-row"><div class="grow"><div class="t">Tema</div></div></div>
        <div class="seg" style="margin:0 16px 14px">
          ${[["auto", "Automático"], ["light", "Claro"], ["dark", "Escuro"]].map(([k, l]) => `<button class="${s.theme === k ? "on" : ""}" data-act="theme" data-v="${k}">${l}</button>`).join("")}
        </div>
        <div class="set-row"><div class="grow"><div class="t">Tamanho do texto bíblico</div>
          <input type="range" min="15" max="28" step="1" value="${s.fontSize}" id="set-font" aria-label="Tamanho do texto">
          <p class="s" style="font-family:var(--serif);font-size:var(--reader-size);color:var(--text);margin:6px 0 0">“Lâmpada para os meus pés é tua palavra.”</p></div></div>      </div>

      <div class="set-group">
        <h3>Widget no ecrã principal</h3>
        <div class="set-row"><div class="grow s">
          ${Native.isNative
            ? "Mantém o dedo num espaço vazio do ecrã principal → <b>Widgets</b> → procura <b>Holy Word</b> e arrasta o «Versículo do dia» para o ecrã. Ele muda sozinho todos os dias."
            : "O widget do versículo do dia está disponível na versão Android (APK)."}
        </div></div>
      </div>

      ${!Native.isNative && !isStandalone ? `
      <div class="set-group">
        <h3>Instalar no dispositivo</h3>
        <div class="set-row"><div class="grow s">
          <b>Android (Chrome):</b> menu ⋮ → «Instalar app» ou «Adicionar ao ecrã principal».<br>
          <b>iPhone (Safari):</b> botão Partilhar → «Adicionar ao ecrã principal».<br>
          <b>Computador (Chrome/Edge):</b> ícone de instalar na barra de endereço.
        </div></div>
      </div>` : ""}

      <div class="set-group" style="padding:18px 16px">
        <img class="about-logo" src="icons/icon-192.png" alt="Ícone do ${APP_NAME}">
        <p class="center" style="margin:0;font-family:var(--serif);font-size:24px">${APP_NAME}</p>
        <p class="center small muted" style="margin:4px 0 0">Versão 1.3 · Texto bíblico: Almeida Corrigida Fiel${curLang() !== "pt" && langInfo().credit ? " · " + esc(langInfo().credit) : ""}<br>Funciona sem internet. Os teus dados ficam só neste dispositivo.</p>
        <p class="center small" style="margin:10px 0 0;font-family:var(--serif);font-style:italic">“Lâmpada para os meus pés é tua palavra, e luz para o meu caminho.”<br>Salmos 119:105</p>
      </div>`;

    $("#set-name").addEventListener("change", (e) => { saveSettings({ name: e.target.value.trim() }); reschedule(); toast("Nome guardado"); });
    $("#set-popup").addEventListener("change", (e) => saveSettings({ popup: e.target.checked }));
    if ($("#set-parallel")) $("#set-parallel").addEventListener("change", (e) => saveSettings({ parallel: e.target.checked }));    $("#set-font").addEventListener("input", (e) => { saveSettings({ fontSize: +e.target.value }); applyAppearance(); });
    view.querySelectorAll("[data-slot-time], [data-slot-on]").forEach((el) => el.addEventListener("change", async () => {
      const slots = settings().slots;
      PERIODS.forEach((p) => {
        const t = view.querySelector(`[data-slot-time="${p}"]`).value || slots[p].time;
        slots[p] = { time: t, on: view.querySelector(`[data-slot-on="${p}"]`).checked };
      });
      saveSettings({ slots });
      await reschedule();
      toast("Horários atualizados ✓");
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
      const text = `✝ ${dev.title}\n📖 ${refLabel(dev.ref)}\n\n“${verseText(dev.ref)}”\n\n✦ Explicação\n${dev.explain}\n\n🙏 Oração\n${dev.prayer}\n\nPartilhado pela app ${APP_NAME}`;
      shareText(dev.title, text);
    },
    fav(el) { toggleFav(el.dataset.ref); el.textContent = isFav(el.dataset.ref) ? "♥ Guardado" : "♡ Guardar"; },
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
      try { await Native.LN.changeExactNotificationSetting(); } catch (e) { toast("Não foi possível abrir a definição"); }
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
      if (!window.confirm("Apagar este pedido de oração?")) return;
      savePrayers(prayers().filter((x) => x.id !== el.dataset.id));
      viewPrayers();
    },
    "listen-chapter"(el) {
      const b = +el.dataset.b, c = +el.dataset.c;
      const text = getVerses({ book: b, chapter: c, ranges: null }).map((v) => v.text).join(" ");
      Player.start(`${BOOKS[b][1]} ${c}`, `${BOOKS[b][1]}, capítulo ${c}. ${text}`, chapterOf(b, c).local ? langInfo().tts : "pt-PT");
    },
    "listen-devo"(el) {
      const dev = devotionalFor(parseDay(el.dataset.day) || new Date());
      Player.start(dev.title, `${dev.title}. ${speakRef(refLabel(dev.ref))}. ${verseText(dev.ref)} Explicação. ${dev.explain} Oração. ${dev.prayer}`);
    },
    "listen-story"(el) {
      const s = STORIES.find((x) => x.id === el.dataset.id);
      if (s) Player.start(clean(s.title), `${clean(s.title)}. ${s.story.map(clean).join(" ")} Lição para hoje. ${clean(s.lesson)}`);
    },
    "img-greet"() {
      const g = greetingFor(new Date(), period());
      verseImageSheet(verseText(g.ref), refLabel(g.ref));
    },
    "story-read"(el) {
      const read = storiesRead();
      if (read[el.dataset.id]) delete read[el.dataset.id]; else { read[el.dataset.id] = 1; toast("História marcada como lida ✓"); }
      store.set("stories.read", read);
      viewStory(el.dataset.id);
    },
    "share-story"(el) {
      const s = STORIES.find((x) => x.id === el.dataset.id);
      if (!s) return;
      const text = `${s.icon} ${clean(s.title)}\n📖 ${storyRefs(s)}\n\n${s.story.map(clean).join("\n\n")}\n\n✦ Lição para hoje\n${clean(s.lesson)}\n\nPartilhado pela app ${APP_NAME}`;
      shareText(clean(s.title), text);
    },
    async "popup-now"() { await loadBible(); showPopup(period()); },
    "listen-canticle"(el) {
      const c = CANTICLES.find((x) => x.id === el.dataset.id);
      if (!c) return;
      const r = parseRef(c.ref);
      Player.start(c.title, getVerses(r).map((v) => v.text).join(" "), chapterOf(r.book, r.chapter).local ? langInfo().tts : "pt-PT");
    },
    "share-canticle"(el) {
      const c = CANTICLES.find((x) => x.id === el.dataset.id);
      if (c) shareText(c.title, `${c.icon} ${c.title}\n📖 ${refLabel(c.ref)}\n\n${verseText(c.ref)}\n\nPartilhado pela app ${APP_NAME}`);
    },
    "pick-lang"() { langPicker(null, { langs: true }); },
    "toggle-parallel"() { saveSettings({ parallel: !settings().parallel }); route(); },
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
      name === "biblia";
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

  function boot() {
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
      else if (!store.get("lang.asked")) langPicker(() => { route(); maybePopup(); }, { first: true, onSkip: maybePopup });
      else { maybePopup(); reschedule(); }
    });
  }

  boot();
})();
