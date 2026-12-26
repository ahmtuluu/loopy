// Set yönetimi. İki set yan yana durabilir: günün seti ve serbest çalışma.
import * as depo from './veri/depo.js';
import { ayarlar, veri } from './durum.js';
import { setOlustur, adaylar, yoklananlar } from './mantik/secim.js';
import { zayiflikFonk } from './mantik/istatistik.js';
import { GUNLUK_YOKLAMA, zamaniGeldi } from './mantik/tekrar.js';
import { toparlama } from './mantik/orman.js';
import { denemeKur, denemeAyikla } from './mantik/deneme.js';

export const setAdi = (tur) => (tur === 'gunluk' ? 'set-gunluk' : 'set-serbest');

/** Bugünün kayıtlı seti ya da null. Silinen sorular düşer. */
export async function setOku(tur, v) {
  const set = await depo.ayar(setAdi(tur));
  if (!set || set.gun !== v.gun) return null;
  const canli = new Set(v.canli.map((s) => s.id));
  const idler = set.idler.filter((id) => canli.has(id));
  return idler.length ? { ...set, idler } : null;
}

/** Bugün kaç yoklama hakkı kaldı: aynı gün ikinci set açılsa da toplam 2'yi geçmez. */
const yoklamaHakki = (v) => GUNLUK_YOKLAMA - v.denemeler.filter((d) => d.gun === v.gun && d.yoklama).length;
const bugunYoklanan = (v) => yoklananlar(v.sorular, { bugun: v.gun, adet: yoklamaHakki(v), cozulenler: v.cozulenler });

/** Uzun aradan sonra küçük set: { adet, gun } ya da null. */
export const toparlamaPlani = (v) => toparlama({ kacan: v.solma.kacan, gelen: gelenSayisi(v), gunluk: ayarlar.gunluk });
export const gelenSayisi = (v) => v.canli.filter((s) => zamaniGeldi(s, v.gun) && !v.cozulenler.has(s.id)).length;

export const gunlukAdet = (v) => Math.min(toparlamaPlani(v)?.adet ?? ayarlar.gunluk, adaylar(v.sorular, { cozulenler: v.cozulenler }).length + bugunYoklanan(v).length);

export async function setBaslat(tur, { ders = null, konu = null } = {}) {
  const v = await veri();
  const plan = tur === 'gunluk' ? toparlamaPlani(v) : null;
  const sorular = setOlustur(v.sorular, {
    bugun: v.gun, adet: plan?.adet ?? ayarlar.gunluk, rng: Math.random, zayiflik: zayiflikFonk(v.ozet),
    cozulenler: v.cozulenler, ders, konu, tekrarSerbest: tur !== 'gunluk', yoklama: tur === 'gunluk' ? yoklamaHakki(v) : 0,
  });
  if (!sorular.length) return false;
  await depo.ayarYaz(setAdi(tur), { gun: v.gun, ders, konu, idler: sorular.map((s) => s.id), sonuclar: {}, sureler: {}, ...(plan && { toparlama: true }) });
  return true;
}

/** Süren ya da son biten deneme. Silinen sorular düşer. */
export async function denemeOku(v) {
  const canli = new Set(v.canli.filter((s) => s.dogru).map((s) => s.id));
  return denemeAyikla(await depo.ayar('deneme'), (id) => canli.has(id));
}

/** Doğru cevabı kayıtlı olmayan soru denemeye girmez: sonunda değerlendirilemez. dersler boşsa hepsi. */
export const denemeHavuzu = (v, dersler = []) => adaylar(v.sorular, { tekrarSerbest: true })
  .filter((s) => s.dogru && (!dersler.length || dersler.includes(s.ders)));

export async function denemeBaslat({ adet, sureDk, dersler }) {
  const v = await veri();
  const sorular = setOlustur(denemeHavuzu(v, dersler), {
    bugun: v.gun, adet, rng: Math.random, zayiflik: zayiflikFonk(v.ozet), cozulenler: v.cozulenler, tekrarSerbest: true,
  });
  if (!sorular.length) return false;
  await depo.ayarYaz('deneme', denemeKur(sorular.map((s) => s.id), sureDk, v.gun));
  return true;
}
