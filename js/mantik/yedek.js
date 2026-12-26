// Yedek dosyası: imza + başlık uzunluğu (uint32) + JSON başlık + fotoğraflar art arda.
// Fotoğraflar base64'e çevrilmez; dosya küçük kalır, büyük havuzda bellek şişmez.
// İmza uygulamanın görünen adına bağlı değil: ad değişse de eski yedekler açılır.
import { crc32 } from './crc.js';
import { gunGecerli } from './tarih.js';
import { NEDENLER } from './istatistik.js';
import { SONUCLAR, yukselt } from './tekrar.js';
import { sureKaydi } from './gelisim.js';

const IMZA = 'SORUHAVUZU1\n';
// 1: ilk sürüm (0.1). 2: yoklama günü ve kayıtlı yapay zekâ anlatımları.
// 3: çözüm süresi, öğrenme işareti, yapay zekâ soruları, mola günleri, elle yazılan sınav günü (0.4).
// 4: öğrencinin çözümünün incelemesi ve o çözümün çizgileri (0.5).
export const YEDEK_SURUMU = 4;
const TURLER = ['image/jpeg', 'image/png', 'image/webp'];
const SIKLAR = ['A', 'B', 'C', 'D', 'E'];
export class YedekHatasi extends Error {}

const oku = async (blob) => new Uint8Array(await blob.arrayBuffer());

export async function yedekOlustur({ sorular, denemeler, fotolar, ayarlar, anlatimlar = [], incelemeler = [] }, zaman) {
  const parcalar = [], liste = [];
  for (const f of fotolar) {
    const kayit = { id: f.id, en: f.en, boy: f.boy };
    for (const alan of ['blob', 'kucuk']) {
      const b = f[alan];
      kayit[alan] = { boyut: b.size, tur: b.type, crc: crc32(await oku(b)) };
      parcalar.push(b);
    }
    liste.push(kayit);
  }
  const baslik = new TextEncoder().encode(JSON.stringify({
    surum: YEDEK_SURUMU, zaman, sorular, denemeler, ayarlar, anlatimlar, incelemeler, fotolar: liste,
  }));
  const boy = new Uint8Array(4);
  new DataView(boy.buffer).setUint32(0, baslik.length);
  return new Blob([IMZA, boy, baslik, ...parcalar], { type: 'application/octet-stream' });
}

const metin = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const kimlik = (v) => typeof v === 'string' && /^[\w-]{1,64}$/.test(v);
const sayi = (v) => typeof v === 'number' && Number.isFinite(v);
const yol = (v) => typeof v === 'string' && /^[a-z0-9/-]{1,120}$/.test(v);
const saglamsa = (kosul, ne) => { if (!kosul) throw new YedekHatasi(`Yedek bozuk: ${ne}.`); };

/** Yapay zekâ sorusunun metni. Resmi zaten fotoğraf olarak yedekte. */
function yzTemizle(s) {
  if (s.yz !== true) return {};
  const m = s.metin, tam = typeof m?.soru === 'string' && Array.isArray(m.siklar) && m.siklar.length === 5;
  return { yz: true, ...(tam && { metin: { soru: metin(m.soru, 2500), siklar: m.siklar.map((x) => metin(x, 400)) } }) };
}

function soruTemizle(s) {
  saglamsa(s && kimlik(s.id) && yol(s.ders) && yol(s.konu) && kimlik(s.foto), 'soru kaydı');
  saglamsa(sayi(s.olusturma) && sayi(s.guncelleme) && gunGecerli(s.eklenmeGunu), 'soru tarihi');
  saglamsa(Number.isInteger(s.basamak) && s.basamak >= 0 && s.basamak <= 3, 'soru basamağı');
  saglamsa(s.basamak === 3 || gunGecerli(s.sonrakiGun), 'tekrar günü');
  return yukselt({
    id: s.id, ders: s.ders, konu: s.konu, foto: s.foto,
    cozumFoto: kimlik(s.cozumFoto) ? s.cozumFoto : null,
    dogru: SIKLAR.includes(s.dogru) ? s.dogru : null,
    neden: NEDENLER.some((n) => n.id === s.neden) ? s.neden : null,
    kaynak: metin(s.kaynak, 120),
    basamak: s.basamak, sonrakiGun: s.basamak === 3 ? null : s.sonrakiGun, eklenmeGunu: s.eklenmeGunu,
    olusturma: s.olusturma, guncelleme: s.guncelleme, silindi: sayi(s.silindi) ? s.silindi : null,
    yoklamaGunu: gunGecerli(s.yoklamaGunu) ? s.yoklamaGunu : null,
    ...yzTemizle(s),
  });
}

