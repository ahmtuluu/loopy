// "Çözümüme bak": ekrana yazılan çözümde hatanın yeri ve oradan devamı. İstek yalnız düğmeyle gider.
import { h, dugme, ikonDugme, simge, bildir } from './ortak.js';
import { tahtaAc } from './tahta.js';
import { yzIste } from './yardim.js';
import * as depo from '../veri/depo.js';
import { defterKur } from '../mantik/cizim.js';
import { cizimImzasi, sadeCizgiler, kutuOturt, celiski, isaretTuru } from '../mantik/inceleme.js';
import { birlesikResim } from '../servis/cizim-resim.js';
import { saglayiciVar } from '../servis/cozum-saglayici.js';
import { seciliModel } from '../servis/yz-kur.js';
import { INCELE_M as M } from '../metinler.js';

const hataYaz = (yer) => (e) => yer.replaceChildren(h('p', { class: 'hata', role: 'alert' }, depo.hataMetni(e)));
const uyari = (yazi) => h('p', { class: 'uyari-satiri' }, simge('uyari'), h('span', {}, yazi));

/** Görüntüyü hazırlar, baktırır, kutuyu yazıya oturtur. İptal ve hatada null. */
async function iste(yer, { soru, foto }, cizgiler, kip) {
  const r = await yzIste(yer, M.bekle, async (s, isaret, ikinci) => {
    const { blob, alan } = await birlesikResim(foto.blob, cizgiler);
    const c = await s.incele({ gorsel: blob, kip, dogru: soru.dogru, isaret, ikinci });
    return { ...c, kutu: kutuOturt(c.kutu, alan, cizgiler) };
  });
  return r && { ...r, imza: cizimImzasi(cizgiler) };
}

/** Çizim aynıysa kayıtlı sonuç, değilse yeni istek. Boş çizimde istek gitmez. */
export async function incelemeAl(yer, { soru, foto, tahta, secilen, yeniden = false }) {
  const cizgiler = sadeCizgiler(tahta.defter.cizgiler);
  if (!cizgiler.length) { bildir(M.bos); return null; }
  const eski = yeniden ? null : await depo.inceleme(soru.id);
  if (eski?.imza === cizimImzasi(cizgiler)) return eski;
  if (!saglayiciVar()) return null;
  const r = await iste(yer, { soru, foto }, cizgiler, 'tam');
  if (!r) return null;
  const kayit = { soruId: soru.id, cizgiler, secilen, ...r, model: seciliModel(), zaman: Date.now() };
  await depo.incelemeYaz(kayit);
  return kayit;
}

/** Sonuç paneli. Tahtadaki işareti de koyar. geri ve yeniden isteğe bağlı eylemlerdir. */
export async function incelemePaneli({ kayit, soru, tahta, geri, yeniden }) {
  const cozumSik = (await depo.anlatim(soru.id))?.sik ?? null;
  const c = celiski(kayit, { dogru: soru.dogru, secilen: kayit.secilen, cozumSik });
  const isaret = isaretTuru(kayit, c), emin = kayit.emin !== 'dusuk', hata = kayit.durum === 'hata';
  tahta.isaretle(isaret);
  let acik = 0, gorunur = true;
  const adimlar = h('ol', { class: 'adimlar' });
  const ileri = kayit.devam.length > 0 && dugme(M.ilkAdim, () => {
    adimlar.append(h('li', {}, kayit.devam[acik++]));
    ileri.lastElementChild.textContent = M.sonrakiAdim;
    if (acik === kayit.devam.length) ileri.remove();
    adimlar.lastElementChild.scrollIntoView({ block: 'nearest' });
  }, { cins: 'ana', id: 'devam-adim' });
  const gizle = isaret && dugme(M.gizle, () => {
    gorunur = !gorunur;
    tahta.isaretGoster(gorunur);
    gizle.lastElementChild.textContent = gorunur ? M.gizle : M.goster;
  }, { cins: 'sade', id: 'isaret-gizle' });
  const satir = (ad, metin) => metin && h('div', {}, h('dt', {}, ad), h('dd', {}, metin));
  const baslik = !emin ? M.eminDegil : hata ? M.hata : kayit.durum === 'yarim' ? M.yarim : M.tamam;
  return h('div', { class: 'inceleme', id: 'inceleme' },
    h('div', { class: `inceleme-baslik ${!emin ? 'supheli' : hata ? 'hatali' : 'temiz'}` }, simge(!emin ? 'uyari' : hata ? 'kalem' : 'dogru'), h('h2', {}, baslik)),
    c && uyari(M.celiski[c]),
    emin && hata && !kayit.kutu && h('p', { class: 'ipucu' }, M.yerYok),
    h('dl', {}, satir(M.dogruKisim, kayit.dogruKisim), satir(emin ? M.ne : M.neSupheli, kayit.ne), satir(M.neden, kayit.neden), satir(M.dogrusu, kayit.dogrusu)),
    kayit.devam.length > 0 && h('div', { class: 'devam' }, h('h3', {}, M.devam), adimlar, ileri),
    h('p', { class: 'ipucu' }, M.not),
    h('div', { class: 'satir' }, geri && dugme(M.geri, geri, { id: 'inceleme-geri' }), gizle, yeniden && saglayiciVar() && dugme(M.yeniden, yeniden, { cins: 'sade', id: 'inceleme-yeniden' })));
}

