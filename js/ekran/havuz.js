import { h, secenekler, yuvarlak, adresHavuzu, tembelResimler, dugme, bildir } from './ortak.js';
import * as depo from '../veri/depo.js';
import { veri } from '../durum.js';
import { DERSLER, ders as dersBul, konu as konuBul } from '../mantik/mufredat.js';
import { KONU_M } from '../metinler.js';
import { NEDENLER } from '../mantik/istatistik.js';
import { rozet, oturumSuz, oturumda } from './dersler.js';
import { OGRENILDI, zamaniGeldi } from '../mantik/tekrar.js';

const suzgec = { oturum: '', ders: '', konu: '', durum: 'hepsi', neden: '' };
const DURUMLAR = [
  { id: 'hepsi', ad: 'Hepsi' }, { id: 'gelen', ad: 'Günü gelen' }, { id: 'suren', ad: 'Sürüyor' }, { id: 'ogrenilen', ad: 'Öğrenildi' }, { id: 'silinen', ad: 'Silinenler' },
];

export async function havuzEkrani(kok) {
  const v = await veri();
  const adresler = adresHavuzu();
  const tembel = tembelResimler(adresler);
  if (!v.sorular.length) {
    kok.replaceChildren(h('h1', {}, 'Havuz'), h('div', { class: 'bos-durum' }, h('p', {}, 'Havuz boş. Eklediğin sorular burada ders ve konuya göre ayrılır.'), dugme('Soru ekle', () => { location.hash = '#/ekle'; }, { cins: 'ana', ikon: 'ekle' })));
    return null;
  }
  const dersVar = DERSLER.filter((d) => v.sorular.some((s) => s.ders === d.id));
  if (suzgec.ders && !dersVar.some((d) => d.id === suzgec.ders)) suzgec.ders = '';
  const liste = h('div', { class: 'havuz-liste' });
  const dersYeri = h('div'), konuYeri = h('div');
  const sayac = h('p', { class: 'ipucu', role: 'status' });

  const uyar = {
    hepsi: (s) => !s.silindi, gelen: (s) => !s.silindi && zamaniGeldi(s, v.gun),
    suren: (s) => !s.silindi && s.basamak < OGRENILDI, ogrenilen: (s) => !s.silindi && s.basamak >= OGRENILDI, silinen: (s) => Boolean(s.silindi),
  };
  async function geriGetir(s) {
    try {
      const yeni = { ...s, silindi: null, guncelleme: Date.now() };
      await depo.soruYaz(yeni);
      Object.assign(s, yeni);
      bildir('Soru havuza döndü.');
      ciz();
    } catch (e) { bildir(depo.hataMetni(e)); }
  }
  const kart = (s) => {
    const ic = [tembel.resim(s.foto, `${konuBul(s.konu).ad} sorusu${s.kaynak ? `, ${s.kaynak}` : ''}`),
      h('span', { class: 'kart-alt' }, h('span', { class: 'basamaklar' }, [1, 2, 3].map((n) => yuvarlak(s.basamak >= n ? 3 : 0))),
        h('span', { class: 'kart-kaynak' }, s.kaynak || (s.basamak >= OGRENILDI ? 'Öğrenildi' : '')))];
    return h('li', {}, s.silindi
      ? h('div', { class: 'kart' }, ic, dugme('Geri getir', () => geriGetir(s), { cins: 'sade' }))
      : h('a', { class: 'kart', href: `#/soru/${s.id}` }, ic));
  };
  function ciz() {
    const secili = v.sorular.filter((s) => uyar[suzgec.durum](s) && oturumda(s.ders, suzgec.oturum) && (!suzgec.ders || s.ders === suzgec.ders) && (!suzgec.konu || s.konu === suzgec.konu) && (!suzgec.neden || s.neden === suzgec.neden))
      .sort((a, b) => b.olusturma - a.olusturma);
    sayac.textContent = suzgec.durum === 'silinen' ? `${secili.length} soru. Silinenler 30 gün sonra kalıcı olarak gider.` : `${secili.length} soru`;
    const bolumler = [];
    const dersler = [...dersVar, ...[...new Set(secili.map((s) => s.ders))].filter((id) => !dersVar.some((d) => d.id === id)).map(dersBul)];
    for (const d of dersler) {
      const ds = secili.filter((s) => s.ders === d.id);
      if (!ds.length) continue;
      const konular = Map.groupBy ? Map.groupBy(ds, (s) => s.konu) : ds.reduce((m, s) => m.set(s.konu, [...(m.get(s.konu) ?? []), s]), new Map());
      bolumler.push(h('section', { class: 'ders-bolum' }, h('h2', { class: 'rozetli' }, rozet(d.id), d.tamAd, h('small', {}, `${ds.length} soru`)),
        [...konular].sort((a, b) => konuBul(a[0]).ad.localeCompare(konuBul(b[0]).ad, 'tr')).map(([k, ks]) =>
          h('div', {}, h('h3', {}, konuBul(k).ad, h('small', {}, ` ${ks.length}${konuBul(k).eski ? `, ${KONU_M.eski}` : ''}`)), h('ul', { class: 'kartlar' }, ks.map(kart))))));
    }
    liste.replaceChildren(...(bolumler.length ? bolumler : [h('p', { class: 'bos-durum' }, 'Bu süzgece uyan soru yok.')]));
  }
  // Önce ders, ders seçilince konuları açılır.
  function dersSuz() {
    const uygun = dersVar.filter((d) => oturumda(d.id, suzgec.oturum));
    if (suzgec.ders && !uygun.some((d) => d.id === suzgec.ders)) suzgec.ders = '';
    const adDili = (d) => (suzgec.oturum ? d.ad : d.tamAd);
    dersYeri.replaceChildren(secenekler({ baslik: 'Ders', liste: [{ id: '', ad: 'Bütün dersler' }, ...uygun.map((d) => ({ id: d.id, ad: adDili(d), simge: rozet(d.id) }))], deger: suzgec.ders, degisince: (x) => { suzgec.ders = x; suzgec.konu = ''; konuSuz(); ciz(); } }));
    konuSuz();
  }
  function konuSuz() {
    const konular = suzgec.ders ? [...new Set(v.sorular.filter((s) => s.ders === suzgec.ders).map((s) => s.konu))] : [];
    if (!konular.includes(suzgec.konu)) suzgec.konu = '';
    konuYeri.replaceChildren(...(konular.length > 1 ? [acilir('suz-konu', 'Konu', 'Bütün konular', konular.map(konuBul).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')), 'konu')] : []));
  }
  const acilir = (kimlik, ad, bos, secenek, alan) => h('label', { class: 'suz' }, h('span', {}, ad),
    h('select', { id: kimlik, class: 'giris', onchange: (o) => { suzgec[alan] = o.target.value; ciz(); } },
      h('option', { value: '' }, bos), secenek.map((x) => h('option', { value: x.id, selected: suzgec[alan] === x.id }, x.tamAd ?? x.ad))));
  kok.replaceChildren(h('h1', {}, 'Havuz'),
    h('div', { class: 'suzgec' },
      secenekler({ baslik: 'Durum', liste: DURUMLAR, deger: suzgec.durum, degisince: (x) => { suzgec.durum = x; ciz(); } }),
      oturumSuz(dersVar.map((d) => d.id), suzgec.oturum, (x) => { suzgec.oturum = x; dersSuz(); ciz(); }),
      dersYeri,
      h('div', { class: 'satir' }, konuYeri, acilir('suz-neden', 'Neden', 'Bütün nedenler', NEDENLER, 'neden'))),
    sayac, liste);
  dersSuz();
  ciz();
  return () => { tembel.kapat(); adresler.birak(); };
}