function denemeTemizle(d) {
  saglamsa(d && kimlik(d.id) && kimlik(d.soruId) && sayi(d.zaman) && gunGecerli(d.gun) && SONUCLAR.includes(d.sonuc), 'çözüm kaydı');
  return {
    id: d.id, soruId: d.soruId, zaman: d.zaman, gun: d.gun, sonuc: d.sonuc,
    secilen: SIKLAR.includes(d.secilen) ? d.secilen : null, ipucu: d.ipucu === true, yoklama: d.yoklama === true,
    // Eski kayıtlarda bu alanlar yok; yokluğu "bilinmiyor" demek, uydurulmaz.
    ...(typeof d.ogrendi === 'boolean' && { ogrendi: d.ogrendi }), ...(sureKaydi(d.sure) !== null && { sure: sureKaydi(d.sure) }),
  };
}

/** Anlatım yeniden istenebilir; bozuksa yedeğin tamamı reddedilmez, yalnız o kayıt atlanır. */
function anlatimTemizle(a) {
  if (!a || !kimlik(a.soruId) || !Array.isArray(a.adimlar) || !a.adimlar.length) return [];
  return [{
    soruId: a.soruId, ipucu1: metin(a.ipucu1, 600), ipucu2: metin(a.ipucu2, 800), adimlar: a.adimlar.slice(0, 10).map((x) => metin(x, 1500)),
    sonuc: metin(a.sonuc, 600), sik: SIKLAR.includes(a.sik) ? a.sik : null, model: metin(a.model, 80), zaman: sayi(a.zaman) ? a.zaman : 0,
  }];
}

const cizgiMi = (c) => sayi(c?.k) && Array.isArray(c.n) && c.n.length > 0 && c.n.length % 3 === 0 && c.n.every(sayi);
/** İnceleme de anlatım gibi: bozuksa yalnız kendisi atlanır. */
function incelemeTemizle(r) {
  if (!r || !kimlik(r.soruId) || !['hata', 'yarim', 'tamam'].includes(r.durum) || !['yuksek', 'orta', 'dusuk'].includes(r.emin) || !Array.isArray(r.cizgiler) || !r.cizgiler.length || !r.cizgiler.every(cizgiMi)) return [];
  const k = r.kutu, kutu = k && ['x', 'y', 'en', 'boy'].every((a) => sayi(k[a])) && k.en >= 0 && k.boy >= 0 ? { x: k.x, y: k.y, en: k.en, boy: k.boy } : null;
  return [{
    soruId: r.soruId, imza: metin(r.imza, 40), cizgiler: r.cizgiler.map((c) => ({ n: c.n, k: c.k })), secilen: SIKLAR.includes(r.secilen) ? r.secilen : null,
    durum: r.durum, emin: r.emin, sik: SIKLAR.includes(r.sik) ? r.sik : null, kutu, not: metin(r.not, 60), dogruKisim: metin(r.dogruKisim, 600), ne: metin(r.ne, 600),
    neden: metin(r.neden, 800), dogrusu: metin(r.dogrusu, 600), devam: (Array.isArray(r.devam) ? r.devam : []).slice(0, 6).map((x) => metin(x, 800)).filter(Boolean), model: metin(r.model, 80), zaman: sayi(r.zaman) ? r.zaman : 0,
  }];
}

