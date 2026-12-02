// =====================================================================
// SERVICE WORKER — para gumana ang app kahit WALANG INTERNET (PWA)
//   • Sa unang bukas (may internet): ise-save ang LAHAT ng file ng app
//     (nakalista sa offline-files.json) sa device. Pahina, CSS, JS at
//     larawan muna (sabay-sabay, mabilis); ang malalaking tunog/video ay
//     sinusundan sa likod.
//   • Tuwing bubuksan ang app na may internet, kinukumpleto nito ang mga
//     file na kulang pa (kung naputol ang unang pag-save).
//   • Pahina/CSS/JS: network muna (para laging bago), cache kapag offline.
//   • Larawan, tunog, font, video sa site: cache muna (mabilis).
//   • Mga online na video (Cloudinary): kailangan pa rin ng internet.
// Kapag may binago sa app, patakbuhin ang tools/update-offline.bat bago
// i-upload para mapalitan ang VERSION at listahan ng file.
// =====================================================================
const VERSION = "2026-10-07-210952";
const CACHE = `mundo-ng-salita-${VERSION}`;
const NETWORK_FIRST = /\.(html|css|js|json|webmanifest)$/i;
const BIG_MEDIA = /\.(mp3|mp4|m4a|webm|ogg|wav)$/i;   // sinusundan sa likod
const PARALLEL = 6;

async function fileList() {
  const res = await fetch("offline-files.json", { cache: "no-store" });
  if (!res.ok) throw new Error("walang listahan");
  return res.json();
}

// Sabay-sabay na pag-save (PARALLEL nang isang beses); nilalaktawan ang
// naka-save na. Kung may lumang bersiyon, doon muna kinukuha ang mga
// larawan/tunog na hindi nagbabago para hindi na i-download ulit.
async function saveFiles(cache, files) {
  const missing = [];
  for (const f of files) if (!(await cache.match(f))) missing.push(f);
  let i = 0;
  const worker = async () => {
    while (i < missing.length) {
      const f = missing[i++];
      try {
        if (!NETWORK_FIRST.test(f)) {
          const old = await caches.match(f);
          if (old) { await cache.put(f, old); continue; }
        }
        const res = await fetch(f, { cache: "no-cache" });
        if (res.ok) await cache.put(f, res);
      } catch (e) { /* laktawan; susubukan ulit sa susunod na bukas */ }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
}

let filling = null;
function fillMissing() {
  if (!filling) {
    filling = (async () => {
      const cache = await caches.open(CACHE);
      await saveFiles(cache, await fileList());
    })().catch(() => {}).finally(() => { filling = null; });
  }
  return filling;
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const files = await fileList();          // walang internet → hindi itutuloy; luma ang gagamitin
    const cache = await caches.open(CACHE);
    await saveFiles(cache, files.filter(f => !BIG_MEDIA.test(f)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("mundo-ng-salita-") && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
  fillMissing();                             // malalaking tunog/video sa likod
});

// Ipinapadala ng js/pwa.js tuwing bubuksan ang app na may internet
self.addEventListener("message", (event) => {
  if (event.data === "fill") event.waitUntil(fillMissing());
});

const NOT_SAVED_PAGE = `<!DOCTYPE html><html lang="fil"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Walang internet</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#1e3a24;color:#fff;font:18px/1.5 system-ui,sans-serif;text-align:center;padding:16px;box-sizing:border-box}
.box{max-width:460px}h1{font-size:26px;margin:0 0 10px}a,button{display:inline-block;margin:14px 6px 0;padding:10px 20px;border-radius:12px;border:0;background:#f5c542;color:#1e3a24;font:700 17px system-ui,sans-serif;text-decoration:none;cursor:pointer}</style>
</head><body><div class="box"><h1>📶 Walang internet</h1>
<p>Hindi pa naka-save sa device ang pahinang ito. Buksan muna ang app habang may internet at maghintay nang mga isang minuto para ma-save ang lahat.</p>
<button onclick="history.back()">⬅ Bumalik</button><button onclick="location.reload()">🔄 Subukan ulit</button></div></body></html>`;

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // online na video at iba pa
  if (req.headers.has("range")) {                            // video: buong file mula sa cache kapag offline
    event.respondWith((async () => {
      try { return await fetch(req); }
      catch (e) { return (await caches.match(req, { ignoreSearch: true })) || Response.error(); }
    })());
    return;
  }
  const path = url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname;

  if (NETWORK_FIRST.test(path) || req.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
        return res;
      } catch (e) {
        const hit = await caches.match(req, { ignoreSearch: true }) || await caches.match(path, { ignoreSearch: true });
        if (hit) return hit;
        if (req.mode === "navigate") return new Response(NOT_SAVED_PAGE, { headers: { "Content-Type": "text/html; charset=utf-8" } });
        return Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && res.status === 200) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
      return res;
    } catch (e) { return Response.error(); }
  })());
});
