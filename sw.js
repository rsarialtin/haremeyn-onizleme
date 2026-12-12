// Haremeyn Rehberi — çevrimdışı önbellek (service worker).
// Harem'de şebeke sık kopar: uygulama bir kez açıldıktan sonra internetsiz de çalışsın.
// __SURUM__ ve ["./", "index.html", "sqlite3.wasm", "harita.js", "manifest.json", "favicon.png", "flutter_bootstrap.js", "main.dart.js", "assets/AssetManifest.bin.json", "assets/FontManifest.json", "assets/assets/content/icerik.sqlite", "assets/assets/map/medine.pmtiles", "assets/assets/map/styles/style-light-ar.json", "assets/assets/map/styles/style-dark-tr.json", "assets/assets/map/styles/style-light-tr.json", "assets/assets/map/styles/style-dark-en.json", "assets/assets/map/styles/style-dark-ar.json", "assets/assets/map/styles/style-light-en.json", "assets/assets/map/fonts/NotoSans-Medium/64768-65023.pbf", "assets/assets/map/fonts/NotoSans-Medium/256-511.pbf", "assets/assets/map/fonts/NotoSans-Medium/64256-64511.pbf", "assets/assets/map/fonts/NotoSans-Medium/2048-2303.pbf", "assets/assets/map/fonts/NotoSans-Medium/65024-65279.pbf", "assets/assets/map/fonts/NotoSans-Medium/1792-2047.pbf", "assets/assets/map/fonts/NotoSans-Medium/64512-64767.pbf", "assets/assets/map/fonts/NotoSans-Medium/8192-8447.pbf", "assets/assets/map/fonts/NotoSans-Medium/1536-1791.pbf", "assets/assets/map/fonts/NotoSans-Medium/0-255.pbf", "assets/assets/map/fonts/NotoSans-Italic/64768-65023.pbf", "assets/assets/map/fonts/NotoSans-Italic/256-511.pbf", "assets/assets/map/fonts/NotoSans-Italic/64256-64511.pbf", "assets/assets/map/fonts/NotoSans-Italic/2048-2303.pbf", "assets/assets/map/fonts/NotoSans-Italic/65024-65279.pbf", "assets/assets/map/fonts/NotoSans-Italic/1792-2047.pbf", "assets/assets/map/fonts/NotoSans-Italic/64512-64767.pbf", "assets/assets/map/fonts/NotoSans-Italic/8192-8447.pbf", "assets/assets/map/fonts/NotoSans-Italic/1536-1791.pbf", "assets/assets/map/fonts/NotoSans-Italic/0-255.pbf", "assets/assets/map/fonts/NotoSans-Regular/64768-65023.pbf", "assets/assets/map/fonts/NotoSans-Regular/256-511.pbf", "assets/assets/map/fonts/NotoSans-Regular/64256-64511.pbf", "assets/assets/map/fonts/NotoSans-Regular/2048-2303.pbf", "assets/assets/map/fonts/NotoSans-Regular/65024-65279.pbf", "assets/assets/map/fonts/NotoSans-Regular/1792-2047.pbf", "assets/assets/map/fonts/NotoSans-Regular/64512-64767.pbf", "assets/assets/map/fonts/NotoSans-Regular/8192-8447.pbf", "assets/assets/map/fonts/NotoSans-Regular/1536-1791.pbf", "assets/assets/map/fonts/NotoSans-Regular/0-255.pbf", "assets/assets/map/sprites/light.json", "assets/assets/map/sprites/dark.png", "assets/assets/map/sprites/dark.json", "assets/assets/map/sprites/light@2x.json", "assets/assets/map/sprites/dark@2x.json", "assets/assets/map/sprites/light.png", "assets/assets/map/sprites/dark@2x.png", "assets/assets/map/sprites/light@2x.png", "assets/assets/fonts/AtkinsonHyperlegibleNext.ttf", "assets/assets/fonts/NotoNaskhArabic.ttf", "assets/assets/fonts/AmiriQuran.ttf", "assets/assets/fonts/Literata.ttf", "assets/fonts/MaterialIcons-Regular.otf", "assets/fonts/fallback/Roboto-Regular.ttf", "assets/shaders/stretch_effect.frag", "assets/shaders/ink_sparkle.frag", "maplibre/mapbox-gl-rtl-text.js", "maplibre/maplibre-gl.mjs", "maplibre/maplibre-gl.css", "maplibre/maplibre-gl-worker.mjs", "maplibre/pmtiles.js", "maplibre/maplibre-gl-shared.mjs", "assets/packages/wakelock_plus/assets/no_sleep.js", "assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js", "assets/packages/material_ui/shaders/ink_sparkle.frag"] derleme sonrası tool/web/sw_hazirla.py ile doldurulur.
const SURUM = '79a66b5e14da';
const ONBELLEK = 'haremeyn-' + SURUM;
// Kurulumda hemen indirilenler: ilk ekranda yüklenmeyen ama internetsiz gerekenler
// (içerik paketi, sqlite motoru, harita kütüphanesi, harita dosyası, yazı tipleri).
const ONCEDEN = ["./", "index.html", "sqlite3.wasm", "harita.js", "manifest.json", "favicon.png", "flutter_bootstrap.js", "main.dart.js", "assets/AssetManifest.bin.json", "assets/FontManifest.json", "assets/assets/content/icerik.sqlite", "assets/assets/map/medine.pmtiles", "assets/assets/map/styles/style-light-ar.json", "assets/assets/map/styles/style-dark-tr.json", "assets/assets/map/styles/style-light-tr.json", "assets/assets/map/styles/style-dark-en.json", "assets/assets/map/styles/style-dark-ar.json", "assets/assets/map/styles/style-light-en.json", "assets/assets/map/fonts/NotoSans-Medium/64768-65023.pbf", "assets/assets/map/fonts/NotoSans-Medium/256-511.pbf", "assets/assets/map/fonts/NotoSans-Medium/64256-64511.pbf", "assets/assets/map/fonts/NotoSans-Medium/2048-2303.pbf", "assets/assets/map/fonts/NotoSans-Medium/65024-65279.pbf", "assets/assets/map/fonts/NotoSans-Medium/1792-2047.pbf", "assets/assets/map/fonts/NotoSans-Medium/64512-64767.pbf", "assets/assets/map/fonts/NotoSans-Medium/8192-8447.pbf", "assets/assets/map/fonts/NotoSans-Medium/1536-1791.pbf", "assets/assets/map/fonts/NotoSans-Medium/0-255.pbf", "assets/assets/map/fonts/NotoSans-Italic/64768-65023.pbf", "assets/assets/map/fonts/NotoSans-Italic/256-511.pbf", "assets/assets/map/fonts/NotoSans-Italic/64256-64511.pbf", "assets/assets/map/fonts/NotoSans-Italic/2048-2303.pbf", "assets/assets/map/fonts/NotoSans-Italic/65024-65279.pbf", "assets/assets/map/fonts/NotoSans-Italic/1792-2047.pbf", "assets/assets/map/fonts/NotoSans-Italic/64512-64767.pbf", "assets/assets/map/fonts/NotoSans-Italic/8192-8447.pbf", "assets/assets/map/fonts/NotoSans-Italic/1536-1791.pbf", "assets/assets/map/fonts/NotoSans-Italic/0-255.pbf", "assets/assets/map/fonts/NotoSans-Regular/64768-65023.pbf", "assets/assets/map/fonts/NotoSans-Regular/256-511.pbf", "assets/assets/map/fonts/NotoSans-Regular/64256-64511.pbf", "assets/assets/map/fonts/NotoSans-Regular/2048-2303.pbf", "assets/assets/map/fonts/NotoSans-Regular/65024-65279.pbf", "assets/assets/map/fonts/NotoSans-Regular/1792-2047.pbf", "assets/assets/map/fonts/NotoSans-Regular/64512-64767.pbf", "assets/assets/map/fonts/NotoSans-Regular/8192-8447.pbf", "assets/assets/map/fonts/NotoSans-Regular/1536-1791.pbf", "assets/assets/map/fonts/NotoSans-Regular/0-255.pbf", "assets/assets/map/sprites/light.json", "assets/assets/map/sprites/dark.png", "assets/assets/map/sprites/dark.json", "assets/assets/map/sprites/light@2x.json", "assets/assets/map/sprites/dark@2x.json", "assets/assets/map/sprites/light.png", "assets/assets/map/sprites/dark@2x.png", "assets/assets/map/sprites/light@2x.png", "assets/assets/fonts/AtkinsonHyperlegibleNext.ttf", "assets/assets/fonts/NotoNaskhArabic.ttf", "assets/assets/fonts/AmiriQuran.ttf", "assets/assets/fonts/Literata.ttf", "assets/fonts/MaterialIcons-Regular.otf", "assets/fonts/fallback/Roboto-Regular.ttf", "assets/shaders/stretch_effect.frag", "assets/shaders/ink_sparkle.frag", "maplibre/mapbox-gl-rtl-text.js", "maplibre/maplibre-gl.mjs", "maplibre/maplibre-gl.css", "maplibre/maplibre-gl-worker.mjs", "maplibre/pmtiles.js", "maplibre/maplibre-gl-shared.mjs", "assets/packages/wakelock_plus/assets/no_sleep.js", "assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js", "assets/packages/material_ui/shaders/ink_sparkle.frag"];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(ONBELLEK).then((c) => c.addAll(ONCEDEN.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('haremeyn-') && k !== ONBELLEK).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// İlk açılış service worker kurulmadan olur; o sırada indirilen dosyaları
// (tarayıcıya göre değişen çizim motoru dahil) sayfa buraya bildirir, saklanır.
self.addEventListener('message', (e) => {
  const d = e.data;
  if (!d || d.tur !== 'sakla' || !Array.isArray(d.adresler)) return;
  e.waitUntil(caches.open(ONBELLEK).then((c) => Promise.all(d.adresler.map(async (u) => {
    const a = new URL(u, self.location.href);
    if (a.origin !== self.location.origin) return;
    const k = new Request(a.href.split('#')[0].split('?')[0]);
    if (await c.match(k)) return;
    try { const y = await fetch(k); if (y.ok && y.status === 200) await c.put(k, y); } catch (_) {}
  }))));
});

// Range isteği (harita PMTiles dosyası parça parça okunur): önbellekteki tam
// dosyadan istenen dilimi kes.
async function dilim(istek, yanit) {
  const m = /bytes=(\d+)-(\d*)/.exec(istek.headers.get('range') || '');
  if (!m) return yanit;
  const govde = await yanit.arrayBuffer();
  const bas = Number(m[1]);
  const son = m[2] ? Math.min(Number(m[2]), govde.byteLength - 1) : govde.byteLength - 1;
  return new Response(govde.slice(bas, son + 1), {
    status: 206,
    headers: {
      'Content-Type': yanit.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': `bytes ${bas}-${son}/${govde.byteLength}`,
      'Content-Length': String(son - bas + 1),
    },
  });
}

self.addEventListener('fetch', (e) => {
  const istek = e.request;
  const url = new URL(istek.url);
  if (istek.method !== 'GET' || url.origin !== self.location.origin) return; // ör. editör paneline giden öneriler
  e.respondWith((async () => {
    const c = await caches.open(ONBELLEK);
    // Sayfa açılışı: önce ağ (yeni sürüm gelsin), olmazsa önbellekteki index.html.
    if (istek.mode === 'navigate') {
      try {
        const y = await fetch(istek);
        c.put('./', y.clone());
        return y;
      } catch (_) {
        return (await c.match('./')) || (await c.match('index.html')) || Response.error();
      }
    }
    const anahtar = new Request(url.href.split('#')[0]);
    const var_ = await c.match(anahtar, { ignoreSearch: true });
    if (var_) return istek.headers.has('range') ? dilim(istek, var_) : var_;
    try {
      // Range isteği ilk kez geliyorsa tam dosyayı al, sakla, dilimi ver.
      const y = await fetch(istek.headers.has('range') ? anahtar : istek);
      if (y.ok && y.status === 200) {
        await c.put(anahtar, y.clone());
        return istek.headers.has('range') ? dilim(istek, y) : y;
      }
      return y;
    } catch (err) {
      return Response.error();
    }
  })());
});
