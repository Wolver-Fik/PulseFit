// Guarda la app en el dispositivo para que abra sin conexión.
// Si cambiás algún archivo, subí la versión nueva y cambiá el número de CACHE_NAME para que se actualice.
/* Etapa 1: sube la version con cada cambio. activate solo purga CacheStorage:
   nunca elimina IndexedDB (pulsefit_db) ni localStorage. */
var CACHE_NAME = 'pulsefit-v45';
var SHELL = [
  './',
  './index.html',
  './css/styles.css',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/i18n/es.js',
  './js/i18n/en.js',
  './js/i18n/pt.js',
  './js/i18n/fr.js',
  './js/i18n/it.js',
  './js/i18n/de.js',
  './js/i18n/ru.js',
  './js/i18n/ja.js',
  './js/storage.js',
  './js/charts.js',
  './js/ios-install.js',
  './js/app.js'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (c) { return c.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys.filter(function (k) { return k.indexOf('pulsefit-') === 0 && k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
        );
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  var url = new URL(req.url);

  // Network-First para peticiones de navegación y archivos HTML
  var isHtmlOrNav = req.mode === 'navigate' ||
                    req.destination === 'document' ||
                    (req.headers.get('accept') && req.headers.get('accept').indexOf('text/html') !== -1) ||
                    url.pathname.endsWith('.html') ||
                    url.pathname === '/' ||
                    url.pathname.endsWith('/');

  if (isHtmlOrNav) {
    e.respondWith(
      fetch(req)
        .then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
          }
          return res;
        })
        .catch(function () {
          return caches.match(req).then(function (hit) {
            if (hit) return hit;
            return caches.match('./index.html').then(function (fallback) {
              return fallback || caches.match('./');
            });
          });
        })
    );
    return;
  }

  // Cache-First para los iconos
  var isIcon = url.pathname.indexOf('icon') !== -1 ||
               url.pathname.endsWith('.ico') ||
               url.pathname.endsWith('.png') ||
               req.destination === 'image';

  if (isIcon) {
    e.respondWith(
      caches.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
          }
          return res;
        });
      })
    );
    return;
  }

  // Resto de recursos de la app (ej: manifest.webmanifest)
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req)
        .then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
          }
          return res;
        })
        .catch(function () { return hit; });
      return hit || net;
    })
  );
});

// Al tocar la notificación del temporizador, abre o enfoca PulseFit.
self.addEventListener('notificationclick', function (e) {
  e.notification.close();

  var targetUrl = './';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      for (var i = 0; i < clientList.length; i++) {
        var client = clientList[i];
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

