import { h, dugme, simge, secenekler, logo, damga, bildir } from './ortak.js';
import { ALANLAR } from '../mantik/mufredat.js';
import { ayarla } from '../durum.js';
import { hataMetni } from '../veri/depo.js';
import { KIMLIK } from '../kimlik.js';

export function baslangicEkrani(kok, bitince) {
  let alan = null;
  const tus = dugme('Başla', async () => {
    try { await ayarla('alan', alan); bitince(); } catch (e) { bildir(hataMetni(e)); }
  }, { cins: 'ana buyuk', disabled: true, id: 'alan-tamam' });
  kok.replaceChildren(h('div', { class: 'baslangic' },
    h('a', { class: 'dugme nasil-ac', href: '#/nasil' }, simge('oynat'), h('span', {}, 'Nasıl kullanılır?')),
    h('div', { class: 'baslangic-marka' }, logo(), h('h1', {}, KIMLIK.ad), h('p', {}, KIMLIK.slogan)),
    h('div', { class: 'baslangic-secim' }, h('h2', {}, 'Hangi alandan hazırlanıyorsun?'),
      secenekler({ baslik: 'Alan', liste: ALANLAR, cins: 'kutu', degisince: (x) => { alan = x; tus.disabled = false; } }),
      h('p', { class: 'ipucu' }, 'Dersler buna göre gelir. Sonra ayarlardan değiştirebilirsin.'), tus),
    damga()));
}
