import { h, simge, dugme, ikonDugme, secenekler, bildir, sor, damga, logo, dosyaGirisi } from './ortak.js';
import * as depo from '../veri/depo.js';
import { ayarlar, ayarla, ayarlariOku, temaUygula, bugun, sinavGunu } from '../durum.js';
import { ALANLAR, KAYNAK, SINAV } from '../mantik/mufredat.js';
import { yedekOlustur, yedekCoz, birlestir } from '../mantik/yedek.js';
import { gunEkle, gunGecerli, gunYaz, gunStr } from '../mantik/tarih.js';
import { molaEngeli, MOLA_GERI, MOLA_ILERI } from '../mantik/orman.js';
import { saatGecerli } from '../mantik/hatirlatma.js';
import { bildirimVar, bildirimAcik, bildirimAc, bildirimKapat, takvimIndir } from '../servis/hatirlatici.js';
import { HATIRLAT_M, KONU_M, MOLA_M, ONAY_M, SINAV_M } from '../metinler.js';
import { KIMLIK } from '../kimlik.js';
import { yzKur, anahtarYaz, anahtarSil, anahtarDene, seciliModel } from '../servis/yz-kur.js';
import { kodAc, kodAyikla } from '../mantik/kurulum-kodu.js';
import { VARSAYILAN_MODEL, anahtarBicimi, modelBicimi } from '../servis/gemini.js';
import { saglayiciAl } from '../servis/cozum-saglayici.js';
import { kurulumVar, kur } from '../servis/kurulum.js';

const boyut = (b) => (b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : b < 1073741824 ? `${(b / 1048576).toLocaleString('tr', { maximumFractionDigits: 1 })} MB` : `${(b / 1073741824).toLocaleString('tr', { maximumFractionDigits: 1 })} GB`);

/** Link uygulamada açılmazsa: linki ya da mesajın tamamını yapıştır. */
function kodFormu() {
  const durum = h('p', { class: 'yz-durum hata', role: 'status' });
  const giris = h('input', { id: 'kur-kod', class: 'giris', type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: false });
  return h('div', { class: 'ek-alan' }, h('label', { for: 'kur-kod', class: 'alan-adi' }, 'Kurulum linki'), giris,
    h('p', { class: 'ipucu' }, 'Sana gelen linki yapıştır. Sonra parolayı soracak.'), durum,
    dugme('Devam', () => {
      const kod = kodAyikla(giris.value);
      try { kodAc(kod); } catch (e) { durum.textContent = depo.hataMetni(e); return; }
      giris.value = '';
      dispatchEvent(new CustomEvent('kurulum-kodu', { detail: kod }));
    }, { cins: 'ana', id: 'kur-ac' }));
}

