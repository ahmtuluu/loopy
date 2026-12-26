// Gelişim cümlelerinin rakamları. Hepsi kayıtlı çözümlerden; veri yetmiyorsa null döner, ekran da susar.
import { gunEkle, gunFark, haftaBasi } from './tarih.js';

export const SURE_EN_AZ = 5000, SURE_EN_COK = 15 * 60000;
/** Süre yalnız ekrana bakılan zamandır. 5 dakika dokunulmayan soru ölçülmüş sayılmaz. */
export const HAREKETSIZ = 5 * 60000;

/** Kayda yazılacak süre: güvenilir değilse null. */
export const sureKaydi = (ms) => (typeof ms === 'number' && Number.isFinite(ms) && ms > 0 && ms <= SURE_EN_COK ? Math.round(ms) : null);

const gecerliSure = (d) => typeof d.sure === 'number' && d.sure >= SURE_EN_AZ && d.sure <= SURE_EN_COK;
const ortanca = (l) => { const s = [...l].sort((a, b) => a - b), o = s.length >> 1; return s.length % 2 ? s[o] : (s[o - 1] + s[o]) / 2; };
const dogruMu = (d) => d.sonuc !== 'yanlis';
const oran = (l) => (l.length ? l.filter(dogruMu).length / l.length : null);

/**
 * Hız: son 14 gün ile ondan önceki 6 hafta. Aynı konu ve aynı türde (ilk kez ya da tekrar) çözülenler
 * birbiriyle karşılaştırılır. Doğruluk düştüyse hız övülmez.
 */
export function hiz(denemeler, soruKonusu, gun) {
  const sinir = gunEkle(gun, -14), enEski = gunEkle(gun, -56);
  const gorulen = new Set(), gruplar = new Map(), yeni = [], eski = [];
  for (const d of [...denemeler].sort((a, b) => a.zaman - b.zaman)) {
    const tekrar = gorulen.has(d.soruId);
    gorulen.add(d.soruId);
    if (d.gun > gun || d.gun < enEski) continue;
    const son = d.gun > sinir;
    (son ? yeni : eski).push(d);
    const konu = soruKonusu.get(d.soruId);
    if (!konu || d.sonuc !== 'dogru' || d.ipucu || !gecerliSure(d)) continue;
    const k = `${konu}|${tekrar}`;
    if (!gruplar.has(k)) gruplar.set(k, { yeni: [], eski: [] });
    gruplar.get(k)[son ? 'yeni' : 'eski'].push(d.sure);
  }
  const uygun = [...gruplar.values()].filter((g) => g.yeni.length >= 2 && g.eski.length >= 2);
  const nYeni = uygun.reduce((t, g) => t + g.yeni.length, 0), nEski = uygun.reduce((t, g) => t + g.eski.length, 0);
  if (nYeni < 10 || nEski < 10) return null;
  const agirlik = (g) => Math.min(g.yeni.length, g.eski.length);
  const top = uygun.reduce((t, g) => t + agirlik(g), 0);
  const once = uygun.reduce((t, g) => t + ortanca(g.eski) * agirlik(g), 0) / top;
  const simdi = uygun.reduce((t, g) => t + ortanca(g.yeni) * agirlik(g), 0) / top;
  const oY = oran(yeni), oE = oran(eski);
  return { once, simdi, yuzde: Math.round((1 - simdi / once) * 100), dogrulukDustu: oY < oE, soru: nYeni };
}

/** Haftanın aynı günleri: çarşamba bakılıyorsa iki haftanın da pazartesi-çarşambası. */
export function haftaKiyasi(denemeler, gun) {
  const bas = haftaBasi(gun), n = gunFark(bas, gun);
  const say = (b, son) => {
    const l = denemeler.filter((d) => d.gun >= b && d.gun <= son);
    const sureler = l.filter(gecerliSure).map((d) => d.sure);
    return { gun: new Set(l.map((d) => d.gun)).size, soru: l.length, dogru: l.filter(dogruMu).length, sure: sureler.length >= 5 ? ortanca(sureler) : null };
  };
  const gecenBas = gunEkle(bas, -7);
  return { bu: say(bas, gun), gecenAyni: say(gecenBas, gunEkle(gecenBas, n)), gecen: say(gecenBas, gunEkle(gecenBas, 6)) };
}

/** Son 7 günde öğrenilen (21 gün basamağını geçen) soru sayısı. Yalnız 0.4'ten beri işaretlenenler. */
export const yeniOgrenilen = (denemeler, gun) => new Set(denemeler.filter((d) => d.ogrendi && d.gun > gunEkle(gun, -7) && d.gun <= gun).map((d) => d.soruId)).size;

export function dogrulukKiyasi(denemeler, adet = 20) {
  const l = [...denemeler].sort((a, b) => a.zaman - b.zaman);
  if (l.length < adet * 2) return null;
  const say = (x) => x.filter(dogruMu).length;
  return { adet, simdi: say(l.slice(-adet)), once: say(l.slice(-adet * 2, -adet)) };
}

/**
 * Bugün söylenebilecek doğru şeyler: { tur, ... }. Hepsi olumlu ve kanıtlı; hiçbiri yoksa boş.
 * Ekran günde birini seçer (gunlukSecim), böylece her gün aynı cümle çıkmaz.
 */
export function gelismeler(denemeler, soruKonusu, gun) {
  const l = [];
  const h = hiz(denemeler, soruKonusu, gun);
  if (h && h.yuzde >= 10 && !h.dogrulukDustu) l.push({ tur: 'hiz', ...h });
  const k = haftaKiyasi(denemeler, gun);
  if (k.bu.soru >= 5 && k.gecenAyni.soru >= 5 && k.bu.soru > k.gecenAyni.soru) l.push({ tur: 'hafta', bu: k.bu.soru, gecen: k.gecenAyni.soru });
  const o = yeniOgrenilen(denemeler, gun);
  if (o) l.push({ tur: 'ogrenilen', sayi: o });
  const d = dogrulukKiyasi(denemeler);
  if (d && d.simdi >= d.once + 2) l.push({ tur: 'dogruluk', ...d });
  if (denemeler.length >= 20) l.push({ tur: 'toplam', soru: denemeler.length, dogru: denemeler.filter(dogruMu).length });
  return l;
}
export const gunlukSecim = (liste, gun) => (liste.length ? liste[Math.abs(gunFark('2026-01-01', gun)) % liste.length] : null);
