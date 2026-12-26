// Çizim tahtası: soru görseli ve yanındaki boş çalışma alanı tek tuvalin altında durur.
import { h, s, ikonDugme } from './ortak.js';
import { defterAc, cizgiEkle, cizgiSil, temizle, geriAl, silgiMi, cizebilir, yerlesim, cizgiParcasi, MUREKKEP } from '../mantik/cizim.js';
import { kutudaNokta } from '../mantik/inceleme.js';

const SILGI_YARICAP = 14;
const KENAR = 14;

/** salt: yalnız gösterir, çizilmez. */
export function tahtaAc({ blob, defter = defterAc(), kalemVar, kalemGorulunce, degisince: degisti = () => {}, salt = false }) {
  const url = URL.createObjectURL(blob);
  const resim = h('img', { src: url, alt: 'Soru', draggable: false });
  const tuval = h('canvas', { 'aria-label': 'Çizim alanı' });
  // İşaret ayrı katmandır: çizime ve kayda karışmaz, dokunmayı engellemez.
  const isaretYeri = s('svg', { class: 'isaret', 'aria-hidden': 'true' }), isaretNot = h('div', { class: 'isaret-not', hidden: true });
  const sahne = h('div', { class: `tahta ${salt ? 'salt' : ''}` }, resim, tuval, isaretYeri, isaretNot);
  let isaret = null, isaretAcik = true;
  const c = tuval.getContext('2d');
  let yer = { x: 0, y: 0, en: 1, boy: 1 };
  let arac = 'kalem', parmakAcik = false, sonKalem = -1e9;
  let aktif = null; // { id, silgi, cizgi }

  const parca = (cizgi, i) => cizgiParcasi(c, cizgi, i, yer);
  const ciz = () => {
    const dpr = devicePixelRatio || 1;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, tuval.width, tuval.height);
    c.strokeStyle = MUREKKEP; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const z of defter.cizgiler) for (let i = 0; i < z.n.length; i += 3) parca(z, i);
    if (aktif?.cizgi) for (let i = 0; i < aktif.cizgi.n.length; i += 3) parca(aktif.cizgi, i);
    dugmeler();
  };
  function isaretCiz() {
    isaretNot.hidden = true;
    isaretYeri.replaceChildren();
    if (!isaret || !isaretAcik || yer.en <= 1) return;
    const { kutu, tur, kesik, not } = isaret, W = sahne.clientWidth, H = sahne.clientHeight;
    // Yazının çevresinde pay kalsın; tek işaretlik hata da görünür bir halka alsın.
    const en = Math.max(34, kutu.en * yer.en + 22), boy = Math.max(30, kutu.boy * yer.boy + 18);
    const x = yer.x + (kutu.x + kutu.en / 2) * yer.en, y = yer.y + (kutu.y + kutu.boy / 2) * yer.boy;
    const kalem = { class: `isaret-cizgi i-${tur} ${kesik ? 'kesik' : ''}` };
    if (tur === 'hata') {
      // Elle çizilmiş gibi: ucu başladığı yeri biraz geçen halka. Uzun satırda köşeleri dolgun.
      const g = en / 2, b = boy / 2, q = en > boy * 2.4 ? 0.8 : 0.552, X = (v) => (x + v * g).toFixed(1), Y = (v) => (y + v * b).toFixed(1);
      isaretYeri.append(s('path', { ...kalem, d: `M${X(-0.35)} ${Y(-1.06)}C${X(q)} ${Y(-1.12)} ${X(1.04)} ${Y(-q)} ${X(1.02)} ${Y(0.02)}C${X(1)} ${Y(q)} ${X(q)} ${Y(1.05)} ${X(0)} ${Y(1.03)}C${X(-q)} ${Y(1.01)} ${X(-1.03)} ${Y(q)} ${X(-1.02)} ${Y(-0.02)}C${X(-1.01)} ${Y(-q)} ${X(-0.5)} ${Y(-0.98)} ${X(0.1)} ${Y(-0.96)}` }));
    } else isaretYeri.append(s('path', { ...kalem, d: `M${x - en / 2} ${y + boy / 2}q${en / 4} 5 ${en / 2} 1t${en / 2} -1` }));
    // Not, yazının ve sorunun en az örtüldüğü yana konur.
    isaretNot.textContent = not;
    isaretNot.className = `isaret-not i-${tur}`;
    isaretNot.hidden = false;
    const w = isaretNot.offsetWidth, n = isaretNot.offsetHeight, oturt = (v, ust) => Math.max(6, Math.min(ust, v));
    // Aynı satırda yazı varsa not satırın sonuna gider.
    let son = x + en / 2;
    for (const z of defter.cizgiler) for (let i = 0; i < z.n.length; i += 3) if (Math.abs(yer.y + z.n[i + 1] * yer.boy - y) < Math.max(n, boy) / 2) son = Math.max(son, yer.x + z.n[i] * yer.en + 6);
    const adaylar = [[x + en / 2 + 8, y - n / 2], [son + 8, y - n / 2], [x - w / 2, y + boy / 2 + 8], [x - w / 2, y - boy / 2 - n - 8], [x - en / 2 - w - 8, y - n / 2], [x + en / 2 - w, y + boy / 2 + 8], [x - en / 2, y + boy / 2 + 8]].map(([a, b], sira) => {
      const sol = oturt(a, W - w - 6), ust = oturt(b, H - n - 6), k = { x: (sol - yer.x) / yer.en, y: (ust - yer.y) / yer.boy, en: w / yer.en, boy: n / yer.boy };
      const halkaya = sol < x + en / 2 && sol + w > x - en / 2 && ust < y + boy / 2 && ust + n > y - boy / 2;
      const soruda = sol < yer.x + yer.en && sol + w > yer.x && ust < yer.y + yer.boy && ust + n > yer.y;
      return { sol, ust, puan: Math.min(400, kutudaNokta(defter.cizgiler, k) * 25) + (halkaya ? 500 : 0) + (soruda ? 20 : 0) + sira };
    });
    const { sol, ust } = adaylar.sort((a, b) => a.puan - b.puan)[0];
    Object.assign(isaretNot.style, { left: `${sol}px`, top: `${ust}px` });
  }
  // İşaretli yazı silinince işaretin anlamı kalmaz.
  const degisince = () => {
    if (isaret && !kutudaNokta(defter.cizgiler, isaret.kutu)) { isaret = null; isaretCiz(); }
    degisti();
  };
  const olc = () => {
    const w = sahne.clientWidth, b = sahne.clientHeight;
    if (!w || !b || !resim.naturalWidth) return;
    yer = yerlesim(defter, { en: w, boy: b }, { en: resim.naturalWidth, boy: resim.naturalHeight }, KENAR);
    Object.assign(resim.style, { left: `${yer.x}px`, top: `${yer.y}px`, width: `${yer.en}px`, height: `${yer.boy}px` });
    const dpr = devicePixelRatio || 1;
    tuval.width = Math.round(w * dpr); tuval.height = Math.round(b * dpr);
    ciz();
    isaretCiz();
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
    if (salt || aktif || !cizebilir(o, { kalemVar, parmakAcik })) return;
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
    /** { kutu, tur: 'hata' | 'kaldi', kesik, not } ya da null */
    isaretle(x) { isaret = x; isaretAcik = true; isaretCiz(); },
    isaretGoster(acik) { isaretAcik = acik; isaretCiz(); },
    /** Kalemle yazarken avuç şık düğmesine değerse dokunuş sayılmaz. */
    avucMu: (o) => o.pointerType === 'touch' && performance.now() - sonKalem < 500,
    kapat() { izle.disconnect(); URL.revokeObjectURL(url); },
  };
}
