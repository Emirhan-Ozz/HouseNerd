// Bölümlerin en iyi geçişi: yıldız eşikleri ve 200 bölümlük liste (Defter ve profil).
// Kayıt D.bolum[n] = { y: yıldız, p: puan, h: hamle, k: en uzun kombo }. Eski kayıtta h ve k yoktur, boş görünür.
import { D } from './kayit.js?v=25';
import { T } from './dil.js?v=25';
import { sayi, yildizlar } from './parca.js?v=25';
import { BOLUMLER } from './bolumler.js?v=25';

export const esikler = b => b.yildiz || [15000, 30000];
/** "★ bölümü bitir · ★★ 12.000 · ★★★ 16.000"; puan verilirse ulaşılanlar işaretlenir */
export function esikYazi(b, puan) {
  const [iki, uc] = esikler(b), var_ = x => (puan >= x ? ' class="var"' : '');
  return `<p class="esik" aria-label="${T('Yıldız eşikleri', 'Star targets')}"><span${var_(0)}><i>★</i> ${T('bitir', 'finish')}</span><span${var_(iki)}><i>★★</i> ${sayi(iki)}</span><span${var_(uc)}><i>★★★</i> ${sayi(uc)}</span></p>`;
}
const deger = v => (v ? sayi(v) : '–');
export function bolumListesi(bolum = D.bolum) {
  return `<div class="bl-kutu" tabindex="0" role="region" aria-label="${T('200 bölümün en iyi geçişleri', 'Best runs of all 200 levels')}"><table class="bl"><thead><tr><th scope="col">${T('Bölüm', 'Level')}</th><th scope="col">${T('Yıldız', 'Stars')}</th><th scope="col">${T('Hamle', 'Moves')}</th><th scope="col">${T('Kombo', 'Chain')}</th><th scope="col">${T('Puan', 'Score')}</th></tr></thead>
    <tbody>${BOLUMLER.map((_, i) => { const e = bolum[i + 1]; return `<tr data-n="${i + 1}"${e ? '' : ' class="yok"'}><th scope="row">${i + 1}</th><td>${e ? yildizlar(e.y) : '–'}</td><td>${deger(e?.h)}</td><td>${deger(e?.k)}</td><td>${deger(e?.p)}</td></tr>`; }).join('')}</tbody></table></div>`;
}
