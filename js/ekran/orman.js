// Orman sekmesi: sahne ekranın büyük kısmını kaplar, sayılar ve kurallar altında durur.
import { h, ikonDugme, simge, ayarDislisi } from './ortak.js';
import { ayarlar, ayarla, veri } from '../durum.js';
import { ormanHesapla, agacGunleri, agacBilgisi, UNVANLAR } from '../mantik/orman.js';
import { gunYaz } from '../mantik/tarih.js';
import { manzara, ormanSahnesi, vakit } from './orman-cizim.js';
import { GERI_M, ORMAN_M as M } from '../metinler.js';

const isik = () => vakit(new Date().getHours());

const ilerlemeCubugu = (o) => {
  const ic = h('i', { 'aria-hidden': 'true' });
  ic.style.width = `${Math.round(o.oran * 100)}%`;
  return h('span', { class: 'cubuk' }, ic);
};

/** Bugün ekranındaki küçük önizleme. Bütünü tek bağlantıdır. */
export function ormanKarti(v) {
  const o = ormanHesapla(v.denemeler), genis = innerWidth >= 700;
  return h('a', { class: 'orman-kart', href: '#/orman', id: 'orman-kart' },
    manzara(o, { W: genis ? 900 : 480, H: genis ? 250 : 210, solgun: v.solma.solgun, alcak: true, isik: isik(), etiket: M.resim(o, v.solma.solgun) }),
    h('span', { class: 'orman-alt' }, h('span', { class: 'konu-ad' }, M.durum(o), h('small', {}, M.kalan(o))), simge('ileri')));
}

export async function ormanEkrani(kok) {
  const v = await veri();
  const o = ormanHesapla(v.denemeler), { solgun, mola } = v.solma, gunler = agacGunleri(v.denemeler);
  let yeniden = ayarlar.ormanGorulen ?? 0, secili = null, canli = null, olcu = '';
  const yer = h('div', { class: 'orman-sahne' });
  const kunye = h('div', { class: 'agac-kunye', role: 'status', hidden: true });
  const sec = (no) => {
    secili = no;
    canli?.isaretle(no);
    kunye.hidden = no === null;
    if (no === null) return;
    kunye.replaceChildren(
      ikonDugme(M.oncekiAgac, 'onceki', () => sec((no + o.agac - 1) % o.agac), { id: 'agac-onceki' }),
      h('span', {}, h('strong', {}, M.agac(no + 1, M.tur[agacBilgisi(no).tur])), h('small', {}, M.agacGun(gunYaz(gunler[no], true)))),
      ikonDugme(M.sonrakiAgac, 'ileri', () => sec((no + 1) % o.agac), { id: 'agac-sonraki' }));
  };
  kok.replaceChildren(
    h('div', { class: 'baslik-satir' }, h('h1', {}, M.baslik), ayarDislisi('orman')),
    h('div', { class: 'orman-ust' }, yer, kunye),
    h('div', { class: 'iki-sutun esit' },
      h('section', {},
        h('p', { class: 'buyuk-yazi' }, M.durum(o)),
        ilerlemeCubugu(o),
        h('p', {}, M.kalan(o)),
        h('p', { class: solgun ? 'solma-notu' : 'ipucu', id: 'solma-notu' }, mola ? GERI_M.mola : solgun ? M.solgun(solgun) : M.canli),
        h('p', { class: 'ipucu' }, M.saksi, o.agac > 0 && ` ${M.dokun}`),
        h('h2', {}, M.yollar),
        h('ol', { class: 'orman-yolu' }, UNVANLAR.slice(1).map((u) => h('li', { class: o.agac >= u.agac ? 'oldu' : '' },
          h('i', { class: `yuvarlak d${o.agac >= u.agac ? 3 : 0}`, 'aria-hidden': 'true' }), h('span', {}, u.ad), h('span', { class: 'sayi' }, `${u.agac} ağaç`)))),
        h('p', { class: 'ipucu' }, M.unvan(o))),
      h('section', {}, h('h2', {}, M.nasil), h('ul', { class: 'orman-kural' }, M.kurallar.map((x) => h('li', {}, x))))));

  // Sahne kutunun ölçüsüne göre çizilir; tablet dönünce yeniden kurulur.
  const kur = () => {
    const yeni = `${yer.clientWidth}x${yer.clientHeight}`;
    if (!yer.clientWidth || yeni === olcu) return;
    olcu = yeni;
    canli = ormanSahnesi(yer, o, { solgun, etiket: M.resim(o, solgun), yeniden, isik: isik(), secince: sec });
    yeniden = Infinity;
    yer.replaceChildren(canli.sahne);
    canli.isaretle(secili);
  };
  const olc = new ResizeObserver(kur);
  olc.observe(yer);
  // Sahne görünmüyorsa hareket durur: pil gitmesin.
  let gorunur = true;
  const durdur = () => yer.classList.toggle('dursun', document.hidden || !gorunur);
  const bak = new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; durdur(); });
  bak.observe(yer);
  document.addEventListener('visibilitychange', durdur);
  if (o.agac !== (ayarlar.ormanGorulen ?? 0)) ayarla('ormanGorulen', o.agac).catch(() => {});
  return () => { olc.disconnect(); bak.disconnect(); document.removeEventListener('visibilitychange', durdur); };
}
