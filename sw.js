const CACHE_NAME = 'skillpramaan-v9-netfirst';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './styles/main.css',
  './js/data/challenges.js',
  './js/data/rolesAndRoadmaps.js',
  './js/data/mockTalent.js',
  './js/engine/evaluator.js',
  './js/engine/proctor.js',
  './js/engine/adaptive.js',
  './js/engine/gapPlanner.js',
  './js/crypto/proofEngine.js',
  './js/engine/accountStore.js',
  './js/ui/authModal.js',
  './js/ui/assessView.js',
  './js/ui/roadmapView.js',
  './js/ui/proofView.js',
  './js/ui/recruiterView.js',
  './js/main.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first so fresh deployments & edits load immediately, falling back to cache offline
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
