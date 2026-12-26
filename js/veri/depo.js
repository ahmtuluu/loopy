// IndexedDB katmanı. Birbirine bağlı kayıtlar tek transaction'da yazılır.
import { yukselt } from '../mantik/tekrar.js';

const AD = 'soru-havuzu'; // Görünen ada bağlı değil, değiştirme: değişirse kayıtlar bulunamaz.
const SEMA = 3;
const DEPOLAR = ['sorular', 'fotolar', 'denemeler', 'anlatimlar', 'defterler', 'ayarlar', 'incelemeler'];
let vtSozu = null;

export function kimlikUret() {
  if (crypto.randomUUID) return crypto.randomUUID();
  // http ile yerel ağdan açılınca randomUUID bulunmaz.
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function hataMetni(h) {
  if (h?.name === 'QuotaExceededError') return 'Cihazda yer kalmadığı için kaydedilmedi. Biraz yer açıp tekrar dene.';
  return h?.message || 'Beklenmeyen bir sorun oldu. Tekrar dene.';
}

function ac() {
  vtSozu ??= new Promise((ok, red) => {
    const i = indexedDB.open(AD, SEMA);
    i.onupgradeneeded = (o) => {
      const vt = i.result;
      // Yeni sürümler buraya "if (o.oldVersion < 2) ..." diye eklenir; eski bloklar değişmez.
      if (o.oldVersion < 1) {
        vt.createObjectStore('sorular', { keyPath: 'id' });
        vt.createObjectStore('fotolar', { keyPath: 'id' });
        vt.createObjectStore('denemeler', { keyPath: 'id' });
        vt.createObjectStore('ayarlar');
      }
      if (o.oldVersion < 2) {
        vt.createObjectStore('anlatimlar', { keyPath: 'soruId' });
        vt.createObjectStore('defterler', { keyPath: 'soruId' });
        i.transaction.objectStore('sorular').openCursor().onsuccess = (e) => {
          const c = e.target.result;
          if (c) { c.update(yukselt(c.value)); c.continue(); }
        };
      }
      if (o.oldVersion < 3) vt.createObjectStore('incelemeler', { keyPath: 'soruId' });
    };
    i.onblocked = () => red(new Error('Uygulama başka bir sekmede açık. O sekmeyi kapatıp yenile.'));
    i.onsuccess = () => {
      i.result.onversionchange = () => { i.result.close(); vtSozu = null; };
      i.result.onclose = () => { vtSozu = null; };
      ok(i.result);
    };
    i.onerror = () => red(i.error);
  }).catch((h) => { vtSozu = null; throw h; });
  return vtSozu;
}

async function islem(depolar, kip, is) {
  const vt = await ac();
  return new Promise((ok, red) => {
    const t = vt.transaction(depolar, kip);
    let sonuc;
    t.oncomplete = () => ok(typeof sonuc === 'function' ? sonuc() : sonuc);
    t.onabort = () => red(t.error ?? new Error('Kayıt tamamlanamadı.'));
    try { sonuc = is(...depolar.map((d) => t.objectStore(d))); } catch (h) { t.abort(); red(h); }
  });
}

const getir = (depo, anahtar) => islem([depo], 'readonly', (d) => { const i = d.get(anahtar); return () => i.result; });
const hepsi = (depo) => islem([depo], 'readonly', (d) => { const i = d.getAll(); return () => i.result; });

export const sorular = () => hepsi('sorular');
export const soru = (id) => getir('sorular', id);
export const denemeler = () => hepsi('denemeler');
export const foto = (id) => getir('fotolar', id);

export const ayar = async (ad, yoksa = null) => (await getir('ayarlar', ad)) ?? yoksa;
export const ayarYaz = (ad, deger) => islem(['ayarlar'], 'readwrite', (d) => { d.put(deger, ad); });
export const tumAyarlar = () => islem(['ayarlar'], 'readonly', (d) => {
  const k = d.getAllKeys(), v = d.getAll();
  return () => Object.fromEntries(k.result.map((ad, i) => [ad, v.result[i]]));
});

export const soruYaz = (s, { fotoEkle = [], fotoSil = [], ayarlar = {} } = {}) =>
  islem(['sorular', 'fotolar', 'ayarlar'], 'readwrite', (sd, fd, ad) => {
    for (const f of fotoEkle) fd.put(f);
    for (const id of fotoSil) fd.delete(id);
    sd.put(s);
    for (const [k, v] of Object.entries(ayarlar)) ad.put(v, k);
  });

/** Cevap, sorunun yeni hâli ve setin durumu birlikte yazılır. */
export const cevapYaz = ({ soru: s, deneme, denemeSil, setAdi, set }) =>
  islem(['sorular', 'denemeler', 'ayarlar'], 'readwrite', (sd, dd, ad) => {
    sd.put(s);
    if (deneme) dd.put(deneme);
    if (denemeSil) dd.delete(denemeSil);
    ad.put(set, setAdi);
  });

/** Sorunun başında geçen süre. Bu arada başka set kurulduysa ya da soru cevaplandıysa dokunmaz. */
export const setSureYaz = (setAdi, soruId, ms) => islem(['ayarlar'], 'readwrite', (d) => {
  d.get(setAdi).onsuccess = (e) => {
    const set = e.target.result;
    if (set?.idler.includes(soruId) && !set.sonuclar[soruId]) d.put({ ...set, sureler: { ...set.sureler, [soruId]: ms } }, setAdi);
  };
});

/** Yapay zekânın yazdığı soru: resmi, metni ve çözümü birlikte girer. */
export const yzSoruYaz = ({ soru: s, foto: f, anlatim: a }) => islem(['sorular', 'fotolar', 'anlatimlar'], 'readwrite', (sd, fd, an) => {
  sd.put(s); fd.put(f); an.put(a);
});

/** Bitince bütün cevaplar tek seferde yazılır; yarıda kalırsa hiçbiri yazılmaz. */
export const denemeBitir = (kayit, deneme) => islem(['sorular', 'denemeler', 'defterler', 'ayarlar'], 'readwrite', (sd, dd, df, ad) => {
  kayit.sorular.forEach((x) => sd.put(x));
  kayit.denemeler.forEach((x) => dd.put(x));
  deneme.idler.forEach((id) => df.delete(id));
  ad.put(deneme, 'deneme');
});

export const anlatim = (soruId) => getir('anlatimlar', soruId);
export const anlatimYaz = (a) => islem(['anlatimlar'], 'readwrite', (d) => { d.put(a); });

/** Öğrencinin çözümünün son incelemesi, çizgileriyle birlikte: { soruId, imza, cizgiler, secilen, ... } */
export const inceleme = (soruId) => getir('incelemeler', soruId);
export const incelemeYaz = (k) => islem(['incelemeler'], 'readwrite', (d) => { d.put(k); });

export const defter = (soruId) => getir('defterler', soruId);
export const defterYaz = (k) => islem(['defterler'], 'readwrite', (d) => { d.put(k); });
export const defterSil = (idler) => islem(['defterler'], 'readwrite', (d) => { idler.forEach((id) => d.delete(id)); });
export const defterler = () => hepsi('defterler');
export const ayarSil = (ad) => islem(['ayarlar'], 'readwrite', (d) => { d.delete(ad); });

export const kaliciSil = (liste) => islem(['sorular', 'fotolar', 'anlatimlar', 'defterler', 'incelemeler'], 'readwrite', (sd, fd, an, df, inc) => {
  for (const s of liste) {
    sd.delete(s.id);
    an.delete(s.id);
    df.delete(s.id);
    inc.delete(s.id);
    fd.delete(s.foto);
    if (s.cozumFoto) fd.delete(s.cozumFoto);
  }
});

export const tumVeri = () => islem(['sorular', 'fotolar', 'denemeler', 'anlatimlar', 'incelemeler'], 'readonly', (...depolar) => {
  const i = depolar.map((d) => d.getAll());
  return () => ({ sorular: i[0].result, fotolar: i[1].result, denemeler: i[2].result, anlatimlar: i[3].result, incelemeler: i[4].result });
});

/**
 * Her şeyi verilen hâle getirir. Yarıda hata olursa eski veri aynen kalır.
 * Ayarlar deposu boşaltılmaz: cihazdaki yapay zekâ anahtarı geri yüklemede durur.
 */
export const yerineKoy = (veri, ayarlar = {}) => islem(DEPOLAR, 'readwrite', (s, f, d, an, df, a, inc) => {
  s.clear(); f.clear(); d.clear(); an.clear(); inc.clear();
  veri.sorular.forEach((x) => s.put(x));
  veri.fotolar.forEach((x) => f.put(x));
  veri.denemeler.forEach((x) => d.put(x));
  veri.anlatimlar.forEach((x) => an.put(x));
  veri.incelemeler.forEach((x) => inc.put(x));
  const canli = new Set(veri.sorular.map((x) => x.id));
  df.getAllKeys().onsuccess = (e) => e.target.result.forEach((id) => { if (!canli.has(id)) df.delete(id); });
  a.delete('set-gunluk'); a.delete('set-serbest');
  for (const [k, v] of Object.entries(ayarlar)) a.put(v, k);
});
