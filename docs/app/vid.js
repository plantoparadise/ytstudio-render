// Videos kept on the phone, in 256 KB pieces: a cut download continues where it stopped, and playing and saving share the same pieces.
const VC = "hussly-video", CH = 1 << 18, flying = {};
const vkey = (id, src, size) => id + "~" + ((/\/([0-9a-f]{8})[0-9a-f]{32}\//.exec(src || "") || [])[1] || size); // a video that was made again gets a new name: never play the old copy
const vid = x => vkey(x.jid, x.preview, x.size);
let hold = async () => { }; // the page pauses saving while something else is playing
const pieces = size => Math.ceil(size / CH), key = (id, n) => new Request(`./__v/${id}/${n}`);
async function piece(id, src, size, n) {
  const c = await caches.open(VC), hit = await c.match(key(id, n)); if (hit) return hit.arrayBuffer();
  const k = id + n; if (flying[k]) return (await flying[k]).slice(0);
  flying[k] = (async () => {
    const a = n * CH, b = Math.min(size, a + CH) - 1, r = await fetch(src, { headers: { Range: `bytes=${a}-${b}` } });
    if (r.status !== 206) { if (r.body) r.body.cancel(); throw Error("no ranges"); }
    const buf = await r.arrayBuffer(); if (buf.byteLength !== b - a + 1) throw Error("cut");
    try { await c.put(key(id, n), new Response(buf)); } catch (e) { } // phone full: still plays
    return buf;
  })();
  try { return (await flying[k]).slice(0); } finally { delete flying[k]; }
}
async function have(id, size) { // set of pieces already on the phone
  const c = await caches.open(VC), s = new Set(); for (const r of await c.keys()) { const m = r.url.match(/__v\/([^/]+)\/(\d+)$/); if (m && m[1] === id) s.add(+m[2]); } return s;
}
async function saveVideo(x, step = () => { }) {
  const N = pieces(x.size), got = await have(vid(x)); step(got.size / N);
  try { for (let n = 0; n < N; n++) if (!got.has(n)) { await hold(x); await piece(vid(x), x.preview, x.size, n); got.add(n); step(got.size / N); } }
  catch (e) { // older phones refuse partial downloads: take it in one go
    if (e.message !== "no ranges" && !(e instanceof TypeError) || got.size) throw e;
    const r = await fetch(x.preview); if (!r.ok) throw e; const rd = r.body.getReader(), c = await caches.open(VC); let q = new Uint8Array(0), n = 0;
    for (;;) { const { done, value } = await rd.read(); if (value) { const t = new Uint8Array(q.length + value.length); t.set(q); t.set(value, q.length); q = t; }
      while (q.length >= CH || (done && q.length)) { await c.put(key(vid(x), n++), new Response(q.slice(0, CH))); q = q.slice(CH); step(n / N); } if (done) break; }
  }
}
async function savedBlob(x) { // the whole video if it is on the phone, else null
  const N = pieces(x.size), c = await caches.open(VC), out = []; for (let n = 0; n < N; n++) { const r = await c.match(key(vid(x), n)); if (!r) return null; out.push(await r.blob()); } return new Blob(out, { type: "video/mp4" });
}
async function forget(keep) { const c = await caches.open(VC); for (const r of await c.keys()) { const m = r.url.match(/__v\/([^/]+)\//); if (m && !keep.has(m[1])) await c.delete(r); } }
const DAY = 864e5, wanted = items => items.filter(x => x.preview && x.size && x.status !== "test" && (x.status === "ready" || Date.now() - new Date(x.postedAt || x.postAt || 0) < 2 * DAY));
