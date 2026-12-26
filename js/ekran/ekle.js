import { h, dugme, dosyaGirisi, bildir, adresHavuzu } from './ortak.js';
import { kirp } from './kirpma.js';
import { soruFormu } from './form.js';
import * as depo from '../veri/depo.js';
import { ayarlar, bugun, sinavGunu } from '../durum.js';
import { sonrakiGun } from '../mantik/tekrar.js';
import { gunYaz } from '../mantik/tarih.js';
import { konu as konuBul } from '../mantik/mufredat.js';

// Başka ekrana geçilirse yarım kalan soru kaybolmasın.
let taslak = null;
const bosTaslak = () => ({ foto: null, ders: ayarlar.sonDers, konu: null, dogru: null, neden: null, kaynak: '', cozum: null });

export async function ekleEkrani(kok) {
  taslak ??= bosTaslak();
  const adresler = adresHavuzu();
  let kaydediliyor = false;

  const fotoAl = async (dosya) => {
    try {
      const f = await kirp(dosya);
      if (f) { taslak.foto = f; ciz(); }
    } catch (e) { bildir(depo.hataMetni(e)); }
  };
  const kamera = dosyaGirisi({ kamera: true, kimlik: 'soru-kamera', secilince: fotoAl });
  const galeri = dosyaGirisi({ kimlik: 'soru-galeri', secilince: fotoAl });

  async function kaydet(form, tus) {
    if (kaydediliyor || !form.gecerli()) return;
    kaydediliyor = true;
    tus.disabled = true;
    const t = taslak, gun = bugun(), simdi = Date.now();
    const foto = { id: depo.kimlikUret(), ...t.foto };
    const cozum = t.cozum && { id: depo.kimlikUret(), ...t.cozum };
    const kayit = {
      id: depo.kimlikUret(), ders: t.ders, konu: t.konu, foto: foto.id, cozumFoto: cozum?.id ?? null,
      dogru: t.dogru, neden: t.neden, kaynak: t.kaynak.trim(), basamak: 0, sonrakiGun: sonrakiGun(0, gun, sinavGunu), yoklamaGunu: null,
      eklenmeGunu: gun, olusturma: simdi, guncelleme: simdi, silindi: null,
    };
    const sonKonular = { ...ayarlar.sonKonular, [t.ders]: [t.konu, ...(ayarlar.sonKonular[t.ders] ?? []).filter((k) => k !== t.konu)].slice(0, 3) };
    try {
      await depo.soruYaz(kayit, { fotoEkle: cozum ? [foto, cozum] : [foto], ayarlar: { sonDers: t.ders, sonKonular } });
    } catch (e) {
      bildir(depo.hataMetni(e), { sure: 9000 });
      kaydediliyor = false; tus.disabled = false;
      return;
    }
    Object.assign(ayarlar, { sonDers: t.ders, sonKonular });
    taslak = { ...bosTaslak(), kaynak: kayit.kaynak };
    kaydediliyor = false;
    // Tarayıcı yer açmak için veriyi silmesin diye kalıcı depolama istenir.
    navigator.storage?.persist?.().catch(() => {});
    bildir(`${konuBul(kayit.konu).ad} sorusu kaydedildi. ${gunYaz(kayit.sonrakiGun)} günü yeniden gelecek.`);
    if (kok.isConnected) ciz();
  }

  function ciz() {
    adresler.birak();
    if (!taslak.foto) {
      kok.replaceChildren(
        h('h1', {}, 'Soru ekle'),
        h('div', { class: 'foto-sec' },
          h('p', {}, 'Çözemediğin sorunun fotoğrafını çek. Kenarlarını sonra kırparsın.'),
          h('div', { class: 'foto-dugme' },
            dugme('Fotoğraf çek', () => kamera.click(), { cins: 'ana buyuk', ikon: 'kamera' }),
            dugme('Galeriden seç', () => galeri.click(), { cins: 'buyuk', ikon: 'galeri' }))),
        kamera, galeri);
      return;
    }
    const form = soruFormu(taslak, adresler, { foto: taslak.foto.blob });
    const tus = dugme('Soruyu kaydet', () => kaydet(form, tus), { cins: 'ana buyuk', id: 'kaydet' });
    kok.replaceChildren(
      h('h1', {}, 'Soru ekle'),
      h('div', { class: 'iki-sutun' },
        h('div', { class: 'onizleme' },
          h('img', { src: adresler.al(taslak.foto.blob), alt: 'Eklenecek soru' }),
          h('div', { class: 'satir' }, dugme('Yeniden çek', () => kamera.click(), { cins: 'sade', ikon: 'kamera' }), dugme('Başka seç', () => galeri.click(), { cins: 'sade', ikon: 'galeri' }))),
        h('div', {}, form.el, h('div', { class: 'yapiskan' }, tus))),
      kamera, galeri);
    scrollTo(0, 0);
  }
  ciz();
  return () => adresler.birak();
}