/** Anahtar bir kez girilir. Kaydedildikten sonra ekrana bir daha yazılmaz, yalnız değiştirilir ya da silinir. */
async function yapayZekaBolumu() {
  const yer = h('section', { class: 'yz-bolum', id: 'yz-bolum' });
  const durum = h('p', { class: 'yz-durum', role: 'status' });
  const yaz = (metin, cins = '') => { durum.className = `yz-durum ${cins}`; durum.textContent = metin; };

  const modelAlani = () => h('input', { id: 'yz-model', class: 'giris', type: 'text', value: seciliModel(), maxLength: 80, autocomplete: 'off', autocapitalize: 'none', spellcheck: false });
  const modelOku = (giris) => {
    const m = giris.value.trim() || VARSAYILAN_MODEL;
    if (!modelBicimi(m)) { yaz('Model adı küçük harf, rakam, tire ve noktadan oluşur.', 'hata'); return null; }
    return m;
  };
  const mesgulken = async (tus, is) => {
    tus.disabled = true;
    yaz('Bağlantı deneniyor');
    try { await is(); } finally { tus.disabled = false; }
  };

  function anahtarFormu(degistir) {
    const giris = h('input', { id: 'yz-anahtar', class: 'giris', type: 'password', autocomplete: 'off', autocapitalize: 'none', spellcheck: false, maxLength: 300 });
    const model = modelAlani();
    const dene = dugme('Bağlantıyı dene ve kaydet', () => mesgulken(dene, async () => {
      const a = giris.value.trim(), m = modelOku(model);
      if (!m) return;
      if (!anahtarBicimi(a)) { yaz('Anahtar eksik ya da hatalı görünüyor. AI Studio\'dan yeniden kopyala.', 'hata'); return; }
      let not = '';
      try { await anahtarDene(a, m); } catch (e) {
        // Kota ya da yoğunluk anahtarın geçerli olduğunu gösterir.
        if (!['kota', 'yogun'].includes(e.tur)) { yaz(depo.hataMetni(e), 'hata'); return; }
        not = depo.hataMetni(e);
      }
      try { await ayarla('yzModel', m === VARSAYILAN_MODEL ? null : m); await anahtarYaz(a); } catch (e) { yaz(depo.hataMetni(e), 'hata'); return; }
      giris.value = '';
      ciz(true, not ? `Anahtar kaydedildi. ${not}` : 'Bağlantı çalışıyor.');
    }), { cins: 'ana', id: 'yz-dene' });
    return [
      h('label', { for: 'yz-anahtar', class: 'alan-adi' }, 'Gemini API anahtarı'), giris,
      h('p', { class: 'ipucu' }, 'Anahtar yalnız bu cihazda durur, yedeğe girmez. Kaydedince bir daha gösterilmez.'),
      h('details', {}, h('summary', {}, 'Model'), h('div', { class: 'ek-alan' }, h('label', { for: 'yz-model' }, 'Model adı'), model)),
      h('div', { class: 'satir' }, dene, degistir && dugme('Vazgeç', () => ciz(true), { cins: 'sade' }))];
  }

  function ciz(hazir, mesaj = '') {
    yaz(mesaj, mesaj ? 'iyi' : '');
    if (!hazir) {
      yer.replaceChildren(h('h2', {}, 'Yapay zekâ'), h('p', {}, 'Bağlanınca çözerken ipucu, cevaptan sonra adım adım çözüm ve konu önerisi açılır. Bağlamadan da uygulamanın geri kalanı tam çalışır.'),
        kodFormu(),
        h('details', { id: 'yz-kur' }, h('summary', {}, 'Anahtarı elle gir (gelişmiş)'), h('div', { class: 'ek-alan' }, anahtarFormu(false), durum)));
      return;
    }
    const model = modelAlani();
    const govde = h('div', { class: 'ek-alan' });
    const dene = dugme('Bağlantıyı dene', () => mesgulken(dene, async () => {
      const m = modelOku(model);
      if (!m) return;
      try { await ayarla('yzModel', m === VARSAYILAN_MODEL ? null : m); await saglayiciAl().dene(); yaz('Bağlantı çalışıyor.', 'iyi'); } catch (e) { yaz(depo.hataMetni(e), 'hata'); }
    }), { id: 'yz-yeniden-dene' });
    govde.append(
      h('p', {}, 'Kayıtlı anahtar: ', h('span', { 'aria-label': 'gizli' }, '••••••••')),
      h('label', { for: 'yz-model' }, 'Model adı'), model,
      h('div', { class: 'satir' }, dene,
        dugme('Anahtarı değiştir', () => { yaz(''); govde.replaceChildren(kodFormu(), h('h3', {}, 'Ya da anahtarı elle gir'), ...anahtarFormu(true).filter(Boolean), durum); }, { id: 'yz-degistir' }),
        dugme('Anahtarı sil', async () => {
          if (await sor('Anahtarı sil', 'İpucu, çözüm anlatımı ve konu önerisi kapanır. Kayıtlı sorular ve daha önce alınan anlatımlar durur.', [{ id: 'sil', ad: 'Sil', cins: 'tehlike' }]) !== 'sil') return;
          try { await anahtarSil(); ciz(false); bildir('Anahtar silindi.'); } catch (e) { bildir(depo.hataMetni(e)); }
        }, { cins: 'tehlike', id: 'yz-sil' })), durum);
    yer.replaceChildren(h('h2', {}, 'Yapay zekâ'), h('p', { class: 'yz-hazir' }, simge('dogru'), h('span', {}, 'Yapay zekâ hazır')),
      mesaj && h('p', { class: 'ipucu' }, mesaj), h('details', { id: 'yz-yonet' }, h('summary', {}, 'Bağlantıyı yönet'), govde));
    if (mesaj) yaz('');
  }
  ciz(await yzKur());
  return yer;
}

const durumSatiri = () => h('p', { class: 'durum-yazi', role: 'status' });
const soyle = (yer, metin, cins = 'hata') => { yer.className = `durum-yazi ${cins}`; yer.textContent = metin; };

