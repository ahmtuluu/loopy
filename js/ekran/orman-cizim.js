// Orman çizimi: bütün ağaçlar burada SVG yollarıyla çizilir, dış görsel yoktur.
// Renkler stil.css'te. Solma da orada: .solgun-1 … .solgun-4 yaprak rengini kuruya, .v-sabah … .v-gece ışığı değiştirir.
import { h, s } from './ortak.js';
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

/** tumsek: false ise topraksız çizilir (saksıda). */
export function bitki(asama, oran, no, tumsek = true) {
  const [a, b] = OLCEK[asama], k = a + (b - a) * Math.max(0, Math.min(1, oran));
  const ic = asama === 'genc' ? [e('o-tumsek', 0, 1, 26, 7), ...AGACLAR[agacBilgisi(no).tur]()] : ASAMA[asama]();
  if (!tumsek) ic.shift();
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

/** Günün saatine göre ışık. */
export const vakit = (saat) => (saat >= 5 && saat < 9 ? 'sabah' : saat >= 9 && saat < 17 ? 'gunduz' : saat >= 17 && saat < 20 ? 'aksam' : 'gece');

// Süsler: ağaç değildir, kazanılmaz. İlk günden durur ki sahne boş kalmasın.
const saksi = (uykulu) => [
  e('o-golge', 0, 2, 40, 8), p('o-saksi', 'M-25 -34H25L18 -2Q17 1 13 1H-13Q-17 1 -18 -2Z'), p('o-saksi-ag', 'M-29 -45Q-29 -48 -26 -48H26Q29 -48 29 -45V-37Q29 -34 26 -34H-26Q-29 -34 -29 -37Z'),
  e('o-toprak', 0, -47, 24, 4), ...(uykulu ? [p('o-yuz', 'M-12 -20Q-9 -17 -6 -20M6 -20Q9 -17 12 -20M-4 -12H4')] : [c('o-goz', -9, -20, 2.4), c('o-goz', 9, -20, 2.4), p('o-yuz', 'M-5 -15Q0 -9 5 -15')]),
  c('o-yanak', -15, -15, 3), c('o-yanak', 15, -15, 3)];
const ev = () => [
  p('o-cati-golge', 'M22 -52V-70H31V-44Z'), p('o-duvar', 'M-32 0V-36L0 -62L32 -36V0Z'), p('o-cati', 'M0 -70L43 -36Q45 -30 38 -31L0 -60L-38 -31Q-45 -30 -43 -36Z'),
  p('o-kapi', 'M-8 0V-18Q-8 -26 0 -26Q8 -26 8 -18V0Z'), c('o-cicek3', 4, -12, 1.4),
  p('o-cam', 'M13 -24H25V-12H13ZM-25 -24H-13V-12H-25Z'), p('o-pervaz', 'M13 -24H25V-12H13ZM19 -24V-12M13 -18H25M-25 -24H-13V-12H-25ZM-19 -24V-12M-25 -18H-13')];
const cali = (r) => [c('o-koyu', -r * 0.9, -r * 0.45, r * 0.62), c('o-koyu', r * 0.95, -r * 0.4, r * 0.55), c('o-orta', 0, -r * 0.62, r * 0.85), c('o-acik', -r * 0.25, -r * 0.95, r * 0.36)];
const cicek = (tur, boy = 1) => {
  const y = -11 * boy;
  return [p('o-ince', `M0 0Q1 ${y / 2} 0 ${y}`), ...[0, 1, 2, 3, 4].map((i) => c(`o-cicek${tur}`, (Math.cos(i * 1.2566 - 1.57) * 3.1).toFixed(1), (y + Math.sin(i * 1.2566 - 1.57) * 3.1).toFixed(1), 2.5)), c('o-orta-nokta', 0, y, 1.9)];
};
const ot = () => [p('o-ince', 'M-5 0Q-6 -6 -9 -9M0 0Q0 -8 1 -12M5 0Q6 -5 9 -8')];
const mantar = () => [p('o-ak', 'M-3 0Q-2 -6 -3 -9H3Q2 -6 3 0Z'), p('o-meyve', 'M-9 -8Q-8 -18 0 -18Q8 -18 9 -8Q0 -5 -9 -8Z'), c('o-ak', -3, -12, 1.5), c('o-ak', 3, -13, 1.2)];
const tavsan = () => [
  e('o-golge', 1, 1, 19, 4), c('o-tuy2', -14, -8, 5), e('o-tuy', -2, -10, 14, 11), c('o-tuy', 10, -20, 8.5),
  s('g', { class: 'o-kulak' }, e('o-tuy', 6, -34, 3, 9), e('o-pembe', 6, -33, 1.3, 6)), e('o-tuy', 12, -34, 3, 9), e('o-pembe', 12, -33, 1.3, 6),
  c('o-goz', 13, -21, 1.5), c('o-pembe', 18, -18, 1.3), e('o-tuy2', 7, -1, 6, 2.6)];
const bulut = () => [s('g', { class: 'o-bulutcuk' }, c('o-bulut', 24, 28, 14), c('o-bulut', 44, 21, 19), c('o-bulut', 66, 27, 15), p('o-bulut', 'M12 30H78Q84 42 72 42H20Q6 42 12 30Z'))];
const cit = (n) => [p('o-cit', `M-4 -16H${n * 15 + 4}M-4 -7H${n * 15 + 4}`), p('o-cit kalin', Array.from({ length: n + 1 }, (_, i) => `M${i * 15} 1V-21`).join(''))];
const gokCismi = (gece) => [c('o-hale', 0, 0, 51), c('o-gunes', 0, 0, 30), ...(gece ? [c('o-krater', -9, -6, 6), c('o-krater', 10, 9, 4.2), c('o-krater', 8, -13, 2.6)] : [])];
const yerine = (x, y, k, ...ic) => s('g', { transform: `translate(${(+x).toFixed(1)} ${(+y).toFixed(1)}) scale(${(+k).toFixed(3)})` }, ...ic);

/** Bütün sahnenin ölçüleri. W x H birim; ağaç yaklaşık 100 birim. */
function plan(o, W, H, alcak) {
  const ufuk = H * (alcak ? 0.46 : W > H ? 0.4 : 0.36), on = H * (alcak ? 0.84 : 0.81);
  const irilik = (o.agac < 6 ? 1.62 : o.agac < 18 ? 1.32 : o.agac < 45 ? 1.1 : 0.98) * Math.min(1, H / 420);
  const oturt = (no) => {
    const a = { no, ...yer(no), ...agacBilgisi(no) }, y = ufuk + 20 + a.d * (on - ufuk - 20), k = irilik * a.boy * (0.55 + 0.6 * a.d), kenar = 42 * k;
    return { ...a, y, k, x: kenar + a.x * (W - 2 * kenar) };
  };
  const agaclar = Array.from({ length: o.agac }, (_, no) => oturt(no)).sort((a, b) => a.d - b.d);
  // Boş yerler en çok bir sonraki unvana kadar; orman sıklaştıkça azalır.
  const bosluk = Math.min(o.agac < 18 ? 3 : o.agac < 45 ? 2 : 1, o.sonrakiUnvan ? o.sonrakiUnvan.agac - o.agac : 1);
  return { ufuk, on, agaclar, bos: Array.from({ length: Math.max(1, bosluk) }, (_, i) => oturt(o.agac + i)), gok: { x: W * 0.82, y: ufuk * 0.36, r: alcak ? 17 : 30 }, ev: { x: W * 0.17, y: ufuk + (alcak ? 8 : 16), k: alcak ? 0.72 : 0.95 * Math.min(1.1, H / 420) }, saksi: { x: W / 2, y: H * (alcak ? 0.97 : 0.955), k: alcak ? 1.12 : Math.min(1.5, H / 420 + 0.12) } };
}

const agacCiz = (a, yeniden) => s('g', { transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`, class: `o-ton${a.ton}` },
  e('o-golge', 0, 0, (26 * a.k).toFixed(1), (5 * a.k).toFixed(1)),
  s('g', { transform: `scale(${(a.ayna ? -a.k : a.k).toFixed(3)} ${a.k.toFixed(3)})` }, s('g', { class: a.no >= yeniden ? 'o-buyu' : '' }, ...AGACLAR[a.tur]())));
const bosYer = (a, ilk) => yerine(a.x, a.y, a.k, s('g', { class: `o-bos ${ilk ? 'ilk' : ''}` }, e('', 0, 0, 24, 7), ...(ilk ? [p('', 'M0 -4V-26M0 -26C-30 -26 -30 -62 -11 -68C-6 -86 16 -86 18 -69C36 -62 32 -26 0 -26Z')] : [])));
const saksili = (o, solgun) => [...saksi(solgun >= 2), s('g', { transform: 'translate(0 -48)' }, s('g', { class: 'o-salla' }, bitki(o.asama.id, o.oran, o.agac, false)))];

let kimlik = 0;
const DAG = 'v1200H0Z';
/**
 * Manzaranın duran kısmı tek SVG'dir. canli: bulut, saksı ve öndeki ağaçlar burada çizilmez, ormanSahnesi üstüne koyar.
 * yeniden: bu numaradan sonraki ağaçlar açılışta büyüyerek gelir.
 */
export function manzara(o, { W = 900, H = 420, solgun = 0, etiket = '', yeniden = Infinity, alcak = false, canli = false, isik = 'gunduz', ondeki = 0 } = {}) {
  const P = plan(o, W, H, alcak), { ufuk, on } = P, no = ++kimlik;
  const x = (n) => (n * W).toFixed(0), y = (n) => (ufuk + n * (H - ufuk)).toFixed(0);
  const arka = P.agaclar.slice(0, P.agaclar.length - ondeki), sk = P.saksi, gece = isik === 'gece';
  // Çiçek ve otlar ağaçlarla aynı derinlik sırasına girer; saksının önü boş kalır.
  const sus = Array.from({ length: alcak ? 16 : 34 }, (_, i) => ({ x: (0.03 + 0.94 * kesir(0.31 + i * 0.618034)) * W, d: kesir(0.17 + i * 0.569840) * 1.16, i }))
    .map((q) => ({ ...q, y: ufuk + 24 + q.d * (on - ufuk - 20) })).filter((q) => q.y < H - 8 && !(Math.abs(q.x - sk.x) < 60 * sk.k && q.y > on - 10))
    .map((q) => ({ y: q.y, el: () => yerine(q.x, q.y, (alcak ? 0.95 : 0.85) * (0.6 + 0.75 * q.d), ...(q.i % 11 === 5 ? mantar() : q.i % 3 === 2 ? ot() : cicek(q.i % 4, 0.9 + kesir(q.i * 0.37) * 0.5))) }));
  const orta = [...arka.map((a) => ({ y: a.y, el: () => agacCiz(a, yeniden) })), ...P.bos.map((a, i) => ({ y: a.y, el: () => bosYer(a, i === 0) })), ...sus].sort((a, b) => a.y - b.y);
  const { x: evX, y: evY, k: evK } = P.ev;
  const golX = W * 0.86, golY = H * (alcak ? 0.93 : 0.92), golR = alcak ? 44 : Math.min(76, W * 0.13);
  const { x: gokX, y: gokY, r: gokR } = P.gok;
  return s('svg', { viewBox: `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`, class: `manzara solgun-${solgun} v-${isik}`, role: 'img', 'aria-label': etiket, preserveAspectRatio: 'xMidYMid slice' },
    s('defs', {}, s('linearGradient', { id: `gok${no}`, x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, class: 'o-gok-ust' }), s('stop', { offset: 1, class: 'o-gok-alt' }))),
    s('rect', { fill: `url(#gok${no})`, width: W, height: ufuk + 30 }),
    ...(gece ? [s('g', {}, ...Array.from({ length: 34 }, (_, i) => c('o-yildiz', x(kesir(i * 0.618)), (ufuk * 0.8 * kesir(i * 0.411 + 0.1)).toFixed(0), i % 4 ? 1.1 : 1.9)))] : []),
    ...(gece && canli ? [] : [yerine(gokX, gokY, gokR / 30, ...gokCismi(gece))]),
    ...(canli ? [] : [yerine(W * 0.3, ufuk * 0.12, alcak ? 0.6 : 0.9, ...bulut()), yerine(W * 0.56, ufuk * 0.32, alcak ? 0.42 : 0.6, ...bulut())]),
    p('o-dag1', `M0 ${ufuk - H * 0.05}C${x(0.14)} ${ufuk - H * 0.17} ${x(0.26)} ${ufuk - H * 0.15} ${x(0.42)} ${ufuk - H * 0.04}C${x(0.58)} ${ufuk - H * 0.15} ${x(0.76)} ${ufuk - H * 0.18} ${x(1)} ${ufuk - H * 0.06}${DAG}`),
    p('o-dag2', `M0 ${ufuk - 4}C${x(0.2)} ${ufuk - H * 0.075} ${x(0.36)} ${ufuk - H * 0.02} ${x(0.55)} ${ufuk - H * 0.035}C${x(0.74)} ${ufuk - H * 0.08} ${x(0.88)} ${ufuk - H * 0.045} ${x(1)} ${ufuk - H * 0.01}${DAG}`),
    ...[0.03, 0.09, 0.29, 0.36, 0.71, 0.78, 0.9, 0.97].map((a, i) => yerine(a * W, ufuk + 7, evK * (0.75 + 0.3 * kesir(i * 0.7)), s('g', { class: `o-ton${i % 3}` }, ...cali(17)))),
    p('o-cimen1', `M0 ${ufuk + 6}C${x(0.3)} ${ufuk - 8} ${x(0.65)} ${ufuk + 12} ${x(1)} ${ufuk}V${H}H0Z`),
    p('o-yol', `M${evX - 7 * evK} ${evY}C${evX + 10} ${y(0.2)} ${x(0.52)} ${y(0.26)} ${x(0.5)} ${y(0.5)}C${x(0.48)} ${y(0.72)} ${x(0.3)} ${y(0.8)} ${x(0.34)} ${H}H${x(0.52)}C${x(0.5)} ${y(0.84)} ${x(0.62)} ${y(0.7)} ${x(0.6)} ${y(0.48)}C${x(0.58)} ${y(0.2)} ${evX + 40} ${y(0.14)} ${evX + 7 * evK} ${evY}Z`),
    p('o-cimen2', `M0 ${y(0.66)}C${x(0.12)} ${y(0.6)} ${x(0.24)} ${y(0.7)} ${x(0.3)} ${H}H0ZM${x(1)} ${y(0.56)}C${x(0.84)} ${y(0.54)} ${x(0.68)} ${y(0.72)} ${x(0.6)} ${H}H${x(1)}Z`),
    yerine(evX, evY, evK, ...ev()), yerine(W * 0.44, ufuk + (alcak ? 12 : 18), evK * 0.95, ...cit(W > 700 ? 14 : 9)),
    ...(o.agac < 40 || !alcak ? [e('o-kiyi', golX, golY, golR * 1.12, golR * 0.34), e('o-su', golX, golY, golR, golR * 0.27), p('o-dalga', `M${golX - golR * 0.5} ${golY - 3}h${golR * 0.4}M${golX + golR * 0.05} ${golY + 5}h${golR * 0.45}`)] : []),
    ...orta.map((q) => q.el()),
    ...(canli ? [] : [yerine(W * 0.12, H * 0.93, alcak ? 0.95 : 1.1, ...tavsan()), yerine(sk.x, sk.y, sk.k, ...saksili(o, solgun)), s('rect', { class: 'o-perde', width: W, height: H })]),
  );
}

/**
 * Orman sayfasının canlı sahnesi. Manzara bir kez çizilir; kıpırdayan her şey ayrı küçük katmandır ve yalnız
 * transform/opacity değişir, böylece ekran her karede baştan boyanmaz. secince(ağaç no | null)
 */
export function ormanSahnesi(kutu, o, { solgun, etiket, yeniden, isik, secince }) {
  const { width, height } = kutu.getBoundingClientRect();
  const oran = Math.sqrt(400000 / Math.max(1, width * height)), W = width * oran, H = height * oran;
  const P = plan(o, W, H, false), ondeki = Math.min(6, P.agaclar.length), gece = isik === 'gece';
  /** Birim koordinatta küçük SVG katmanı. (x, y) içeriğin kökü. */
  const katman = (cins, x, y, k, [sol, ust, en, boy], ...ic) => {
    const el = s('svg', { viewBox: `${sol} ${ust} ${en} ${boy}`, class: `o-katman ${cins}`, 'aria-hidden': 'true' }, ...ic);
    Object.assign(el.style, { left: `${((x + sol * k) / W) * 100}%`, top: `${((y + ust * k) / H) * 100}%`, width: `${((en * k) / W) * 100}%`, transformOrigin: `${(-sol / en) * 100}% ${(-ust / boy) * 100}%` });
    return el;
  };
  const gecik = (el, sn, sure) => { el.style.animationDelay = `${-sn}s`; if (sure) el.style.animationDuration = `${sure}s`; return el; };
  const halka = katman('o-halka', 0, 0, 1, [-34, -12, 68, 24], e('', 0, 0, 30, 8));
  halka.style.display = 'none';
  const parcalar = [
    manzara(o, { W, H, solgun, etiket, yeniden, isik, canli: true, ondeki }),
    ...[[0.1, 0.1, 1], [0.52, 0.3, 0.7], [0.74, 0.02, 0.55]].map(([a, b, k], i) => gecik(katman('o-suzulen', a * W, b * P.ufuk, k * 1.15, [0, 0, 90, 46], ...bulut()), i * 23, 70 + i * 22)),
    ...(gece ? [] : [0, 1].map((i) => gecik(katman('o-kus', -0.06 * W, P.ufuk * (0.3 + i * 0.13), 1 - i * 0.25, [-14, -9, 28, 16], p('o-kanat', 'M-11 -4Q-5 -7 0 0Q5 -7 11 -4')), i * 3 + 9, 34))),
    halka,
    ...P.agaclar.slice(-ondeki || P.agaclar.length).map((a, i) => gecik(katman(`o-agac o-ton${a.ton}`, a.x, a.y, a.k, [-50, -116, 100, 124], e('o-golge', 0, 0, 26, 5),
      s('g', a.ayna ? { transform: 'scale(-1 1)' } : {}, s('g', { class: a.no >= yeniden ? 'o-buyu' : '' }, ...AGACLAR[a.tur]()))), i * 1.7, 5 + (i % 3))),
    katman('', W * 0.13, H * 0.94, 1.25, [-24, -48, 48, 54], ...tavsan()),
    katman('', P.saksi.x, P.saksi.y, P.saksi.k, [-62, -150, 124, 164], ...saksili(o, solgun)),
    h('i', { class: 'o-perde', 'aria-hidden': 'true' }),
    // Gece perdesinin üstünde parlayanlar: ay ve ateş böcekleri.
    ...(gece ? [katman('', P.gok.x, P.gok.y, P.gok.r / 30, [-52, -52, 104, 104], ...gokCismi(true))] : []),
    ...(gece ? Array.from({ length: 9 }, (_, i) => { const b = gecik(h('i', { class: 'o-ates', 'aria-hidden': 'true' }), i * 1.3, 5 + (i % 4)); b.style.left = `${8 + 84 * kesir(i * 0.618)}%`; b.style.top = `${46 + 44 * kesir(i * 0.43 + 0.2)}%`; return b; })
      : solgun >= 3 ? [] : [[0.3, 0.72, 1], [0.7, 0.6, 0], [0.62, 0.9, 3]].map(([a, b, renk], i) => gecik(katman('o-kelebek', a * W, b * H, 1.1, [-12, -10, 24, 20],
        s('g', { class: `o-kanat-sol o-cicek${renk}` }, e('', -5, -3, 5, 5.500), e('', -4, 4, 3.500, 3.500)), s('g', { class: `o-kanat-sag o-cicek${renk}` }, e('', 5, -3, 5, 5.500), e('', 4, 4, 3.500, 3.500)), p('o-yuz', 'M0 -6V6')), i * 5, 15 + i * 4))),
  ];
  const sahne = h('div', { class: `o-sahne solgun-${solgun} v-${isik}`, onclick: (olay) => {
    const r = sahne.getBoundingClientRect(), x = ((olay.clientX - r.left) / r.width) * W, y = ((olay.clientY - r.top) / r.height) * H;
    secince(P.agaclar.findLast((a) => Math.abs(x - a.x) < 30 * a.k && y < a.y + 8 * a.k && y > a.y - 108 * a.k)?.no ?? null);
  } }, parcalar);
  return {
    sahne,
    isaretle(no) {
      const a = P.agaclar.find((q) => q.no === no);
      halka.style.display = a ? '' : 'none';
      if (a) Object.assign(halka.style, { left: `${((a.x - 34 * a.k) / W) * 100}%`, top: `${((a.y - 12 * a.k) / H) * 100}%`, width: `${((68 * a.k) / W) * 100}%` });
    },
  };
}
