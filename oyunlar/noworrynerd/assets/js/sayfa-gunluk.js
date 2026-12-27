// Günün Üçlüsü: her gün üç oyun, herkese aynı tohumla. Her biri bir kez sayılır.
import { OYUN, gunluk } from './oyunlar.js?v=16';
import { tohumla, karma } from './cekirdek.js?v=16';
import { YER, yerSvg } from './yerler.js?v=16';
import { D, bugun, gunSeri, gunBitti } from './kayit.js?v=16';
import { T, dil } from './dil.js?v=16';
import { $, esc, simge, uclu, kisa, paylas, adresi, nerdy } from './parca.js?v=16';
export const gununUclusu = g => gunluk(g, k => tohumla(karma('noworry' + k)));
const M = ['▫️', '🥉', '🥈', '🥇'];
export default function (kok, { baslik }) {
  baslik(T('Günün Üçlüsü', 'Daily Trio')); const g = bugun(), l = gununUclusu(g), k = D.gun[g] || {}, bit = gunBitti(g), seri = gunSeri(), tarih = new Date(g + 'T12:00:00Z').toLocaleDateString(dil() === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'UTC' }), sira = l.findIndex(id => !k[id]);
  kok.innerHTML = `<header class="bas gun-bas"><div><h1>${T('Günün Üçlüsü', 'Daily Trio')}</h1><p>${esc(tarih)}. ${T('Herkese aynı üç oyun, birer hak.', 'The same three games for everyone, one try each.')}</p></div>${nerdy(bit ? 'dance' : 'point', 'gun-nerdy')}</header>
    <ol class="uc">${l.map((id, i) => { const o = OYUN[id], s = k[id]; return `<li class="uc-k${s ? ' bitti' : i === sira ? ' sirada' : ''}" style="--c:${YER[id][0]}"><span class="uc-no">${i + 1}</span>${yerSvg(id)}<h2>${esc(T(...o.ad))}</h2><p>${esc(T(...o.alt))}</p>${s ? `<strong>${kisa(s.p)}</strong>${uclu(s.m)}` : `<a class="dug ${i === sira ? 'ana' : ''}" href="#/oyna/${id}/gun">${T('Oyna', 'Play')}</a>`}</li>`; }).join('')}</ol>
    <div class="gun-alt"><p><b>${seri}</b> ${T('günlük seri', 'day streak')}</p><p><b class="kalan"></b> ${T('sonra yeni üçlü', 'until the next trio')}</p>${bit ? `<button type="button" class="dug ana" data-pay>${simge('paylas', 20)}${T('Sonucu paylaş', 'Share result')}</button>` : ''}</div>`;
  const kal = $('.kalan', kok), say = () => { const d = new Date(g + 'T00:00:00+03:00').getTime() + 864e5 - Date.now(); if (d <= 0) return location.reload(); kal.textContent = [d / 36e5, d / 6e4 % 60, d / 1e3 % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':'); }; say(); const s = setInterval(say, 1000);
  $('[data-pay]', kok)?.addEventListener('click', () => paylas(`NoWorryNerd ${T('Günün Üçlüsü', 'Daily Trio')} ${g}\n${l.map(id => `${M[k[id].m]} ${T(...OYUN[id].ad)}: ${kisa(k[id].p)}`).join('\n')}\n${adresi('gunluk')}`)); return () => clearInterval(s);
}
