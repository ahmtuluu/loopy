import { h, yuvarlak, dugme, simge, ayarDislisi } from './ortak.js';
import { ayarlar, veri } from '../durum.js';
import { setBaslat } from '../setler.js';
import { sinavYazisi, haftaSatiri, soruKonulari } from './bugun.js';
import { rozet, sirali, oturumSuz, oturumda } from './dersler.js';
import { ALANLAR, ders as dersBul, konu as konuBul } from '../mantik/mufredat.js';
import { EN_AZ_DENEME, hafta, nedenOzeti, oneriler, dersOzeti } from '../mantik/istatistik.js';
import { gelismeler, haftaKiyasi } from '../mantik/gelisim.js';
import { GELISIM_M, KONU_M, sureMetni } from '../metinler.js';
import { OGRENILDI } from '../mantik/tekrar.js';

const COK = 14;

/** Geçen haftanın aynı günleriyle yan yana. Geçen hafta hiç çözmediyse tablo çıkmaz. */
function kiyas(v) {
  const { bu, gecenAyni: g } = haftaKiyasi(v.denemeler, v.gun), T = GELISIM_M.tablo;
  if (!bu.soru || !g.soru) return null;
  const satir = (ad, a, b) => h('tr', {}, h('th', { scope: 'row' }, ad), h('td', {}, b), h('td', {}, a));
  return h('table', { class: 'kiyas', id: 'kiyas' }, h('caption', {}, T.baslik),
    h('thead', {}, h('tr', {}, h('td', {}), h('th', { scope: 'col' }, T.gecen), h('th', { scope: 'col' }, T.bu))),
    h('tbody', {}, satir(T.gun, String(bu.gun), String(g.gun)), satir(T.soru, String(bu.soru), String(g.soru)), satir(T.dogru, String(bu.dogru), String(g.dogru)),
      bu.sure !== null && g.sure !== null && satir(T.sure, sureMetni(bu.sure), sureMetni(g.sure))));
}
let oturum = '';
const acik = new Set(); // Açık bırakılan dersler ekrana dönünce açık kalır.

