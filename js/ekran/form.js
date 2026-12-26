// Soru bilgileri: ekleme ve düzenleme ekranları aynı formu kullanır.
import { h, dugme, secenekler, dosyaGirisi, bildir } from './ortak.js';
import { kirp } from './kirpma.js';
import { guncelKonu, alanDersleri, ders as dersBul, konu as konuBul } from '../mantik/mufredat.js';
import { KONU_M } from '../metinler.js';
import { NEDENLER } from '../mantik/istatistik.js';
import { hataMetni } from '../veri/depo.js';
import { ayarlar } from '../durum.js';
import { saglayiciVar } from '../servis/cozum-saglayici.js';
import { yzIste } from './yardim.js';

const SIKLAR = ['A', 'B', 'C', 'D', 'E'].map((x) => ({ id: x, ad: x }));

/** Konular sınıf ve üniteye göre öbeklenir: [öbek adı, konular]. */
function konuGruplari(d) {
  const m = new Map();
  for (const k of d.konular) m.set(k.grup, [...(m.get(k.grup) ?? []), k]);
  return [...m];
}

/** deger: { ders, konu, dogru, neden, kaynak, cozum } üzerinde yerinde değişir. */
export function soruFormu(deger, adresler, { acik = false, foto = null } = {}) {
  const dersler = alanDersleri(ayarlar.alan);
  if (deger.ders && !dersler.some((d) => d.id === deger.ders)) dersler.push(dersBul(deger.ders));
  if (!deger.ders) deger.ders = dersler[0].id;
  let oturum = dersBul(deger.ders).oturum;

  const dersYeri = h('div'), konuYeri = h('div'), cozumYeri = h('div', { class: 'cozum-yeri' });
  const konuHata = h('p', { class: 'hata', role: 'alert' });

  const konuCiz = () => {
    const d = dersBul(deger.ders);
    const son = [...new Set((ayarlar.sonKonular[d.id] ?? []).map(guncelKonu))].filter((id) => d.konular.some((k) => k.id === id)).slice(0, 3);
    const liste = h('select', { id: 'konu-sec', class: 'giris', onchange: (o) => { deger.konu = o.target.value || null; konuHata.textContent = ''; konuCiz(); } },
      h('option', { value: '' }, 'Konu seç'),
      konuGruplari(d).map(([grup, konular]) => { const l = konular.map((k) => h('option', { value: k.id, selected: k.id === deger.konu }, k.ad)); return grup ? h('optgroup', { label: grup }, l) : l; }),
      deger.konu && !d.konular.some((k) => k.id === deger.konu) && h('option', { value: deger.konu, selected: true }, `${konuBul(deger.konu).ad} (${KONU_M.eski})`));
    konuYeri.replaceChildren(
      ...(son.length ? [secenekler({ baslik: 'Son kullanılan konular', liste: son.map((id) => ({ id, ad: konuBul(id).ad })), deger: deger.konu, degisince: (id) => { deger.konu = id; liste.value = id; konuHata.textContent = ''; } })] : []),
      liste, h('p', { class: 'ipucu konu-not' }, KONU_M.gecici), konuHata);
  };
  const dersCiz = () => {
    dersYeri.replaceChildren(secenekler({
      baslik: 'Ders', liste: dersler.filter((d) => d.oturum === oturum), deger: deger.ders,
      degisince: (id) => { deger.ders = id; deger.konu = null; konuCiz(); },
    }));
  };
  const oturumlar = [...new Set(dersler.map((d) => d.oturum))].map((o) => ({ id: o, ad: o }));
  const oturumYeri = h('div');
  const oturumCiz = () => oturumYeri.replaceChildren(secenekler({
    baslik: 'Oturum', liste: oturumlar, deger: oturum, cins: 'bolme',
    degisince: (o) => {
      oturum = o;
      const ayni = dersler.find((d) => d.oturum === o && d.ad === dersBul(deger.ders).ad) ?? dersler.find((d) => d.oturum === o);
      deger.ders = ayni.id; deger.konu = null;
      dersCiz(); konuCiz();
    },
  }));
  oturumCiz(); dersCiz(); konuCiz();

  // Öneri kendiliğinden yazılmaz: kullanıcı onaylarsa ders ve konu değişir.
  const oneriYeri = h('div', { class: 'oneri', 'aria-live': 'polite' });
  const oner = foto && saglayiciVar() && dugme('Konuyu öner', async () => {
    const konular = dersler.flatMap((x) => x.konular.filter((k) => k.ad !== 'Diğer').map((k) => ({ id: k.id, ad: `${x.tamAd}, ${k.grup ? `${k.grup}: ` : ''}${k.ad}` })));
    const id = await yzIste(oneriYeri, 'Konu aranıyor', (s, isaret) => s.konuOner({ gorsel: foto, konular, isaret }));
    if (!id) return;
    const yeni = dersler.find((x) => x.konular.some((k) => k.id === id));
    oneriYeri.replaceChildren(h('p', {}, 'Öneri: ', h('strong', {}, `${yeni.tamAd}, ${konuBul(id).ad}`)), h('div', { class: 'satir' },
      dugme('Kullan', () => { deger.ders = yeni.id; deger.konu = id; oturum = yeni.oturum; oturumCiz(); dersCiz(); konuCiz(); oneriYeri.replaceChildren(); }, { cins: 'ana', id: 'oneri-kullan' }),
      dugme('Kendim seçeceğim', () => oneriYeri.replaceChildren(), { cins: 'sade' })));
  }, { ikon: 'ipucu', id: 'konu-oner' });

  const cozumAl = async (dosya) => {
    try {
      const f = await kirp(dosya, 'Çözümü çerçevele');
      if (f) { deger.cozum = f; cozumCiz(); }
    } catch (e) { bildir(hataMetni(e)); }
  };
  const cekGiris = dosyaGirisi({ kamera: true, kimlik: 'cozum-kamera', secilince: cozumAl });
  const secGiris = dosyaGirisi({ kimlik: 'cozum-galeri', secilince: cozumAl });
  const cozumCiz = () => cozumYeri.replaceChildren(...(deger.cozum
    ? [h('img', { src: adresler.al(deger.cozum.kucuk), alt: 'Çözüm fotoğrafı', class: 'cozum-kucuk' }), dugme('Çözümü kaldır', () => { deger.cozum = null; cozumCiz(); }, { cins: 'sade' })]
    : [dugme('Çek', () => cekGiris.click(), { ikon: 'kamera' }), dugme('Galeriden seç', () => secGiris.click(), { ikon: 'galeri' })]));
  cozumCiz();

  const el = h('div', { class: 'form' },
    h('section', {}, h('div', { class: 'baslik-satir' }, h('h2', {}, 'Ders'), oturumYeri), dersYeri),
    h('section', {}, h('label', { for: 'konu-sec', class: 'alan-adi' }, 'Konu'), konuYeri, oner && h('div', {}, oner), oneriYeri),
    h('section', {}, h('h2', {}, 'Doğru cevap'),
      secenekler({ baslik: 'Doğru cevap', liste: SIKLAR, deger: deger.dogru, cins: 'sik', birakilir: true, degisince: (x) => { deger.dogru = x; } }),
      h('p', { class: 'ipucu' }, 'Bilmiyorsan boş bırak.')),
    h('section', {}, h('h2', {}, 'Neden çözemedin?'),
      secenekler({ baslik: 'Neden çözemedin', liste: NEDENLER, deger: deger.neden, birakilir: true, degisince: (x) => { deger.neden = x; } })),
    h('details', { open: acik || Boolean(deger.cozum || deger.kaynak) }, h('summary', {}, 'Çözüm fotoğrafı ve kaynak (isteğe bağlı)'),
      h('div', { class: 'ek-alan' }, cozumYeri, cekGiris, secGiris,
        h('label', { for: 'kaynak', class: 'alan-adi' }, 'Kaynak'),
        h('input', { id: 'kaynak', class: 'giris', type: 'text', maxLength: 120, value: deger.kaynak ?? '', placeholder: 'Örnek: 3. deneme, soru 27', autocomplete: 'off', oninput: (o) => { deger.kaynak = o.target.value; } }))));

  return {
    el,
    gecerli() {
      if (deger.konu) return true;
      konuHata.textContent = 'Konu seç. Emin değilsen listenin sonundaki "Diğer" olur.';
      el.querySelector('#konu-sec').focus();
      return false;
    },
  };
}
