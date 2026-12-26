import { h, dugme, ikonDugme, simge, yuvarlak, logo, bildir, ayarDislisi } from './ortak.js';
import { hataMetni } from '../veri/depo.js';
import { ayarlar, ayarla, veri, sinavGunu, sinavKesin } from '../durum.js';
import { setOku, setBaslat, gunlukAdet, gelenSayisi, toparlamaPlani, denemeOku, denemeHavuzu } from '../setler.js';
import { gunFark, gunStr } from '../mantik/tarih.js';
import { OGRENILDI } from '../mantik/tekrar.js';
import { dersIzgarasi, oturumSuz } from './dersler.js';
import { kalanMs, sureYaz } from '../mantik/deneme.js';
import { hafta } from '../mantik/istatistik.js';
import { KIMLIK } from '../kimlik.js';
import { SINAV } from '../mantik/mufredat.js';
import { gelismeler, gunlukSecim } from '../mantik/gelisim.js';
import { GELISIM_M, GERI_M, SINAV_M } from '../metinler.js';
import { ormanKarti } from './orman.js';

let oturum = ''; // Son seçilen oturum uygulama açıkken hatırlanır.
const git = (yol) => { location.hash = yol; };

export const soruKonulari = (v) => new Map(v.sorular.map((s) => [s.id, s.konu]));

/** Gün açıklanmadıysa geri sayım yok, yalnız ay yazar. */
export function sinavYazisi(gun) {
  const k = gunFark(gun, sinavGunu);
  if (!sinavKesin) return k >= 0 ? SINAV_M.rozet(SINAV.ay) : null;
  return k > 1 ? `TYT'ye ${k} gün` : k === 1 ? 'TYT yarın' : k === 0 ? 'TYT bugün' : null;
}

/** Kullanım videosu şeridi. Kapatılınca bir daha çıkmaz, Ayarlar'da durur. */
function nasilSeridi() {
  if (ayarlar.nasilGizli) return [];
  const serit = h('div', { class: 'nasil-serit' },
    h('a', { class: 'nasil-ac', href: '#/nasil' }, simge('oynat'), h('span', {}, 'Nasıl kullanılır?')),
    ikonDugme('Bunu gizle', 'kapat', async () => {
      try { await ayarla('nasilGizli', true); serit.remove(); bildir('Gizlendi. Videoyu Ayarlar\'dan açabilirsin.'); } catch (e) { bildir(hataMetni(e)); }
    }, { id: 'nasil-gizle' }));
  return [serit];
}

