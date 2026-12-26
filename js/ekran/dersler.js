// Ders rozetleri, TYT/AYT süzgeci ve tek dersin sayfası.
import { h, s, dugme, ikonDugme, secenekler } from './ortak.js';
import { veri } from '../durum.js';
import { setBaslat } from '../setler.js';
import { DERSLER, ders as dersBul, konu as konuBul } from '../mantik/mufredat.js';
import { KONU_M } from '../metinler.js';
import { dersOzeti, EN_AZ_DENEME } from '../mantik/istatistik.js';
import { zamaniGeldi } from '../mantik/tekrar.js';

const ROZET = {
  turkce: 'M5 6h14M5 11h14M5 16h8',
  matematik: 'M4 13l3-1 4 7 5-14h4',
  geometri: 'M5 19L12 5l7 14z',
  fizik: 'M12 12h.010M4 12c0-2.200 3.600-4 8-4s8 1.800 8 4-3.600 4-8 4-8-1.800-8-4zM12 4c2.200 0 4 3.600 4 8s-1.800 8-4 8-4-3.600-4-8 1.800-8 4-8z',
  kimya: 'M10 4v6l-5 8.500a1 1 0 0 0 .900 1.500h12.200a1 1 0 0 0 .900-1.500L14 10V4M8.500 4h7M8 15h8',
  biyoloji: 'M6 18C5 10 10 5 19 5c0 9-5 14-13 13zM5 20l8-9',
  tarih: 'M7 4h10M7 20h10M8 4c0 5 8 6 8 11v5M16 4c0 5-8 6-8 11v5',
  cografya: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16M12 4c-5 5-5 11 0 16M12 4c5 5 5 11 0 16',
  felsefe: 'M9 9.500a3 3 0 1 1 4.500 2.600c-1 .600-1.500 1.200-1.500 2.400M12 18.500h.010',
  din: 'M12 6c-2-1.500-5-2-8-1.500v13c3-.500 6 0 8 1.500 2-1.500 5-2 8-1.500v-13C17 4 14 4.500 12 6zM12 6v13',
  edebiyat: 'M19 4C11 5 7 10 6 17M5 20c.500-4 3-7 8-8M9 14.500c4 0 8-3 10-10.500',
  dil: 'M4 5h16v11h-8l-4 4v-4H4zM8 9h8M8 12h5',
};
/** Renk yalnız süs: yanında hep dersin adı yazar. */
export const rozet = (dersId) => {
  const { tur } = dersBul(dersId);
  return s('svg', { viewBox: '0 0 24 24', class: `rozet r-${tur || 'diger'}`, 'aria-hidden': 'true' }, s('path', { d: ROZET[tur] ?? ROZET.turkce }));
};

/** Müfredat sırasıyla, içinde soru olan dersler. */
export const sirali = (dersMap) => [...DERSLER.map((d) => d.id), ...dersMap.keys()].filter((id, i, l) => dersMap.has(id) && l.indexOf(id) === i).map((id) => dersMap.get(id));

/** TYT ve AYT arasında tek dokunuş. Tek oturum varsa süzgeç gereksizdir, null döner. */
export function oturumSuz(idler, deger, degisince) {
  const o = ['TYT', 'AYT', 'YDT'].filter((x) => idler.some((id) => dersBul(id).oturum === x));
  if (o.length < 2) return null;
  return secenekler({ baslik: 'Oturum', cins: 'bolme', liste: [{ id: '', ad: 'Hepsi' }, ...o.map((x) => ({ id: x, ad: x }))], deger: o.includes(deger) ? deger : '', degisince });
}
export const oturumda = (id, oturum) => !oturum || dersBul(id).oturum === oturum;

export async function dersEkrani(kok, [id]) {
  const v = await veri();
  const d = dersOzeti(v.ozet).get(id);
  if (!d) { location.replace('#/bugun'); return null; }
  const basla = async (konu) => { if (await setBaslat('serbest', { ders: id, konu })) location.hash = '#/coz/serbest'; };
  const gelen = d.sorular.filter((x) => zamaniGeldi(x, v.gun) && !v.cozulenler.has(x.id)).length;
  const konular = d.konular.slice().sort((a, b) => (a.guc ?? 0.5) - (b.guc ?? 0.5) || b.sorular.length - a.sorular.length);
  kok.replaceChildren(
    h('div', { class: 'baslik-satir sol' }, ikonDugme('Geri', 'geri', () => history.length > 1 ? history.back() : (location.hash = '#/bugun')), rozet(id), h('h1', {}, dersBul(id).tamAd)),
    h('section', { class: 'ders-ust' },
      h('p', { class: 'buyuk-yazi' }, `${d.sayi} soru, ${d.ogrenilen} öğrenildi${gelen ? `, ${gelen} sorunun günü geldi` : ''}`),
      dugme('Bu dersten çöz', () => basla(null), { cins: 'ana buyuk', ikon: 'ileri', id: 'ders-coz' })),
    h('section', {}, h('h2', {}, 'Ya da tek konu seç'),
      h('ul', { class: 'konu-listesi' }, konular.map((k) => h('li', {}, h('button', { type: 'button', onclick: () => basla(k.konu) },
        h('span', { class: 'konu-ad' }, konuBul(k.konu).ad, h('small', {}, `${k.sorular.length} soru, ${k.ogrenilen} öğrenildi${konuBul(k.konu).eski ? `, ${KONU_M.eski}` : ''}`)),
        h('span', { class: `etiket ${k.durum.id}` }, k.durum.ad, k.durum.id === 'az' && h('small', {}, ` ${k.denemeler.length}/${EN_AZ_DENEME}`))))))));
  return null;
}

/** Dersler ızgarası: Bugün ekranında ders seçmek için. */
export function dersIzgarasi(v, oturum, sec) {
  return h('ul', { class: 'ders-izgara' }, sirali(dersOzeti(v.ozet)).filter((d) => oturumda(d.ders, oturum)).map((d) => {
    const gelen = d.sorular.filter((x) => zamaniGeldi(x, v.gun) && !v.cozulenler.has(x.id)).length;
    return h('li', {}, h('button', { type: 'button', onclick: () => sec(d.ders) }, rozet(d.ders),
      h('span', { class: 'konu-ad' }, dersBul(d.ders).tamAd, h('small', {}, `${d.sayi} soru${gelen ? `, ${gelen} günü geldi` : ''}`))));
  }));
}
