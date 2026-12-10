// Feriados nacionais de Moçambique + datas cristãs (calculadas a partir da Páscoa).
(function () {
  const NATIONAL = [
    [1, 1, "Dia da Fraternidade Universal"],
    [2, 3, "Dia dos Heróis Moçambicanos"],
    [4, 7, "Dia da Mulher Moçambicana"],
    [5, 1, "Dia Internacional dos Trabalhadores"],
    [6, 25, "Dia da Independência Nacional"],
    [9, 7, "Dia da Vitória (Acordos de Lusaka)"],
    [9, 25, "Dia das Forças Armadas de Libertação Nacional"],
    [10, 4, "Dia da Paz e Reconciliação"],
    [12, 25, "Dia da Família"]
  ];
  const OBSERVANCES = [
    [11, 10, "Dia da Cidade de Maputo", "local"],
    [12, 24, "Véspera de Natal", "christian"],
    [12, 25, "Natal do Senhor", "christian"],
    [12, 31, "Véspera de Ano Novo", "observance"]
  ];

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

  const cache = {};
  function forYear(y) {
    if (cache[y]) return cache[y];
    const list = [];
    for (const [m, d, name] of NATIONAL) {
      const date = new Date(y, m - 1, d);
      list.push({ date, name, type: "national" });
      if (date.getDay() === 0) {
        list.push({ date: addDays(date, 1), name: name + " (gozado na segunda-feira)", type: "national" });
      }
    }
    for (const [m, d, name, type] of OBSERVANCES) list.push({ date: new Date(y, m - 1, d), name, type });
    const e = easter(y);
    list.push(
      { date: addDays(e, -46), name: "Quarta-feira de Cinzas", type: "christian" },
      { date: addDays(e, -7), name: "Domingo de Ramos", type: "christian" },
      { date: addDays(e, -3), name: "Quinta-feira Santa", type: "christian" },
      { date: addDays(e, -2), name: "Sexta-feira Santa", type: "christian" },
      { date: e, name: "Domingo de Páscoa", type: "christian" },
      { date: addDays(e, 39), name: "Ascensão do Senhor", type: "christian" },
      { date: addDays(e, 49), name: "Pentecostes", type: "christian" }
    );
    list.sort((a, b) => a.date - b.date);
    const byKey = {};
    for (const h of list) (byKey[key(h.date)] = byKey[key(h.date)] || []).push(h);
    return (cache[y] = { list, byKey });
  }

  window.Holidays = {
    easter, forYear, key,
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
