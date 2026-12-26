// Hatırlatma: bildirim planı ve takvim dosyası. Ağa çıkmaz, sunucu yoktur.
import { gunEkle } from './tarih.js';
import { OGRENILDI } from './tekrar.js';

export const PLAN_GUN = 21;
export const BILDIRIM_BAS = 10, BILDIRIM_SON = 21; // Saat 10:00 ile 21:00 arası.

/**
 * Uygulama kapalıyken servis çalışanı soru hesaplayamaz; bu yüzden gün gün sayılar önceden yazılır.
 * Bugün çalışıldıysa bugün için bildirim yok. Mola günü ve sınavdan sonrası da boş.
 */
export function bildirimPlani({ sorular, bugun, calisildi, molalar = [], sinavGunu = null, yaz }) {
  const plan = {}, mola = new Set(molalar);
  const canli = sorular.filter((s) => !s.silindi && s.basamak < OGRENILDI && s.sonrakiGun);
  if (!canli.length) return plan;
  for (let i = calisildi ? 1 : 0; i < PLAN_GUN; i++) {
    const g = gunEkle(bugun, i);
    if (mola.has(g) || (sinavGunu && g > sinavGunu)) continue;
    const sayi = canli.filter((s) => s.sonrakiGun <= g).length;
    if (sayi) plan[g] = { sayi, metin: yaz(sayi, i - (calisildi ? 1 : 0)) };
  }
  return plan;
}

const iki = (n) => String(n).padStart(2, '0');
const kacis = (s) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');
/** RFC 5545: satır en çok 75 oktet, devamı boşlukla başlar. Harf ortadan bölünmez. */
function katla(satir) {
  const b = new TextEncoder(), cikti = [];
  let s = '', n = 0, sinir = 75;
  for (const c of satir) {
    const k = b.encode(c).length;
    if (n + k > sinir) { cikti.push(s); s = ''; n = 0; sinir = 74; }
    s += c; n += k;
  }
  cikti.push(s);
  return cikti.join('\r\n ');
}

/** Her gün aynı saatte tekrarlayan tek etkinlik. UID sabit: yeniden eklenince bazı takvimler eskisini günceller. */
export function takvimDosyasi({ saat, bas, son, baslik, aciklama, adres, simdi }) {
  const [s, d] = saat.split(':').map(Number);
  const gun = bas.replaceAll('-', ''), t = new Date(simdi);
  const bitis = s * 60 + d + 20;
  const damga = `${t.getUTCFullYear()}${iki(t.getUTCMonth() + 1)}${iki(t.getUTCDate())}T${iki(t.getUTCHours())}${iki(t.getUTCMinutes())}${iki(t.getUTCSeconds())}Z`;
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Loopy//Hatirlatma//TR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE', 'TZID:Europe/Istanbul', 'BEGIN:STANDARD', 'DTSTART:20160907T000000', 'TZOFFSETFROM:+0300', 'TZOFFSETTO:+0300', 'TZNAME:+03', 'END:STANDARD', 'END:VTIMEZONE',
    'BEGIN:VEVENT', 'UID:loopy-gunluk-hatirlatma', `DTSTAMP:${damga}`,
    `DTSTART;TZID=Europe/Istanbul:${gun}T${iki(s)}${iki(d)}00`,
    // 23:40'tan sonra 20 dakikalık etkinlik ertesi güne taşardı.
    `DTEND;TZID=Europe/Istanbul:${gun}T${bitis >= 1440 ? '235900' : `${iki(Math.floor(bitis / 60))}${iki(bitis % 60)}00`}`,
    `RRULE:FREQ=DAILY;UNTIL=${son.replaceAll('-', '')}T205959Z`,
    `SUMMARY:${kacis(baslik)}`, `DESCRIPTION:${kacis(aciklama)}`, ...(adres ? [`URL:${adres}`] : []), 'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${kacis(baslik)}`, 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].map(katla).join('\r\n') + '\r\n';
}
export const saatGecerli = (x) => typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x);
