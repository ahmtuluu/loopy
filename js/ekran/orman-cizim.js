// Orman çizimi: bütün ağaçlar burada SVG yollarıyla çizilir, dış görsel yoktur.
// Renkler stil.css'te. Solma da orada: .solgun-1 … .solgun-4 yaprak rengini kuruya yaklaştırır.
import { s } from './ortak.js';
import { agacBilgisi } from '../mantik/orman.js';

const p = (cins, d) => s('path', { class: cins, d });
const c = (cins, x, y, r) => s('circle', { class: cins, cx: x, cy: y, r });
const e = (cins, x, y, rx, ry) => s('ellipse', { class: cins, cx: x, cy: y, rx, ry });

// Kök (0,0) noktasında, yukarısı eksi. Olgun ağaç yaklaşık 100 birim boyunda.
const AGACLAR = {
  mese: () => [
    p('o-govde', 'M-6 0C-4 -14 -5 -26 -4 -40L-17 -56L-13 -59L-2 -48L0 -66L4 -66L4 -47L16 -58L19 -54L6 -38C5 -24 6 -12 8 0Z'),
    c('o-koyu', -20, -58, 18), c('o-koyu', 21, -58, 18), c('o-koyu', 0, -54, 17),
    c('o-orta', -13, -72, 20), c('o-orta', 14, -73, 19), c('o-orta', 0, -84, 17), c('o-orta', 2, -64, 18),
    c('o-acik', -9, -82, 11), c('o-acik', -21, -68, 8), c('o-acik', 9, -88, 7),
  ],
  cam: () => [
    p('o-govde', 'M-4 0L-3 -22H3L4 0Z'),
    p('o-koyu', 'M0 -56L25 -17Q12 -23 6 -16Q0 -23 -6 -16Q-12 -23 -25 -17Z'),
    p('o-orta', 'M0 -56L-25 -17Q-12 -23 -6 -16Q-3 -20 0 -19Z'),
    p('o-koyu', 'M0 -80L20 -42Q10 -47 5 -41Q0 -47 -5 -41Q-10 -47 -20 -42Z'),
    p('o-orta', 'M0 -80L-20 -42Q-10 -47 -5 -41Q-2 -45 0 -44Z'),
    p('o-koyu', 'M0 -104L14 -66Q7 -70 3 -65Q0 -70 -3 -65Q-7 -70 -14 -66Z'),
    p('o-acik', 'M0 -104L-14 -66Q-7 -70 -3 -65Q-1 -68 0 -68Z'),
  ],
  hus: () => [
    p('o-ak', 'M-3.500 0L-2 -70H2L3.500 0Z'),
    p('o-cizik', 'M-3 -8H0M0.500 -17H3M-2.500 -27H0.500M0 -37H2.500M-2 -46H0'),
    e('o-koyu', 9, -58, 14, 20), e('o-koyu', -10, -56, 12, 17),
    e('o-acik', -5, -74, 14, 21), e('o-orta', 6, -80, 12, 20), e('o-acik', 2, -92, 8, 12),
    e('o-ucuk', -8, -80, 5, 9), e('o-ucuk', 5, -66, 5, 7),
  ],
  selvi: () => [
    p('o-govde', 'M-3 0L-2.500 -14H2.500L3 0Z'),
    p('o-koyu', 'M0 -110C11 -84 15 -52 12 -28C10 -13 4 -9 0 -9C-4 -9 -10 -13 -12 -28C-15 -52 -11 -84 0 -110Z'),
    p('o-orta', 'M0 -110C3 -84 4 -52 2 -28C1 -13 0 -10 -2 -9C-8 -11 -11 -18 -12 -28C-15 -52 -11 -84 0 -110Z'),
    p('o-acik', 'M-2 -92C-1 -72 -3 -50 -6 -34C-10 -52 -8 -76 -2 -92Z'),
  ],
  akasya: () => [
    p('o-govde', 'M-4 0C-3 -16 -2 -24 -4 -32C-9 -46 -18 -52 -24 -58L-20 -60C-12 -55 -5 -48 -1 -40C2 -50 9 -56 18 -62L21 -59C12 -52 6 -44 4 -32C3 -20 4 -10 6 0Z'),
    e('o-koyu', 0, -60, 40, 11), e('o-orta', -15, -67, 24, 11), e('o-orta', 17, -67, 22, 10),
    e('o-acik', -2, -75, 24, 9), e('o-ucuk', -13, -76, 9, 4),
  ],
  elma: () => [
    p('o-govde', 'M-5 0C-3 -14 -4 -22 -4 -32L-12 -44L-8 -46L0 -38L8 -46L12 -44L4 -32C4 -20 4 -12 6 0Z'),
    c('o-koyu', 0, -52, 27), c('o-orta', -9, -58, 20), c('o-orta', 11, -61, 17), c('o-acik', -7, -67, 12),
    ...[[-18, -47], [-4, -43], [13, -46], [20, -58], [-13, -62], [5, -60], [0, -74]].map(([x, y]) => c('o-meyve', x, y, 3.2)),
  ],
};

