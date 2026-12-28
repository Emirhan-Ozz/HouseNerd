// Motorun işçisi: sayfa donmasın diye ayrı iş parçacığında düşünür. Bitmeden yeni iş gelirse beyin.js bu işçiyi kapatıp yenisini açar.
import { Konum, uci } from './satranc.js?v=30';
import { Motor, rakipHamlesi, matMi, matHamle } from './motor.js?v=30';
import { kitapHamlesi } from './acilislar.js?v=30';
const motor = new Motor(19);
const paket = (o, sira) => ({ derinlik: o.derinlik, dugum: o.dugum, yollar: o.yollar.map(y => ({ puan: sira ? -y.puan : y.puan, mat: matMi(y.puan) ? matHamle(y.puan) * (sira ? -1 : 1) : null, pv: y.pv.map(uci) })) });
onmessage = ({ data: d }) => {
  const k = new Konum(d.fen); if (d.gecmis) for (const h of d.gecmis) k.yap(k.uciOku(h)); // geçmiş, üç tekrar görülsün diye
  if (d.is === 'rakip') {
    const kitap = d.seviye >= 5 && k.tam <= 7 ? kitapHamlesi(k) : 0;
    postMessage({ no: d.no, son: true, hamle: uci(kitap || rakipHamlesi(motor, k, d.seviye, Math.random, d.enCok)) });
    return;
  }
  let gitti = 0;
  const o = motor.ara(k, { ...d.sec, bilgi: s => { const t = performance.now(); if (d.canli && (!gitti && s.derinlik >= 3 || gitti && t - gitti > 100)) { gitti = t; postMessage({ no: d.no, ...paket(s, k.sira) }); } } });
  postMessage({ no: d.no, son: true, ...paket(o, k.sira) });
};
