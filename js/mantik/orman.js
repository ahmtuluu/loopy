// Orman: çözüm geçmişinden hesaplanır, ayrıca hiçbir yerde saklanmaz. Aynı geçmiş hep aynı ormanı verir.
// Sayılar araclar/orman-benzetim.mjs ile 18 aylık (Haziran 2028) çalışmaya göre ayarlandı.
import { gunEkle, gunFark, gunGecerli } from './tarih.js';

/** Bir cevabın kattığı büyüme. 'ogrendi': 21 gün basamağını geçip öğrenilen soru. Boş geçmek 0. */
export const PUAN = { yanlis: 1, 'emin-degil': 2, dogru: 4, yoklama: 6, ogrendi: 12 };
export const GUNLUK_SINIR = 45;
/** Aynı soru en erken 3 gün sonra yeniden sayılır: art arda çözmek ormanı şişirmez. */
export const ARA_GUN = 3;
/** Soruyu okumaya yetmeyen süre. */
export const HIZLI_MS = 4000;

export const AGAC_PUANI = 190;
export const ASAMALAR = [
  { id: 'tohum', ad: 'Tohum', puan: 0 },
  { id: 'filiz', ad: 'Filiz', puan: 20 },
  { id: 'fidan', ad: 'Fidan', puan: 65 },
  { id: 'genc', ad: 'Genç ağaç', puan: 125 },
  { id: 'agac', ad: 'Ağaç', puan: AGAC_PUANI },
];
/** Orman adı bilerek uzak: düzenli çalışan sınava aylar kala değil, sınava doğru ulaşır. */
export const UNVANLAR = [
  { id: 'toprak', ad: 'Boş toprak', agac: 0 },
  { id: 'ilk', ad: 'İlk ağaç', agac: 1 },
  { id: 'agaclik', ad: 'Ağaçlık', agac: 5 },
  { id: 'koru', ad: 'Koru', agac: 18 },
  { id: 'buyuk-koru', ad: 'Büyük koru', agac: 40 },
  { id: 'orman', ad: 'Orman', agac: 75 },
];

/**
 * Deneme kimliği → kattığı puan. Günlük sınır dolunca kalanlar 0. Sıra kayıt sırasıdır (zaman): sonraki kayıt
 * öncekinin puanını değiştiremez, bu yüzden orman hiç küçülmez. Saat geri alınsa da zaman geri gitmez (sonrakiZaman).
 */
export function buyumeler(denemeler) {
  const sonuc = new Map(), gunluk = new Map(), soruda = new Map();
  for (const d of [...denemeler].sort((a, b) => a.zaman - b.zaman || (a.id < b.id ? -1 : 1))) {
    const s = soruda.get(d.soruId) ?? { sayilan: null, kazanc: 0, dogru: null };
    soruda.set(d.soruId, s);
    let p = 0;
    const bekledi = s.sayilan === null || Math.abs(gunFark(s.sayilan, d.gun)) >= ARA_GUN;
    const cokHizli = typeof d.sure === 'number' && d.sure < HIZLI_MS;
    if (!cokHizli) {
      if (d.sonuc === 'dogru') {
        // 0.4 öncesi kayıtta "öğrendi" işareti yok: 21 gün arayla iki doğru, son basamağın geçildiğini gösterir.
        const ogrendi = d.ogrendi ?? (!d.yoklama && s.dogru !== null && gunFark(s.dogru, d.gun) >= 21);
        p = ogrendi ? PUAN.ogrendi : d.yoklama ? PUAN.yoklama : PUAN.dogru;
      } else if (d.sonuc === 'emin-degil') p = PUAN['emin-degil'];
      else p = d.secilen ? PUAN.yanlis : 0;
      // 3 gün dolmadan yalnız üstü eklenir: dün yanlış (1), bugün doğru (4) toplam 4 eder.
      if (!bekledi) p = Math.max(0, p - s.kazanc);
    }
    if (d.sonuc === 'dogru') s.dogru = d.gun; else if (d.sonuc === 'yanlis') s.dogru = null;
    const g = gunluk.get(d.gun) ?? 0;
    p = Math.min(p, GUNLUK_SINIR - g);
    if (p > 0) {
      gunluk.set(d.gun, g + p);
      if (bekledi) { s.sayilan = d.gun; s.kazanc = p; } else s.kazanc += p;
    }
    sonuc.set(d.id, p);
  }
  return sonuc;
}

/** Kaydın zamanı: şimdi, ama son kayıttan geride olamaz. */
export const sonrakiZaman = (denemeler, simdi) => denemeler.reduce((t, d) => Math.max(t, d.zaman + 1), simdi);

export const asamaBul = (puan) => ASAMALAR.findLast((a) => puan >= a.puan);

export function ormanKur(puan) {
  const agac = Math.floor(puan / AGAC_PUANI), kalan = puan - agac * AGAC_PUANI;
  const asama = asamaBul(kalan);
  const sonraki = ASAMALAR[ASAMALAR.indexOf(asama) + 1];
  const unvan = UNVANLAR.findLast((u) => agac >= u.agac);
  return {
    puan, agac, asama, sonraki, kalan,
    oran: (kalan - asama.puan) / (sonraki.puan - asama.puan),
    asamaya: sonraki.puan - kalan, agaca: AGAC_PUANI - kalan,
    unvan, sonrakiUnvan: UNVANLAR[UNVANLAR.indexOf(unvan) + 1] ?? null,
  };
}
export function ormanHesapla(denemeler) {
  let t = 0;
  for (const p of buyumeler(denemeler).values()) t += p;
  return ormanKur(t);
}