/** Tarih ÖSYM'den gelene kadar kullanıcı yazabilir; yazdığı, uygulamanın bildiğinin önüne geçer. */
function sinavBolumu() {
  const yer = h('section', { id: 'sinav-bolum' });
  const ciz = () => {
    const durum = durumSatiri();
    const giris = h('input', { id: 'sinav-gun', class: 'giris', type: 'date', min: gunEkle(bugun(), 1), max: '2030-12-31', value: ayarlar.sinavGunu ?? '' });
    giris.addEventListener('change', async () => {
      if (!giris.value) return;
      if (!gunGecerli(giris.value) || giris.value <= bugun()) { soyle(durum, SINAV_M.gecersiz); return; }
      try { await ayarla('sinavGunu', giris.value); ciz(); } catch (e) { soyle(durum, depo.hataMetni(e)); }
    });
    yer.replaceChildren(h('h2', {}, SINAV_M.baslik),
      h('p', {}, ayarlar.sinavGunu ? SINAV_M.yazildi(gunYaz(ayarlar.sinavGunu, true)) : SINAV.kesin ? `TYT ${gunYaz(sinavGunu, true)}.` : SINAV_M.aciklanmadi(SINAV.ay)),
      h('p', { class: 'ipucu' }, SINAV_M.bilgi),
      h('div', { class: 'satir tarih-satiri' }, h('label', { for: 'sinav-gun' }, SINAV_M.alan), giris,
        ...(ayarlar.sinavGunu ? [dugme(SINAV_M.kaldir, async () => { try { await ayarla('sinavGunu', null); ciz(); } catch (e) { soyle(durum, depo.hataMetni(e)); } }, { cins: 'sade', id: 'sinav-kaldir' })] : [])), durum);
  };
  ciz();
  return yer;
}

function molaBolumu() {
  const yer = h('section', { id: 'mola-bolum' });
  const ciz = () => {
    const durum = durumSatiri(), gun = bugun();
    const giris = h('input', { id: 'mola-gun', class: 'giris', type: 'date', min: gunEkle(gun, -MOLA_GERI), max: gunEkle(gun, MOLA_ILERI), value: gun });
    const yaz = async (l) => { try { await ayarla('molalar', l.sort()); ciz(); } catch (e) { soyle(durum, depo.hataMetni(e)); } };
    const ekle = dugme(MOLA_M.ekle, () => {
      const engel = molaEngeli(ayarlar.molalar, giris.value, bugun());
      if (engel) soyle(durum, MOLA_M.engel[engel]); else yaz([...ayarlar.molalar, giris.value]);
    }, { id: 'mola-ekle' });
    const yakin = ayarlar.molalar.filter((m) => m >= gunEkle(gun, -MOLA_GERI));
    yer.replaceChildren(h('h2', {}, MOLA_M.baslik), h('p', { class: 'ipucu' }, MOLA_M.bilgi),
      h('div', { class: 'satir tarih-satiri' }, h('label', { for: 'mola-gun' }, MOLA_M.alan), giris, ekle), durum,
      ...(yakin.length ? [h('ul', { class: 'satir', id: 'molalar' }, yakin.map((m) => h('li', { class: 'mola' }, gunYaz(m),
        // Geçmiş mola kalır: silinirse ay sınırı aşılıp yeniden yazılabilirdi.
        m >= gun && ikonDugme(MOLA_M.sil(gunYaz(m)), 'kapat', () => yaz(ayarlar.molalar.filter((x) => x !== m))))))] : []));
  };
  ciz();
  return yer;
}

