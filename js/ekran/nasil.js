// "Nasıl kullanılır?" ekranı: video, bölümler ve aynı anlatımın yazılı hâli.
// Video önbelleğe girmez, internet ister. Yazılı anlatım uygulamayla gelir, her zaman açılır.
import { h, dugme, ikonDugme, simge } from './ortak.js';
import { VIDEO } from '../video-bilgisi.js';
import { REHBER_M } from '../metinler.js';

const sureYaz = (sn) => `${Math.floor(sn / 60)}:${String(Math.floor(sn % 60)).padStart(2, '0')}`;
const sureUzun = () => { const t = Math.round(VIDEO.sure); return `${Math.floor(t / 60)} dakika${t % 60 ? ` ${t % 60} saniye` : ''}`; };

export async function nasilEkrani(kok, [nereden = 'bugun']) {
  const geri = () => { location.hash = `#/${nereden === 'ayarlar' ? 'ayarlar' : 'bugun'}`; };
  const yer = h('div', { class: 'video-yer' });
  const bolumTuslari = [];
  let video = null, istenen = null;

  const isaretle = (sn) => {
    const i = VIDEO.bolumler.filter((b) => sn >= b.bas - 0.05).length - 1;
    bolumTuslari.forEach((t, n) => { if (n === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
  };
  const git = (bas) => {
    if (!video) return;
    // Süre bilgisi gelmeden atlanan yer, bilgi gelince uygulanır.
    if (video.readyState >= 1) video.currentTime = bas; else istenen = bas;
    video.play().catch(() => {});
    isaretle(bas);
    yer.scrollIntoView({ block: 'nearest' });
  };

  const bolumler = h('section', {}, h('h2', {}, 'Bölümler'), h('ol', { class: 'bolumler' }, VIDEO.bolumler.map((b) => {
    const t = h('button', { type: 'button', onclick: () => git(b.bas) }, h('span', { class: 'bolum-sure' }, sureYaz(b.bas)), h('span', {}, b.ad));
    bolumTuslari.push(t);
    return h('li', {}, t);
  })));
  const yazili = h('details', { class: 'yazili', id: 'yazili' }, h('summary', {}, 'Okumak istersen'),
    h('div', { class: 'yazili-govde' }, VIDEO.bolumler.map((b, i) => h('section', {}, h('h2', {}, `${i + 1}. ${b.ad}`), h('p', {}, b.yazi.join(' '))))));
  // Videoda olmayan özellikler: yalnız yazılı.
  const yeniler = h('details', { class: 'yazili', id: 'yeniler' }, h('summary', {}, REHBER_M.baslik),
    h('div', { class: 'yazili-govde' }, REHBER_M.bolumler.map(([ad, metin]) => h('section', {}, h('h2', {}, ad), h('p', {}, metin)))));

  function birak() {
    const v = video;
    video = null;
    if (!v) return;
    v.pause();
    v.removeAttribute('src');
    v.load();
  }
  function internetsiz() {
    birak();
    bolumler.hidden = true;
    yazili.open = true;
    yer.replaceChildren(h('div', { class: 'video-yok', role: 'status' },
      h('div', {}, h('h2', {}, 'Video için internet gerekiyor'), h('p', {}, 'Aynı bölümler aşağıda yazılı.')),
      dugme('Tekrar dene', kur, { id: 'video-tekrar', ikon: 'dondur' })));
  }
  function kur() {
    if (!navigator.onLine) { internetsiz(); return; }
    birak();
    bolumler.hidden = false;
    const ek = `?v=${VIDEO.surum}`;
    const bu = h('video', { id: 'video', controls: true, preload: 'metadata', playsinline: '', controlslist: 'nodownload noremoteplayback', poster: `video/poster.jpg${ek}`, 'aria-label': 'Loopy kullanım videosu' },
      h('track', { kind: 'captions', srclang: 'tr', label: 'Türkçe', src: `video/loopy-nasil.vtt${ek}`, default: '' }));
    video = bu;
    const iz = bu.textTracks[0];
    const altyazi = dugme('Altyazı açık', () => { iz.mode = iz.mode === 'showing' ? 'hidden' : 'showing'; altyaziYaz(); }, { id: 'altyazi', cins: 'sade' });
    const altyaziYaz = () => { altyazi.lastElementChild.textContent = iz.mode === 'showing' ? 'Altyazı açık' : 'Altyazı kapalı'; };
    const oynat = dugme('Oynat', () => { if (bu.paused) bu.play().catch(() => {}); else bu.pause(); }, { id: 'video-oynat', cins: 'ana', ikon: 'oynat' });
    const oynatYaz = () => oynat.replaceChildren(simge(bu.paused ? 'oynat' : 'duraklat'), h('span', {}, bu.paused ? (bu.ended ? 'Baştan izle' : bu.currentTime > 0.5 ? 'Devam et' : 'Oynat') : 'Duraklat'));
    iz.mode = 'showing';
    bu.textTracks.addEventListener('change', altyaziYaz);
    for (const o of ['play', 'pause', 'ended']) bu.addEventListener(o, oynatYaz);
    bu.addEventListener('timeupdate', () => isaretle(bu.currentTime));
    bu.addEventListener('loadedmetadata', () => { if (istenen !== null) { bu.currentTime = istenen; istenen = null; } });
    bu.addEventListener('error', () => { if (video === bu) internetsiz(); });
    bu.src = `video/loopy-nasil.mp4${ek}`;
    yer.replaceChildren(bu, h('div', { class: 'satir video-alt' }, oynat, altyazi,
      dugme('Tam ekran', () => (bu.requestFullscreen?.() ?? bu.webkitEnterFullscreen?.())?.catch?.(() => {}), { id: 'video-tam', cins: 'sade', ikon: 'tamekran' }),
      h('small', {}, `Sesli, ${sureUzun()}, ${VIDEO.mb} MB`)));
  }
  const gelince = () => { if (!video) kur(); };
  addEventListener('online', gelince);

  kok.replaceChildren(h('div', { class: 'baslik-satir sol' }, ikonDugme('Geri', 'geri', geri, { id: 'nasil-geri' }), h('h1', {}, 'Nasıl kullanılır? ', h('small', { class: 'ses-kaynak' }, 'ses: elevenlabs.io'))),
    h('div', { class: 'nasil-duzen' }, yer, bolumler), h('div', {}, yeniler, yazili));
  kur();
  return () => { removeEventListener('online', gelince); birak(); };
}
