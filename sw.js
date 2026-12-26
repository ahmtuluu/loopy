// SURUM ve DOSYALAR satırlarını "node araclar/surum.mjs" yazar, elle değiştirme.
const SURUM = '0.5.0-9739e89ed0';
const DOSYALAR = ["./","js/durum.js","js/ekran/ayarlar.js","js/ekran/baslangic.js","js/ekran/benzer.js","js/ekran/bugun.js","js/ekran/coz.js","js/ekran/defterler.js","js/ekran/deneme.js","js/ekran/dersler.js","js/ekran/ekle.js","js/ekran/form.js","js/ekran/havuz.js","js/ekran/inceleme.js","js/ekran/kirpma.js","js/ekran/kurulum.js","js/ekran/nasil.js","js/ekran/orman-cizim.js","js/ekran/orman.js","js/ekran/ortak.js","js/ekran/profil.js","js/ekran/soru.js","js/ekran/tahta.js","js/ekran/yardim.js","js/kimlik.js","js/mantik/cizim.js","js/mantik/crc.js","js/mantik/deneme.js","js/mantik/gelisim.js","js/mantik/hatirlatma.js","js/mantik/inceleme.js","js/mantik/istatistik.js","js/mantik/kurulum-kodu.js","js/mantik/mufredat.js","js/mantik/orman.js","js/mantik/sayac.js","js/mantik/secim.js","js/mantik/tarih.js","js/mantik/tekrar.js","js/mantik/yapay-zeka.js","js/mantik/yedek.js","js/metinler.js","js/servis/cizim-resim.js","js/servis/cozum-saglayici.js","js/servis/foto.js","js/servis/gemini.js","js/servis/hatirlatici.js","js/servis/kurulum.js","js/servis/metin-resim.js","js/servis/yz-kur.js","js/setler.js","js/tema.js","js/uygulama.js","js/veri/depo.js","js/video-bilgisi.js","manifest.webmanifest","simge/simge-192.png","simge/simge-512.png","simge/simge-maske-512.png","simge/simge-maske.svg","simge/simge.svg","stil.css"];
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

// Hatırlatma. Ne yazacağı sayfada hesaplanıp 'bildirimPlani' kaydına konur (js/servis/hatirlatici.js).
// Günde en çok bir tane, 10:00 ile 21:00 arasında, uygulama açık değilken.
function ayarlarla(kip, is) {
  return new Promise((ok, red) => {
    const a = indexedDB.open('soru-havuzu');
    // Veritabanı yoksa burada boş bir tane kurulmasın: uygulamanın kendi kurulumunu bozar.
    a.onupgradeneeded = () => a.transaction.abort();
    a.onerror = () => red(a.error);
    a.onsuccess = () => {
      const vt = a.result;
      vt.onversionchange = () => vt.close();
      try {
        const t = vt.transaction('ayarlar', kip);
        const sonuc = is(t.objectStore('ayarlar'));
        t.oncomplete = () => { vt.close(); ok(sonuc); };
        t.onabort = () => { vt.close(); red(t.error); };
      } catch (e) { vt.close(); red(e); }
    };
  });
}
async function hatirlat() {
  const t = new Date();
  if (t.getHours() < 10 || t.getHours() >= 21 || Notification.permission !== 'granted') return;
  if ((await self.clients.matchAll({ type: 'window' })).some((c) => c.visibilityState === 'visible')) return;
  const gun = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  const o = {};
  await ayarlarla('readonly', (d) => { for (const k of ['bildirim', 'bildirimPlani', 'sonBildirim']) d.get(k).onsuccess = (e) => { o[k] = e.target.result; }; });
  const bugun = o.bildirimPlani?.[gun];
  if (!o.bildirim || !bugun || o.sonBildirim === gun) return;
  await ayarlarla('readwrite', (d) => { d.put(gun, 'sonBildirim'); });
  await registration.showNotification('Loopy', { body: bugun.metin, tag: 'loopy-gunluk', lang: 'tr', icon: 'simge/simge-192.png' });
  await self.navigator.setAppBadge?.(bugun.sayi)?.catch?.(() => {});
}
self.addEventListener('periodicsync', (o) => { if (o.tag === 'loopy-gunluk') o.waitUntil(hatirlat().catch(() => {})); });
self.addEventListener('notificationclick', (o) => {
  o.notification.close();
  o.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => (l[0] ? l[0].focus() : self.clients.openWindow('./'))));
});
