// Mini deneme: süreli karışık çözüm. Cevaplar en sonda değerlendirilir.
import { cevapla, OGRENILDI } from './tekrar.js';
import { sureKaydi } from './gelisim.js';

export const DENEME_ADET = [10, 20, 30, 40];
export const DENEME_SURE = [20, 30, 45, 60, 0]; // dakika, 0 süresiz

export function denemeKur(idler, sureDk, gun) {
  return { gun, idler, sureMs: sureDk * 60000, gecenMs: 0, simdi: 0, cevaplar: {}, gorulen: [], sureler: {}, bitti: false };
}

/** Silinen sorular düşer, sıra bozulmaz. Soru kalmadıysa null. */
export function denemeAyikla(d, varMi) {
  if (!d) return null;
  const idler = d.idler.filter(varMi);
  if (!idler.length) return null;
  return { ...d, idler, simdi: Math.max(0, idler.indexOf(d.idler[d.simdi])) };
}

export const kalanMs = (d) => (d.sureMs ? Math.max(0, d.sureMs - d.gecenMs) : null);

export function sureYaz(ms) {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Açılıp boş bırakılan 'bos', hiç açılmayan 'gorulmedi' sayılır. */
export function degerlendir(d, sorular) {
  return d.idler.map((id) => {
    const secilen = d.cevaplar[id] ?? null;
    const sonuc = secilen ? (secilen === sorular.get(id).dogru ? 'dogru' : 'yanlis') : d.gorulen.includes(id) ? 'bos' : 'gorulmedi';
    return { id, secilen, sonuc };
  });
}

/**
 * Tekrara etkisi günlük setle aynı: doğru ilerler, yanlış başa döner. Açıp boş bırakmak
 * "Çözemedim" demektir. Hiç açılmayan soruya dokunulmaz.
 */
export function denemeKaydi(sonuclar, sorular, { gun, zaman, sinavGunu, kimlikUret, sureler = null }) {
  const islenen = sonuclar.filter((s) => s.sonuc !== 'gorulmedi');
  const kural = (s) => (s.sonuc === 'dogru' ? 'dogru' : 'yanlis');
  const yeni = islenen.map((s) => ({ ...cevapla(sorular.get(s.id), kural(s), gun, sinavGunu), guncelleme: zaman }));
  return {
    sorular: yeni,
    denemeler: islenen.map((s, i) => {
      const sure = sureKaydi(sureler?.[s.id]);
      return { id: kimlikUret(), soruId: s.id, zaman: zaman + i, gun, sonuc: kural(s), secilen: s.secilen, ipucu: false, yoklama: false,
        ogrendi: sorular.get(s.id).basamak < OGRENILDI && yeni[i].basamak >= OGRENILDI, ...(sure !== null && { sure }) };
    }),
  };
}

/** Konu başına sayılar, en çok kaçırılan önce. */
export function dagilim(sonuclar, sorular) {
  const m = new Map();
  for (const s of sonuclar) {
    const soru = sorular.get(s.id);
    if (!soru) continue;
    if (!m.has(soru.konu)) m.set(soru.konu, { konu: soru.konu, ders: soru.ders, toplam: 0, dogru: 0, yanlis: 0, bos: 0 });
    const k = m.get(soru.konu);
    k.toplam++;
    k[s.sonuc === 'gorulmedi' ? 'bos' : s.sonuc]++;
  }
  return [...m.values()].sort((a, b) => (b.toplam - b.dogru) - (a.toplam - a.dogru) || b.toplam - a.toplam);
}
