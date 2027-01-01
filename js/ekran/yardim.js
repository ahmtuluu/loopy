// Yapay zekâ yardımı: ilk kullanım bilgisi, bekleme ve hata gösterimi, kademeli ipucu, adım adım çözüm.
import { h, dugme, ikonDugme, sor, simge } from './ortak.js';
import * as depo from '../veri/depo.js';
import { ayarlar, ayarla } from '../durum.js';
import { saglayiciAl, saglayiciVar } from '../servis/cozum-saglayici.js';
import { seciliModel } from '../servis/yz-kur.js';
import { guven } from '../mantik/yapay-zeka.js';
import { ONAY_M, YZ_BEKLE_M } from '../metinler.js';

/** Onay metninin sürümü. 1 (0.4 ve öncesi, true): yalnız fotoğraf. 2: ekrana yazılanlar da. */
const ONAY = 2;

async function izinAl() {
  if (Number(ayarlar.yzOnay) >= ONAY) return true;
  const c = await sor(ONAY_M.baslik, ONAY_M.metin, [{ id: 'tamam', ad: ONAY_M.tamam, cins: 'ana' }]);
  if (c !== 'tamam') return false;
  await ayarla('yzOnay', ONAY);
  return true;
}

/** İsteği `yer` içinde bekletir. Başarıda sonucu, iptal ve hatada null döner; hata mesajı yerinde kalır.
 * is(saglayici, isaret, ikinci): ikinci() bekleme yazısını değiştirir. */
export async function yzIste(yer, bekleme, is) {
  if (yer.dataset.mesgul || !await izinAl()) return null;
  const kes = new AbortController();
  yer.dataset.mesgul = '1';
  const yazi = h('span', {}, bekleme);
  yer.replaceChildren(h('div', { class: 'bekle' }, h('i', { class: 'donen', 'aria-hidden': 'true' }), yazi,
    dugme('İptal', () => kes.abort(), { cins: 'sade', id: 'yz-iptal' })));
  yer.yzKes = () => kes.abort();
  try {
    const sonuc = await is(saglayiciAl(), kes.signal, () => { yazi.textContent = YZ_BEKLE_M.ikinci; });
    yer.replaceChildren();
    return sonuc;
  } catch (e) {
    yer.replaceChildren(...(e.tur === 'iptal' ? [] : [h('p', { class: 'hata', role: 'alert' }, depo.hataMetni(e))]));
    return null;
  } finally { delete yer.dataset.mesgul; yer.yzKes = null; }
}

/** Cihazdaki cevap varsa istek gitmez. */
async function anlatimAl(yer, soru, foto, yeniden = false) {
  const eski = yeniden ? null : await depo.anlatim(soru.id);
  if (eski) return eski;
  if (!saglayiciVar()) return null;
  const a = await yzIste(yer, YZ_BEKLE_M.soru, (s, isaret, ikinci) => s.anlat({ gorsel: foto.blob, dogru: soru.dogru, isaret, ikinci }));
  if (!a) return null;
  const kayit = { soruId: soru.id, ...a, model: seciliModel(), zaman: Date.now() };
  await depo.anlatimYaz(kayit);
  return kayit;
}

/** Çözerken: iki kademeli ipucu. seviye 0..2, ipucuAlindi(seviye) gösterilmeden önce kaydedilir. */
export async function ipucuKutusu({ soru, foto, seviye, ipucuAlindi }) {
  const kutu = h('div', { class: 'yardim', 'aria-live': 'polite' });
  if (!saglayiciVar() && !await depo.anlatim(soru.id)) return kutu;
  const yer = h('div', { class: 'yardim-yer' });
  const ciz = (a) => {
    const ipuclari = a ? [a.ipucu1, a.ipucu2].slice(0, seviye) : [];
    // Şık uyuşmuyorsa ipucu da yanlış yola götürebilir; doğru şık burada söylenmez.
    const supheli = a && soru.dogru && a.sik !== soru.dogru;
    kutu.replaceChildren(...[
      ...ipuclari.map((x, i) => h('p', { class: 'ipucu-metni' }, h('strong', {}, `${i + 1}. ipucu: `), x)),
      ipuclari.length > 0 && supheli && h('p', { class: 'uyari-satiri' }, simge('uyari'), h('span', {}, 'Bu ipucu hatalı olabilir.')),
      seviye < 2 && dugme(seviye ? 'Bir ipucu daha' : 'İpucu al', () => al().catch((e) => yer.replaceChildren(h('p', { class: 'hata', role: 'alert' }, depo.hataMetni(e)))), { ikon: 'ipucu', cins: 'ipucu-al' }),
      yer].filter(Boolean));
  };
  const al = async () => {
    const a = await anlatimAl(yer, soru, foto);
    if (!a || !kutu.isConnected) return;
    await ipucuAlindi(seviye + 1);
    seviye++;
    ciz(a);
  };
  kutu.birak = () => yer.yzKes?.();
  ciz(seviye ? await depo.anlatim(soru.id) : null);
  return kutu;
}

export const anlatimVar = async (soruId) => saglayiciVar() || Boolean(await depo.anlatim(soruId));

/** Cevaptan sonra: adımlar tek tek açılır. */
export async function cozumPenceresi(soru, foto) {
  const govde = h('div', { class: 'anlatim-govde' });
  const d = h('dialog', { class: 'anlatim', 'aria-label': 'Adım adım çözüm' },
    h('div', { class: 'baslik-satir' }, h('h2', {}, 'Adım adım çözüm'), ikonDugme('Kapat', 'kapat', () => d.close())), govde);
  d.addEventListener('close', () => { govde.yzKes?.(); d.remove(); });
  document.body.append(d);
  d.showModal();

  async function getir(yeniden) {
    let a = null;
    try { a = await anlatimAl(govde, soru, foto, yeniden); } catch (e) { govde.replaceChildren(h('p', { class: 'hata', role: 'alert' }, depo.hataMetni(e))); }
    if (a) ciz(a, 1);
    else if (d.open) govde.append(dugme('Tekrar dene', () => getir(yeniden), { cins: 'ana' }));
  }
  function ciz(a, acik) {
    const g = guven(a, soru.dogru), son = acik > a.adimlar.length;
    const ileri = !son && dugme(acik === a.adimlar.length ? 'Sonucu göster' : 'Sonraki adım', () => ciz(a, acik + 1), { cins: 'ana', id: 'sonraki-adim' });
    govde.replaceChildren(...[
      h('p', { class: `guven ${g.id}` }, simge(g.id === 'uyumlu' ? 'dogru' : 'uyari'), h('span', {}, g.metin)),
      h('ol', { class: 'adimlar' }, a.adimlar.slice(0, acik).map((x) => h('li', {}, x))),
      son && h('p', { class: 'anlatim-sonuc' }, a.sonuc),
      ileri,
      h('div', { class: 'satir' },
        !son && dugme('Hepsini aç', () => ciz(a, a.adimlar.length + 1), { cins: 'sade' }),
        saglayiciVar() && dugme('Yeniden sor', () => getir(true), { cins: 'sade', id: 'yeniden-sor' })),
    ].filter(Boolean));
    if (ileri) ileri.focus({ preventScroll: true });
    govde.lastElementChild.scrollIntoView({ block: 'nearest' });
  }
  await getir(false);
}