function hatirlatmaBolumu() {
  const yer = h('section', { id: 'hatirlat-bolum' });
  const M = HATIRLAT_M;
  const ciz = (mesaj = '', cins = 'iyi') => {
    const durum = durumSatiri();
    if (mesaj) soyle(durum, mesaj, cins);
    const saat = h('input', { id: 'hatirlat-saat', class: 'giris', type: 'time', value: ayarlar.hatirlatmaSaat });
    const acik = bildirimVar() && bildirimAcik();
    const tus = bildirimVar() && dugme(acik ? M.kapat : M.ac, async () => {
      tus.disabled = true;
      try {
        if (acik) { await bildirimKapat(); ciz(M.kapandi); return; }
        const engel = await bildirimAc();
        ciz(engel ?? M.acildi, engel ? 'hata' : 'iyi');
      } catch (e) { ciz(depo.hataMetni(e), 'hata'); }
    }, { id: 'bildirim-tus' });
    yer.replaceChildren(...[h('h2', {}, M.baslik), h('p', { class: 'ipucu' }, M.takvimBilgi),
      h('div', { class: 'satir tarih-satiri' }, h('label', { for: 'hatirlat-saat' }, M.saat), saat,
        dugme(M.takvimEkle, async () => {
          if (!saatGecerli(saat.value)) { saat.focus(); return; }
          try { await ayarla('hatirlatmaSaat', saat.value); takvimIndir(saat.value); soyle(durum, M.takvimIndi, 'iyi'); } catch (e) { soyle(durum, depo.hataMetni(e)); }
        }, { id: 'takvim-ekle', ikon: 'saat' })),
      tus && h('p', { class: 'ipucu' }, M.bildirimBilgi), tus, durum].filter(Boolean));
  };
  ciz();
  return yer;
}

