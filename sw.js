// Generated list. Run node tools/release.mjs after editing.
const BUILD = '57bf905b4b6470e5';
const FILES = [
  "activities/count.js",
  "activities/frog.js",
  "activities/letters.js",
  "activities/numbers.css",
  "activities/numbers.js",
  "activities/odd.js",
  "activities/pop.js",
  "activities/rounds.css",
  "activities/shop.js",
  "activities/stars.js",
  "activities/twins.js",
  "activities/vocabulary.js",
  "activities/words.js",
  "arcade/arcade.css",
  "arcade/arcade.js",
  "arcade/basket.svg",
  "arcade/blue.svg",
  "arcade/bunny.svg",
  "arcade/grass.svg",
  "arcade/log.svg",
  "arcade/paint.js",
  "arcade/red.svg",
  "arcade/yellow.svg",
  "assets/Fredoka.ttf",
  "assets/icon-180.png",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "discover/car.svg",
  "discover/paint.svg",
  "discover/penguin.svg",
  "discover/play.css",
  "discover/play.js",
  "discover/rocket.svg",
  "discover/shapes.js",
  "discover/tiger.svg",
  "discover/train.svg",
  "discover/whale.svg",
  "index.html",
  "manifest.webmanifest",
  "memory/bee.svg",
  "memory/bunny.svg",
  "memory/cloud.svg",
  "memory/fox.svg",
  "memory/game.css",
  "memory/game.js",
  "memory/hills.svg",
  "memory/pattern.svg",
  "memory/star.svg",
  "memory/sun.svg",
  "memory/title.svg",
  "play/catch.svg",
  "play/colours.svg",
  "play/common.js",
  "play/count.svg",
  "play/draw.svg",
  "play/drive.svg",
  "play/faces.svg",
  "play/frog.svg",
  "play/games.css",
  "play/games.js",
  "play/home.svg",
  "play/hop.svg",
  "play/hub.css",
  "play/letters.svg",
  "play/maze.svg",
  "play/menu.js",
  "play/odd.svg",
  "play/offline.js",
  "play/patterns.svg",
  "play/pop.svg",
  "play/puzzle.svg",
  "play/rewards.css",
  "play/rewards.js",
  "play/shapes.svg",
  "play/shop.svg",
  "play/stars.svg",
  "play/twins.svg",
  "play/words.svg",
  "playroom/room.css",
  "playroom/room.js",
  "playroom/xylophone.svg"
];

// Worker implementation
const ROOT = new URL(self.registration.scope);
const PREFIX = '4fun:' + ROOT.pathname + ':';
const CACHE = PREFIX + BUILD;
const paths = new Set(FILES);
const urlFor = file => new URL(file,ROOT).href;
let installing;

function saveAll() {
  // A failed download must not replace the last working collection.
  if (!installing) installing = (async () => {
    const cache = await caches.open(CACHE);
    const requests = FILES.map(file => new Request(urlFor(file) + '?build=' + BUILD,
      {cache:'reload', credentials:'same-origin'}));
    await cache.addAll(requests);
  })().finally(() => { installing = null; });
  return installing;
}

self.addEventListener('install', event => {
  event.waitUntil(saveAll().then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    }
  })());
});

function lookup(cache,file) {
  return cache.match(urlFor(file) + '?build=' + BUILD, {ignoreVary:true});
}

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  const file = url.pathname.slice(ROOT.pathname.length) || 'index.html';
  if (!paths.has(file)) return;
  event.respondWith((async () => {
    const saved = await caches.open(CACHE).then(cache => lookup(cache,file)).catch(() => null);
    if (req.headers.has('X-4fun-offline-test')) {
      if (!saved) return Response.error();
      return new Response(saved.body, {headers:{
        'Content-Type':saved.headers.get('Content-Type') || 'application/octet-stream',
        'X-4fun-Cached':BUILD
      }});
    }
    if (saved) return saved;
    return fetch(req);
  })());
});

async function inventory() {
  const cache = await caches.open(CACHE);
  const results = await Promise.all(FILES.map(async file => (await lookup(cache,file))?.ok));
  return results.every(Boolean);
}

self.addEventListener('message', event => {
  const port = event.ports[0];
  if (!port || !['check','repair','inventory'].includes(event.data)) return;
  event.waitUntil((async () => {
    try {
      if (event.data === 'repair' && !(await inventory())) await saveAll();
      port.postMessage({ ready:await inventory(), build:BUILD,
        files:event.data === 'inventory' ? FILES : undefined });
    } catch { port.postMessage({ready:false}); }
  })());
});
