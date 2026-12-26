// Mini deneme: kurulum, süreli çözüm ve sonuç. İpucu yok, sonuç en sonda.
import { h, dugme, ikonDugme, secenekler, yuvarlak, simge, bildir, sor } from './ortak.js';
import { tahtaAc } from './tahta.js';
import { defterAl, defterSaklayici } from './defterler.js';
import { rozet, oturumSuz, oturumda } from './dersler.js';
import * as depo from '../veri/depo.js';
import { ayarlar, ayarla, veri, bugun, sinavGunu } from '../durum.js';
import { denemeOku, denemeHavuzu, denemeBaslat } from '../setler.js';
import { DENEME_ADET, DENEME_SURE, kalanMs, sureYaz, degerlendir, denemeKaydi, dagilim } from '../mantik/deneme.js';
import { sonrakiZaman } from '../mantik/orman.js';
import { HAREKETSIZ } from '../mantik/gelisim.js';
import { DERSLER, ders as dersBul, konu as konuBul } from '../mantik/mufredat.js';

const SIKLAR = ['A', 'B', 'C', 'D', 'E'];
const git = (yol) => { location.hash = yol; };

export async function denemeEkrani(kok, [yeni]) {
  const v = await veri();
  const d = await denemeOku(v);
  if (d && !d.bitti) return surenDeneme(kok, d, v);
  if (d && yeni !== 'yeni') return sonucEkrani(kok, d, v);
  return kurulum(kok, v);
}

function kurulum(kok, v) {
  const havuz = denemeHavuzu(v);
  const ust = h('div', { class: 'baslik-satir sol' }, ikonDugme('Bugün ekranına dön', 'geri', () => git('#/bugun')), h('h1', {}, 'Mini deneme'));
  if (!havuz.length) {
    kok.replaceChildren(ust, h('div', { class: 'bos-durum' }, h('p', {}, 'Deneme için doğru cevabı kayıtlı, henüz öğrenilmemiş soru gerekiyor.'), dugme('Soru ekle', () => git('#/ekle'), { cins: 'ana', ikon: 'ekle' })));
    return null;
  }
  const dersler = DERSLER.filter((x) => havuz.some((s) => s.ders === x.id));
  const secili = new Set();
  let oturum = '', adet = ayarlar.denemeAdet, sure = ayarlar.denemeSure;
  const dersYeri = h('div', { class: 'secenekler', role: 'group', 'aria-label': 'Dersler' });
  const bilgi = h('p', { class: 'ipucu', role: 'status' });
  /** Ders seçilmediyse görünen oturumun bütün dersleri. */
  const gecerli = () => (secili.size ? [...secili] : oturum ? dersler.filter((x) => oturumda(x.id, oturum)).map((x) => x.id) : []);
  const guncelle = () => {
    const n = denemeHavuzu(v, gecerli()).length;
    bilgi.textContent = n < adet ? `Bu seçimde ${n} uygun soru var, deneme ${n} soruluk olacak.` : `Bu seçimde ${n} uygun soru var, ${adet} tanesi gelecek.`;
  };
  const dersCiz = () => dersYeri.replaceChildren(...dersler.filter((x) => oturumda(x.id, oturum)).map((x) => h('label', { class: 'cip' },
    h('input', { type: 'checkbox', value: x.id, checked: secili.has(x.id), onchange: (o) => { if (o.target.checked) secili.add(x.id); else secili.delete(x.id); guncelle(); } }),
    h('span', {}, rozet(x.id), x.tamAd))));
  const basla = dugme('Denemeyi başlat', async () => {
    basla.disabled = true;
    try {
      await ayarla('denemeAdet', adet); await ayarla('denemeSure', sure);
      if (await denemeBaslat({ adet, sureDk: sure, dersler: gecerli() })) { if (location.hash === '#/deneme') dispatchEvent(new HashChangeEvent('hashchange')); else git('#/deneme'); return; }
    } catch (e) { bildir(depo.hataMetni(e)); }
    basla.disabled = false;
  }, { cins: 'ana buyuk', ikon: 'ileri', id: 'deneme-basla' });
  dersCiz(); guncelle();
  kok.replaceChildren(ust,
    h('p', { class: 'ipucu' }, 'Sorular havuzundan karışık gelir. Aralarında gezebilir, boş bırakabilirsin. İpucu yok, sonuç en sonda.'),
    h('div', { class: 'ayar-listesi' },
      h('section', {}, h('h2', {}, 'Ders'), oturumSuz(dersler.map((x) => x.id), oturum, (x) => { oturum = x; secili.clear(); dersCiz(); guncelle(); }), dersYeri, h('p', { class: 'ipucu' }, 'Seçmezsen hepsinden gelir.')),
      h('section', {}, h('h2', {}, 'Soru sayısı'), secenekler({ baslik: 'Soru sayısı', liste: DENEME_ADET.map((n) => ({ id: String(n), ad: String(n) })), deger: String(adet), degisince: (x) => { adet = Number(x); guncelle(); } }), bilgi),
      h('section', {}, h('h2', {}, 'Süre'), secenekler({ baslik: 'Süre', liste: DENEME_SURE.map((n) => ({ id: String(n), ad: n ? `${n} dk` : 'Süresiz' })), deger: String(sure), degisince: (x) => { sure = Number(x); } }), h('p', { class: 'ipucu' }, 'Uygulamadan çıkarsan süre durur, dönünce kaldığın yerden sürer.')),
      h('section', {}, basla)));
  return null;
}

