import { h, simge, logo, bildir } from './ekran/ortak.js';
import * as depo from './veri/depo.js';
import { ayarlar, ayarlariOku, temaUygula, bugun, veri } from './durum.js';
import { guncellemeIzle } from './servis/kurulum.js';
import { KIMLIK } from './kimlik.js';
import { baslangicEkrani } from './ekran/baslangic.js';
import { bugunEkrani } from './ekran/bugun.js';
import { ekleEkrani } from './ekran/ekle.js';
import { cozEkrani } from './ekran/coz.js';
import { havuzEkrani } from './ekran/havuz.js';
import { soruEkrani } from './ekran/soru.js';
import { profilEkrani } from './ekran/profil.js';
import { ayarlarEkrani } from './ekran/ayarlar.js';
import { dersEkrani } from './ekran/dersler.js';
import { denemeEkrani } from './ekran/deneme.js';
import { kurulumEkrani } from './ekran/kurulum.js';
import { nasilEkrani } from './ekran/nasil.js';
import { ormanEkrani } from './ekran/orman.js';
import { bildirimAcik, planYaz } from './servis/hatirlatici.js';
import { yzKur } from './servis/yz-kur.js';

const EKRANLAR = { bugun: bugunEkrani, ekle: ekleEkrani, coz: cozEkrani, havuz: havuzEkrani, soru: soruEkrani, profil: profilEkrani, ayarlar: ayarlarEkrani, ders: dersEkrani, deneme: denemeEkrani, nasil: nasilEkrani, orman: ormanEkrani };
const UST_MENU = { soru: 'havuz', ders: 'bugun', deneme: 'bugun', nasil: 'bugun', orman: 'bugun' };
const MENU = [['bugun', 'Bugün'], ['havuz', 'Havuz'], ['ekle', 'Ekle'], ['profil', 'Profil'], ['ayarlar', 'Ayarlar']];
const SILME_SURESI = 30 * 86400000;

const ana = document.getElementById('ana');
const menu = document.getElementById('menu');
let kapat = null, sira = 0, cizilenGun = null;

let kurKodu = null; // Şifreli kurulum kodu yalnız bellekte durur.

function kurulumaBak() {
  const m = /^#kur=(.*)$/.exec(location.hash);
  if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  kurKodu = m[1];
}

async function git() {
  kurulumaBak();
  if (kurKodu !== null) {
    // Kod bir kez kullanılır: geri tuşuna basılırsa uygulama normal ekranına döner.
    const kod = kurKodu;
    kurKodu = null;
    sira++;
    kapat?.();
    kapat = null;
    document.body.classList.remove('odak');
    menu.hidden = true;
    scrollTo(0, 0);
    await kurulumEkrani(ana, kod, git);
    return;
  }
  const [ad, ...parca] = location.hash.replace(/^#\//, '').split('/');
  const benim = ++sira;
  // Alan seçilmeden yalnız kullanım videosu açılır, geri dönünce seçim ekranı gelir.
  menu.hidden = !ayarlar.alan;
  if (!ayarlar.alan && ad !== 'nasil') {
    kapat?.();
    kapat = null;
    baslangicEkrani(ana, git);
    return;
  }
  const secili = Object.hasOwn(EKRANLAR, ad) ? ad : 'bugun';
  kapat?.();
  kapat = null;
  cizilenGun = bugun();
  document.body.classList.remove('odak');
  const kok = h('div', { class: 'ekran' });
  for (const a of menu.querySelectorAll('a')) {
    if (a.dataset.ad === (UST_MENU[secili] ?? secili)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }
  try {
    const temizlik = await EKRANLAR[secili](kok, parca.filter(Boolean));
    if (benim !== sira) { temizlik?.(); return; }
    kapat = temizlik;
    ana.replaceChildren(kok);
    scrollTo(0, 0);
  } catch (e) {
    if (benim !== sira) return;
    console.error(e);
    ana.replaceChildren(h('div', { class: 'ekran bos-durum' }, h('h1', {}, 'Bu ekran açılamadı'), h('p', {}, depo.hataMetni(e)), h('button', { class: 'dugme ana', onclick: git }, 'Tekrar dene')));
  }
}

async function eskileriSil() {
  const eski = (await depo.sorular()).filter((s) => s.silindi && Date.now() - s.silindi > SILME_SURESI);
  if (eski.length) await depo.kaliciSil(eski);
}

menu.append(h('div', { class: 'menu-marka', 'aria-hidden': 'true' }, logo(), h('span', {}, KIMLIK.ad)),
  ...MENU.map(([ad, yazi]) => { const a = h('a', { href: `#/${ad}`, class: ad === 'ekle' ? 'ekle' : '' }, simge(ad), h('span', {}, yazi)); a.dataset.ad = ad; return a; }));

kurulumaBak();
try {
  await ayarlariOku();
  temaUygula();
  await yzKur();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', temaUygula);
  await eskileriSil();
} catch (e) {
  bildir(depo.hataMetni(e), { kalici: true });
}
addEventListener('hashchange', git);
addEventListener('kurulum-kodu', (o) => { kurKodu = o.detail; git(); });
// Bildirim açıksa sayıları uygulamadan çıkarken tazele.
const planTazele = () => { if (bildirimAcik()) veri().then(planYaz).catch((e) => console.warn('Bildirim planı yazılamadı:', e.message)); };
document.addEventListener('visibilitychange', () => { if (document.hidden) planTazele(); });
// Uygulama gece açık kaldıysa Bugün ekranı yeni güne geçsin.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && cizilenGun && cizilenGun !== bugun() && /^(#\/bugun)?$/.test(location.hash)) git();
});
await git();
planTazele();
guncellemeIzle((gec) => bildir('Yeni sürüm hazır.', { eylemAdi: 'Şimdi geç', eylem: gec, kalici: true })).catch((e) => console.warn('Çevrimdışı kurulum olmadı:', e.message));
