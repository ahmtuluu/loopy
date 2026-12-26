// Orman ekranı: ağaçlar, sıradaki büyüme ve kurallar.
import { h, ikonDugme, simge } from './ortak.js';
import { ayarlar, ayarla, veri } from '../durum.js';
import { ormanHesapla, UNVANLAR } from '../mantik/orman.js';
import { manzara } from './orman-cizim.js';
import { GERI_M, ORMAN_M as M } from '../metinler.js';

const genisMi = () => innerWidth >= 700;

export const ilerlemeCubugu = (o) => {
  const ic = h('i', { 'aria-hidden': 'true' });
  ic.style.width = `${Math.round(o.oran * 100)}%`;
  return h('span', { class: 'cubuk' }, ic);
};

/** Bugün ekranındaki küçük önizleme. Bütünü tek bağlantıdır. */
export function ormanKarti(v) {
  const o = ormanHesapla(v.denemeler);
  return h('a', { class: 'orman-kart', href: '#/orman', id: 'orman-kart' },
    manzara(o, { solgun: v.solma.solgun, genis: genisMi(), alcak: true, etiket: M.resim(o, v.solma.solgun) }),
    h('span', { class: 'orman-alt' }, h('span', { class: 'konu-ad' }, M.durum(o), h('small', {}, M.kalan(o))), simge('ileri')));
}

export async function ormanEkrani(kok) {
  const v = await veri();
  const o = ormanHesapla(v.denemeler), { solgun, mola } = v.solma;
  const yeniden = ayarlar.ormanGorulen ?? 0;
  kok.replaceChildren(
    h('div', { class: 'baslik-satir sol' }, ikonDugme('Bugün ekranına dön', 'geri', () => { location.hash = '#/bugun'; }, { id: 'orman-geri' }), h('h1', {}, M.baslik)),
    h('div', { class: 'orman-sahne' }, manzara(o, { solgun, genis: genisMi(), etiket: M.resim(o, solgun), yeniden })),
    h('div', { class: 'iki-sutun esit' },
      h('section', {},
        h('p', { class: 'buyuk-yazi' }, M.durum(o)),
        ilerlemeCubugu(o),
        h('p', {}, M.kalan(o)),
        h('p', { class: solgun ? 'solma-notu' : 'ipucu', id: 'solma-notu' }, mola ? GERI_M.mola : solgun ? M.solgun(solgun) : M.canli),
        h('h2', {}, M.yollar),
        h('ol', { class: 'orman-yolu' }, UNVANLAR.slice(1).map((u) => h('li', { class: o.agac >= u.agac ? 'oldu' : '' },
          h('i', { class: `yuvarlak d${o.agac >= u.agac ? 3 : 0}`, 'aria-hidden': 'true' }), h('span', {}, u.ad), h('span', { class: 'sayi' }, `${u.agac} ağaç`)))),
        h('p', { class: 'ipucu' }, M.unvan(o))),
      h('section', {}, h('h2', {}, M.nasil), h('ul', { class: 'orman-kural' }, M.kurallar.map((x) => h('li', {}, x))))));
  if (o.agac !== yeniden) ayarla('ormanGorulen', o.agac).catch(() => {});
  return null;
}
