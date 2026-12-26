import { h, dugme, ikonDugme, yuvarlak, simge, bildir, kademeliGoster } from './ortak.js';
import { tahtaAc } from './tahta.js';
import { defterAl, defterSaklayici } from './defterler.js';
import { ipucuKutusu, cozumPenceresi, anlatimVar } from './yardim.js';
import { araKutusu, incelemeAl, incelemePaneli } from './inceleme.js';
import { rozet } from './dersler.js';
import * as depo from '../veri/depo.js';
import { benzerPenceresi } from './benzer.js';
import { bitkiResmi, agacResmi } from './orman-cizim.js';
import { ayarlar, ayarla, veri, bugun, sinavGunu } from '../durum.js';
import { setOku, setAdi, setBaslat, gelenSayisi } from '../setler.js';
import { cevapla, zamaniGeldi, yoklamaGeldi, OGRENILDI, YOKLAMA_ARALIGI } from '../mantik/tekrar.js';
import { gunEkle, gunFark, gunYaz } from '../mantik/tarih.js';
import { setBuyumesi, sonrakiZaman } from '../mantik/orman.js';
import { sayacBagla } from '../mantik/sayac.js';
import { sureKaydi } from '../mantik/gelisim.js';
import { saglayiciVar } from '../servis/cozum-saglayici.js';
import { BENZER_M, GELISIM_M, GERI_M, INCELE_M, ORMAN_M } from '../metinler.js';
import { ders as dersBul, konu as konuBul } from '../mantik/mufredat.js';

const SIKLAR = ['A', 'B', 'C', 'D', 'E'];

function neZaman(soru, gun, onceki) {
  if (soru.basamak >= OGRENILDI) {
    if (onceki.basamak < OGRENILDI) return `Üç aralığı da geçtin. Bu soru öğrenildi, unutmadığını görmek için ${YOKLAMA_ARALIGI} gün kadar sonra bir kez sorulacak.`;
    return `Öğrenilmiş kaldı.${soru.yoklamaGunu ? ` ${gunYaz(soru.yoklamaGunu)} günü bir kez daha yoklanacak.` : ''}`;
  }
  const f = gunFark(gun, soru.sonrakiGun);
  return `Bu soru ${f === 1 ? 'yarın' : `${f} gün sonra, ${gunYaz(soru.sonrakiGun)} günü`} yeniden gelecek.`;
}

/** Set sonundaki büyüme: yalnız bir aşama atlanınca başlık gibi, değilse tek satır. */
function buyumeBolumu({ once, sonra, kazanilan }) {
  if (!kazanilan) return h('p', { class: 'ipucu', id: 'buyume' }, ORMAN_M.buyumedi);
  const agac = sonra.agac > once.agac, asama = !agac && sonra.asama.id !== once.asama.id;
  return h('a', { class: `buyume ${agac || asama ? 'oldu' : ''}`, href: '#/orman', id: 'buyume' },
    agac ? agacResmi(sonra.agac - 1) : bitkiResmi(sonra),
    h('span', {}, h('strong', {}, agac ? ORMAN_M.buyudu.agac(sonra.agac) : asama ? ORMAN_M.buyudu[sonra.asama.id] : ORMAN_M.buyuyor(sonra)),
      h('small', {}, agac && sonra.unvan !== once.unvan && sonra.unvan.id !== 'ilk' ? `${ORMAN_M.unvanOldu(sonra.unvan.ad)} ` : '', ORMAN_M.kalan(sonra))));
}