async function surenDeneme(kok, d, v) {
  const sorular = new Map(v.canli.map((s) => [s.id, s]));
  let tahta = null, saklayici = null, kapandi = false, bitiyor = false, sira = 0;
  let son = performance.now(), sonKayit = 0;
  const sureYeri = h('span', { class: 'sure', role: 'timer' });
  const kaydet = () => depo.ayarYaz('deneme', d);
  const sureCiz = () => {
    const k = kalanMs(d);
    sureYeri.textContent = sureYaz(k ?? d.gecenMs);
    sureYeri.classList.toggle('az', k !== null && k < 60000);
    sureYeri.setAttribute('aria-label', k === null ? 'Geçen süre' : 'Kalan süre');
  };
  let hareket = performance.now();
  const dokundu = () => { hareket = performance.now(); };
  addEventListener('pointerdown', dokundu, true);
  // Soru başına süre: 5 dakika dokunulmayan sorunun süresi güvenilmez (null).
  const gecti = (ms) => {
    d.gecenMs += ms;
    const id = d.idler[d.simdi];
    if (d.sureler && d.sureler[id] !== null) d.sureler[id] = performance.now() - hareket > HAREKETSIZ ? null : (d.sureler[id] ?? 0) + ms;
  };
  // Süre yalnız ekran açıkken işler ve sık sık yazılır: uygulama ölse de en çok birkaç saniye kaybolur.
  const isle = () => {
    const simdi = performance.now();
    if (!document.hidden) gecti(simdi - son);
    son = simdi;
  };
  const tik = setInterval(() => {
    isle(); sureCiz();
    if (kalanMs(d) === 0) { bitir(true); return; }
    if (d.gecenMs - sonKayit > 3000) { sonKayit = d.gecenMs; kaydet().catch(() => {}); }
  }, 500);
  const gorunum = () => {
    if (document.hidden) { gecti(performance.now() - son); kaydet().catch(() => {}); }
    son = hareket = performance.now();
  };
  document.addEventListener('visibilitychange', gorunum);
  const birak = () => { clearInterval(tik); removeEventListener('pointerdown', dokundu, true); document.removeEventListener('visibilitychange', gorunum); saklayici?.kapat(); tahta?.kapat(); saklayici = tahta = null; };

  async function bitir(sureBitti = false) {
    if (bitiyor) return;
    if (!sureBitti) {
      const bos = d.idler.filter((id) => !d.cevaplar[id]).length;
      const c = await sor('Denemeyi bitir', bos ? `${bos} soru boş. Bitirince cevaplarını değiştiremezsin.` : 'Bütün soruları cevapladın. Bitirince cevaplarını değiştiremezsin.', [{ id: 'bitir', ad: 'Bitir ve sonucu gör', cins: 'ana' }]);
      if (c !== 'bitir' || bitiyor || kapandi) return;
    }
    bitiyor = true;
    isle();
    try {
      const sonuclar = degerlendir(d, sorular);
      const bitmis = { ...d, bitti: true, sonuclar, sureBitti };
      const kayit = denemeKaydi(sonuclar, sorular, { gun: bugun(), zaman: sonrakiZaman(v.denemeler, Date.now()), sinavGunu, kimlikUret: depo.kimlikUret, sureler: d.sureler });
      birak();
      await depo.denemeBitir(kayit, bitmis);
      document.querySelectorAll('dialog[open]').forEach((x) => x.close());
      document.body.classList.remove('odak');
      kok.className = 'ekran';
      if (!kapandi) { sonucEkrani(kok, bitmis, v); scrollTo(0, 0); }
    } catch (e) { bitiyor = false; bildir(depo.hataMetni(e), { sure: 9000 }); }
  }

  function gezgin() {
    const p = h('dialog', { class: 'sorgu gezgin', 'aria-label': 'Sorular' }, h('div', { class: 'baslik-satir' }, h('h2', {}, 'Sorular'), ikonDugme('Kapat', 'kapat', () => p.close())),
      h('ol', { class: 'gezgin-izgara' }, d.idler.map((id, i) => h('li', {}, h('button', {
        type: 'button', class: d.cevaplar[id] ? 'dolu' : '', 'aria-current': i === d.simdi ? 'true' : null,
        'aria-label': `${i + 1}. soru, ${d.cevaplar[id] ? `cevabın ${d.cevaplar[id]}` : 'boş'}`, onclick: () => { p.close(); goster(i); },
      }, String(i + 1), h('small', {}, d.cevaplar[id] ?? 'boş'))))));
    p.addEventListener('close', () => p.remove());
    document.body.append(p);
    p.showModal();
  }

  async function goster(i) {
    const benim = ++sira;
    saklayici?.kapat(); tahta?.kapat(); tahta = saklayici = null;
    isle();
    d.simdi = i;
    const id = d.idler[i], soru = sorular.get(id);
    if (!d.gorulen.includes(id)) d.gorulen.push(id);
    await kaydet();
    const [foto, defter] = await Promise.all([depo.foto(soru.foto), defterAl(id)]);
    if (kapandi || bitiyor || benim !== sira) return;
    if (!foto) { bildir('Bu sorunun fotoğrafı okunamadı.'); d.idler.splice(i, 1); if (d.idler.length) await goster(Math.min(i, d.idler.length - 1)); else { await depo.ayarSil('deneme'); git('#/bugun'); } return; }
    document.body.classList.add('odak');
    kok.className = 'coz';
    tahta = tahtaAc({ blob: foto.blob, defter, kalemVar: ayarlar.kalemVar, kalemGorulunce: () => ayarla('kalemVar', true).catch(() => {}), degisince: () => saklayici?.degisti() });
    const buTahta = tahta;
    saklayici = defterSaklayici(id, () => buTahta.defter);
    const sikler = SIKLAR.map((x) => h('button', {
      type: 'button', class: 'sik-dugme', 'aria-label': `${x} şıkkı`, 'aria-pressed': String(d.cevaplar[id] === x),
      onclick: async (o) => {
        if (buTahta.avucMu(o)) return;
        if (d.cevaplar[id] === x) delete d.cevaplar[id]; else d.cevaplar[id] = x;
        sikler.forEach((b, n) => b.setAttribute('aria-pressed', String(d.cevaplar[id] === SIKLAR[n])));
        try { await kaydet(); } catch (e) { bildir(depo.hataMetni(e)); }
      },
    }, x));
    const gec = (n) => (o) => { if (!buTahta.avucMu(o)) goster(n).catch((e) => bildir(depo.hataMetni(e))); };
    sureCiz();
    kok.replaceChildren(
      h('header', { class: 'coz-ust' }, ikonDugme('Denemeye ara ver', 'kapat', () => git('#/bugun')), rozet(soru.ders), h('span', { class: 'coz-ders' }, dersBul(soru.ders).tamAd), h('span', { class: 'sure-kap' }, simge('saat'), sureYeri)),
      tahta.sahne,
      h('div', { class: 'coz-yan' }, tahta.araclar, h('div', { class: 'cevap' },
        h('div', { class: 'siklar', role: 'group', 'aria-label': 'Cevabın' }, sikler),
        h('div', { class: 'deneme-gez' },
          ikonDugme('Önceki soru', 'onceki', gec(i - 1), { disabled: i === 0, id: 'onceki' }),
          dugme(`${i + 1} / ${d.idler.length}`, gezgin, { id: 'gezgin', 'aria-label': `${d.idler.length} sorudan ${i + 1}. soru, listeyi aç` }),
          ikonDugme('Sonraki soru', 'ileri', gec(i + 1), { disabled: i === d.idler.length - 1, id: 'sonraki' })),
        dugme('Denemeyi bitir', () => bitir(), { cins: i === d.idler.length - 1 ? 'ana' : 'sade', id: 'deneme-bitir' }))));
  }
  await goster(d.simdi);
  return () => {
    kapandi = true;
    if (!bitiyor) { isle(); kaydet().catch(() => {}); }
    birak();
    document.body.classList.remove('odak');
  };
}

