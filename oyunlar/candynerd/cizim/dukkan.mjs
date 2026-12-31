// On dört dükkânın çizimleri: node cizim/dukkan.mjs [tema]  ->  assets/img/dukkan/<tema>-<katman>.svg ve assets/img/tema/<tema>.svg
import * as A from './dukkan-1.mjs';
import * as C from './dukkan-2.mjs';
import * as D from './dukkan-3.mjs';
import * as E from './dukkan-4.mjs';
import { kucuk } from './dukkan-kucuk.mjs';
import { boylar } from './kalem.mjs';
const HEPSI = Object.fromEntries([['classic', C.classic], ['classic-dark', A.classicDark], ['aqua', A.aqua], ['neon', C.neon], ['granite', C.granite], ['chill', C.chill], ['ruby', D.ruby], ['forest', D.forest], ['retro', D.retro], ['gold', D.gold], ['stardust', E.stardust], ['ekim29', E.ekim29], ['nisan23', E.nisan23], ['xmas', E.xmas]]), secim = process.argv.slice(2);
for (const [ad, ciz] of Object.entries(HEPSI)) if (!secim.length || secim.includes(ad)) { const once = new Set(Object.keys(boylar)); ciz(); kucuk(ad); const l = Object.entries(boylar).filter(([a]) => !once.has(a)); console.log(ad.padEnd(8), (l.reduce((t, [, b]) => t + b, 0) / 1024).toFixed(1).padStart(6), 'KB ', l.map(([a, b]) => a.split('-').at(-1) + ' ' + (b / 1024).toFixed(1)).join(', ')); }
