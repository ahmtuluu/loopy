import { DAMGA, LOGO, KIMLIK } from '../kimlik.js';
import * as depo from '../veri/depo.js';

const SVG = 'http://www.w3.org/2000/svg';

/** Öğe kurucu. Metin her zaman textContent olarak girer, HTML yorumlanmaz. */
export function h(etiket, ozellik = {}, ...cocuk) {
  const el = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellik ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...cocuk.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

export function s(etiket, ozellik = {}, ...cocuk) {
  const el = document.createElementNS(SVG, etiket);
  for (const [k, v] of Object.entries(ozellik)) el.setAttribute(k, v);
  el.append(...cocuk);
  return el;
}

const SIMGELER = {
  bugun: 'M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM8.500 12.200l2.500 2.500 4.500-5',
  ekle: 'M12 5v14M5 12h14',
  havuz: 'M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z',
  profil: 'M5 20V11M12 20V4M19 20v-6',
  ayarlar: 'M18.7 10.2L21.1 10.4L21.1 13.6L18.7 13.8L18.0 15.4L19.5 17.3L17.3 19.5L15.4 18.0L13.8 18.7L13.6 21.1L10.4 21.1L10.2 18.7L8.6 18.0L6.7 19.5L4.5 17.3L6.0 15.4L5.3 13.8L2.9 13.6L2.9 10.4L5.3 10.2L6.0 8.6L4.5 6.7L6.7 4.5L8.6 6.0L10.2 5.3L10.4 2.9L13.6 2.9L13.8 5.3L15.4 6.0L17.3 4.5L19.5 6.7L18.0 8.6zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  orman: 'M8.500 21v-5M8.500 16c-3 0-5-1.900-5-4.300 0-1.700 1-2.900 2-3.500C5.500 5.500 6.500 4 8.500 4s3 1.500 3 4.200c1 .600 2 1.800 2 3.500 0 2.400-2 4.300-5 4.300zM17.500 21v-3M17.500 8.500l3.500 9.500h-7',
  kapat: 'M6 6l12 12M18 6L6 18',
  geri: 'M9 7L4 12l5 5M4.500 12H15a5 5 0 0 1 0 10h-2',
  kalem: 'M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3.500 3.500L8.500 19zM14.500 6l3.500 3.500',
  silgi: 'M9 20h11M5.200 15.200l9-9a2 2 0 0 1 2.800 0l3 3a2 2 0 0 1 0 2.800L12 20H9l-3.800-3.800a.700.700 0 0 1 0-1zM10 10.500l5.500 5.500',
  temizle: 'M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13',
  parmak: 'M9 12V5.500a1.500 1.500 0 0 1 3 0V11M12 11V9.500a1.500 1.500 0 0 1 3 0V12M15 12v-1a1.500 1.500 0 0 1 3 0v4a6 6 0 0 1-6 6c-3 0-4-1.500-6.500-5.500a1.400 1.400 0 0 1 2.300-1.500L9 15.500V12',
  kamera: 'M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2.500h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500zM15.500 13a3.500 3.500 0 1 1-7 0 3.500 3.500 0 0 1 7 0z',
  galeri: 'M4 6a1.500 1.500 0 0 1 1.500-1.500h13A1.500 1.500 0 0 1 20 6v12a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18zM4 16l4.500-4.500 4 4 2.500-2.500 5 5M15.500 9.500h.01',
  dondur: 'M19 12a7 7 0 1 1-2.500-5.400M17 3v4h-4',
  dogru: 'M5 12.500l4.500 4.500L19 7',
  yanlis: 'M7 7l10 10M17 7L7 17',
  ileri: 'M9 5l7 7-7 7',
  onceki: 'M15 5l-7 7 7 7',
  uyari: 'M12 4.500L21 19.500H3zM12 10v4.500M12 17h.010',
  ipucu: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.800 10.600c.700.600.800 1.200.800 1.900h6c0-.700.100-1.300.800-1.900A6 6 0 0 0 12 3z',
  oynat: 'M8 5.500v13l10.500-6.500z',
  duraklat: 'M9 6v12M15 6v12',
  tamekran: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  saat: 'M12 7v5l3.500 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  asagi: 'M6 9.500l6 6 6-6',
  indir: 'M12 4v11M7.500 11L12 15.500 16.500 11M5 20h14',
  yukle: 'M12 16V5M7.500 9L12 4.500 16.500 9M5 20h14',
};
export const simge = (ad) => s('svg', { viewBox: '0 0 24 24', class: 'simge', 'aria-hidden': 'true' }, s('path', { d: SIMGELER[ad] }));

export const logo = () => s('svg', { viewBox: '34 60 444 336', class: 'logo', 'aria-hidden': 'true' },
  s('path', { d: LOGO.ilmek, class: 'logo-ilmek' }),
  s('circle', { cx: LOGO.soru.x, cy: LOGO.soru.y, r: LOGO.soru.r, class: 'logo-soru' }));

export const damga = () => s('svg', { viewBox: DAMGA.kutu, class: 'damga', role: 'img', 'aria-label': KIMLIK.imza.join(' ') },
  ...DAMGA.cerceve.map((c) => s('rect', { x: c.x, y: c.y, width: c.en, height: c.boy, rx: c.r, 'stroke-width': c.kalinlik })),
  ...DAMGA.harfler.map((x) => s('path', { d: x.yol, transform: x.donusum, 'stroke-width': x.kalinlik })));

export const dugme = (yazi, onclick, { cins = '', ikon = null, ...gerisi } = {}) =>
  h('button', { type: 'button', class: `dugme ${cins}`, onclick, ...gerisi }, ikon && simge(ikon), h('span', {}, yazi));
export const ikonDugme = (etiket, ikon, onclick, ek = {}) =>
  h('button', { type: 'button', 'aria-label': etiket, title: etiket, onclick, ...ek, class: `ikon-dugme ${ek.class ?? ''}` }, simge(ikon));

/** Radyo grubu. deger null olabilir; birakilir=true ise seçiliye yeniden basınca seçim kalkar. */
let grupNo = 0;
export function secenekler({ baslik, liste, deger = null, degisince, cins = 'cip', birakilir = false }) {
  const ad = `grup${++grupNo}`;
  let secili = deger;
  return h('div', { role: 'radiogroup', 'aria-label': baslik, class: `secenekler ${cins}ler` }, liste.map((x) => {
    const giris = h('input', {
      type: 'radio', name: ad, value: x.id, checked: x.id === deger,
      onchange: () => { secili = x.id; degisince(x.id); },
      onclick: () => {
        if (birakilir && giris.dataset.once === '1') { giris.checked = false; secili = null; degisince(null); }
        giris.dataset.once = '0';
      },
    });
    const etiket = h('label', { class: cins, onpointerdown: () => { giris.dataset.once = secili === x.id ? '1' : '0'; } },
      giris, h('span', {}, x.simge, x.ad, x.aciklama && h('small', {}, x.aciklama)));
    return etiket;
  }));
}

/** Optik yuvarlak: seviye 0..3 kadar dolu. */
export const yuvarlak = (seviye, ek = '') => h('i', { class: `yuvarlak d${seviye} ${ek}`, 'aria-hidden': 'true' });

/** Ayarlar menüde değil, ana ekranların sağ üstündeki dişlide. nereden: geri dönülecek ekran. */
export const ayarDislisi = (nereden) => h('a', { class: 'ikon-dugme ayar-disli', href: `#/ayarlar/${nereden}`, 'aria-label': 'Ayarlar', title: 'Ayarlar' }, simge('ayarlar'));

let bildirimSuresi;
export function bildir(metin, { eylem, eylemAdi, sure = 5000, kalici = false } = {}) {
  const yer = document.getElementById('bildirim');
  clearTimeout(bildirimSuresi);
  const kapat = () => { yer.replaceChildren(); };
  yer.replaceChildren(h('div', { class: 'bildirim' }, h('span', {}, metin),
    eylem && h('button', { type: 'button', onclick: () => { kapat(); eylem(); } }, eylemAdi)));
  if (!kalici) bildirimSuresi = setTimeout(kapat, eylem ? Math.max(sure, 8000) : sure);
}

/** Küçük soru kutusu. Seçilen eylemin kimliğini, vazgeçilirse null döner. */
export function sor(baslik, metin, eylemler) {
  return new Promise((ok) => {
    const d = h('dialog', { class: 'sorgu', 'aria-label': baslik }, h('h2', {}, baslik), h('p', {}, metin),
      h('div', { class: 'sorgu-eylem' }, eylemler.map((e) => dugme(e.ad, () => d.close(e.id), { cins: e.cins ?? '' })),
        dugme('Vazgeç', () => d.close(''), { cins: 'sade' })));
    d.addEventListener('close', () => { d.remove(); ok(d.returnValue || null); });
    document.body.append(d);
    d.showModal();
  });
}

/**
 * Çözüm fotoğrafı üstten başlayarak parça parça açılır: bir satır görüp devamını kendin getir.
 * Kaç parça açıldığı pencere kapanınca unutulur.
 */
export function kademeliGoster(blob, aciklama) {
  const url = URL.createObjectURL(blob);
  let oran = 0.3;
  const resim = h('img', { src: url, alt: `${aciklama}, üst kısmı` });
  const perde = h('div', { class: 'perde' }, resim);
  const kaydir = h('div', { class: 'perde-kaydir' }, perde);
  const olc = () => { perde.style.height = `${Math.ceil(resim.offsetHeight * oran)}px`; };
  const ac = (yeni) => {
    oran = Math.min(1, yeni);
    if (oran >= 0.99) { oran = 1; resim.alt = aciklama; daha.disabled = true; hepsi.disabled = true; }
    olc();
    kaydir.scrollTo({ top: perde.offsetHeight });
  };
  const daha = dugme('Biraz daha aç', () => ac(oran + 0.2), { cins: 'ana', ikon: 'asagi', id: 'daha-ac' });
  const hepsi = dugme('Hepsini aç', () => ac(1));
  const d = h('dialog', { class: 'tam-ekran kademeli', 'aria-label': aciklama }, kaydir, h('div', { class: 'perde-eylem' }, daha, hepsi),
    ikonDugme('Kapat', 'kapat', () => d.close(), { class: 'tam-ekran-kapat' }));
  const izle = new ResizeObserver(olc);
  izle.observe(resim);
  d.addEventListener('close', () => { izle.disconnect(); URL.revokeObjectURL(url); d.remove(); });
  document.body.append(d);
  d.showModal();
}

export function buyukGoster(blob, aciklama) {
  const url = URL.createObjectURL(blob);
  const d = h('dialog', { class: 'tam-ekran', 'aria-label': aciklama },
    h('img', { src: url, alt: aciklama }), ikonDugme('Kapat', 'kapat', () => d.close(), { class: 'tam-ekran-kapat' }));
  d.addEventListener('close', () => { URL.revokeObjectURL(url); d.remove(); });
  document.body.append(d);
  d.showModal();
}

/** Ekrana bağlı blob adresleri: ekran kapanınca hepsi bırakılır. */
export function adresHavuzu() {
  const liste = [];
  return {
    al(blob) { const u = URL.createObjectURL(blob); liste.push(u); return u; },
    birak() { liste.splice(0).forEach((u) => URL.revokeObjectURL(u)); },
  };
}

/** Küçük resim yalnız görününce veritabanından okunur. */
export function tembelResimler(adresler) {
  const g = new IntersectionObserver((olaylar) => {
    for (const o of olaylar) {
      if (!o.isIntersecting) continue;
      g.unobserve(o.target);
      depo.foto(o.target.dataset.foto).then((f) => { if (f) o.target.src = adresler.al(f.kucuk); }).catch(() => {});
    }
  }, { rootMargin: '300px' });
  return {
    resim(fotoId, alt) {
      const r = h('img', { alt, class: 'kucuk-resim' });
      r.dataset.foto = fotoId;
      g.observe(r);
      return r;
    },
    kapat: () => g.disconnect(),
  };
}

/** Gizli dosya girişi açar. Kamera ve galeri ayrı düğme olmalı; capture galeriyi kapatır. */
export function dosyaGirisi({ kamera = false, kabul = 'image/*', kimlik, secilince }) {
  return h('input', {
    type: 'file', id: kimlik, accept: kabul || null, capture: kamera ? 'environment' : null, class: 'gizli', tabIndex: -1, 'aria-hidden': 'true',
    onchange: (o) => { const f = o.target.files[0]; o.target.value = ''; if (f) secilince(f); },
  });
}
