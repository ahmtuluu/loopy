// Kırpma ve döndürme penceresi. { blob, kucuk, en, boy } ya da vazgeçilince null döner.
import { h, dugme, ikonDugme, bildir } from './ortak.js';
import { dosyayiAc, dondur, fotoHazirla } from '../servis/foto.js';
import { hataMetni } from '../veri/depo.js';

const EN_AZ = 0.06;
const KOSELER = [['sol ust', 'Sol üst köşe', 0, 0], ['sag ust', 'Sağ üst köşe', 1, 0], ['sol alt', 'Sol alt köşe', 0, 1], ['sag alt', 'Sağ alt köşe', 1, 1]];
const sinirla = (v, a, b) => Math.min(b, Math.max(a, v));

export async function kirp(dosya, baslik = 'Soruyu çerçevele') {
  let kaynak = await dosyayiAc(dosya);
  let k = { x: 0.03, y: 0.03, en: 0.94, boy: 0.94 };
  const tuval = h('canvas', { class: 'kirp-resim' });
  const cerceve = h('div', { class: 'kirp-cerceve' });
  const sahne = h('div', { class: 'kirp-sahne' }, tuval, cerceve);
  const alan = h('div', { class: 'kirp-alan' }, sahne);

  const yerlestir = () => {
    Object.assign(cerceve.style, { left: `${k.x * 100}%`, top: `${k.y * 100}%`, width: `${k.en * 100}%`, height: `${k.boy * 100}%` });
  };
  const ciz = () => {
    const o = Math.min((alan.clientWidth - 40) / kaynak.width, (alan.clientHeight - 40) / kaynak.height);
    const en = Math.max(1, kaynak.width * o), boy = Math.max(1, kaynak.height * o);
    Object.assign(sahne.style, { width: `${en}px`, height: `${boy}px` });
    const dpr = Math.min(2, devicePixelRatio || 1);
    tuval.width = Math.round(en * dpr); tuval.height = Math.round(boy * dpr);
    const c = tuval.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(kaynak, 0, 0, tuval.width, tuval.height);
    yerlestir();
  };
  const koseOynat = (sx, sy, dx, dy, b) => {
    const sag = b.x + b.en, alt = b.y + b.boy;
    const n = { ...b };
    if (sx) n.en = sinirla(b.en + dx, EN_AZ, 1 - b.x);
    else { n.x = sinirla(b.x + dx, 0, sag - EN_AZ); n.en = sag - n.x; }
    if (sy) n.boy = sinirla(b.boy + dy, EN_AZ, 1 - b.y);
    else { n.y = sinirla(b.y + dy, 0, alt - EN_AZ); n.boy = alt - n.y; }
    k = n;
    yerlestir();
  };
  const surukle = (el, oynat) => {
    let bas = null;
    el.addEventListener('pointerdown', (o) => {
      o.preventDefault(); o.stopPropagation();
      el.setPointerCapture(o.pointerId);
      el.focus?.();
      bas = { x: o.clientX, y: o.clientY, k: { ...k }, id: o.pointerId };
    });
    el.addEventListener('pointermove', (o) => {
      if (bas?.id !== o.pointerId) return;
      const r = sahne.getBoundingClientRect();
      oynat((o.clientX - bas.x) / r.width, (o.clientY - bas.y) / r.height, bas.k);
    });
    for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { bas = null; });
  };
  surukle(cerceve, (dx, dy, b) => {
    k = { ...b, x: sinirla(b.x + dx, 0, 1 - b.en), y: sinirla(b.y + dy, 0, 1 - b.boy) };
    yerlestir();
  });
  for (const [cins, etiket, sx, sy] of KOSELER) {
    const t = h('button', { type: 'button', class: `tutamac ${cins}`, 'aria-label': `${etiket}, ok tuşlarıyla taşınır` });
    surukle(t, (dx, dy, b) => koseOynat(sx, sy, dx, dy, b));
    t.addEventListener('keydown', (o) => {
      const y = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[o.key];
      if (y) { o.preventDefault(); koseOynat(sx, sy, y[0] * 0.01, y[1] * 0.01, k); }
    });
    cerceve.append(t);
  }

  return new Promise((ok) => {
    let sonuc = null;
    const kullan = dugme('Kullan', async () => {
      kullan.disabled = true;
      try { sonuc = await fotoHazirla(kaynak, k); d.close(); } catch (e) { kullan.disabled = false; bildir(hataMetni(e)); }
    }, { cins: 'ana', ikon: 'dogru' });
    const d = h('dialog', { class: 'kirp', 'aria-label': baslik },
      h('header', {}, ikonDugme('Vazgeç', 'kapat', () => d.close()), h('h2', {}, baslik)),
      alan,
      h('footer', {}, dugme('Döndür', () => {
        kaynak = dondur(kaynak);
        k = { x: 1 - k.y - k.boy, y: k.x, en: k.boy, boy: k.en };
        ciz();
      }, { ikon: 'dondur' }), kullan));
    const izle = new ResizeObserver(ciz);
    d.addEventListener('close', () => { izle.disconnect(); d.remove(); kaynak = null; ok(sonuc); });
    document.body.append(d);
    d.showModal();
    izle.observe(alan);
    kullan.focus();
  });
}
