// TennisNerd tarayıcı testlerinin ortak yardımcıları (hiz-turu.mjs, tur-tarayici.js).
// TENNISNERD_ONCE=<git sürümü> aynı testleri eski kodla yapar.
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { duzenek } from '../../../test/tarayici.mjs';

export const yol = '/oyunlar/tennisnerd/';
const onceki = process.env.TENNISNERD_ONCE;
const eskisi = y => execFileSync('git', ['show', `${onceki}:${y}`], { maxBuffer: 1 << 26 });
export const sayfalar = {};
if (onceki) {
  const dosyalar = execFileSync('git', ['diff', '--name-only', onceki, '--', 'oyunlar/tennisnerd', 'oyunlar/ortak'], { encoding: 'utf8' });
  for (const y of dosyalar.trim().split(/\r?\n/).filter(y => y && !y.includes('/test/'))) sayfalar['/' + y] = eskisi(y);
}
const html = String(sayfalar[yol + 'index.html'] ?? await readFile(new URL('../index.html', import.meta.url), 'utf8'));
export const v = html.match(/uygulama\.js\?v=(\d+)/)[1];
export const oyun = ad => `import('${yol}assets/js/${ad}.js?v=${v}')`;

export const D = duzenek({ sayfalar });
export const masa = { width: 960, height: 600 }, telefon = { width: 390, height: 760, mobile: true };

export const AYAR = { ses: false, muzik: false, hakem: false, titre: false, sakin: true, yardim: 2, hiz: 1, kosu: true, tekrar: true, kalite: 0, gezin: true };
export const kayit = (s, ifade) => s.al(`${oyun('kayit')}.then(({ D, sakla, bugun }) => (${ifade}))`);
export const git = (s, y) => s.al(`location.hash = '#/${y}'`);
export const ana = `document.documentElement.dataset.sayfa === 'ana' && !!document.querySelector('.menu nav a')`;
/** Açık maçın akışını (window.A) yakalar; sayfa yenilense de geçerlidir */
export const kanca = s => s.al(`${oyun('akis')}.then(({ Akis }) => { const e = Akis.prototype.kare; Akis.prototype.kare = function (dt) { window.A = this; return e.call(this, dt); }; })`);
export async function ac(t, { ekran = masa, ek = {}, tarayici, kisaSure } = {}) {
  const b = tarayici ?? await D.tarayici(t);
  const s = await b.ac(yol, { ekran, kisaSure, hazir: `!!document.querySelector('.menu nav a') && !!document.querySelector('#main .ic > *')` });
  await s.al(`localStorage.setItem('tennisnerd-1', ${JSON.stringify(JSON.stringify({ dil: 'tr', ad: 'Ada', ayar: AYAR, ...ek }))})`);
  await s.yenile();
  await kanca(s);
  return s;
}
/** Menüden değil, adres çubuğundan ya da paylaşılan bağlantıdan açılmış gibi baştan yükle */
export async function adresten(s, hash) {
  await s.al('window.eski = true');
  await s.al(`history.replaceState(null, '', '#/${hash}')`);
  await s.komut('Page.reload', {});
  await s.olana('!window.eski && document.readyState === "complete"', 30_000);
}
export const macta = s => s.olana('!!window.A && !A.kapandi && A.m.skor.n === 0 && A.m.skor.kazanan < 0', 30_000);
/** kazanan bütün sayıları alır; maç sayısında durur, sonuç kartı daha çıkmamıştır */
export const macSayisi = (s, kazanan) => s.al(`(() => { const m = A.m; for (let i = 0; m.skor.kazanan < 0 && i < 500; i++) { m.faz = 'ralli'; m.bitir('kazandiran', ${kazanan}); } return m.skor.kazanan; })()`);
export const ilkRakip = s => s.al(`${oyun('rakipler')}.then(r => r.RAKIP[0].id)`);
