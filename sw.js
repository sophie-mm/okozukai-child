/* お小遣いアプリ[子供側] service worker（GitHub Pages 配布版用）
   zip ではこのファイルをリポジトリ直下に sw.js として置き、
   index.html の登録コード（コメント参照）を有効化する。
   ページ本体はネットワーク優先（取れたら最新、ダメならキャッシュ）。 */
"use strict";
var CACHE = "okozukai-child-cache-v1";
var PRECACHE = [
  "./", "./index.html", "./assets/manifest.webmanifest",
  "./assets/coin.webp", "./assets/apple-touch-icon.png",
  "./assets/favicon.png", "./assets/icon-192.png",
  "./assets/icon-512.png", "./assets/icon-maskable-512.png"
];
self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  var isPage = req.mode === "navigate" || url.pathname.endsWith("/") ||
    url.pathname.endsWith("/index.html") || url.pathname.endsWith(".webmanifest");
  if (isPage) {
    event.respondWith(fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match("./index.html");
      });
    }));
    return;
  }
  event.respondWith(caches.match(req).then(function (hit) {
    var network = fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () { return hit; });
    return hit || network;
  }));
});
