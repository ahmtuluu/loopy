// Tek sorunun ayrıntısı: düzenleme ve silme.
import { h, dugme, ikonDugme, bildir, adresHavuzu, buyukGoster, yuvarlak } from './ortak.js';
import { soruFormu } from './form.js';
import { incelemePenceresi } from './inceleme.js';
import { INCELE_M } from '../metinler.js';
import * as depo from '../veri/depo.js';
import { gunYaz } from '../mantik/tarih.js';
import { guncelKonu } from '../mantik/mufredat.js';
import { OGRENILDI } from '../mantik/tekrar.js';

export async function soruEkrani(kok, [id]) {
  const soru = await depo.soru(id);
  if (!soru || soru.silindi) { location.replace('#/havuz'); return null; }
  const [foto, cozum, inceleme] = await Promise.all([depo.foto(soru.foto), soru.cozumFoto ? depo.foto(soru.cozumFoto) : null, depo.inceleme(id)]);
  const adresler = adresHavuzu();
  const deger = { ders: soru.ders, konu: guncelKonu(soru.konu), dogru: soru.dogru, neden: soru.neden, kaynak: soru.kaynak, cozum };
  const form = soruFormu(deger, adresler, { foto: foto?.blob });

  const kaydet = dugme('Değişiklikleri kaydet', async () => {
    if (!form.gecerli()) return;
    kaydet.disabled = true;
    const yeni = { ...soru, ders: deger.ders, konu: deger.konu, dogru: deger.dogru, neden: deger.neden, kaynak: deger.kaynak.trim(), guncelleme: Date.now() };
    const fotoEkle = [], fotoSil = [];
    if (deger.cozum !== cozum) {
      if (cozum) fotoSil.push(cozum.id);
      yeni.cozumFoto = null;
      if (deger.cozum) { const f = { id: depo.kimlikUret(), ...deger.cozum }; fotoEkle.push(f); yeni.cozumFoto = f.id; }
    }
    try {
      await depo.soruYaz(yeni, { fotoEkle, fotoSil });
      bildir('Soru güncellendi.');
      location.hash = '#/havuz';
    } catch (e) { kaydet.disabled = false; bildir(depo.hataMetni(e), { sure: 9000 }); }
  }, { cins: 'ana buyuk', id: 'guncelle' });

  const sil = dugme('Soruyu sil', async () => {
    try {
      await depo.soruYaz({ ...soru, silindi: Date.now(), guncelleme: Date.now() });
      location.hash = '#/havuz';
      bildir('Soru silindi.', {
        eylemAdi: 'Geri al',
        eylem: async () => {
          try {
            await depo.soruYaz({ ...soru, guncelleme: Date.now() });
            bildir('Soru havuza döndü.');
            dispatchEvent(new HashChangeEvent('hashchange'));
          } catch (e) { bildir(depo.hataMetni(e)); }
        },
      });
    } catch (e) { bildir(depo.hataMetni(e)); }
  }, { cins: 'sade tehlike', ikon: 'temizle', id: 'sil' });

  kok.replaceChildren(
    h('div', { class: 'baslik-satir sol' }, ikonDugme('Havuza dön', 'geri', () => { location.hash = '#/havuz'; }), h('h1', {}, 'Soruyu düzenle')),
    h('div', { class: 'iki-sutun' },
      h('div', { class: 'onizleme' },
        foto ? h('button', { type: 'button', class: 'resim-dugme', 'aria-label': 'Soruyu büyüt', onclick: () => buyukGoster(foto.blob, 'Soru') }, h('img', { src: adresler.al(foto.blob), alt: 'Soru' })) : h('p', {}, 'Fotoğraf okunamadı.'),
        h('div', { class: 'satir durum-satiri' }, h('span', { class: 'basamaklar', 'aria-hidden': 'true' }, [1, 2, 3].map((n) => yuvarlak(soru.basamak >= n ? 3 : 0))),
          h('span', {}, soru.basamak >= OGRENILDI ? `Öğrenildi${soru.yoklamaGunu ? `, ${gunYaz(soru.yoklamaGunu)} günü yoklanacak` : ''}` : `Sıradaki tekrar: ${gunYaz(soru.sonrakiGun)}`)),
        foto && inceleme && dugme(INCELE_M.kayitli, () => incelemePenceresi(soru, foto).catch((e) => bildir(depo.hataMetni(e))), { ikon: 'kalem', id: 'son-cozum' }),
        sil),
      h('div', {}, form.el, h('div', { class: 'yapiskan' }, kaydet))));
  return () => adresler.birak();
}
