// 200 bölümün her biri için: kurallı mı, açılışta hazır eşleşme var mı, gerçek bir oyunla kazanılıyor mu?   node test/bolum-dene.mjs
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
import { Motor, enIyiHamle, YUMURTA } from '../assets/js/motor.js'; import { BOLUMLER } from '../assets/js/bolumler.js';
const dene = n => {
  const b = BOLUMLER[n - 1], h = [], m0 = new Motor(b, n * 101); if (b.harita.length !== b.h || b.harita.some(s => s.length !== b.w * 2)) h.push('harita boyu'); if (m0.gruplar().length) h.push('açılışta eşleşme'); if (!m0.hamleVar()) h.push('açılışta hamle yok');
  if (!(b.yildiz[0] < b.yildiz[1])) h.push('yıldız sırası'); if (!m0.hedef.length || m0.hedef.some(x => !(x.kalan > 0))) h.push('hedef boş'); if (!b.ad?.[0] || !b.ad?.[1]) h.push('ad yok'); if (b.hedef.yumurta && !b.harita.some(s => /s/.test(s.replace(/(.)(.)/g, '$2')))) h.push('sepet yok');
  let kac = 0, kayit = null; for (let i = 1; i <= 40 && !kayit; i++) { kac = i; const m = new Motor(b, n * 7919 + i), l = []; m.kayit = false; while (!m.durum) { const x = enIyiHamle(m, Math.random, .1); if (!x) { h.push('hamle bitti'); break; } l.push([x[0], x[1]]); m.oyna(x[0], x[1]); } if (m.durum === 'kazandi') kayit = { tohum: n * 7919 + i, l, puan: m.puan }; }
  if (!kayit) return { n, h: [...h, 'KAZANILAMADI'], kac }; // kaydı baştan oynat: aynı hamleler yine kazandırmalı
  const m = new Motor(b, kayit.tohum); for (const [x, y] of kayit.l) if (!m.oyna(x, y)) { h.push('kayıt oynanmadı'); break; } if (m.durum !== 'kazandi' || m.puan !== kayit.puan) h.push('kayıt farklı bitti'); if (kayit.l.length > b.hamle) h.push('hamle aşıldı'); m.solen(); if (m.t.some((t, c) => t === YUMURTA && !m.v[c])) h.push('kayıp yumurta'); return { n, h, kac, hamle: kayit.l.length };
};
if (isMainThread) {
  const K = 6, bas = Date.now(), s = []; let sira = 1; await Promise.all(Array.from({ length: K }, () => new Promise((ok, hata) => { const w = new Worker(fileURLToPath(import.meta.url)); const ver = () => (sira <= BOLUMLER.length ? w.postMessage(sira++) : (w.terminate(), ok())); w.on('message', r => { s.push(r); ver(); }); w.on('error', hata); ver(); })));
  const kotu = s.filter(r => r.h.length); kotu.forEach(r => console.log('✗', r.n, r.h.join(', '))); const d = {}; s.forEach(r => { d[r.kac] = (d[r.kac] || 0) + 1; }); console.log(`${s.length - kotu.length} bölüm tamam, ${kotu.length} sorunlu · kaçıncı denemede kazanıldı:`, JSON.stringify(d), `· ${((Date.now() - bas) / 1000).toFixed(0)} sn`); process.exit(kotu.length ? 1 : 0);
} else parentPort.on('message', n => parentPort.postMessage(dene(n)));