/** Büyümekte olan bitki. Genç ağaç, sıradaki ağacın türünün küçüğüdür. */
const ASAMA = {
  tohum: () => [e('o-tumsek', 0, 1, 19, 6), e('o-tohum', 0, -4, 5, 6.5), p('o-cizik', 'M-1.500 -8Q0 -5 -1 -1')],
  filiz: () => [e('o-tumsek', 0, 1, 19, 6), p('o-sap', 'M0 -1C1 -9 0 -14 0 -20'),
    p('o-orta', 'M0 -19C-4 -29 -14 -30 -19 -27C-16 -19 -8 -16 0 -19Z'), p('o-acik', 'M0 -19C4 -31 14 -33 20 -30C17 -21 9 -16 0 -19Z')],
  fidan: () => [e('o-tumsek', 0, 1, 19, 6), p('o-sap', 'M0 -1C2 -18 -2 -30 0 -48'),
    p('o-orta', 'M0 -14C-8 -22 -18 -20 -21 -15C-15 -9 -6 -9 0 -14Z'), p('o-orta', 'M1 -22C8 -31 18 -30 22 -25C16 -18 7 -17 1 -22Z'),
    p('o-acik', 'M-1 -32C-9 -41 -18 -39 -21 -34C-15 -28 -7 -27 -1 -32Z'), p('o-acik', 'M0 -40C7 -49 15 -48 19 -44C14 -37 6 -36 0 -40Z'),
    p('o-orta', 'M0 -47C-6 -56 -3 -64 1 -68C6 -62 6 -54 0 -47Z')],
};
const OLCEK = { tohum: [1, 1.1], filiz: [0.85, 1.15], fidan: [0.85, 1.15], genc: [0.5, 0.78] };

export function bitki(asama, oran, no) {
  const [a, b] = OLCEK[asama], k = a + (b - a) * Math.max(0, Math.min(1, oran));
  const ic = asama === 'genc' ? [e('o-tumsek', 0, 1, 26, 7), ...AGACLAR[agacBilgisi(no).tur]()] : ASAMA[asama]();
  return s('g', { transform: `scale(${k.toFixed(3)})` }, ...ic);
}

/** Tek bitki resmi: set sonunda gösterilir. */
export function bitkiResmi(o, cins = '') {
  // Aşama atlandıysa ve yeni ağaç çıktıysa, büyüyen o ağaçtır.
  return s('svg', { viewBox: '-50 -96 100 108', class: `bitki ${cins}`, 'aria-hidden': 'true' },
    s('g', { class: 'o-buyu' }, bitki(o.asama.id, o.oran, o.agac)));
}
export const agacResmi = (no) => s('svg', { viewBox: '-50 -112 100 124', class: 'bitki', 'aria-hidden': 'true' },
  e('o-tumsek', 0, 1, 30, 7), s('g', { class: 'o-buyu' }, ...AGACLAR[agacBilgisi(no).tur]()));

