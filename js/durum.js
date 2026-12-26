// Uygulama ayarları (bellekteki kopya) ve ekranların ortak okuduğu özetler.
import * as depo from './veri/depo.js';
import { gunStr } from './mantik/tarih.js';
import { SINAV_GUNU, guncelKonu } from './mantik/mufredat.js';
import { konuOzeti } from './mantik/istatistik.js';

export const VARSAYILAN = { alan: null, gunluk: 10, tema: 'sistem', sonDers: null, sonKonular: {}, kalemVar: false, sonYedek: null, yzModel: null, yzOnay: false, denemeAdet: 20, denemeSure: 30, nasilGizli: false };
export const ayarlar = { ...VARSAYILAN };
export const sinavGunu = SINAV_GUNU;
export const bugun = () => gunStr(new Date());

export async function ayarlariOku() {
  const kayitli = await depo.tumAyarlar();
  for (const k of Object.keys(VARSAYILAN)) ayarlar[k] = kayitli[k] ?? VARSAYILAN[k];
}
export async function ayarla(ad, deger) {
  await depo.ayarYaz(ad, deger);
  ayarlar[ad] = deger;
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
    cozulenler: new Set(denemeler.filter((d) => d.gun === gun).map((d) => d.soruId)),
  };
}
