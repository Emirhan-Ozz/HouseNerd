// 3D oyunların ortak kare düzeni: telefonda gereksiz kare çizmez, yavaş cihazda görüntüyü bozmadan hafifler.
import { TELEFON, dokunulmadi } from './serin.js?v=32';
export { TELEFON };
/** Bu kare atlansın mı? Yalnız telefonda: sakinken (menü, bekleme; parmak da ekranda değilken) saniyede 30 kare yeter; 120 Hz ekranda oyun da 60'ı geçmez; menüye 45 saniye dokunulmazsa son resim ekranda kalır */
export class Seyrek { constructor() { this.son = -1e9; } atla(t, sakin = false, menu = false) { if (!TELEFON) return false; if (menu && dokunulmadi() > 45000) return true; if (t - this.son < (sakin && dokunulmadi() > 900 ? 28 : 10)) return true; this.son = t; return false; } }
/** Çözünürlük bunun altına inmez, yoksa görüntü piksel piksel olur (telefonlarda bir noktaya 2-3 piksel düşer) */
export const enAzOran = () => { const d = devicePixelRatio || 1; return d >= 2 ? 1.4 : d * .8; };
/** Kare süresini ölçer, yavaşsa dusur() ile bir basamak hafifletir (yapacak bir şey kalmadıysa false döner), işe yaramayan basamakları geri() ile geri alır.
 *  tut() yalnız işe yaradığı görülünce çağrılır; ayar orada saklanır. Denenen basamak hemen saklansaydı her açılışta biraz daha bozulurdu.
 *  Pil tasarrufundaki telefon ekranı 30 kareye kilitler: orada hafifletmek hiçbir şey kazandırmaz, yalnızca görüntüyü bozar. */
export class Olcer {
  constructor({ dusur, geri, tut, esik = .0225 }) { Object.assign(this, { dusur, geri, tut, esik }); this.l = []; this.once = 0; this.adim = 0; this.bitti = false; this.bekle = 1.5; }
  /** Sayfa değişince: yüklenme sırasındaki yavaş kareler sayılmasın */
  bastan() { this.l.length = 0; this.bekle = 1.5; }
  kare(dt) {
    if (this.bitti || document.hidden) return; if (dt > .25) return this.bastan(); if (this.bekle > 0) { this.bekle -= dt; return; } this.l.push(dt); if (this.l.length < 48) return; const o = this.l.sort((a, b) => a - b)[24]; this.l = [];
    if (this.adim && o < this.once * .88) { this.adim = 0; this.tut?.(); } // işe yaradı
    if (o < this.esik) { this.adim = 0; return; } if (!this.adim) this.once = o; else if (this.adim >= 2) return this.vazgec();
    if (this.dusur()) { this.adim++; this.bekle = .5; } else if (this.adim) this.vazgec(); else this.bitti = true;
  }
  vazgec() { this.geri(this.adim); this.bitti = true; }
}
