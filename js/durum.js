// Uygulama ayarları (bellekteki kopya) ve ekranların ortak okuduğu özetler.
import * as depo from './veri/depo.js';
import { gunStr } from './mantik/tarih.js';
import { SINAV, guncelKonu } from './mantik/mufredat.js';
import { konuOzeti } from './mantik/istatistik.js';
import { OGRENILDI } from './mantik/tekrar.js';
import { calisilanGunler, solma } from './mantik/orman.js';

export const VARSAYILAN = { alan: null, gunluk: 10, tema: 'sistem', sonDers: null, sonKonular: {}, kalemVar: false, sonYedek: null, yzModel: null, yzOnay: false, denemeAdet: 20, denemeSure: 30, nasilGizli: false, sinavGunu: null, molalar: [], bildirim: false, hatirlatmaSaat: '19:00', ormanGorulen: null };
export const ayarlar = { ...VARSAYILAN };
/** Hesaplarda kullanılan gün. Kullanıcı yazdıysa onunki, yoksa mufredat.js'teki. Canlı bağdır, ayar değişince güncellenir. */
export let sinavGunu = SINAV.gun;
/** Ekranda gün gösterilebilir mi: ÖSYM açıkladı ya da kullanıcı yazdı. */
export let sinavKesin = SINAV.kesin;
function sinavKur() {
  sinavGunu = ayarlar.sinavGunu ?? SINAV.gun;
  sinavKesin = SINAV.kesin || Boolean(ayarlar.sinavGunu);
}
export const bugun = () => gunStr(new Date());

export async function ayarlariOku() {
  const kayitli = await depo.tumAyarlar();
  for (const k of Object.keys(VARSAYILAN)) ayarlar[k] = kayitli[k] ?? VARSAYILAN[k];
  sinavKur();
}
export async function ayarla(ad, deger) {
  await depo.ayarYaz(ad, deger);
  ayarlar[ad] = deger;
  if (ad === 'sinavGunu') sinavKur();
}

export function temaUygula() {
  const kok = document.documentElement;
  if (ayarlar.tema === 'sistem') delete kok.dataset.tema; else kok.dataset.tema = ayarlar.tema;
  try { localStorage.setItem('soru-havuzu-tema', ayarlar.tema); } catch { /* depolama kapalıysa tema açılışta sisteme uyar */ }
  const renk = getComputedStyle(kok).getPropertyValue('--zemin').trim();
  document.querySelector('meta[name="theme-color"]').content = renk;
}

export async function veri() {
  const [ham, denemeler] = await Promise.all([depo.sorular(), depo.denemeler()]);
  const sorular = ham.map((s) => ({ ...s, konu: guncelKonu(s.konu) }));
  const gun = bugun();
  return {
    gun, sorular, denemeler,
    canli: sorular.filter((s) => !s.silindi),
    ozet: konuOzeti(sorular, denemeler),
    // Havuzda çalışılacak soru kalmadıysa gelmemek kaçırmak sayılmaz.
    solma: solma({ calisilan: calisilanGunler(sorular, denemeler), molalar: ayarlar.molalar, bugun: gun, sinavGunu, isYok: sorular.length > 0 && sorular.every((s) => s.silindi || s.basamak >= OGRENILDI) }),
    cozulenler: new Set(denemeler.filter((d) => d.gun === gun).map((d) => d.soruId)),
  };
}
