// Haremeyn Rehberi — web haritası kurulumu. MapLibre yüklendikten sonra Dart'tan bir kez çağrılır.
// PMTiles protokolünü (tek dosyadan karo okuma) ve Arapça yazı eklentisini bağlar.
window.hrHaritaHazirla = function () {
  if (window.__hrHaritaHazir) return;
  var protocol = new pmtiles.Protocol();
  maplibregl.addProtocol('pmtiles', protocol.tile);
  try {
    maplibregl.setRTLTextPlugin(new URL('maplibre/mapbox-gl-rtl-text.js', document.baseURI).href, true);
  } catch (e) {
    // Eklenti zaten kuruluysa hata verir; yok sayılır.
  }
  window.__hrHaritaHazir = true;
};
