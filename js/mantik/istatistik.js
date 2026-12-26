// Dürüst istatistik: az veride hüküm yok, yalnız havuzdaki sorulara bakılır.
import { gunEkle, haftaBasi } from './tarih.js';
import { OGRENILDI } from './tekrar.js';

export const EN_AZ_DENEME = 3;
const PUAN = { dogru: 1, 'emin-degil': 0.5, yanlis: 0 };

export const NEDENLER = [
  { id: 'konu', ad: 'Konuyu bilmiyorum', ek: 'konu eksiği', oneri: 'Önce konu tekrarı yap, sonra soruya dön.' },
  { id: 'islem', ad: 'İşlem hatası', ek: 'işlem hatası', oneri: 'Çözerken ara adımları atlamadan yaz.' },
  { id: 'dikkat', ad: 'Dikkatsizlik', ek: 'dikkatsizlik', oneri: 'Soru kökündeki istenenin altını çizerek başla.' },
  { id: 'sure', ad: 'Süre yetmedi', ek: 'süre', oneri: 'Bu konudan birkaç soruyu süre tutarak çöz.' },
];

/** Denemeler eskiden yeniye sıralı gelir; son denemeler daha ağırlıklı. */
export function guc(denemeler) {
  if (denemeler.length < EN_AZ_DENEME) return null;
  let pay = 0, payda = 0, w = 1;
  for (let i = denemeler.length - 1; i >= 0; i--, w *= 0.75) {
    pay += w * PUAN[denemeler[i].sonuc];
    payda += w;
  }
  return pay / payda;
}

export function durum(g) {
  if (g === null) return { id: 'az', ad: 'Veri az' };
  if (g < 0.45) return { id: 'eksik', ad: 'Eksik' };
  if (g < 0.75) return { id: 'gelisiyor', ad: 'Gelişiyor' };
  return { id: 'iyi', ad: 'İyi' };
}

export function konuOzeti(sorular, denemeler) {
  const konular = new Map();
  const soruKonusu = new Map();
  for (const s of sorular) {
    if (s.silindi) continue;
    if (!konular.has(s.konu)) {
      konular.set(s.konu, { konu: s.konu, ders: s.ders, sorular: [], denemeler: [], nedenler: {}, ogrenilen: 0 });
    }
    const k = konular.get(s.konu);
    k.sorular.push(s);
    if (s.basamak >= OGRENILDI) k.ogrenilen++;
    if (s.neden) k.nedenler[s.neden] = (k.nedenler[s.neden] ?? 0) + 1;
    soruKonusu.set(s.id, s.konu);
  }
  for (const d of [...denemeler].sort((a, b) => a.zaman - b.zaman)) {
    konular.get(soruKonusu.get(d.soruId))?.denemeler.push(d);
  }
  for (const k of konular.values()) {
    k.guc = guc(k.denemeler);
    k.durum = durum(k.guc);
  }
  return konular;
}

export function zayiflikFonk(ozet) {
  return (konu) => {
    const g = ozet.get(konu)?.guc;
    return g === null || g === undefined ? 0.5 : 1 - g;
  };
}

export function nedenOzeti(sorular) {
  const canli = sorular.filter((s) => !s.silindi && s.neden);
  return {
    toplam: canli.length,
    satirlar: NEDENLER.map((n) => ({ ...n, sayi: canli.filter((s) => s.neden === n.id).length }))
      .sort((a, b) => b.sayi - a.sayi),
  };
}

export function hafta(denemeler, bugun, geri = 0) {
  const bas = gunEkle(haftaBasi(bugun), -7 * geri);
  const gunler = Array.from({ length: 7 }, (_, i) => ({ gun: gunEkle(bas, i), sayi: 0 }));
  for (const d of denemeler) {
    const g = gunler.find((x) => x.gun === d.gun);
    if (g) g.sayi++;
  }
  return { gunler, gunSayisi: gunler.filter((g) => g.sayi).length, soruSayisi: gunler.reduce((t, g) => t + g.sayi, 0) };
}

/** En çok `adet` somut öneri. Kanıt yetmiyorsa boş döner. */
export function oneriler(ozet, adet = 3) {
  const liste = [];
  for (const k of ozet.values()) {
    const [enCok, sayi] = Object.entries(k.nedenler).sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
    const n = k.sorular.length;
    const nedenBelirgin = n >= 3 && sayi * 2 >= n;
    const eksik = k.guc !== null && k.guc < 0.45;
    if (k.ogrenilen === n || (!nedenBelirgin && !eksik)) continue;
    if (k.guc !== null && k.guc >= 0.75) continue;
    const neden = nedenBelirgin ? NEDENLER.find((x) => x.id === enCok) : null;
    const son = k.denemeler.slice(-5);
    liste.push({
      konu: k.konu, ders: k.ders,
      kanit: neden
        ? `Havuzdaki ${n} sorudan ${sayi} tanesinin nedeni ${neden.ek}.`
        : `Son ${son.length} denemenin ${son.filter((d) => d.sonuc === 'yanlis').length} tanesi yanlış.`,
      oneri: neden ? neden.oneri : 'Çözümlere bakıp konuyu kısaca tekrar et.',
      puan: (eksik ? 10 : 0) + (k.guc === null ? 0 : 1 - k.guc) + sayi,
    });
  }
  return liste.sort((a, b) => b.puan - a.puan).slice(0, adet);
}

/** Ders başına özet. enZayif yalnız yeterli veri varsa dolar. */
export function dersOzeti(ozet) {
  const m = new Map();
  for (const k of ozet.values()) {
    if (!m.has(k.ders)) m.set(k.ders, { ders: k.ders, sayi: 0, ogrenilen: 0, konular: [], sorular: [] });
    const d = m.get(k.ders);
    d.sayi += k.sorular.length;
    d.ogrenilen += k.ogrenilen;
    d.konular.push(k);
    d.sorular.push(...k.sorular);
  }
  for (const d of m.values()) {
    const olculen = d.konular.filter((k) => k.guc !== null).sort((a, b) => a.guc - b.guc);
    d.olculen = olculen.length;
    d.enZayif = olculen.find((k) => k.durum.id !== 'iyi') ?? null;
  }
  return m;
}