export async function bugunEkrani(kok) {
  const v = await veri();
  const set = await setOku('gunluk', v);
  const serbest = await setOku('serbest', v);
  const biten = set ? set.idler.filter((i) => set.sonuclar[i]).length : 0;
  const suruyor = set && biten < set.idler.length;
  const adet = gunlukAdet(v);
  const gelen = gelenSayisi(v), { kacan, solgun, mola } = v.solma;
  const plan = toparlamaPlani(v);
  const sinav = sinavYazisi(v.gun);

  const basla = async (tur) => { if (await setBaslat(tur)) git(`#/coz/${tur}`); };
  const ust = h('header', { class: 'marka' }, logo(), h('span', {}, KIMLIK.ad), sinav && h('span', { class: 'sinav' }, sinav), ayarDislisi('bugun'));

  if (!v.canli.length) {
    kok.replaceChildren(ust, ...nasilSeridi(), h('section', { class: 'kahraman bos' },
      h('h1', {}, 'Çözemediğin ilk soruyu ekle'),
      h('p', {}, 'Denemede ya da test kitabında takıldığın soruyu fotoğrafla. 3, 7 ve 21 gün sonra yeniden karşına çıkar, üçünü de geçince öğrenilmiş sayılır.'),
      h('div', { class: 'aralik', role: 'img', 'aria-label': 'Ekle, 3 gün, 7 gün, 21 gün' },
        [['Ekle', 0], ['3 gün', 1], ['7 gün', 2], ['21 gün', 3]].map(([ad, n]) => h('div', {}, yuvarlak(n), h('span', {}, ad)))),
      dugme('İlk soruyu ekle', () => git('#/ekle'), { cins: 'ana buyuk', ikon: 'ekle' })), ormanKarti(v));
    return null;
  }

  let baslik, alt, eylem, daire;
  if (suruyor) {
    baslik = `${set.idler.length - biten} soru kaldı`;
    alt = 'Bugünün seti yarım. Kaldığın sorudan devam edersin.';
    eylem = dugme('Devam et', () => git('#/coz/gunluk'), { cins: 'ana buyuk', ikon: 'ileri', id: 'basla' });
    daire = set.idler.map((id) => (set.sonuclar[id] ? 3 : 0));
  } else if (set?.toparlama && gelen) {
    baslik = GERI_M.toparlaBitti;
    alt = GERI_M.toparlaKalan(gelen);
    eylem = dugme('Biraz daha çöz', () => basla('gunluk'), { cins: 'buyuk', id: 'basla' });
    daire = set.idler.map(() => 3);
  } else if (set && !gelen) {
    baslik = 'Bugünün seti tamam';
    alt = 'İstersen karışık birkaç soru daha çöz.';
    eylem = dugme('Biraz daha çöz', () => basla('serbest'), { cins: 'ana buyuk', id: 'basla' });
    daire = set.idler.map(() => 3);
  } else if (adet) {
    baslik = `Bugün ${adet} soru`;
    alt = plan ? GERI_M.toparla(plan.adet, plan.gun) : gelen >= adet ? 'Hepsinin tekrar günü geldi.' : gelen ? `${gelen} tanesinin tekrar günü geldi, kalanı havuzdan.` : 'Tekrar günü gelen yok, havuzdan karışık seçilecek.';
    eylem = dugme('Çözmeye başla', () => basla('gunluk'), { cins: 'ana buyuk', ikon: 'ileri', id: 'basla' });
    daire = Array(adet).fill(0);
  } else {
    baslik = 'Bugünlük bu kadar';
    alt = v.canli.every((s) => s.basamak >= OGRENILDI) ? 'Havuzdaki her soru öğrenildi. Yeni soru ekleyebilirsin.' : 'Havuzdaki soruları bugün çözdün. Yeni soru ekle ya da yeniden çöz.';
    eylem = dugme('Soru ekle', () => git('#/ekle'), { cins: 'ana buyuk', ikon: 'ekle', id: 'basla' });
    daire = [];
  }

  const deneme = await denemeOku(v);
  const izgara = h('div');
  const izgaraCiz = () => izgara.replaceChildren(dersIzgarasi(v, oturum, (id) => git(`#/ders/${id}`)));
  const idler = [...new Set(v.canli.map((s) => s.ders))];
  const suz = oturumSuz(idler, oturum, (x) => { oturum = x; izgaraCiz(); });
  if (!suz) oturum = '';
  izgaraCiz();
  const h1 = hafta(v.denemeler, v.gun);
  const yedekGun = ayarlar.sonYedek ? gunFark(gunStr(new Date(ayarlar.sonYedek)), v.gun) : null;

  // Kaç gün gelmediği ve ne biriktiği. Bugün çözmeye başlayınca kalkar.
  const geri = kacan > 0 && !mola && h('p', { class: 'geri-kaldin', id: 'geri-kaldin' }, h('strong', {}, GERI_M.kacan(kacan)), ' ',
    [gelen > 0 && GERI_M.biriken(gelen), `${GERI_M.solma[solgun]} ${GERI_M.canlan}`].filter(Boolean).join(' '));
  const gelisme = !geri && gunlukSecim(gelismeler(v.denemeler, soruKonulari(v), v.gun), v.gun);

  // replaceChildren "false" değerini yazı olarak basar; koşullu bölümler süzülür.
  kok.replaceChildren(...[ust, ...nasilSeridi(),
    h('section', { class: 'kahraman' },
      geri, h('h1', {}, baslik), h('p', {}, alt), mola && h('p', {}, GERI_M.mola),
      daire.length > 0 && h('div', { class: 'optik', 'aria-hidden': 'true' }, daire.map((n) => yuvarlak(n))),
      eylem),
    gelisme && h('p', { class: 'gelisme', id: 'gelisme' }, GELISIM_M[gelisme.tur](gelisme)),
    ormanKarti(v),
    v.canli.length >= 10 && (yedekGun === null || yedekGun >= 14) && h('a', { class: 'uyari', href: '#/ayarlar' },
      yedekGun === null ? `${v.canli.length} sorun var, henüz yedeğin yok. Yedek al` : `Son yedek ${yedekGun} gün önce. Yedek al`),
    h('section', {}, h('div', { class: 'baslik-satir' }, h('h2', {}, 'Ders seç'), suz), izgara),
    h('div', { class: 'iki-sutun esit' },
      (deneme && !deneme.bitti || denemeHavuzu(v).length > 0) && h('section', {}, h('h2', {}, 'Mini deneme'),
        deneme && !deneme.bitti
          ? h('p', {}, `Yarım denemen var: ${Object.keys(deneme.cevaplar).length} / ${deneme.idler.length} cevaplandı${deneme.sureMs ? `, ${sureYaz(kalanMs(deneme))} kaldı` : ''}.`)
          : h('p', {}, 'Havuzundan karışık sorularla süreli çöz, sonucu en sonda gör.'),
        h('div', { class: 'satir' },
          deneme && !deneme.bitti ? dugme('Denemeye devam et', () => git('#/deneme'), { cins: 'ana', id: 'deneme-ac' }) : dugme('Deneme hazırla', () => git('#/deneme/yeni'), { ikon: 'saat', id: 'deneme-ac' }),
          deneme?.bitti && dugme('Son sonuç', () => git('#/deneme'), { cins: 'sade' }))),
      h('section', {}, h('h2', {}, 'Bu hafta'),
        h('p', { class: 'buyuk-yazi' }, h1.gunSayisi ? `${h1.gunSayisi} gün çalıştın, ${h1.soruSayisi} soru çözdün.` : 'Bu hafta henüz soru çözmedin.'),
        haftaSatiri(h1, v.gun),
        h('div', { class: 'satir' },
          serbest && serbest.idler.some((i) => !serbest.sonuclar[i]) && dugme('Yarım seti sürdür', () => git('#/coz/serbest')),
          v.canli.some((s) => s.basamak < OGRENILDI) && dugme('Karışık çöz', () => basla('serbest')))))].filter(Boolean));
  return null;
}

const GUN_ADI = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
export function haftaSatiri(hf, gun) {
  return h('ol', { class: 'hafta' }, hf.gunler.map((g, i) => h('li', { class: g.gun === gun ? 'bugun' : '' },
    h('i', { class: `yuvarlak ${g.sayi ? 'd3' : 'd0'}` }, g.sayi ? String(g.sayi) : ''),
    h('span', {}, GUN_ADI[i], h('span', { class: 'okur' }, `: ${g.sayi} soru`)))));
}