const kesir = (x) => x - Math.floor(x);
/** Ağacın yeri numarasından çıkar: yeni ağaç gelince eskiler yerinden oynamaz. x: 0..1, d: 0 (arka) .. 1 (ön). */
const yer = (no) => ({ x: kesir(0.22 + no * 0.618034), d: kesir(0.62 + no * 0.754878) });

const DAG = 'v300H0Z';
/**
 * Orman manzarası. genis: yatay ekran. yeniden: bu sayıdan sonraki ağaçlar açılışta büyüyerek gelir.
 */
export function manzara(o, { solgun = 0, genis = true, etiket = '', yeniden = Infinity, alcak = false } = {}) {
  const W = genis ? 900 : 480, H = alcak ? (genis ? 250 : 210) : genis ? 420 : 380;
  const ufuk = H * 0.46, on = H * 0.86;
  const x = (n) => (n * W).toFixed(0);
  // Az ağaç varken ağaçlar iri: ilk ağaç boş tarlada kaybolmasın.
  const irilik = (o.agac < 6 ? 1.45 : o.agac < 18 ? 1.2 : o.agac < 45 ? 1 : 0.86) * (H / 420);
  const agaclar = Array.from({ length: o.agac }, (_, no) => ({ no, ...yer(no), ...agacBilgisi(no) })).sort((a, b) => a.d - b.d);
  const agacCiz = (a) => {
    const y = ufuk + 12 + a.d * (on - ufuk - 12), k = irilik * a.boy * (0.55 + 0.6 * a.d);
    const kenar = 42 * k, xx = kenar + a.x * (W - 2 * kenar);
    return s('g', { transform: `translate(${xx.toFixed(1)} ${y.toFixed(1)})`, class: `o-ton${a.ton}` },
      e('o-golge', 0, 0, 26 * k, 5 * k),
      s('g', { transform: `scale(${(a.ayna ? -k : k).toFixed(3)} ${k.toFixed(3)})` }, s('g', { class: a.no >= yeniden ? 'o-buyu' : '' }, ...AGACLAR[a.tur]())));
  };
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: `manzara solgun-${solgun}`, role: 'img', 'aria-label': etiket },
    s('rect', { class: 'o-gok', width: W, height: H }),
    s('g', { class: 'o-yildizlar' }, ...Array.from({ length: 26 }, (_, i) => c('o-yildiz', x(kesir(i * 0.618)), (ufuk * 0.8 * kesir(i * 0.411 + 0.1)).toFixed(0), i % 4 ? 1 : 1.7))),
    c('o-gunes', x(0.82), (ufuk * 0.38).toFixed(0), H * 0.075),
    p('o-dag1', `M0 ${ufuk - H * 0.06}C${x(0.14)} ${ufuk - H * 0.2} ${x(0.26)} ${ufuk - H * 0.17} ${x(0.42)} ${ufuk - H * 0.05}C${x(0.58)} ${ufuk - H * 0.18} ${x(0.76)} ${ufuk - H * 0.22} ${W} ${ufuk - H * 0.07}${DAG}`),
    p('o-dag2', `M0 ${ufuk}C${x(0.2)} ${ufuk - H * 0.09} ${x(0.36)} ${ufuk - H * 0.02} ${x(0.55)} ${ufuk - H * 0.04}C${x(0.74)} ${ufuk - H * 0.1} ${x(0.88)} ${ufuk - H * 0.05} ${W} ${ufuk - H * 0.01}${DAG}`),
    p('o-cimen1', `M0 ${ufuk + 6}C${x(0.3)} ${ufuk - 8} ${x(0.65)} ${ufuk + 12} ${W} ${ufuk}V${H}H0Z`),
    p('o-cimen2', `M0 ${H * 0.74}C${x(0.3)} ${H * 0.68} ${x(0.7)} ${H * 0.78} ${W} ${H * 0.7}V${H}H0Z`),
    ...agaclar.map(agacCiz),
    s('g', { transform: `translate(${W / 2} ${(H * 0.95).toFixed(0)}) scale(${(H / (alcak ? 215 : 270)).toFixed(2)})`, class: 'o-ton1' }, s('g', { class: 'o-salla' }, bitki(o.asama.id, o.oran, o.agac))));
  return svg;
}
