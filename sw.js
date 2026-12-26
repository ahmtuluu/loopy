// SURUM ve DOSYALAR satırlarını "node araclar/surum.mjs" yazar, elle değiştirme.
const SURUM = '0.3.0-cfb44f23d3';
const DOSYALAR = ["./","js/durum.js","js/ekran/ayarlar.js","js/ekran/baslangic.js","js/ekran/bugun.js","js/ekran/coz.js","js/ekran/defterler.js","js/ekran/deneme.js","js/ekran/dersler.js","js/ekran/ekle.js","js/ekran/form.js","js/ekran/havuz.js","js/ekran/kirpma.js","js/ekran/kurulum.js","js/ekran/nasil.js","js/ekran/ortak.js","js/ekran/profil.js","js/ekran/soru.js","js/ekran/tahta.js","js/ekran/yardim.js","js/kimlik.js","js/mantik/cizim.js","js/mantik/crc.js","js/mantik/deneme.js","js/mantik/istatistik.js","js/mantik/kurulum-kodu.js","js/mantik/mufredat.js","js/mantik/secim.js","js/mantik/tarih.js","js/mantik/tekrar.js","js/mantik/yapay-zeka.js","js/mantik/yedek.js","js/servis/cozum-saglayici.js","js/servis/foto.js","js/servis/gemini.js","js/servis/kurulum.js","js/servis/yz-kur.js","js/setler.js","js/tema.js","js/uygulama.js","js/veri/depo.js","js/video-bilgisi.js","manifest.webmanifest","simge/simge-192.png","simge/simge-512.png","simge/simge-maske-512.png","simge/simge-maske.svg","simge/simge.svg","stil.css"];
const ON_EK = 'soru-havuzu-';
const DEPO = ON_EK + SURUM;

self.addEventListener('install', (o) => {
  o.waitUntil(caches.open(DEPO).then((d) => d.addAll(DOSYALAR.map((x) => new Request(x, { cache: 'reload' })))));
});
self.addEventListener('activate', (o) => {
  o.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith(ON_EK) && x !== DEPO).map((x) => caches.delete(x)))));
});
self.addEventListener('message', (o) => { if (o.data === 'gec') self.skipWaiting(); });
self.addEventListener('fetch', (o) => {
  const url = new URL(o.request.url);
  if (o.request.method !== 'GET' || url.origin !== location.origin) return;
  // Video önbelleğe girmez, parça parça (Range) istenir: tarayıcı doğrudan ağdan alsın.
  if (o.request.headers.has('range') || url.href.startsWith(new URL('video/', registration.scope).href)) return;
  const istek = o.request.mode === 'navigate' ? './' : o.request;
  o.respondWith(caches.open(DEPO).then((d) => d.match(istek, { ignoreSearch: true })).then((c) => c ?? fetch(o.request)));
});
