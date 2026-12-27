// Tarayıcıda deneme yardımcısı. Konsolda:  (await import('./test/surucu.js')).kur()
//   adim(sn)      oyunu sn saniye ileri sarar (sekme arkadayken de çalışır)
//   sur(metre)    rotayı izleyen sürücüyle o metreye kadar koşar
//   tus('ArrowUp') tuşa basar      carp('carpti' | 'yakalandi') koşuyu bitirir
import { S } from '../assets/js/sahnem.js?v=10'; import { Surucu } from '../assets/js/motor.js?v=10'; import { D, sakla } from '../assets/js/kayit.js?v=10';
export function kur() {
  Object.assign(window, { S, D, sakla, adim: sn => { cancelAnimationFrame(S.istek); let t = S.once; for (let i = 0; i < sn * 60; i++) S.kare(t += 1000 / 60); }, canlandir: () => { S.once = performance.now(); const f = t => { S.istek = requestAnimationFrame(f); S.kare(t); }; f(S.once); }, tus: c => dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true, cancelable: true })),
    sur: m => { S.surucu = S.surucu || new Surucu(S.k); let i = 0; while (S.k.s < m && !S.k.bitti && i++ < 4000) window.adim(.25); return [Math.round(S.k.s), S.k.bitti, S.k.simit, Math.round(S.k.puan)]; }, carp: b => { S.k.bitti = b; S.olay({ t: b, o: { t: 'tramvay' } }); } }); return 'hazır';
}
