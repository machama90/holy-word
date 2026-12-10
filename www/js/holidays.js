// Feriados do país escolhido + datas cristãs (calculadas a partir da Páscoa).
// Moçambique tem a lista detalhada própria; os outros países vêm de date.nager.at e ficam guardados no dispositivo.
(function () {
  const MZ = [
    [1, 1, "Dia da Fraternidade Universal", "Universal Fraternity Day"],
    [2, 3, "Dia dos Heróis Moçambicanos", "Mozambican Heroes' Day"],
    [4, 7, "Dia da Mulher Moçambicana", "Mozambican Women's Day"],
    [5, 1, "Dia Internacional dos Trabalhadores", "International Workers' Day"],
    [6, 25, "Dia da Independência Nacional", "Independence Day"],
    [9, 7, "Dia da Vitória (Acordos de Lusaka)", "Victory Day (Lusaka Accord)"],
    [9, 25, "Dia das Forças Armadas de Libertação Nacional", "Armed Forces Day"],
    [10, 4, "Dia da Paz e Reconciliação", "Peace and Reconciliation Day"],
    [12, 25, "Dia da Família", "Family Day"]
  ];
  const LUSO = ["MZ", "BR", "PT", "AO", "CV", "GW", "ST", "TL"];
  let country = "", lang = "en";
  const T = (pt, en) => (lang === "pt" ? pt : en);

  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }
  function addDays(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
  function key(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem("life.hol." + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem("life.hol." + k, JSON.stringify(v)); } catch (e) { /* sem espaço */ } }
  };
  // Estado por país/ano: array (pode ser vazio) = conhecido; null = ainda não descarregado.
  function remote(y) { return store.get(country + "." + y); }
  const missing = {};
  async function ensure(years) {
    if (!country || country === "MZ") return false;
    let changed = false;
    for (const y of years) {
      if (remote(y)) continue;
      try {
        const r = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${y}/${country}`);
        if (r.status === 404 || r.status === 204) { store.set(country + "." + y, []); missing[country] = true; changed = true; continue; }
        if (!r.ok) continue;
        const list = (await r.json()).filter((h) => (h.types || []).includes("Public") || (h.types || []).includes("Bank"))
          .map((h) => ({ d: h.date, n: h.name, l: h.localName, g: h.global !== false }));
        store.set(country + "." + y, list);
        if (!list.length) missing[country] = true;
        changed = true;
      } catch (e) { /* sem internet: tenta mais tarde */ }
    }
    if (changed) for (const k in cache) delete cache[k];
    return changed;
  }

  let cache = {};
  function forYear(y) {
    const ck = country + "." + lang + "." + y;
    if (cache[ck]) return cache[ck];
    const list = [];
    if (country === "MZ") {
      for (const [m, d, pt, en] of MZ) {
        const date = new Date(y, m - 1, d);
        const name = T(pt, en);
        list.push({ date, name, type: "national" });
        if (date.getDay() === 0) list.push({ date: addDays(date, 1), name: name + T(" (gozado na segunda-feira)", " (observed on Monday)"), type: "national" });
      }
      list.push({ date: new Date(y, 10, 10), name: T("Dia da Cidade de Maputo", "Maputo City Day"), type: "local" });
    } else if (country) {
      for (const h of remote(y) || []) {
        const name = lang === "pt" && LUSO.includes(country) ? h.l : h.n;
        list.push({ date: parse(h.d), name, type: h.g ? "national" : "local" });
      }
    }
    list.push(
      { date: new Date(y, 11, 24), name: T("Véspera de Natal", "Christmas Eve"), type: "christian" },
      { date: new Date(y, 11, 25), name: T("Natal do Senhor", "Christmas Day"), type: "christian" },
      { date: new Date(y, 11, 31), name: T("Véspera de Ano Novo", "New Year's Eve"), type: "observance" }
    );
    const e = easter(y);
    list.push(
      { date: addDays(e, -46), name: T("Quarta-feira de Cinzas", "Ash Wednesday"), type: "christian" },
      { date: addDays(e, -7), name: T("Domingo de Ramos", "Palm Sunday"), type: "christian" },
      { date: addDays(e, -3), name: T("Quinta-feira Santa", "Maundy Thursday"), type: "christian" },
      { date: addDays(e, -2), name: T("Sexta-feira Santa", "Good Friday"), type: "christian" },
      { date: e, name: T("Domingo de Páscoa", "Easter Sunday"), type: "christian" },
      { date: addDays(e, 39), name: T("Ascensão do Senhor", "Ascension Day"), type: "christian" },
      { date: addDays(e, 49), name: T("Pentecostes", "Pentecost"), type: "christian" }
    );
    // Retira duplicados (ex.: Natal como feriado nacional e como data cristã no mesmo dia)
    const seen = {};
    const out = list.filter((h) => {
      const k = key(h.date) + "|" + h.name.toLowerCase();
      if (seen[k]) return false;
      return (seen[k] = true);
    }).sort((a, b) => a.date - b.date || (a.type === "national" ? -1 : 1));
    const byKey = {};
    for (const h of out) (byKey[key(h.date)] = byKey[key(h.date)] || []).push(h);
    return (cache[ck] = { list: out, byKey });
  }

  window.Holidays = {
    easter, forYear, key, ensure,
    setCountry(cc, l) { if (cc !== country || l !== lang) { country = cc || ""; lang = l || "en"; cache = {}; } },
    country: () => country,
    // true quando o país escolhido não tem lista de feriados disponível (ou ainda não foi descarregada)
    unavailable(y) { return !!country && country !== "MZ" && (!remote(y) || !remote(y).length); },
    on(d) { return forYear(d.getFullYear()).byKey[key(d)] || []; },
    next(from) {
      const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
      for (const y of [start.getFullYear(), start.getFullYear() + 1]) {
        for (const h of forYear(y).list) if (h.type === "national" && h.date >= start) return h;
      }
      return null;
    }
  };
})();
