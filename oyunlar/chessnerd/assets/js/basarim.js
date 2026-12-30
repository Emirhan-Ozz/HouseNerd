// Başarımlar: yalnızca bu tarayıcıda tutulur.
import { D, sakla } from './kayit.js?v=31';
import { T } from './dil.js?v=31';
import { simge, sakin } from './parca.js?v=31';
import { cal } from './ses.js?v=31';
export const BASARIMLAR = [
  ['ilk', 'trophy', ['İlk galibiyet', 'First win'], ['Bir Nerdy yen.', 'Beat any Nerdy.']],
  ['dort', 'hedef', ['Orman kanunu', 'Law of the forest'], ['Okçu Nerdy’yi yen.', 'Beat Archer Nerdy.']],
  ['alti', 'flag', ['Gemiyi ele geçirdin', 'Captain now'], ['Korsan Nerdy’yi yen.', 'Beat Pirate Nerdy.']],
  ['sekiz', 'key', ['Yeni kral', 'New king'], ['Kral Nerdy’yi yen.', 'Beat King Nerdy.']],
  ['yalin', 'eye', ['Kendi gözümle', 'My own eyes'], ['4. seviye ya da üstünü ipucusuz, geri almadan yen.', 'Beat level 4 or higher with no hints or takebacks.']],
  ['cabuk', 'yildirim', ['Göz açıp kapayana', 'Blink'], ['15 hamlede ya da daha kısa sürede mat et.', 'Checkmate within 15 moves.']],
  ['sabir', 'clock', ['Maraton', 'Marathon'], ['80 hamleyi geçen bir oyun bitir.', 'Finish a game longer than 80 moves.']],
  ['azterfi', 'at', ['Vezir istemem', 'No queen, thanks'], ['Bir piyonu at, fil ya da kaleye çevir.', 'Promote to a knight, bishop or rook.']],
  ['gecerken', 'pen', ['Geçerken uğradım', 'In passing'], ['Geçerken al.', 'Capture en passant.']],
  ['atmat', 'at', ['Dörtnala', 'At a gallop'], ['Atla mat et.', 'Checkmate with a knight.']],
  ['piyonmat', 'flag', ['Küçük kahraman', 'Little hero'], ['Piyonla mat et.', 'Checkmate with a pawn.']],
  ['pat', 'life', ['Kıl payı', 'Close shave'], ['Kötü durumdayken pat ile kurtul.', 'Escape with a stalemate while losing.']],
  ['canli', 'swords', ['İki kişilik', 'Table for two'], ['Arkadaşınla canlı bir oyun bitir.', 'Finish a live game with a friend.']],
  ['gun3', 'flame', ['Isınıyoruz', 'Warming up'], ['Günün bulmacasını 3 gün üst üste çöz.', 'Solve the daily puzzle 3 days in a row.']],
  ['gun7', 'flame', ['Bir hafta', 'One week'], ['Günün bulmacasını 7 gün üst üste çöz.', 'Solve the daily puzzle 7 days in a row.']],
  ['gun30', 'flame', ['Alışkanlık', 'Habit'], ['Günün bulmacasını 30 gün üst üste çöz.', 'Solve the daily puzzle 30 days in a row.']],
  ['fir10', 'yildirim', ['Rüzgâr', 'Breeze'], ['Fırtınada 10 bulmaca çöz.', 'Solve 10 puzzles in Storm.']],
  ['fir25', 'yildirim', ['Kasırga', 'Hurricane'], ['Fırtınada 25 bulmaca çöz.', 'Solve 25 puzzles in Storm.']],
  ['seri15', 'infinity', ['Şaşmaz', 'Unerring'], ['Seride 15 bulmacayı hatasız geç.', 'Clear 15 puzzles in a Streak.']],
  ['yuz', 'kup', ['Yüzlük', 'Centurion'], ['100 bulmaca çöz.', 'Solve 100 puzzles.']],
  ['bin4', 'chart', ['Keskin göz', 'Sharp eye'], ['Bulmaca puanın 1400 olsun.', 'Reach a puzzle rating of 1400.']],
  ['okul', 'ders', ['Diplomalı', 'Graduate'], ['Bütün taş derslerini bitir.', 'Finish every piece lesson.']],
  ['koor20', 'grid', ['Haritacı', 'Cartographer'], ['Kare bulmada 30 saniyede 20 yap.', 'Find 20 squares in 30 seconds.']],
  ['isabet90', 'chart', ['İğne deliği', 'Bullseye'], ['Bir oyunda %90 isabet yakala.', 'Reach 90% accuracy in a game.']],
];
const kuyruk = []; let suruyor = false;
function goster() {
  const b = kuyruk.shift(); if (!b) { suruyor = false; return; } suruyor = true;
  const el = document.createElement('div'); el.className = 'basarim-haber'; el.setAttribute('role', 'status'); if (el.showPopover) el.popover = 'manual';
  el.innerHTML = `<span class="madalya">${simge(b[1], 26)}</span><span><small>${T('Başarım kazandın', 'Achievement unlocked')}</small><b>${T(...b[2])}</b></span>`;
  document.body.append(el); el.showPopover?.(); void el.offsetWidth; el.classList.add('acik'); cal('kombo');
  setTimeout(() => { el.classList.remove('acik'); setTimeout(() => { el.remove(); goster(); }, sakin.matches ? 0 : 350); }, 3400);
}
export function basar(id) { if (D.basarim[id]) return; D.basarim[id] = Date.now(); sakla(); kuyruk.push(BASARIMLAR.find(b => b[0] === id)); if (!suruyor) { suruyor = true; setTimeout(goster, 700); } }
