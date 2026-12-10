/* Regiões de Moçambique, as suas línguas e a origem de cada Bíblia.
   src: lista de fontes por ordem de preferência; para cada livro usa-se a primeira que o tenha.
     { e: "id" }  → texto com licença livre, guardado em bibles/<id>.json deste repositório
     { b: "Ficheiro" } → Beblia (github.com/Beblia/Holy-Bible-XML-Format), descarregado no dispositivo
   Livros que faltam aparecem em Português. src vazio = ainda não existe Bíblia digital nesta língua. */
(function () {
  const BIBLES_URL = "https://raw.githubusercontent.com/machama90/holy-word/main/bibles/";
  const BEBLIA_URL = "https://raw.githubusercontent.com/Beblia/Holy-Bible-XML-Format/master/";

  const LANGS = {
    pt:  { name: "Português", tts: "pt-PT", cover: "full", main: true, credit: "Almeida Corrigida Fiel" },
    en:  { name: "English", tts: "en-GB", cover: "full", main: true, src: [{ e: "engwebp" }], credit: "World English Bible (domínio público), eBible.org" },
    ts:  { name: "Xichangana (Xitsonga)", cover: "full", src: [{ b: "Tsonga1989Bible" }], credit: "Bibele (Xitsonga, 1989), via Beblia" },
    rng: { name: "Xironga", alt: "ts" },
    cco: { name: "Cicopi" },
    toh: { name: "Gitonga" },
    tsc: { name: "Xitswa", alt: "ts" },
    seh: { name: "Cisena", cover: "full", src: [{ b: "SenaBible" }, { b: "SenaMalawiBible" }], credit: "Novo Testamento em Cisena (Moçambique) e Bíblia em Sena (Malawi) para o Antigo Testamento, via Beblia" },
    ndc: { name: "Cindau", cover: "full", src: [{ b: "NdauBible" }], credit: "Bhaibheri (Cindau), via Beblia" },
    sn:  { name: "Cimanyika (Shona)", cover: "full", src: [{ e: "sna" }], credit: "Biblica® Open Shona Contemporary Bible™ © 2005, 2018 Biblica, Inc. (CC BY-SA 4.0), eBible.org" },
    nyu: { name: "Cinyungwe", alt: "ny" },
    ny:  { name: "Cinyanja (Chichewa)", cover: "full", src: [{ e: "nya" }], credit: "Biblica® Open Chichewa Contemporary Bible © 2002, 2016 Biblica, Inc. (CC BY-SA 4.0), eBible.org" },
    chw: { name: "Echuwabo" },
    ngl: { name: "Elomwe", cover: "nt", src: [{ b: "LomweBible" }], credit: "Novo Testamento em Elomwe, via Beblia" },
    vmw: { name: "Emakhuwa", cover: "full", src: [{ b: "MakhuwaVMKBible" }], credit: "Bíblia em Emakhuwa, via Beblia" },
    mgh: { name: "Emakhuwa-Meetto", cover: "nt", src: [{ e: "mgh2016" }], credit: "Makhuwa-Meetto New Testament © 2015 The Word for the World International (CC BY-SA 4.0), eBible.org" },
    kde: { name: "Shimakonde", cover: "nt", nd: true, src: [{ e: "kde" }], credit: "Makonde New Testament © 2020 Pioneer Bible Translators (CC BY-NC-ND), eBible.org" },
    wmw: { name: "Kimwani", cover: "nt", nd: true, src: [{ e: "wmw" }], credit: "Mwani New Testament © 2013 Wycliffe Bible Translators, Inc. (CC BY-NC-ND 3.0), eBible.org" },
    sw:  { name: "Kiswahili", tts: "sw-KE", cover: "full", src: [{ e: "swhonen" }], credit: "Biblica® Swahili Contemporary Version © 1984, 1989, 2009, 2015 Biblica, Inc. (CC BY-SA 4.0), eBible.org" },
    yao: { name: "Ciyao", cover: "nt", src: [{ e: "yao" }], credit: "Yao New Testament © 2018 The Word for the World International (CC BY 4.0), eBible.org" }
  };

  const REGIONS = [
    { id: "maputo-cidade", name: "Maputo Cidade", langs: ["ts", "rng"] },
    { id: "maputo", name: "Maputo Província", langs: ["ts", "rng"] },
    { id: "gaza", name: "Gaza", langs: ["ts", "cco"] },
    { id: "inhambane", name: "Inhambane", langs: ["toh", "cco", "tsc"] },
    { id: "sofala", name: "Sofala", langs: ["seh", "ndc"] },
    { id: "manica", name: "Manica", langs: ["sn", "ndc", "seh"] },
    { id: "tete", name: "Tete", langs: ["nyu", "ny", "seh"] },
    { id: "zambezia", name: "Zambézia", langs: ["chw", "ngl", "seh"] },
    { id: "nampula", name: "Nampula", langs: ["vmw"] },
    { id: "cabo-delgado", name: "Cabo Delgado", langs: ["mgh", "kde", "wmw", "sw"] },
    { id: "niassa", name: "Niassa", langs: ["yao", "ny", "vmw"] },
    { id: "outro", name: "Fora de Moçambique", langs: ["en", "sw"] }
  ];

  const srcUrl = (s) => (s.e ? BIBLES_URL + s.e + ".json" : BEBLIA_URL + s.b + ".xml");
  const available = (id) => !!(LANGS[id] && (id === "pt" || (LANGS[id].src && LANGS[id].src.length)));

  window.LANGS = LANGS;
  window.REGIONS = REGIONS;
  window.LangData = { srcUrl, available };
})();
