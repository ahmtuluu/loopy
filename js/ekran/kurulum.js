// Şifreli kurulum linkinin ekranı. Kod yalnız bellekte durur, adresten hemen silinir (uygulama.js).
import { h, dugme, simge, logo, bildir } from './ortak.js';
import { hataMetni } from '../veri/depo.js';
import { KIMLIK } from '../kimlik.js';
import { kodAc, kodCoz, parolaDuz, parolaGrupla, PAROLA_BOYU } from '../mantik/kurulum-kodu.js';
import { anahtarYaz, anahtarDene, seciliModel, yzKur } from '../servis/yz-kur.js';

const kurulu = () => matchMedia('(display-mode: standalone)').matches;
// Uygulama içi tarayıcının deposu Chrome'dan ayrıdır; oraya kaydedilen anahtar asıl uygulamada görünmez.
const gomulu = () => /; wv\)|FBAN|FBAV|Instagram/.test(navigator.userAgent);

export async function kurulumEkrani(kok, kod, bitince) {
  const cerceve = (...ic) => kok.replaceChildren(h('div', { class: 'baslangic kurulum' }, h('div', { class: 'marka' }, logo(), h('span', {}, KIMLIK.ad)), ...ic));
  const adres = location.origin + location.pathname;
  const kopyala = () => dugme('Linki kopyala', async () => {
    try { await navigator.clipboard.writeText(`${adres}#kur=${kod}`); bildir('Link kopyalandı.'); } catch { bildir('Kopyalanamadı. Linki mesajdan basılı tutarak kopyala.'); }
  }, { id: 'kur-kopyala' });

  function sonuc(baslik, metin) {
    cerceve(h('p', { class: 'yz-hazir' }, simge('dogru'), h('span', {}, baslik)), h('p', {}, metin),
      !kurulu() && h('p', {}, 'Uygulama ana ekranda değilse Ayarlar > "Uygulamayı kur" ile ekle. Sonra oradan açıp Ayarlar\'da "Yapay zekâ hazır" yazdığına bak.'),
      dugme('Devam', bitince, { cins: 'ana buyuk', id: 'kur-devam' }));
  }

  function parolaSor() {
    const durum = h('p', { class: 'yz-durum', role: 'status' });
    const yaz = (m, cins = '') => { durum.className = `yz-durum ${cins}`; durum.textContent = m; };
    const giris = h('input', { id: 'kur-parola', class: 'giris kur-parola', type: 'text', inputMode: 'numeric', autocomplete: 'off', spellcheck: false, maxLength: 40, placeholder: '0000 0000 0000 0000 0000' });
    giris.addEventListener('input', () => { if (giris.selectionStart === giris.value.length) giris.value = parolaGrupla(giris.value); });
    const tus = dugme('Kur', async () => {
      const p = parolaDuz(giris.value);
      if (p.length !== PAROLA_BOYU) { yaz(`Parola ${PAROLA_BOYU} rakam. Sen ${p.length} rakam yazdın.`, 'hata'); return; }
      tus.disabled = true;
      yaz('Parola kontrol ediliyor');
      try {
        const anahtar = await kodCoz(kod, p);
        yaz('Bağlantı deneniyor');
        let not = '';
        try { await anahtarDene(anahtar, seciliModel()); } catch (e) {
          // Geçersiz anahtar çalışan birinin üstüne yazılmaz. Geçici sorunlarda kaydedilir.
          if (['anahtar', 'izin'].includes(e.tur)) { yaz('Parola doğru ama linkteki anahtar çalışmıyor. Ahmet\'ten yeni link iste.', 'hata'); return; }
          not = hataMetni(e);
        }
        await anahtarYaz(anahtar);
        giris.value = '';
        if (not) sonuc('Anahtar kaydedildi', `Bağlantı şu an denenemedi: ${not}`);
        else sonuc('Yapay zekâ hazır', 'Artık soru çözerken ipucu, cevaptan sonra adım adım çözüm alabilirsin.');
      } catch (e) { yaz(hataMetni(e), 'hata'); } finally { tus.disabled = false; }
    }, { cins: 'ana buyuk', id: 'kur-tamam' });
    giris.addEventListener('keydown', (o) => { if (o.key === 'Enter' && !tus.disabled) tus.click(); });
    cerceve(h('h1', {}, 'Ahmet\'in verdiği parolayı yaz'), h('p', {}, '20 rakam. Boşluklar kendiliğinden gelir. Bunu bir kez yapacaksın.'),
      h('label', { for: 'kur-parola', class: 'alan-adi' }, 'Parola'), giris, durum,
      h('div', { class: 'satir' }, tus, dugme('Sonra', bitince, { cins: 'sade' })),
      !kurulu() && h('details', {}, h('summary', {}, 'Uygulamayı başka tarayıcıdan mı kurdun?'), h('div', { class: 'ek-alan' },
        h('p', {}, 'Linki kopyala, ana ekrandaki uygulamayı aç, Ayarlar > Yapay zekâ bölümüne yapıştır.'), kopyala())));
  }

  try { kodAc(kod); } catch (e) {
    cerceve(h('h1', {}, 'Link açılamadı'), h('p', { class: 'hata' }, hataMetni(e)), dugme('Uygulamaya geç', bitince, { cins: 'ana', id: 'kur-devam' }));
    return;
  }
  const mevcut = await yzKur();
  const basla = () => {
    if (!mevcut) { parolaSor(); return; }
    cerceve(h('h1', {}, 'Yapay zekâ zaten kurulu'), h('p', {}, 'Bu cihazda çalışan bir anahtar var. Linktekiyle değiştirilsin mi?'),
      h('div', { class: 'satir' }, dugme('Eskisi kalsın', bitince, { cins: 'ana', id: 'kur-kalsin' }), dugme('Değiştir', parolaSor, { id: 'kur-degistir' })));
  };
  if (!gomulu()) { basla(); return; }
  cerceve(h('h1', {}, 'Bunu Chrome\'da aç'), h('p', {}, 'Link mesaj uygulamasının içinde açıldı. Burada kurarsan asıl uygulama anahtarı göremez.'),
    h('ol', { class: 'kur-adimlar' }, h('li', {}, 'Aşağıdan linki kopyala.'), h('li', {}, 'Chrome\'u aç, adres çubuğuna yapıştır.')),
    h('div', { class: 'satir' }, kopyala(), dugme('Yine de burada kur', basla, { cins: 'sade', id: 'kur-burada' })));
}
