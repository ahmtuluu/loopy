// Gün hesabı yerel takvim günüyle ("YYYY-AA-GG") yapılır, 24 saatle değil.
const iki = (n) => String(n).padStart(2, '0');

export function gunStr(tarih) {
  return `${tarih.getFullYear()}-${iki(tarih.getMonth() + 1)}-${iki(tarih.getDate())}`;
}

function utc(gun) {
  const [y, a, g] = gun.split('-').map(Number);
  return Date.UTC(y, a - 1, g);
}

export function gunGecerli(gun) {
  if (typeof gun !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(gun)) return false;
  const t = new Date(utc(gun));
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === gun;
}

export function gunEkle(gun, n) {
  return new Date(utc(gun) + n * 86400000).toISOString().slice(0, 10);
}

/** b - a, gün olarak */
export function gunFark(a, b) {
  return Math.round((utc(b) - utc(a)) / 86400000);
}

/** Haftanın pazartesisi */
export function haftaBasi(gun) {
  return gunEkle(gun, -((new Date(utc(gun)).getUTCDay() + 6) % 7));
}

export function gunYaz(gun, yilli = false) {
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric', month: 'long', ...(yilli ? { year: 'numeric' } : {}), timeZone: 'UTC',
  }).format(new Date(utc(gun)));
}