/** Dosyayı baştan sona doğrular. Hata varsa YedekHatasi atar, veriye dokunmaz. */
export async function yedekCoz(dosya) {
  const bas = await oku(dosya.slice(0, IMZA.length + 4));
  if (bas.length < IMZA.length + 4 || new TextDecoder().decode(bas.slice(0, IMZA.length)) !== IMZA) {
    throw new YedekHatasi('Bu dosya bu uygulamanın yedeği değil.');
  }
  const uzunluk = new DataView(bas.buffer).getUint32(IMZA.length);
  let konum = IMZA.length + 4 + uzunluk;
  saglamsa(konum <= dosya.size, 'dosya yarım');
  let b;
  try { b = JSON.parse(await dosya.slice(IMZA.length + 4, konum).text()); } catch { saglamsa(false, 'başlık okunamadı'); }
  if (!(b?.surum <= YEDEK_SURUMU)) throw new YedekHatasi('Bu yedek uygulamanın daha yeni bir sürümünden. Önce uygulamayı güncelle.');
  saglamsa([b.sorular, b.denemeler, b.fotolar].every(Array.isArray), 'listeler eksik');

  const fotolar = [];
  for (const f of b.fotolar) {
    saglamsa(f && kimlik(f.id) && sayi(f.en) && sayi(f.boy), 'fotoğraf kaydı');
    const kayit = { id: f.id, en: f.en, boy: f.boy };
    for (const alan of ['blob', 'kucuk']) {
      const p = f[alan];
      saglamsa(p && Number.isInteger(p.boyut) && p.boyut > 0 && TURLER.includes(p.tur), 'fotoğraf bilgisi');
      const bayt = await oku(dosya.slice(konum, konum + p.boyut));
      saglamsa(bayt.length === p.boyut && crc32(bayt) === p.crc, 'fotoğraf okunamadı');
      kayit[alan] = new Blob([bayt], { type: p.tur });
      konum += p.boyut;
    }
    fotolar.push(kayit);
  }
  saglamsa(konum === dosya.size, 'dosya boyu tutmuyor');

  const sorular = b.sorular.map(soruTemizle);
  const fotoVar = new Set(fotolar.map((f) => f.id));
  for (const s of sorular) {
    saglamsa(fotoVar.has(s.foto) && (!s.cozumFoto || fotoVar.has(s.cozumFoto)), 'fotoğrafı eksik soru var');
  }
  const a = b.ayarlar ?? {};
  const ayarlar = {};
  if (['say', 'ea', 'soz', 'dil'].includes(a.alan)) ayarlar.alan = a.alan;
  if (Number.isInteger(a.gunluk) && a.gunluk >= 1 && a.gunluk <= 50) ayarlar.gunluk = a.gunluk;
  if (Array.isArray(a.molalar)) ayarlar.molalar = [...new Set(a.molalar.filter(gunGecerli))].slice(-400);
  if (gunGecerli(a.sinavGunu)) ayarlar.sinavGunu = a.sinavGunu;
  return { zaman: sayi(b.zaman) ? b.zaman : null, sorular, denemeler: b.denemeler.map(denemeTemizle), fotolar, ayarlar, anlatimlar: (Array.isArray(b.anlatimlar) ? b.anlatimlar : []).flatMap(anlatimTemizle),
    incelemeler: (Array.isArray(b.incelemeler) ? b.incelemeler : []).flatMap(incelemeTemizle) };
}

/** Birleştirme: aynı kimlikte yeni güncellenen kazanır, hiçbir kayıt kaybolmaz. */
export function birlestir(mevcut, gelen) {
  const s = new Map(mevcut.sorular.map((x) => [x.id, x]));
  for (const x of gelen.sorular) if (!s.has(x.id) || s.get(x.id).guncelleme < x.guncelleme) s.set(x.id, x);
  const d = new Map([...gelen.denemeler, ...mevcut.denemeler].map((x) => [x.id, x]));
  const f = new Map([...gelen.fotolar, ...mevcut.fotolar].map((x) => [x.id, x]));
  const a = new Map([...(gelen.anlatimlar ?? []), ...(mevcut.anlatimlar ?? [])].map((x) => [x.soruId, x]));
  // İncelemede yeni olan kalır.
  const i = new Map((mevcut.incelemeler ?? []).map((x) => [x.soruId, x]));
  for (const x of gelen.incelemeler ?? []) if (!i.has(x.soruId) || i.get(x.soruId).zaman < x.zaman) i.set(x.soruId, x);
  const gerekli = new Set([...s.values()].flatMap((x) => [x.foto, x.cozumFoto]));
  return { sorular: [...s.values()], denemeler: [...d.values()], anlatimlar: [...a.values()], incelemeler: [...i.values()], fotolar: [...f.values()].filter((x) => gerekli.has(x.id)) };
}
