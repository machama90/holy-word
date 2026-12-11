// Service worker do Holy Word: funciona offline e mostra as mensagens diárias em segundo plano (quando o navegador permite).
const VERSION = "holyword-v13";
const BIBLE_CACHE = "holyword-bibles";
const SHELL = [
  "./", "index.html", "styles.css", "manifest.webmanifest",
  "js/books.js", "js/holidays.js", "js/content.js", "js/content.en.js", "js/stories.js", "js/stories.en.js", "js/world.js", "js/canticles.js", "js/app.js",
  "js/i18n/fr.js", "js/i18n/fr.content.js", "js/i18n/fr.stories.js", "js/i18n/es.js", "js/i18n/es.content.js", "js/i18n/es.stories.js",
  "js/i18n/sw.js", "js/i18n/sw.content.js", "js/i18n/sw.stories.js", "js/i18n/ar.js", "js/i18n/ar.content.js", "js/i18n/ar.stories.js",
  "js/i18n/ru.js", "js/i18n/ru.content.js", "js/i18n/ru.stories.js", "js/i18n/zh.js", "js/i18n/zh.content.js", "js/i18n/zh.stories.js",
  "js/i18n/ts.js", "js/i18n/ts.content.js", "js/i18n/ts.stories.js", "js/i18n/zu.js", "js/i18n/zu.content.js", "js/i18n/zu.stories.js",
  "js/i18n/de.js", "js/i18n/de.content.js", "js/i18n/de.stories.js", "js/i18n/id.js", "js/i18n/id.content.js", "js/i18n/id.stories.js",
  "js/i18n/tr.js", "js/i18n/tr.content.js", "js/i18n/tr.stories.js",
  "js/i18n/hi.js", "js/i18n/hi.content.js", "js/i18n/hi.stories.js",
  "js/i18n/ja.js", "js/i18n/ja.content.js", "js/i18n/ja.stories.js",
  "js/i18n/ko.js", "js/i18n/ko.content.js", "js/i18n/ko.stories.js",
  "js/i18n/sn.js", "js/i18n/sn.content.js", "js/i18n/sn.stories.js",
  "js/i18n/ny.js", "js/i18n/ny.content.js", "js/i18n/ny.stories.js",
  "js/i18n/yo.js", "js/i18n/yo.content.js", "js/i18n/yo.stories.js",
  "js/i18n/ha.js", "js/i18n/ha.content.js", "js/i18n/ha.stories.js",
  "js/i18n/am.js", "js/i18n/am.content.js", "js/i18n/am.stories.js",
  "js/i18n/vmw.js", "js/i18n/vmw.content.js", "js/i18n/vmw.stories.js",
  "data/bible-en.json",
  "icons/icon-192.png", "icons/icon-512.png", "icons/badge-96.png", "icons/favicon-64.png", "icons/apple-touch-icon.png"
];
const STATE_CACHE = "life-state";
const stateUrl = () => new URL("./__schedule", self.registration.scope).href;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION && k !== STATE_CACHE && k !== BIBLE_CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cached = await caches.match(req, { ignoreSearch: true });
    const network = fetch(req).then(async (res) => {
      if (res && res.ok) (await caches.open(VERSION)).put(req, res.clone());
      return res;
    }).catch(() => null);
    if (cached) { e.waitUntil(network); return cached; }
    const res = await network;
    return res || (await caches.match("index.html")) || Response.error();
  })());
});

async function showDue() {
  const cache = await caches.open(STATE_CACHE);
  const res = await cache.match(stateUrl());
  if (!res) return;
  const state = await res.json();
  const now = Date.now();
  state.shown = state.shown || [];
  let changed = false;
  for (const it of state.items || []) {
    if (it.at <= now && it.at > now - 3 * 3600 * 1000 && !state.shown.includes(it.id)) {
      await self.registration.showNotification(it.title, {
        body: it.largeBody || it.body,
        icon: "icons/icon-192.png",
        badge: "icons/badge-96.png",
        tag: "life-" + it.id,
        data: { url: "./#/hoje" }
      });
      state.shown.push(it.id);
      changed = true;
    }
  }
  if (changed) await cache.put(stateUrl(), new Response(JSON.stringify(state), { headers: { "Content-Type": "application/json" } }));
}

self.addEventListener("periodicsync", (e) => {
  if (e.tag === "life-daily") e.waitUntil(showDue());
});

self.addEventListener("message", (e) => {
  if (e.data === "check-due") e.waitUntil(showDue());
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./#/hoje", self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) {
      if ("focus" in c) { await c.focus(); if ("navigate" in c) c.navigate(url).catch(() => {}); return; }
    }
    await self.clients.openWindow(url);
  })());
});