export async function profilEkrani(kok) {
  const v = await veri();
  const alan = ALANLAR.find((a) => a.id === ayarlar.alan);
  const ust = h('div', { class: 'profil-ust' }, h('h1', {}, 'Profilim'), h('p', {}, [alan?.ad, sinavYazisi(v.gun)].filter(Boolean).join(', ')), ayarDislisi('profil'));
  if (!v.canli.length) {
    kok.replaceChildren(ust, h('div', { class: 'bos-durum' }, h('p', {}, 'Soru ekledikçe hangi konularda eksiğin olduğu burada görünür.'), dugme('Soru ekle', () => { location.hash = '#/ekle'; }, { cins: 'ana', ikon: 'ekle' })));
    return null;
  }
  const calis = async (konu) => { if (await setBaslat('serbest', { ders: v.ozet.get(konu).ders, konu })) location.hash = '#/coz/serbest'; };
  const oneri = oneriler(v.ozet);
  const neden = nedenOzeti(v.canli);
  const ogrenilen = v.canli.filter((s) => s.basamak >= OGRENILDI).length;
  const hf = hafta(v.denemeler, v.gun), gecen = hafta(v.denemeler, v.gun, 1);
  const tablo = kiyas(v);
  // Hafta karşılaştırması tabloda zaten var.
  const gelisme = gelismeler(v.denemeler, soruKonulari(v), v.gun).filter((x) => x.tur !== 'hafta');

  const satir = (k) => {
    const ad = konuBul(k.konu).ad;
    const goster = k.sorular.slice().sort((a, b) => b.basamak - a.basamak).slice(0, COK);
    return h('li', {}, h('button', { type: 'button', onclick: () => calis(k.konu), 'aria-label': `${ad}: ${k.durum.ad}, ${k.sorular.length} sorunun ${k.ogrenilen} tanesi öğrenildi. Bu konuyu çalış` },
      h('span', { class: 'konu-ad' }, ad, konuBul(k.konu).eski && h('small', {}, KONU_M.eski)),
      h('span', { class: 'optik' }, goster.map((s) => yuvarlak(s.basamak)), k.sorular.length > COK && h('small', {}, `+${k.sorular.length - COK}`)),
      h('span', { class: `etiket ${k.durum.id}` }, k.durum.ad, k.durum.id === 'az' && h('small', {}, ` ${k.denemeler.length}/${EN_AZ_DENEME}`))));
  };
  const sirala = { eksik: 0, gelisiyor: 1, az: 2, iyi: 3 };
  const dersler = sirali(dersOzeti(v.ozet));
  const dersKutusu = (d) => h('details', { class: 'ders-kutu', open: acik.has(d.ders), ontoggle: (o) => { if (o.target.open) acik.add(d.ders); else acik.delete(d.ders); } },
    h('summary', {}, rozet(d.ders),
      h('span', { class: 'konu-ad' }, dersBul(d.ders).tamAd, h('small', {}, d.enZayif ? `En zayıf: ${konuBul(d.enZayif.konu).ad}` : d.olculen ? 'Zayıf konu görünmüyor' : 'Zayıf konu için veri az')),
      h('span', { class: 'sayi' }, `${d.sayi} soru`, h('small', {}, `${d.ogrenilen} öğrenildi`)), simge('asagi')),
    h('ul', { class: 'harita' }, d.konular.slice().sort((x, y) => sirala[x.durum.id] - sirala[y.durum.id] || konuBul(x.konu).ad.localeCompare(konuBul(y.konu).ad, 'tr')).map(satir)));
  const haritaYeri = h('div', { class: 'ders-kutulari' });
  const haritaCiz = () => haritaYeri.replaceChildren(...dersler.filter((d) => oturumda(d.ders, oturum)).map(dersKutusu));
  const suz = oturumSuz(dersler.map((d) => d.ders), oturum, (x) => { oturum = x; haritaCiz(); });
  if (!suz) oturum = '';
  haritaCiz();

  kok.replaceChildren(ust,
    h('section', { class: 'oneriler' }, h('h2', {}, 'Önce bunlara bak'), oneri.length
      ? h('ul', {}, oneri.map((o) => h('li', {}, h('div', {}, h('strong', {}, `${konuBul(o.konu).ad} `), h('small', {}, dersBul(o.ders).tamAd), h('p', {}, `${o.kanit} ${o.oneri}`)), dugme('Çalış', () => calis(o.konu), { 'aria-label': `${konuBul(o.konu).ad} çalış` }))))
      : h('p', {}, 'Öneri için veri az. Aynı konudan 3 soru ekleyince ya da 3 kez çözünce burada görünür.')),
    h('div', { class: 'iki-sutun esit' },
      h('section', {}, h('h2', {}, 'Bu hafta'),
        h('p', { class: 'buyuk-yazi' }, hf.gunSayisi ? `${hf.gunSayisi} gün, ${hf.soruSayisi} soru` : 'Henüz soru çözmedin'),
        haftaSatiri(hf, v.gun),
        tablo ?? (gecen.gunSayisi > 0 && h('p', { class: 'ipucu' }, `Geçen hafta ${gecen.gunSayisi} gün, ${gecen.soruSayisi} soru.`)),
        tablo && h('p', { class: 'ipucu' }, GELISIM_M.tablo.not),
        gelisme.length > 0 && h('ul', { class: 'gelismeler', id: 'gelismeler' }, gelisme.map((x) => h('li', {}, GELISIM_M[x.tur](x))))),
      h('section', {}, h('h2', {}, 'Neden çözemedin?'), neden.toplam < 5
        ? h('p', {}, `Veri az: nedeni yazılmış ${neden.toplam} soru var. 5 olunca dağılımı görürsün.`)
        : h('ul', { class: 'nedenler' }, neden.satirlar.map((n) => {
            const cubuk = h('i', { 'aria-hidden': 'true' });
            cubuk.style.width = `${(n.sayi / neden.toplam) * 100}%`;
            return h('li', {}, h('span', {}, n.ad), h('b', {}, String(n.sayi)), h('span', { class: 'cubuk' }, cubuk));
          })))),
    h('section', {}, h('div', { class: 'baslik-satir' }, h('h2', {}, 'Dersler ve konular'), suz),
      h('p', { class: 'ipucu' }, `Derse dokununca konuları açılır. Her yuvarlak bir soru, tekrarları geçtikçe dolar. ${v.canli.length} sorudan ${ogrenilen} tanesi öğrenildi. Durum yalnız havuzdaki sorulara göre yazılır, genel başarını göstermez.`),
      haritaYeri));
  return null;
}
