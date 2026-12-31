// On dört ada: node cizim/adalar.mjs [tema …]  ->  assets/img/ada/<tema>-<katman>.svg ve assets/img/tema/<tema>.svg
// Her tema başka bir ada: kıyısı, zemini, denizi, ufkundaki yapısı ve sürprizi kendine ait. Yerleşim assets/css/adalar.css'te.
import { boylar } from './kalem.mjs';
import bir from './adalar-1.mjs';
import iki from './adalar-2.mjs';
import uc from './adalar-3.mjs';
const T = { ...bir, ...iki, ...uc }, sec = process.argv.slice(2);
for (const [k, f] of Object.entries(T)) if (!sec.length || sec.includes(k)) f(k);
const top = {}; for (const [k, b] of Object.entries(boylar)) { const t = Object.keys(T).sort((a, b) => b.length - a.length).find(t => k === t || k.startsWith(t + '-')); (top[t] ??= []).push([k.slice(t.length + 1) || 'simge', b]); }
for (const [t, l] of Object.entries(top)) console.log(t.padEnd(13), String(Math.round(l.reduce((a, b) => a + b[1], 0) / 1024)).padStart(4) + ' KB ', l.map(([k, b]) => k + ' ' + (b / 1024).toFixed(1)).join(' · '));
