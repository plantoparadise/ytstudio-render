importScripts("vid.js");
const C = "hussly-v7", SHELL = ["./", "index.html", "vid.js", "manifest.webmanifest", "logo-96.png", "icon-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== VC).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// play while it downloads: v/<id>.mp4?size=..&src=.. is put together from saved pieces and the network
async function stream(req, u) {
  const size = +u.searchParams.get("size"), src = u.searchParams.get("src"), id = vkey(u.pathname.split("/").pop().replace(".mp4", ""), src, size);
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get("range") || ""), a = m ? +m[1] : 0, b = m && m[2] ? Math.min(+m[2], size - 1) : size - 1; let at = a;
  if (a >= size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  const body = new ReadableStream({ async pull(c) { try { const n = Math.floor(at / CH), buf = await piece(id, src, size, n), from = at - n * CH, part = new Uint8Array(buf, from, Math.min(buf.byteLength - from, b - at + 1));
    c.enqueue(part); at += part.length; if (at > b) c.close(); } catch (e) { c.error(e); } } }, { highWaterMark: 0 });
  return new Response(body, { status: m ? 206 : 200, headers: { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Length": b - a + 1, ...(m ? { "Content-Range": `bytes ${a}-${b}/${size}` } : {}) } });
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (/\/v\/[^/]+\.mp4$/.test(u.pathname)) return e.respondWith(stream(e.request, u));
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(u.pathname, cp)); } return r; })
    .catch(() => caches.match(u.pathname).then(r => r || caches.match("./"))));
});
// installed on Android: new videos are fetched even while the app is closed
self.addEventListener("periodicsync", e => { if (e.tag === "videos") e.waitUntil((async () => { const d = await (await fetch("schedule.json", { cache: "no-store" })).json(); for (const x of wanted(d.items)) await saveVideo(x).catch(() => { }); })()); });