/**
 * Çözerken: yalnız yer ve sıradaki adımın yönü. bakilan: { imza, ... } | null. alindi(sonuc) gösterilmeden önce kaydeder,
 * çünkü bu da ipucu sayılır.
 */
export function araKutusu({ soru, foto, tahta, bakilan, alindi }) {
  const kutu = h('div', { class: 'yardim', id: 'ara-bak', 'aria-live': 'polite' });
  if (!saglayiciVar()) return kutu;
  const yer = h('div', { class: 'yardim-yer' }), sonuc = h('div', { class: 'ara-sonuc' });
  // Çizim değişmeden yeniden bakmanın anlamı yok: düğme yeni çizgiyle geri gelir.
  const tus = dugme(M.araDugme, () => bak().catch(hataYaz(yer)), { ikon: 'kalem', cins: 'ara-bak' });
  const goster = (r) => {
    tus.hidden = true;
    // Gemini başka sonuca ulaştıysa işaret de yanlış olabilir; doğru şık burada söylenmez.
    const c = celiski(r, { dogru: soru.dogru }), emin = r.emin !== 'dusuk', isaret = isaretTuru(r, c);
    tahta.isaretle(isaret);
    sonuc.replaceChildren(...[
      h('p', { class: 'ipucu-metni' }, h('strong', {}, `${!emin ? M.eminDegil : r.durum === 'hata' ? M.araHata : M.araYarim} `), emin && r.ne),
      emin && r.ipucu && h('p', { class: 'ipucu-metni' }, h('strong', {}, `${M.araSonra} `), r.ipucu),
      c && emin && uyari(M.araSupheli),
      h('p', { class: 'ipucu' }, M.not),
    ].filter(Boolean));
  };
  const bak = async () => {
    if (yer.dataset.mesgul) return;
    const cizgiler = sadeCizgiler(tahta.defter.cizgiler);
    if (!cizgiler.length) { bildir(M.bos); return; }
    if (bakilan?.imza === cizimImzasi(cizgiler)) { goster(bakilan); return; }
    const r = await iste(yer, { soru, foto }, cizgiler, 'ara');
    if (!r || !kutu.isConnected || kutu.hidden) return;
    await alindi(r);
    bakilan = r;
    goster(r);
  };
  kutu.append(tus, yer, sonuc);
  kutu.birak = () => yer.yzKes?.();
  kutu.degisti = () => { tus.hidden = false; };
  // Sayfa yenilenince ya da cevap geri alınınca, çizim aynıysa sonuç yerinde durur.
  kutu.tazele = () => { if (bakilan && tahta.defter.cizgiler.length && bakilan.imza === cizimImzasi(tahta.defter.cizgiler)) goster(bakilan); };
  kutu.tazele();
  return kutu;
}

/** Havuzdan: saklanan çözüm ve incelemesi. İstek gitmez. */
export async function incelemePenceresi(soru, foto) {
  const kayit = await depo.inceleme(soru.id);
  if (!kayit) return;
  const tahta = tahtaAc({ blob: foto.blob, defter: defterKur(kayit.cizgiler), salt: true });
  const d = h('dialog', { class: 'benzer inceleme-pencere', 'aria-label': M.baslik }, h('div', { class: 'benzer-govde coz' },
    h('header', { class: 'coz-ust' }, ikonDugme(M.kapat, 'kapat', () => d.close(), { id: 'inceleme-kapat' }), h('h2', { class: 'coz-ders' }, M.baslik)),
    tahta.sahne, h('div', { class: 'coz-yan' }, await incelemePaneli({ kayit, soru, tahta }))));
  d.addEventListener('close', () => { tahta.kapat(); d.remove(); });
  document.body.append(d);
  d.showModal();
}
