// Günün seti: önce zamanı gelenler, sonra zayıf konu ağırlıklı rastgele.
import { zamaniGeldi, yoklamaGeldi, OGRENILDI } from './tekrar.js';

export function karistir(dizi, rng) {
  const d = [...dizi];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

export function agirlikliCek(adaylar, agirlik, adet, rng) {
  const kalan = adaylar.map((a) => ({ a, w: Math.max(0.0001, agirlik(a)) }));
  const sonuc = [];
  while (kalan.length && sonuc.length < adet) {
    let r = rng() * kalan.reduce((t, k) => t + k.w, 0);
    let i = 0;
    while (i < kalan.length - 1 && (r -= kalan[i].w) >= 0) i++;
    sonuc.push(kalan.splice(i, 1)[0].a);
  }
  return sonuc;
}

/** Aynı konu arka arkaya en çok 2. Başka konu kalmadıysa olduğu gibi bırakır. */
export function konulariDagit(sorular) {
  const gruplar = new Map();
  for (const s of sorular) {
    if (!gruplar.has(s.konu)) gruplar.set(s.konu, []);
    gruplar.get(s.konu).push(s);
  }
  const sira = new Map(sorular.map((s, i) => [s, i]));
  const sonuc = [];
  while (sonuc.length < sorular.length) {
    const n = sonuc.length;
    const yasak = n >= 2 && sonuc[n - 1].konu === sonuc[n - 2].konu ? sonuc[n - 1].konu : null;
    const dolu = [...gruplar.entries()].filter(([, g]) => g.length);
    const uygun = dolu.filter(([k]) => k !== yasak);
    const secenek = uygun.length ? uygun : dolu;
    const kalan = sorular.length - n;
    // Bir konu kalanların üçte ikisini doldurmuşsa öne alınır, yoksa sona yığılır.
    const sikisik = secenek.find(([, g]) => g.length >= 2 * (kalan - g.length));
    const [, grup] = sikisik ?? secenek.reduce((a, b) => (sira.get(b[1][0]) < sira.get(a[1][0]) ? b : a));
    sonuc.push(grup.shift());
  }
  return sonuc;
}

export function adaylar(sorular, { ders = null, konu = null, cozulenler = new Set(), tekrarSerbest = false }) {
  let havuz = sorular.filter((s) => !s.silindi && (!ders || s.ders === ders) && (!konu || s.konu === konu));
  const surenler = havuz.filter((s) => s.basamak < OGRENILDI);
  // Tek ders ya da konu çalışırken hepsi öğrenildiyse onlar sorulur.
  havuz = (konu || ders) && !surenler.length ? havuz : surenler;
  return tekrarSerbest ? havuz : havuz.filter((s) => !cozulenler.has(s.id));
}

/** Öğrenilenlerden bugün yoklanacaklar, en eskisi önce, en çok `adet`. */
export function yoklananlar(sorular, { bugun, adet, cozulenler = new Set() }) {
  return sorular.filter((s) => !s.silindi && yoklamaGeldi(s, bugun) && !cozulenler.has(s.id))
    .sort((a, b) => (a.yoklamaGunu < b.yoklamaGunu ? -1 : a.yoklamaGunu > b.yoklamaGunu ? 1 : 0)).slice(0, Math.max(0, adet));
}

/** zayiflik(konu) → 0..1. Havuz azsa eldeki kadar döner. */
export function setOlustur(sorular, secenek) {
  const { bugun, adet, rng, zayiflik = () => 0.5, cozulenler = new Set(), yoklama = 0 } = secenek;
  const yoklanan = yoklananlar(sorular, { bugun, adet: Math.min(yoklama, adet), cozulenler });
  const yer = adet - yoklanan.length;
  const havuz = adaylar(sorular, secenek);
  const taze = havuz.filter((s) => !cozulenler.has(s.id));
  const gelen = karistir(taze.filter((s) => zamaniGeldi(s, bugun)), rng)
    .sort((a, b) => (a.sonrakiGun < b.sonrakiGun ? -1 : a.sonrakiGun > b.sonrakiGun ? 1 : 0));
  const secilen = gelen.slice(0, yer);
  const agirlik = (s) => 1 + 3 * zayiflik(s.konu);
  // Sırayla: eski sorular, bugün eklenenler, (serbest modda) bugün çözülenler.
  const katmanlar = [
    taze.filter((s) => !zamaniGeldi(s, bugun) && s.eklenmeGunu !== bugun),
    taze.filter((s) => !zamaniGeldi(s, bugun) && s.eklenmeGunu === bugun),
    havuz.filter((s) => cozulenler.has(s.id)),
  ];
  for (const k of katmanlar) secilen.push(...agirlikliCek(k, agirlik, yer - secilen.length, rng));
  for (const y of yoklanan) secilen.splice(Math.floor(rng() * (secilen.length + 1)), 0, y);
  return konulariDagit(secilen);
}
