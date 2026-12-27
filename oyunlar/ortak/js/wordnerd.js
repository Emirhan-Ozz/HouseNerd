// WordNerd köprüsü. WordNerd kendi deposunda durur ama adresi HouseNerd ile aynı sitedir; bu yüzden arkadaş kaydı (nerd-1) ikisinde ortaktır.
// WordNerd'in layout.js dosyası bu modülü yükler (tek satır). Menüye arkadaş düğmesini ve HouseNerd'e dönüş düğmesini ekler, arkadaşlara "WordNerd'de" olduğumuzu ve günün
// kelimesini kaç denemede bulduğumuzu söyler. Yalnızca sayfayı okur: WordNerd'in kayıtlarına, hesaplarına ve sunucudaki verilerine dokunmaz.
import { arkadaslik } from './arkadaslik.js?v=19';
import { K, bugun } from './arkadas.js?v=19';
import { pencereKur } from './pencere.js?v=19';
const WN = window.WN, dil = () => (WN.uiLang?.() === 'en' ? 'en' : 'tr'), T = (tr, en) => (dil() === 'en' ? en : tr);

/** Günün kelimesi bittiyse deneme sayısı (bulunamadıysa 0), değilse null. Tahtadan okunur: dönmüş satırların harfleri işaretlidir */
function gunlukBak() {
  const mod = document.querySelector('#modeSeg button.active'); if (mod?.dataset.value !== 'daily' || new URLSearchParams(location.search).has('challenge')) return null;
  const sat = [...document.querySelectorAll('#board .row:not(.clue-row)')].map(r => [...r.querySelectorAll('.tile.filled')]).filter(t => t.length && t.every(k => /\b(absent|present|correct)\b/.test(k.className))); if (!sat.length) return null;
  const bul = sat.findIndex(t => t.every(k => k.classList.contains('correct'))); return bul >= 0 ? bul + 1 : sat.length >= 6 ? 0 : null;
}
function sonuc() {
  const d = gunlukBak(); if (d === null) return null; const e = K.gun?.t === bugun() ? K.gun.s.wordnerd?.d : undefined;
  return e && (!d || d > e) ? null : { d }; // Türkçe ve İngilizce kelimenin ikisi de oynandıysa iyisi kalır
}

const css = ['ekosistem', 'pencere'].map(a => new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL(`../css/${a}.css?v=19`, import.meta.url).href; l.onload = l.onerror = ok; document.head.append(l); }));
if (document.readyState === 'loading') await new Promise(ok => document.addEventListener('DOMContentLoaded', ok, { once: true })); await Promise.all(css);
const kutu = document.querySelector('.topbar .tools'); if (kutu && WN.nerdy && WN.uiLang) {
  const eko = arkadaslik({ oyun: 'wordnerd', ad: 'WordNerd', D: { ad: K.ad || (WN.isMember() ? WN.me.username : '') }, hesapAdi: () => WN.isMember() ? WN.me.username : null, sakla() { }, T, ...pencereKur(T), sonuc, adres: new URL('../../../web/', import.meta.url).href, giderken: () => WN.leave?.() });
  kutu.querySelector('.gear-btn')?.closest('.tool-menu').insertAdjacentHTML('beforebegin', eko.dugme('icon-btn')); eko.tazele(); document.querySelector('.topbar .ek-ev')?.classList.add('wn'); document.addEventListener('wn:langchange', () => eko.tazele());
}
