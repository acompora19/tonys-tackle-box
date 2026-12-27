// Tony's Tackle Box service worker: keeps the whole app and every photo on the phone so it opens with no signal.
// Everything is served from the saved copy first, so a new release only shows up when VERSION changes. Bump it on every release
// (and the matching VERSION in index.html). Every new file, photos included, must be added to SHELL (tests/core.test.mjs checks).
const VERSION = "ttb-v10";
const SHELL = [
  "./", "index.html", "tackle-core.js", "weather-core.js", "photos.js", "lure-art.js", "manifest.json", "icon-64.png", "icon-180.png", "icon-512.png",
  "fonts/courier-prime-latin-400-normal.woff2", "fonts/courier-prime-latin-700-normal.woff2", "fonts/im-fell-english-latin-400-italic.woff2",
  "fonts/im-fell-english-latin-400-normal.woff2", "fonts/work-sans-latin-400-normal.woff2", "fonts/work-sans-latin-600-normal.woff2",
  "boxes/bagleaders.jpg", "boxes/bagrigs.jpg", "boxes/bagswivels.jpg", "boxes/biga.jpg", "boxes/bigb.jpg", "boxes/p1-lid.jpg", "boxes/p1.jpg",
  "boxes/p2-lid.jpg", "boxes/p2.jpg", "boxes/w1-lid.jpg", "boxes/w1.jpg", "boxes/w2-lid.jpg", "boxes/w2.jpg", "thumbs/banana.jpg",
  "thumbs/big-silver-buck.jpg", "thumbs/big-willow.jpg", "thumbs/bw-spoon.jpg", "thumbs/curly-tails.jpg", "thumbs/diamond-big.jpg",
  "thumbs/diamond-m.jpg", "thumbs/flicker.jpg", "thumbs/floatrig.jpg", "thumbs/ft-spoon.jpg", "thumbs/glider.jpg", "thumbs/hair-spoons.jpg",
  "thumbs/harness.jpg", "thumbs/hooks.jpg", "thumbs/jigs.jpg", "thumbs/leaders.jpg", "thumbs/leaders12.jpg", "thumbs/magnum.jpg",
  "thumbs/mepps-ft.jpg", "thumbs/mepps-gold.jpg", "thumbs/mepps-silver.jpg", "thumbs/minnow-bright.jpg", "thumbs/minnow-nat.jpg",
  "thumbs/minnow-redhead.jpg", "thumbs/muskykiller.jpg", "thumbs/orange-sb.jpg", "thumbs/orange-spoon.jpg", "thumbs/other-cranks.jpg",
  "thumbs/paddle-tails.jpg", "thumbs/perch-crank.jpg", "thumbs/perch-minnow.jpg", "thumbs/pink-joint.jpg", "thumbs/quickdeath.jpg",
  "thumbs/rattle.jpg", "thumbs/red-sb.jpg", "thumbs/redhead-crank.jpg", "thumbs/rw-spoon.jpg", "thumbs/rw5.jpg", "thumbs/shadspin.jpg",
  "thumbs/silver-spoons.jpg", "thumbs/snapweights.jpg", "thumbs/splitshot.jpg", "thumbs/squeaky.jpg", "thumbs/squirrel.jpg", "thumbs/swimshad.jpg",
  "thumbs/swivels.jpg", "thumbs/tandem.jpg", "thumbs/topwater.jpg", "thumbs/trout-spoon.jpg", "thumbs/wc-sb.jpg", "thumbs/weedless.jpg",
  "thumbs/white-shads.jpg", "thumbs/wirerig.jpg", "thumbs/yellow-grubs.jpg",
];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
// Only clear out older copies of this app. The other apps on acompora19.github.io share the same storage, so leave theirs alone.
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("ttb-") && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith(new URL("./", location).pathname)) return;
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(e.request).then((r) => {
    if (r.ok) c.put(e.request, r.clone());
    return r;
  }).catch(() => (e.request.mode === "navigate" ? c.match("index.html", { ignoreVary: true }).then((r) => r || Response.error()) : Response.error())))));
});
// The page asks "is everything saved?" on each open. Anything missing (say another app cleared the shared storage) is fetched again.
self.addEventListener("message", (e) => {
  if (!e.data || e.data.type !== "ensure") return;
  e.waitUntil((async () => {
    const c = await caches.open(VERSION); let missing = 0, fixed = 0;
    for (const u of SHELL) {
      if (await c.match(u, { ignoreSearch: true, ignoreVary: true })) continue;
      missing++;
      try { const r = await fetch(new Request(u, { cache: "reload" })); if (r.ok) { await c.put(u, r); fixed++; } } catch {}
    }
    const port = e.ports && e.ports[0];
    if (port) port.postMessage({ ready: missing === fixed, total: SHELL.length, repaired: fixed });
  })());
});
