// Telaş: 90 saniyede kaç puan yapılır?  node test/telas.mjs   (bir hamle animasyonuyla birlikte ortalama 1,6-3 saniye)
import { Motor, enIyiHamle } from '../assets/js/motor.js'; import { telasTepsisi } from '../assets/js/tekrar.js';
const b = telasTepsisi();
for (const [ad, n, g] of [['sakin (30 hamle, dalgın)', 30, .9], ['iyi (42 hamle)', 42, .45], ['çok iyi (55 hamle)', 55, 0]]) { const l = []; for (let t = 0; t < 60; t++) { const m = new Motor(b, t * 977 + 3); m.kayit = false; for (let j = 0; j < n; j++) { const h = enIyiHamle(m, Math.random, g); m.oyna(h[0], h[1], { serbest: true }); } m.hamle = 0; m.solen(); l.push(m.puan); } l.sort((a, c) => a - c); console.log(ad.padEnd(28), 'orta', l[30], ' en iyi onda bir', l[54]); }
