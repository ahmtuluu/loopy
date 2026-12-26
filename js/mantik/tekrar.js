// Aralıklı tekrar. basamak: 0 → 3 gün, 1 → 7 gün, 2 → 21 gün, 3 → öğrenildi.
// Öğrenilen soru unutulmasın diye 30 günde bir yoklanır (yoklamaGunu).
import { gunEkle, gunFark, gunStr } from './tarih.js';

export const ARALIKLAR = [3, 7, 21];
export const OGRENILDI = 3;
export const YOKLAMA_ARALIGI = 30;
export const GUNLUK_YOKLAMA = 2;
export const SONUCLAR = ['dogru', 'emin-degil', 'yanlis'];

/** Bugünden `aralik` gün sonrası. Sınavdan sonraya taşmaz, en erken yarındır. */
function ileri(bugun, aralik, sinavGunu) {
  const kalan = sinavGunu ? gunFark(bugun, sinavGunu) : 0;
  return gunEkle(bugun, Math.max(1, kalan > 0 ? Math.min(aralik, kalan - 1) : aralik));
}

export function sonrakiGun(basamak, bugun, sinavGunu) {
  return basamak >= OGRENILDI ? null : ileri(bugun, ARALIKLAR[basamak], sinavGunu);
}

export function zamaniGeldi(soru, bugun) {
  return soru.basamak < OGRENILDI && soru.sonrakiGun !== null && soru.sonrakiGun <= bugun;
}

export function yoklamaGeldi(soru, bugun) {
  return soru.basamak >= OGRENILDI && Boolean(soru.yoklamaGunu) && soru.yoklamaGunu <= bugun;
}

/** 0.1 kaydını bugünkü biçime getirir. Yeni kayda dokunmaz. */
export function yukselt(soru) {
  if (soru.basamak < OGRENILDI) return { ...soru, yoklamaGunu: null };
  return { ...soru, yoklamaGunu: soru.yoklamaGunu ?? gunEkle(gunStr(new Date(soru.guncelleme)), YOKLAMA_ARALIGI) };
}

/**
 * Cevaptan sonra sorunun yeni hâli. Zamanı gelmeden çözülen soru doğru olsa da
 * basamak atlamaz; yoksa üç günde "öğrenildi" olurdu.
 * İpucuyla çözülen soru buraya 'emin-degil' olarak gelir.
 */
export function cevapla(soru, sonuc, bugun, sinavGunu) {
  if (!SONUCLAR.includes(sonuc)) throw new Error(`Bilinmeyen sonuç: ${sonuc}`);
  const yeni = { ...soru };
  if (sonuc === 'yanlis') {
    yeni.basamak = 0;
    yeni.sonrakiGun = sonrakiGun(0, bugun, sinavGunu);
    yeni.yoklamaGunu = null;
  } else if (yoklamaGeldi(soru, bugun)) {
    // Emin olmadan bildiyse öğrenilmiş kalır ama daha erken yeniden yoklanır.
    yeni.yoklamaGunu = ileri(bugun, sonuc === 'dogru' ? YOKLAMA_ARALIGI : ARALIKLAR[1], sinavGunu);
  } else if (zamaniGeldi(soru, bugun)) {
    if (sonuc === 'dogru') yeni.basamak = soru.basamak + 1;
    yeni.sonrakiGun = sonrakiGun(yeni.basamak, bugun, sinavGunu);
    if (yeni.basamak >= OGRENILDI) yeni.yoklamaGunu = ileri(bugun, YOKLAMA_ARALIGI, sinavGunu);
  }
  return yeni;
}