export async function cozEkrani(kok, [tur = 'gunluk']) {
  const v = await veri();
  const set = await setOku(tur, v);
  if (!set) { location.replace('#/bugun'); return null; }
  const sorular = new Map(v.canli.map((s) => [s.id, s]));
  let tahta = null, saklayici = null, ipucu = null, ara = null, onceki = null, kapandi = false, sayac = null, sonZaman = sonrakiZaman(v.denemeler, 0);
  /** Süre bilinmiyorsa null yazılır: sonradan uydurma bir hız çıkmasın. */
  const sureSakla = (id) => (ms) => { (set.sureler ??= {})[id] = ms; depo.setSureYaz(setAdi(tur), id, ms).catch(() => {}); };
  const sayacBirak = () => { if (sayac) { const { id, s } = sayac; sayac = null; const ms = s.bitir(); if (!set.sonuclar[id]) sureSakla(id)(ms); } };
  const birak = () => { sayacBirak(); ipucu?.birak?.(); ara?.birak?.(); saklayici?.kapat(); tahta?.kapat(); tahta = saklayici = ipucu = ara = null; };
  // Sonuç ekranındayken kapatıldıysa o sorunun karalaması artık gerekmez.
  await depo.defterSil(set.idler.filter((id) => set.sonuclar[id]));

  const siradaki = () => set.idler.find((id) => !set.sonuclar[id]);
  const ilerleme = (simdiki) => h('div', { class: 'set-ilerleme', role: 'img', 'aria-label': `${set.idler.length} sorudan ${set.idler.filter((i) => set.sonuclar[i]).length} tanesi çözüldü` },
    set.idler.map((id) => yuvarlak(set.sonuclar[id] ? 3 : 0, id === simdiki ? 'simdi' : '')));

  async function bitti() {
    birak();
    const son = await veri();
    if (kapandi) return;
    const setin = new Set(set.idler);
    const sureler = son.denemeler.filter((d) => d.gun >= set.gun && setin.has(d.soruId) && d.sure).map((d) => d.sure);
    const yarin = gunEkle(son.gun, 1), yarinGelen = son.canli.filter((s) => s.sonrakiGun === yarin).length, kalan = gelenSayisi(son);
    const say = (x) => Object.values(set.sonuclar).filter((s) => s === x).length;
    const dogru = say('dogru'), emin = say('emin-degil'), yanlis = say('yanlis');
    kok.className = 'ekran';
    document.body.classList.remove('odak');
    kok.replaceChildren(h('div', { class: 'set-sonu' },
      ilerleme(),
      h('h1', {}, set.toparlama ? GERI_M.toparlaBitti : 'Set bitti'),
      h('p', { class: 'buyuk-yazi' }, `${set.idler.length} sorunun ${dogru + emin} tanesini çözdün.`),
      emin > 0 && h('p', {}, `${emin} tanesinden emin değildin ya da ipucu aldın, onlar aynı basamakta kaldı.`),
      yanlis > 0 && h('p', {}, `Çözemediğin ${yanlis} soru birkaç gün sonra geri gelecek.`),
      buyumeBolumu(setBuyumesi(son.denemeler, set.gun, set.idler)),
      sureler.length >= 3 && h('p', { id: 'set-sure' }, GELISIM_M.setSure(sureler.reduce((a, b) => a + b, 0) / sureler.length)),
      set.toparlama && kalan > 0 ? h('p', {}, GERI_M.toparlaKalan(kalan)) : yarinGelen > 0 && h('p', {}, GELISIM_M.yarin(yarinGelen)),
      h('div', { class: 'satir' },
        dugme('Bugün ekranına dön', () => { location.hash = '#/bugun'; }, { cins: 'ana' }),
        dugme('Biraz daha çöz', async () => {
          if (!await setBaslat('serbest')) return;
          if (location.hash === '#/coz/serbest') dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/coz/serbest';
        }))));
  }

  async function goster() {
    const id = siradaki();
    birak();
    if (onceki && set.sonuclar[onceki]) await depo.defterSil([onceki]);
    onceki = id;
    if (!id) { await bitti(); return; }
    const soru = sorular.get(id);
    const [foto, cozum, defter, anlatilir] = await Promise.all([depo.foto(soru.foto), soru.cozumFoto ? depo.foto(soru.cozumFoto) : null, defterAl(id), anlatimVar(id)]);
    if (kapandi) return;
    if (!foto) { set.sonuclar[id] = 'yanlis'; bildir('Bir sorunun fotoğrafı okunamadı, geçildi.'); goster(); return; }
    document.body.classList.add('odak');
    kok.className = 'coz';
    tahta = tahtaAc({
      blob: foto.blob, defter, kalemVar: ayarlar.kalemVar,
      kalemGorulunce: () => ayarla('kalemVar', true).catch(() => {}),
      degisince: () => { saklayici?.degisti(); ara?.degisti?.(); },
    });
    const buTahta = tahta;
    saklayici = defterSaklayici(id, () => buTahta.defter);
    const ipucuSayisi = () => set.ipuclari?.[id] ?? 0;
    const kutu = await ipucuKutusu({
      soru, foto, seviye: ipucuSayisi(),
      ipucuAlindi: async (n) => {
        const ipuclari = { ...set.ipuclari, [id]: n };
        await depo.ayarYaz(setAdi(tur), { ...set, ipuclari });
        set.ipuclari = ipuclari;
      },
    });
    if (kapandi) { birak(); return; }
    ipucu = kutu;
    const araKutu = ara = araKutusu({
      soru, foto, tahta, bakilan: set.bakilan?.[id] ?? null,
      alindi: async (r) => {
        const bakilan = { ...set.bakilan, [id]: r };
        await depo.ayarYaz(setAdi(tur), { ...set, bakilan });
        set.bakilan = bakilan;
      },
    });
    const panel = h('div', { class: 'cevap', 'aria-live': 'polite' });
    const d = dersBul(soru.ders);
    kok.replaceChildren(
      h('header', { class: 'coz-ust' }, ikonDugme('Çözmeyi bırak', 'kapat', () => { location.hash = '#/bugun'; }), rozet(soru.ders), h('span', { class: 'coz-ders' }, d.tamAd, yoklamaGeldi(soru, v.gun) && h('small', {}, ' yoklama')), ilerleme(id)),
      tahta.sahne, h('div', { class: 'coz-yan' }, tahta.araclar, h('div', { class: 'yardimlar' }, kutu, araKutu), panel));

    const once = set.sureler?.[id];
    sayac = { id, s: sayacBagla(once, sureSakla(id)) };
    // Açılış işareti: uygulama ölürse geçen süre bilinmediği anlaşılsın.
    if (once === undefined) sureSakla(id)(0);
    const buSayac = sayac.s;

    let mesgul = false;
    const bas = (is) => async (o) => {
      if (mesgul || tahta.avucMu(o)) return;
      mesgul = true;
      try { await is(); } catch (e) { bildir(depo.hataMetni(e), { sure: 9000 }); }
      mesgul = false;
    };
    const cozumDugmesi = () => cozum && dugme('Çözümü göster', () => kademeliGoster(cozum.blob, 'Çözüm'), { cins: 'cozum-goster' });
    const anlatDugmesi = () => anlatilir && dugme('Adım adım anlat', () => cozumPenceresi(soru, foto), { ikon: 'ipucu', id: 'anlat' });
    const benzerDugmesi = () => saglayiciVar() && dugme(BENZER_M.dugme, () => benzerPenceresi(soru, foto), { ikon: 'dondur', id: 'benzer' });

    /** Sonuç ekranından: ekrandaki çözümü inceletir, işareti yazının üstüne koyar. */
    const bakYeri = h('div', { class: 'yardim-yer', 'aria-live': 'polite' });
    const cozumeBak = async (don, secilen, yeniden = false) => {
      const kayit = await incelemeAl(bakYeri, { soru, foto, tahta: buTahta, secilen, yeniden });
      if (!kayit || tahta !== buTahta || !bakYeri.isConnected) return;
      panel.className = 'cevap sonuc';
      panel.replaceChildren(await incelemePaneli({
        kayit, soru, tahta: buTahta,
        geri: () => { buTahta.isaretle(null); don(); },
        yeniden: () => { buTahta.isaretle(null); don(); cozumeBak(don, secilen, true).catch((e) => bildir(depo.hataMetni(e))); },
      }));
      panel.querySelector('h2').scrollIntoView({ block: 'nearest' });
    };

    const isle = async (ham, secilen, eski = null) => {
      const gun = bugun(), ipuclu = ipucuSayisi() > 0 || (set.bakilan?.[id]?.emin ?? 'dusuk') !== 'dusuk'; // "Emin olamadım" ipucu değildir.
      // İpucuyla gelen doğru, basamak ilerletmez.
      const sonuc = ham === 'dogru' && ipuclu ? 'emin-degil' : ham;
      const yeni = { ...cevapla(soru, sonuc, gun, sinavGunu), guncelleme: Date.now() };
      const sure = sureKaydi(buSayac.bitir());
      const deneme = { id: eski?.id ?? depo.kimlikUret(), soruId: id, zaman: eski?.zaman ?? (sonZaman = Math.max(Date.now(), sonZaman + 1)), gun, sonuc, secilen, ipucu: ipuclu, yoklama: yoklamaGeldi(soru, gun),
        ogrendi: soru.basamak < OGRENILDI && yeni.basamak >= OGRENILDI, ...(sure !== null && { sure }) };
      const sonuclar = { ...set.sonuclar, [id]: sonuc };
      await depo.cevapYaz({ soru: yeni, deneme, setAdi: setAdi(tur), set: { ...set, sonuclar } });
      set.sonuclar = sonuclar;
      sonucCiz(yeni, deneme);
    };
    const vazgec = async (deneme) => {
      const sonuclar = { ...set.sonuclar };
      delete sonuclar[id];
      await depo.cevapYaz({ soru, denemeSil: deneme.id, setAdi: setAdi(tur), set: { ...set, sonuclar } });
      set.sonuclar = sonuclar;
      buTahta.isaretle(null);
      araKutu.tazele?.();
      soruCiz();
    };

    function soruCiz() {
      panel.className = 'cevap';
      kutu.hidden = araKutu.hidden = false;
      panel.replaceChildren(...(soru.dogru
        ? [h('div', { class: 'siklar', role: 'group', 'aria-label': 'Cevabın' },
            SIKLAR.map((x) => h('button', { type: 'button', class: 'sik-dugme', 'aria-label': `${x} şıkkı`, onclick: bas(() => isle(x === soru.dogru ? 'dogru' : 'yanlis', x)) }, x))),
          dugme('Çözemedim', bas(() => isle('yanlis', null)), { cins: 'sade' })]
        : [h('p', { class: 'ipucu' }, 'Bu soruda doğru cevap kayıtlı değil. Kendin değerlendir.'), cozumDugmesi(),
          h('div', { class: 'satir' }, dugme('Çözdüm', bas(() => isle('dogru', null)), { cins: 'ana' }), dugme('Çözemedim', bas(() => isle('yanlis', null))))].filter(Boolean)));
    }

    function sonucCiz(yeni, deneme) {
      ipucu?.birak?.();
      ara?.birak?.();
      kutu.hidden = araKutu.hidden = true;
      buTahta.isaretle(null);
      const iyi = deneme.sonuc !== 'yanlis';
      const erken = iyi && !zamaniGeldi(soru, deneme.gun) && yeni.basamak < OGRENILDI;
      const baslik = deneme.sonuc === 'emin-degil' ? (deneme.ipucu ? 'Doğru, ipucuyla' : 'Doğru, ama emin değildin') : iyi ? 'Doğru' : soru.dogru ? `Doğru cevap ${soru.dogru}` : 'Çözemedin';
      // Yanlışta ve ekranda yazı varken önce hataya bakmak öne çıkar.
      const onde = !iyi && saglayiciVar() && buTahta.defter.cizgiler.length > 0;
      const bak = saglayiciVar() && dugme(INCELE_M.dugme, bas(() => cozumeBak(() => sonucCiz(yeni, deneme), deneme.secilen)), { ikon: 'kalem', cins: onde ? 'ana buyuk' : '', id: 'cozume-bak' });
      const sira = dugme(siradaki() ? 'Sıradaki soru' : 'Seti bitir', bas(goster), { cins: onde ? 'buyuk' : 'ana buyuk', ikon: 'ileri', id: 'siradaki' });
      panel.className = `cevap sonuc ${iyi ? 'iyi' : 'olmadi'}`;
      panel.replaceChildren(...[
        h('div', { class: 'sonuc-baslik' }, simge(iyi ? 'dogru' : 'yanlis'), h('div', {},
          h('h2', {}, baslik),
          deneme.secilen && !iyi && h('p', {}, `Sen ${deneme.secilen} dedin.`),
          h('p', {}, konuBul(soru.konu).ad))),
        h('div', { class: 'basamaklar', role: 'img', 'aria-label': `3 basamaktan ${yeni.basamak} tanesi tamam` }, [1, 2, 3].map((n) => yuvarlak(yeni.basamak >= n ? 3 : 0))),
        h('p', { class: 'ipucu' }, neZaman(yeni, deneme.gun, soru), deneme.ipucu && iyi && yeni.basamak < OGRENILDI ? ' İpucu aldığın için basamak atlamadı.' : erken && ' Erken çözdüğün için basamak atlamadı.'),
        onde && bak, bakYeri,
        (cozum || anlatilir) && h('div', { class: 'cozum-yollari' }, !onde && bak, cozumDugmesi(), anlatDugmesi(), benzerDugmesi()),
        sira,
        h('div', { class: 'satir' },
          deneme.sonuc === 'dogru' && dugme('Emin değildim', bas(() => isle('emin-degil', deneme.secilen, deneme)), { cins: 'sade' }),
          dugme('Yanlış bastım, geri al', bas(() => vazgec(deneme)), { cins: 'sade' })),
      ].filter(Boolean));
      const eskiIlerleme = kok.querySelector('.set-ilerleme');
      eskiIlerleme.replaceWith(ilerleme(id));
      sira.focus({ preventScroll: true });
    }
    soruCiz();
  }
  await goster();
  return () => { kapandi = true; birak(); document.body.classList.remove('odak'); };
}