export async function ayarlarEkrani(kok, [nereden = 'bugun'] = []) {
  const yzBolum = await yapayZekaBolumu();
  const degis = (ad, sonra) => async (d) => {
    try { await ayarla(ad, d); sonra?.(); } catch (e) { bildir(depo.hataMetni(e)); }
  };

  const yedekBilgi = h('p', { class: 'ipucu' });
  const yedekYaz = () => {
    yedekBilgi.textContent = ayarlar.sonYedek ? `Son yedek: ${gunYaz(gunStr(new Date(ayarlar.sonYedek)), true)}.` : 'Henüz yedek almadın.';
  };
  yedekYaz();
  const yedekAl = dugme('Yedek al', async () => {
    yedekAl.disabled = true;
    try {
      const v = await depo.tumVeri();
      if (!v.sorular.length) { bildir('Yedeklenecek soru yok.'); return; }
      const simdi = Date.now();
      const dosya = await yedekOlustur({ ...v, ayarlar: { alan: ayarlar.alan, gunluk: ayarlar.gunluk, ...(ayarlar.molalar.length && { molalar: ayarlar.molalar }), ...(ayarlar.sinavGunu && { sinavGunu: ayarlar.sinavGunu }) } }, simdi);
      const url = URL.createObjectURL(dosya);
      h('a', { href: url, download: `soru-yedegi-${gunStr(new Date())}.yedek` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      await ayarla('sonYedek', simdi);
      yedekYaz();
      bildir(`Yedek indiriliyor: ${v.sorular.length} soru, ${boyut(dosya.size)}. Dosyayı Drive gibi başka bir yere de koy.`, { sure: 8000 });
    } catch (e) { bildir(depo.hataMetni(e), { sure: 9000 }); } finally { yedekAl.disabled = false; }
  }, { ikon: 'indir', id: 'yedek-al' });

  const geriYukle = async (dosya) => {
    try {
      const gelen = await yedekCoz(dosya);
      const mevcut = await depo.tumVeri();
      const say = `Yedekte ${gelen.sorular.length} soru ve ${gelen.denemeler.length} çözüm var${gelen.zaman ? ` (${gunYaz(gunStr(new Date(gelen.zaman)), true)})` : ''}.`;
      const kip = await sor('Yedeği geri yükle', mevcut.sorular.length
        ? `${say} Cihazda ${mevcut.sorular.length} soru duruyor. Birleştirirsen hiçbiri silinmez. Değiştirirsen cihazdakiler gider.`
        : say, mevcut.sorular.length
        ? [{ id: 'birlestir', ad: 'Birleştir', cins: 'ana' }, { id: 'degistir', ad: 'Cihazdakileri değiştir', cins: 'tehlike' }]
        : [{ id: 'degistir', ad: 'Geri yükle', cins: 'ana' }]);
      if (!kip) return;
      await depo.yerineKoy(kip === 'birlestir' ? birlestir(mevcut, gelen) : gelen, kip === 'degistir' ? gelen.ayarlar : {});
      await ayarlariOku();
      await ayarlarEkrani(kok);
      bildir(`Geri yüklendi: ${(await depo.sorular()).filter((s) => !s.silindi).length} soru.`);
    } catch (e) { bildir(depo.hataMetni(e), { sure: 9000 }); }
  };
  // Uzantı bazı Android dosya seçicilerinde tanınmadığı için tür süzgeci yok.
  const yedekGiris = dosyaGirisi({ kabul: '', kimlik: 'yedek-dosya', secilince: geriYukle });

  const alanBilgi = h('p', { class: 'ipucu' }, 'Hesaplanıyor');
  const kaliciYeri = h('div');
  const depolama = async () => {
    const [t, kalici] = await Promise.all([navigator.storage?.estimate?.() ?? {}, navigator.storage?.persisted?.() ?? false]);
    alanBilgi.textContent = `${t.usage === undefined ? 'Kullanılan alan okunamıyor.' : `${boyut(t.usage)} kullanılıyor, ${boyut(t.quota - t.usage)} yer var.`} ${kalici ? 'Tarayıcı bu veriyi kendiliğinden silmez.' : 'Yer azalırsa tarayıcı bu veriyi silebilir, yedek al.'}`;
    kaliciYeri.replaceChildren(...(kalici || !navigator.storage?.persist ? [] : [dugme('Veriyi korumaya al', async () => {
      const oldu = await navigator.storage.persist();
      bildir(oldu ? 'Veri korumaya alındı.' : 'Tarayıcı izin vermedi. Uygulamayı ana ekrana ekleyince tekrar dene.');
      depolama();
    })]));
  };
  depolama().catch(() => { alanBilgi.textContent = 'Kullanılan alan okunamıyor.'; });

  kok.replaceChildren(h('div', { class: 'baslik-satir sol' }, ikonDugme('Geri', 'geri', () => { location.hash = `#/${['orman', 'profil', 'havuz'].includes(nereden) ? nereden : 'bugun'}`; }, { id: 'ayar-geri' }), h('h1', {}, 'Ayarlar')),
    h('div', { class: 'ayar-listesi' },
      h('section', {}, h('a', { class: 'dugme nasil-ac', href: '#/nasil/ayarlar', id: 'nasil-ayar' }, simge('oynat'), h('span', {}, 'Nasıl kullanılır?'))),
      h('section', {}, h('h2', {}, 'Alan'), secenekler({ baslik: 'Alan', liste: ALANLAR.map(({ id, ad }) => ({ id, ad })), deger: ayarlar.alan, degisince: degis('alan') }), h('p', { class: 'ipucu' }, 'Değiştirirsen kayıtlı sorular silinmez, yalnız ders listesi değişir.')),
      h('section', {}, h('h2', {}, 'Günlük soru sayısı'), secenekler({ baslik: 'Günlük soru sayısı', liste: [5, 10, 15, 20, 30].map((n) => ({ id: String(n), ad: String(n) })), deger: String(ayarlar.gunluk), degisince: (d) => degis('gunluk')(Number(d)) })),
      sinavBolumu(), hatirlatmaBolumu(), molaBolumu(),
      h('section', {}, h('h2', {}, 'Tema'), secenekler({ baslik: 'Tema', liste: [{ id: 'sistem', ad: 'Cihaza uy' }, { id: 'acik', ad: 'Açık' }, { id: 'koyu', ad: 'Koyu' }], deger: ayarlar.tema, degisince: degis('tema', temaUygula) })),
      yzBolum,
      h('section', {}, h('h2', {}, 'Yedek'),
        h('p', {}, 'Sorular yalnız bu cihazda durur. Uygulamayı kaldırırsan ya da tarayıcı verisini silersen hepsi gider.'), yedekBilgi,
        h('div', { class: 'satir' }, yedekAl, dugme('Yedekten geri yükle', () => yedekGiris.click(), { ikon: 'yukle' })), yedekGiris),
      h('section', {}, h('h2', {}, 'Depolama'), alanBilgi, kaliciYeri,
        !isSecureContext && h('p', { class: 'hata' }, 'Bu adres güvenli bağlantı (https) değil. İnternetsiz çalışma ve ana ekrana kurulum bu adreste olmaz.')),
      kurulumVar() && h('section', {}, h('h2', {}, 'Ana ekrana ekle'), dugme('Uygulamayı kur', kur, { cins: 'ana' })),
      h('section', { class: 'hakkinda' }, h('h2', {}, 'Hakkında'),
        h('div', { class: 'marka' }, logo(), h('span', {}, KIMLIK.ad), h('small', {}, `Sürüm ${KIMLIK.surum}`)),
        h('p', {}, KONU_M.hakkinda(gunYaz(KAYNAK.kontrol, true))),
        h('p', {}, KONU_M.eskiBilgi),
        h('p', {}, ONAY_M.hakkinda),
        damga())));
  return null;
}