/** Her ağacın tamamlandığı gün, sırayla. Sonradan gelen kayıt eskilerin gününü değiştirmez. */
export function agacGunleri(denemeler) {
  const b = buyumeler(denemeler), gunler = [];
  let t = 0;
  // Map ekleme sırasını korur: buyumeler kayıt sırasıyla doldurur.
  const gun = new Map(denemeler.map((d) => [d.id, d.gun]));
  for (const [id, p] of b) {
    t += p;
    while (gunler.length < Math.floor(t / AGAC_PUANI)) gunler.push(gun.get(id));
  }
  return gunler;
}

/** Bir setin kattığı: önce ve sonra. Set bitince "filiz fidana döndü" demek için. */
export function setBuyumesi(denemeler, gun, idler) {
  const setin = new Set(idler);
  let toplam = 0, setten = 0;
  const b = buyumeler(denemeler);
  for (const d of denemeler) {
    const p = b.get(d.id);
    toplam += p;
    if (d.gun >= gun && setin.has(d.soruId)) setten += p;
  }
  return { once: ormanKur(toplam - setten), sonra: ormanKur(toplam), kazanilan: setten };
}

/** Uygulamada bir iş yapılan günler: soru çözülen ya da eklenen. */
export function calisilanGunler(sorular, denemeler) {
  return new Set([...denemeler.map((d) => d.gun), ...sorular.map((s) => s.eklenmeGunu)]);
}

export const EN_SOLGUN = 4;
const GERIYE = 400;

/**
 * Solma yalnız görünüştür, puan ve ağaç eksilmez. Kaçan her gün bir basamak solar, çalışılan her gün
 * bir basamak canlanır. Bugün bitmediği için kaçmış sayılmaz. Mola günleri ve sınavdan sonrası sayılmaz.
 */
export function solma({ calisilan, molalar = [], bugun, sinavGunu = null, isYok = false }) {
  const gecmis = [...calisilan].filter((g) => gunGecerli(g) && g <= bugun).sort();
  const mola = new Set(molalar);
  if (!gecmis.length || isYok) return { solgun: 0, kacan: 0, sonGun: gecmis.at(-1) ?? null, mola: mola.has(bugun) };
  const enErken = gunEkle(bugun, -GERIYE);
  const var_ = new Set(gecmis);
  let solgun = 0, kacan = 0;
  for (let g = gecmis[0] > enErken ? gecmis[0] : enErken; g <= bugun; g = gunEkle(g, 1)) {
    if (var_.has(g)) { solgun = Math.max(0, solgun - 1); kacan = 0; continue; }
    if (g === bugun || mola.has(g) || (sinavGunu && g > sinavGunu)) continue;
    kacan++;
    solgun = Math.min(EN_SOLGUN, solgun + 1);
  }
  return { solgun, kacan, sonGun: gecmis.at(-1), mola: mola.has(bugun) };
}

// Mola günü sınırları.
export const MOLA_AYLIK = 5, MOLA_GERI = 3, MOLA_ILERI = 60;

/** null: eklenebilir. 'var' | 'gecmis' | 'uzak' | 'dolu' */
export function molaEngeli(molalar, gun, bugun) {
  if (!gunGecerli(gun)) return 'gecmis';
  if (molalar.includes(gun)) return 'var';
  const f = gunFark(bugun, gun);
  if (f < -MOLA_GERI) return 'gecmis';
  if (f > MOLA_ILERI) return 'uzak';
  return molalar.filter((m) => m.slice(0, 7) === gun.slice(0, 7)).length >= MOLA_AYLIK ? 'dolu' : null;
}

/** Kaçan günlerden sonra ilk günlerde set küçülür: en çok 10 soru. */
export const TOPARLAMA_ADET = 10;
export function toparlama({ kacan, gelen, gunluk }) {
  if (kacan < 3 || gelen <= Math.min(gunluk, TOPARLAMA_ADET)) return null;
  const adet = Math.min(gunluk, TOPARLAMA_ADET);
  return { adet, gun: Math.ceil(gelen / adet) };
}

/** Kimlikten türetilen sabit rastgelelik: aynı ağaç her açılışta aynı görünür. */
export function agacBilgisi(no) {
  let a = Math.imul(no + 1, 0x9e3779b1) ^ 0x5bd1e995;
  const r = () => { a = Math.imul(a ^ (a >>> 15), 0x85ebca6b); a ^= a >>> 13; return ((a >>> 0) % 1000) / 1000; };
  const TURLER = ['mese', 'cam', 'hus', 'selvi', 'akasya', 'elma'];
  // İlk altı ağaç altı ayrı tür: çeşitlilik erken görünsün.
  const tur = no < 6 ? TURLER[no] : TURLER[Math.floor(r() * 6)];
  return { tur, boy: 0.86 + r() * 0.28, kayma: r() * 2 - 1, ton: Math.floor(r() * 3), ayna: r() > 0.5 };
}
