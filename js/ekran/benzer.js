// Yapay zekânın yazdığı benzer soru: çöz, sonucu gör, istersen havuza ekle.
// Buradaki cevap kayda geçmez; ormanı ve istatistiği etkilemez.
import { h, dugme, ikonDugme, simge, bildir } from './ortak.js';
import { tahtaAc } from './tahta.js';
import { yzIste } from './yardim.js';
import * as depo from '../veri/depo.js';
import { ayarlar, ayarla, bugun, sinavGunu } from '../durum.js';
import { seciliModel } from '../servis/yz-kur.js';
import { soruResmi } from '../servis/metin-resim.js';
import { fotoHazirla } from '../servis/foto.js';
import { sonrakiGun } from '../mantik/tekrar.js';
import { gunYaz } from '../mantik/tarih.js';
import { ders as dersBul, konu as konuBul } from '../mantik/mufredat.js';
import { BENZER_M as M } from '../metinler.js';

const SIKLAR = ['A', 'B', 'C', 'D', 'E'];
const YER = 'benzer'; // Çözülmemiş son soru: pencere kapansa da yeniden istek gitmez.

export async function benzerPenceresi(soru, foto) {
  let tahta = null;
  const govde = h('div', { class: 'benzer-govde' });
  const d = h('dialog', { class: 'benzer', 'aria-label': M.baslik }, govde);
  const kapatTusu = () => ikonDugme(M.kapat, 'kapat', () => d.close(), { id: 'benzer-kapat' });
  const birak = () => { tahta?.kapat(); tahta = null; };
  d.addEventListener('close', () => { bekleme?.yzKes?.(); birak(); d.remove(); });
  let bekleme = null;
  document.body.append(d);
  d.showModal();

  async function getir() {
    birak();
    bekleme = h('div', { class: 'benzer-bekle', 'aria-live': 'polite' });
    govde.className = 'benzer-govde';
    govde.replaceChildren(h('div', { class: 'baslik-satir' }, h('h2', {}, M.baslik), kapatTusu()), bekleme);
    const eski = await depo.ayar(YER);
    if (eski?.soruId === soru.id) { await coz(eski); return; }
    const k = konuBul(soru.konu);
    const b = await yzIste(bekleme, M.bekle, (s, isaret) => s.benzer({ gorsel: foto.blob, konu: `${dersBul(soru.ders).tamAd}, ${k.ad}`, isaret }));
    if (!b) { if (d.open) bekleme.append(dugme(M.yeniden, () => getir().catch(hata), { cins: 'ana', id: 'benzer-tekrar' })); return; }
    const kayit = { soruId: soru.id, ders: soru.ders, konu: soru.konu, ...b, model: seciliModel(), zaman: Date.now() };
    await depo.ayarYaz(YER, kayit);
    if (d.open) await coz(kayit);
  }

  async function coz(b) {
    const resim = await fotoHazirla(soruResmi(b), { x: 0, y: 0, en: 1, boy: 1 });
    if (!d.open) return;
    tahta = tahtaAc({ blob: resim.blob, kalemVar: ayarlar.kalemVar, kalemGorulunce: () => ayarla('kalemVar', true).catch(() => {}) });
    const buTahta = tahta;
    const panel = h('div', { class: 'cevap', 'aria-live': 'polite' });
    govde.className = 'benzer-govde coz';
    govde.replaceChildren(
      h('header', { class: 'coz-ust' }, kapatTusu(), h('h2', { class: 'coz-ders' }, M.baslik), h('span', { class: 'yz-not' }, M.not)),
      tahta.sahne, h('div', { class: 'coz-yan' }, tahta.araclar, panel),
      h('div', { class: 'okur', id: 'benzer-metin' }, h('p', {}, b.soru), ...b.siklar.map((x, i) => h('p', {}, `${SIKLAR[i]}) ${x}`))));
    panel.append(h('div', { class: 'siklar', role: 'group', 'aria-label': 'Cevabın' }, SIKLAR.map((x) => h('button', {
      type: 'button', class: 'sik-dugme', 'aria-label': `${x} şıkkı`, onclick: (o) => { if (!buTahta.avucMu(o)) sonuc(x).catch(hata); },
    }, x))));

    let bitti = false;
    async function sonuc(x) {
      if (bitti) return;
      bitti = true;
      // Çözülen soru bir daha açılmaz; sıradaki dokunuş yenisini yazdırır.
      depo.ayarSil(YER).catch(() => {});
      const iyi = x === b.dogru;
      const ekle = dugme(M.ekle, async () => {
        ekle.disabled = true;
        try { bildir(M.eklendi(gunYaz(await havuzaEkle(b, resim)))); ekle.lastElementChild.textContent = 'Eklendi'; } catch (e) { ekle.disabled = false; hata(e); }
      }, { cins: 'ana', ikon: 'ekle', id: 'benzer-ekle' });
      panel.className = `cevap sonuc ${iyi ? 'iyi' : 'olmadi'}`;
      panel.replaceChildren(
        h('div', { class: 'sonuc-baslik' }, simge(iyi ? 'dogru' : 'yanlis'), h('div', {}, h('h2', {}, iyi ? M.dogru : M.yanlis(b.dogru)), !iyi && h('p', {}, M.sen(x)))),
        h('details', { open: true, class: 'benzer-cozum' }, h('summary', {}, M.cozum), h('ol', { class: 'adimlar' }, b.anlatim.adimlar.map((a) => h('li', {}, a))), h('p', { class: 'anlatim-sonuc' }, b.anlatim.sonuc)),
        h('p', { class: 'ipucu' }, M.sayilmaz),
        ekle,
        h('div', { class: 'satir' }, dugme(M.yenisi, () => getir().catch(hata), { cins: 'sade', id: 'benzer-yeni' }), dugme(M.kapat, () => d.close(), { cins: 'sade' })));
      ekle.focus({ preventScroll: true });
    }
  }
  const hata = (e) => bildir(depo.hataMetni(e), { sure: 9000 });
  await getir().catch((e) => { if (bekleme?.isConnected) bekleme.replaceChildren(h('p', { class: 'hata', role: 'alert' }, depo.hataMetni(e))); else hata(e); });
}

async function havuzaEkle(b, resim) {
  const gun = bugun(), simdi = Date.now(), foto = { id: depo.kimlikUret(), ...resim };
  const s = {
    id: depo.kimlikUret(), ders: b.ders, konu: b.konu, foto: foto.id, cozumFoto: null, dogru: b.dogru, neden: null, kaynak: M.kaynak,
    basamak: 0, sonrakiGun: sonrakiGun(0, gun, sinavGunu), yoklamaGunu: null, eklenmeGunu: gun, olusturma: simdi, guncelleme: simdi, silindi: null,
    yz: true, metin: { soru: b.soru, siklar: b.siklar },
  };
  await depo.yzSoruYaz({ soru: s, foto, anlatim: { soruId: s.id, ...b.anlatim, model: b.model, zaman: b.zaman } });
  return s.sonrakiGun;
}
