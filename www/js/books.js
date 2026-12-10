// Nomes dos 66 livros, na mesma ordem do ficheiro data/bible.json (Almeida Corrigida Fiel).
// [abreviatura no ficheiro, nome, sigla curta]
window.BOOKS = [
  ["gn", "Génesis", "Gn"], ["ex", "Êxodo", "Êx"], ["lv", "Levítico", "Lv"], ["nm", "Números", "Nm"],
  ["dt", "Deuteronómio", "Dt"], ["js", "Josué", "Js"], ["jz", "Juízes", "Jz"], ["rt", "Rute", "Rt"],
  ["1sm", "1 Samuel", "1Sm"], ["2sm", "2 Samuel", "2Sm"], ["1rs", "1 Reis", "1Rs"], ["2rs", "2 Reis", "2Rs"],
  ["1cr", "1 Crónicas", "1Cr"], ["2cr", "2 Crónicas", "2Cr"], ["ed", "Esdras", "Ed"], ["ne", "Neemias", "Ne"],
  ["et", "Ester", "Et"], ["jó", "Job", "Jó"], ["sl", "Salmos", "Sl"], ["pv", "Provérbios", "Pv"],
  ["ec", "Eclesiastes", "Ec"], ["ct", "Cânticos", "Ct"], ["is", "Isaías", "Is"], ["jr", "Jeremias", "Jr"],
  ["lm", "Lamentações", "Lm"], ["ez", "Ezequiel", "Ez"], ["dn", "Daniel", "Dn"], ["os", "Oseias", "Os"],
  ["jl", "Joel", "Jl"], ["am", "Amós", "Am"], ["ob", "Obadias", "Ob"], ["jn", "Jonas", "Jn"],
  ["mq", "Miqueias", "Mq"], ["na", "Naum", "Na"], ["hc", "Habacuque", "Hc"], ["sf", "Sofonias", "Sf"],
  ["ag", "Ageu", "Ag"], ["zc", "Zacarias", "Zc"], ["ml", "Malaquias", "Ml"],
  ["mt", "Mateus", "Mt"], ["mc", "Marcos", "Mc"], ["lc", "Lucas", "Lc"], ["jo", "João", "Jo"],
  ["atos", "Atos", "At"], ["rm", "Romanos", "Rm"], ["1co", "1 Coríntios", "1Co"], ["2co", "2 Coríntios", "2Co"],
  ["gl", "Gálatas", "Gl"], ["ef", "Efésios", "Ef"], ["fp", "Filipenses", "Fp"], ["cl", "Colossenses", "Cl"],
  ["1ts", "1 Tessalonicenses", "1Ts"], ["2ts", "2 Tessalonicenses", "2Ts"], ["1tm", "1 Timóteo", "1Tm"],
  ["2tm", "2 Timóteo", "2Tm"], ["tt", "Tito", "Tt"], ["fm", "Filémon", "Fm"], ["hb", "Hebreus", "Hb"],
  ["tg", "Tiago", "Tg"], ["1pe", "1 Pedro", "1Pe"], ["2pe", "2 Pedro", "2Pe"], ["1jo", "1 João", "1Jo"],
  ["2jo", "2 João", "2Jo"], ["3jo", "3 João", "3Jo"], ["jd", "Judas", "Jd"], ["ap", "Apocalipse", "Ap"]
];
window.OT_COUNT = 39;
// Número de capítulos de cada livro (total 1189).
window.CHAPTER_COUNTS = [50, 40, 27, 36, 34, 24, 21, 4, 31, 24, 22, 25, 29, 36, 10, 13, 10, 42, 150, 31, 12, 8, 66, 52, 5, 48, 12, 14, 3, 9, 1, 4, 7, 3, 3, 3, 2, 14, 4,
  28, 16, 24, 21, 28, 16, 16, 13, 6, 6, 4, 4, 5, 3, 6, 4, 3, 1, 13, 5, 5, 3, 5, 1, 1, 1, 22];
