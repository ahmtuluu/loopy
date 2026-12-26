// Çizim tahtası: soru görseli ve yanındaki boş çalışma alanı tek tuvalin altında durur.
import { h, ikonDugme } from './ortak.js';
import { defterAc, cizgiEkle, cizgiSil, temizle, geriAl, silgiMi, cizebilir, yerlesim } from '../mantik/cizim.js';

const MUREKKEP = '#1b3f8f';
const SILGI_YARICAP = 14;
const KENAR = 14;

export function tahtaAc({ blob, defter = defterAc(), kalemVar, kalemGorulunce, degisince = () => {} }) {
  const url = URL.createObjectURL(blob);
  const resim = h('img', { src: url, alt: 'Soru', draggable: false });
  const tuval = h('canvas', { 'aria-label': 'Çizim alanı' });
  const sahne = h('div', { class: 'tahta' }, resim, tuval);
  const c = tuval.getContext('2d');
  let yer = { x: 0, y: 0, en: 1, boy: 1 };
  let arac = 'kalem', parmakAcik = false, sonKalem = -1e9;
  let aktif = null; // { id, silgi, cizgi }

  const parca = (cizgi, i) => {
    const n = cizgi.n, k = cizgi.k * yer.en;
    const x = (j) => yer.x + n[j] * yer.en, y = (j) => yer.y + n[j + 1] * yer.boy;
    c.lineWidth = Math.max(0.7, k * (0.45 + 1.1 * n[i + 2]));
    c.beginPath();
    if (i === 0) { c.moveTo(x(0), y(0)); c.lineTo(x(0) + 0.01, y(0)); } else {
      // Ara noktaların ortasından geçen eğri köşeleri yumuşatır.
      const a = Math.max(0, i - 6), b = i - 3;
      c.moveTo((x(a) + x(b)) / 2, (y(a) + y(b)) / 2);
      c.quadraticCurveTo(x(b), y(b), (x(b) + x(i)) / 2, (y(b) + y(i)) / 2);
      if (i === n.length - 3) c.lineTo(x(i), y(i));
    }
    c.stroke();
  };
  const ciz = () => {
    const dpr = devicePixelRatio || 1;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, tuval.width, tuval.height);
    c.strokeStyle = MUREKKEP; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const z of defter.cizgiler) for (let i = 0; i < z.n.length; i += 3) parca(z, i);
    if (aktif?.cizgi) for (let i = 0; i < aktif.cizgi.n.length; i += 3) parca(aktif.cizgi, i);
    dugmeler();
  };
  const olc = () => {
    const w = sahne.clientWidth, b = sahne.clientHeight;
    if (!w || !b || !resim.naturalWidth) return;
    yer = yerlesim(defter, { en: w, boy: b }, { en: resim.naturalWidth, boy: resim.naturalHeight }, KENAR);
    Object.assign(resim.style, { left: `${yer.x}px`, top: `${yer.y}px`, width: `${yer.en}px`, height: `${yer.boy}px` });
    const dpr = devicePixelRatio || 1;
    tuval.width = Math.round(w * dpr); tuval.height = Math.round(b * dpr);
    ciz();
  };

  const nokta = (o) => {
    const r = tuval.getBoundingClientRect();
    return [(o.clientX - r.left - yer.x) / yer.en, (o.clientY - r.top - yer.y) / yer.boy];
  };
  const ekle = (o) => {
    const [x, y] = nokta(o);
    aktif.cizgi.n.push(x, y, o.pointerType === 'pen' ? o.pressure : 0.5);
  };
  // Hızlı çekilen silgi aradaki çizgileri atlamasın diye iki olay arası da taranır.
  const sil = (o) => {
    const [x, y] = nokta(o), [ex, ey] = aktif.son ?? [x, y];
    const adim = Math.max(1, Math.ceil(Math.hypot((x - ex) * yer.en, (y - ey) * yer.boy) / SILGI_YARICAP));
    let silinen = 0;
    for (let i = 1; i <= adim; i++) silinen += cizgiSil(defter, ex + ((x - ex) * i) / adim, ey + ((y - ey) * i) / adim, SILGI_YARICAP, yer.en, yer.boy);
    aktif.son = [x, y];
    if (silinen) { ciz(); degisince(); }
  };

  tuval.addEventListener('pointerdown', (o) => {
    if (o.pointerType === 'pen') {
      sonKalem = performance.now();
      if (!kalemVar) { kalemVar = true; kalemGorulunce?.(); }
      // Kalemden önce avuç değdiyse yarım kalan parmak çizgisi atılır.
      if (aktif?.tur === 'touch') { aktif = null; ciz(); }
      dugmeler();
    }
    if (aktif || !cizebilir(o, { kalemVar, parmakAcik })) return;
    o.preventDefault();
    tuval.setPointerCapture(o.pointerId);
    aktif = { id: o.pointerId, tur: o.pointerType, silgi: silgiMi(o, arac), cizgi: null };
    sahne.classList.toggle('siliyor', aktif.silgi);
    if (aktif.silgi) { sil(o); return; }
    aktif.cizgi = { n: [], k: 2.4 / yer.en };
    ekle(o);
    parca(aktif.cizgi, 0);
  });
  tuval.addEventListener('pointermove', (o) => {
    if (aktif?.id !== o.pointerId) return;
    if (o.pointerType === 'pen') sonKalem = performance.now();
    const olaylar = o.getCoalescedEvents?.() ?? [];
    for (const x of olaylar.length ? olaylar : [o]) {
      if (aktif.silgi) sil(x); else { ekle(x); parca(aktif.cizgi, aktif.cizgi.n.length - 3); }
    }
  });
  const bitir = (o) => {
    if (aktif?.id !== o.pointerId) return;
    if (o.pointerType === 'pen') sonKalem = performance.now();
    if (aktif.cizgi && o.type === 'pointerup') { cizgiEkle(defter, aktif.cizgi); degisince(); }
    aktif = null;
    sahne.classList.remove('siliyor');
    ciz();
  };
  tuval.addEventListener('pointerup', bitir);
  tuval.addEventListener('pointercancel', bitir);
  // Kalemin yan düğmesi Android'de menü açmasın.
  tuval.addEventListener('contextmenu', (o) => o.preventDefault());

  const aracSec = (a) => { arac = a; dugmeler(); };
  const kalemD = ikonDugme('Kalem', 'kalem', () => aracSec('kalem'));
  const silgiD = ikonDugme('Silgi', 'silgi', () => aracSec('silgi'));
  const geriD = ikonDugme('Son çizimi geri al', 'geri', () => { geriAl(defter); ciz(); degisince(); });
  const temizD = ikonDugme('Çizimi temizle', 'temizle', () => { temizle(defter); ciz(); degisince(); });
  const parmakD = ikonDugme('Parmakla da çiz', 'parmak', () => { parmakAcik = !parmakAcik; dugmeler(); });
  function dugmeler() {
    kalemD.setAttribute('aria-pressed', arac === 'kalem');
    silgiD.setAttribute('aria-pressed', arac === 'silgi');
    parmakD.setAttribute('aria-pressed', parmakAcik);
    parmakD.hidden = !kalemVar;
    geriD.disabled = !defter.gecmis.length;
    temizD.disabled = !defter.cizgiler.length;
  }
  const araclar = h('div', { class: 'araclar', role: 'toolbar', 'aria-label': 'Çizim araçları' }, kalemD, silgiD, geriD, temizD, parmakD);
  dugmeler();

  const izle = new ResizeObserver(olc);
  izle.observe(sahne);
  resim.addEventListener('load', olc);
  return {
    sahne, araclar, defter,
    /** Kalemle yazarken avuç şık düğmesine değerse dokunuş sayılmaz. */
    avucMu: (o) => o.pointerType === 'touch' && performance.now() - sonKalem < 500,
    kapat() { izle.disconnect(); URL.revokeObjectURL(url); },
  };
}
