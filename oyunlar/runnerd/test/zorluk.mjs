// Oyunun ne kadar zor olduğunu ölçer: rotayı bilen ama insan gibi geciken ve şaşan koşucularla kaçıncı metreye varılıyor?
//   node test/zorluk.mjs [koşu sayısı] [motor.js'in klasörü]     Gerçek oyuncu verisi değildir, iki sürümü karşılaştırmak içindir.
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const N = +process.argv[2] || 60, yer = process.argv[3] ? pathToFileURL(resolve(process.argv[3]) + '/').href : new URL('../assets/js/', import.meta.url).href;
const { Kosu, ADIM } = await import(yer + 'motor.js'), { X, KAYMA, ZIP, rng } = await import(yer + 'parkur.js');
/** gecikme: yeni duruma tepki süresi (sn)   sapma: basış anındaki şaşma (sn)   dalgin: bir hareketi unutma ihtimali */
const KISI = { acemi: { gecikme: .42, sapma: .13, dalgin: .03 }, orta: { gecikme: .32, sapma: .095, dalgin: .012 }, usta: { gecikme: .24, sapma: .07, dalgin: .004 } };
function kos(kisi, tohum) {
  const k = new Kosu({ tohum }), r = rng(tohum ^ 0x9e3779b9), g = () => { let t = 0; for (let i = 0; i < 6; i++) t += r(); return (t - 3) * 1.41; }; let i = 0, hedef = null, bekle = 0; const { gecikme, sapma, dalgin } = KISI[kisi];
  while (!k.bitti && k.s < 12000) {
    const R = k.p.rota; while (i < R.length && R[i].s < k.s) { i++; hedef = null; } const q = R[i];
    if (q && k.g.marti <= 0) {
      if (hedef !== q) { hedef = q; bekle = k.t + Math.max(.08, gecikme * (1 + g() * .3)); q.kay_ = g() * sapma; q.unut = r() < dalgin; }
      if (!q.unut && k.t >= bekle) { if (q.serit !== k.serit && k.x === X(k.serit)) k.bas(q.serit > k.serit ? 'sag' : 'sol'); if (q.is && !q.yapildi && (q.s - k.s) / k.v <= (q.is === 'zipla' ? ZIP.sure / 2 : KAYMA * .55) + q.kay_) { q.yapildi = true; k.bas(q.is); } }
    }
    k.adim(ADIM);
  }
  return k;
}
for (const kisi in KISI) { const l = Array.from({ length: N }, (_, i) => kos(kisi, 5000 + i * 131)), sir = f => { const a = l.map(f).sort((p, q) => p - q); return [a[N >> 2], a[N >> 1], a[N * 3 >> 2]].map(v => Math.round(v)); }; console.log(kisi.padEnd(6), 'metre (alt çeyrek, orta, üst çeyrek)', sir(k => k.s).join(' / ').padEnd(20), ' saniye', sir(k => k.t).join(' / ').padEnd(16), ' simit', sir(k => k.simit).join(' / ')); }