function sonucEkrani(kok, d, v) {
  const sorular = new Map(v.canli.map((s) => [s.id, s]));
  const say = (x) => d.sonuclar.filter((s) => s.sonuc === x).length;
  const dogru = say('dogru'), yanlis = say('yanlis'), gorulmedi = say('gorulmedi'), bos = say('bos') + gorulmedi;
  const AD = { dogru: 'Doğru', yanlis: 'Yanlış', bos: 'Boş', gorulmedi: 'Açılmadı' };
  kok.replaceChildren(
    h('div', { class: 'baslik-satir sol' }, ikonDugme('Bugün ekranına dön', 'geri', () => git('#/bugun')), h('h1', {}, 'Deneme sonucu')),
    h('section', { class: 'deneme-ozet' },
      h('p', { class: 'buyuk-yazi' }, `${d.sonuclar.length} soruda ${dogru} doğru, ${yanlis} yanlış, ${bos} boş`),
      h('p', { class: 'ipucu' }, `${d.sureBitti ? 'Süre doldu. ' : ''}Geçen süre ${sureYaz(d.gecenMs)}. Yanlış ve boş bıraktıkların birkaç gün sonra yeniden gelecek.${gorulmedi ? ` Hiç açmadığın ${gorulmedi} sorunun tekrar günü değişmedi.` : ''}`)),
    h('div', { class: 'iki-sutun esit' },
      h('section', {}, h('h2', {}, 'Konulara göre'),
        h('ul', { class: 'dagilim' }, dagilim(d.sonuclar, sorular).map((k) => h('li', {}, rozet(k.ders),
          h('span', { class: 'konu-ad' }, konuBul(k.konu).ad, h('small', {}, dersBul(k.ders).tamAd)),
          h('span', { class: 'sayi' }, `${k.toplam} soruda ${k.dogru} doğru`))))),
      h('section', {}, h('h2', {}, 'Sorular'),
        h('ol', { class: 'deneme-sorular' }, d.sonuclar.map((s, i) => {
          const soru = sorular.get(s.id);
          return soru && h('li', {}, h('a', { href: `#/soru/${s.id}`, class: s.sonuc },
            h('span', {}, `${i + 1}.`), h('span', { class: 'konu-ad' }, konuBul(soru.konu).ad),
            h('span', { class: 'sayi' }, `${AD[s.sonuc]}${s.sonuc === 'yanlis' ? ` (${s.secilen}, doğrusu ${soru.dogru})` : s.sonuc === 'dogru' ? '' : `, doğrusu ${soru.dogru}`}`), yuvarlak(s.sonuc === 'dogru' ? 3 : 0)));
        })))),
    h('div', { class: 'satir' }, dugme('Bugün ekranına dön', () => git('#/bugun'), { cins: 'ana' }), dugme('Yeni deneme', () => git('#/deneme/yeni'), { id: 'yeni-deneme' })));
  return null;
}
