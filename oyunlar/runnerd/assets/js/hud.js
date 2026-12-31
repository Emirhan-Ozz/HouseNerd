// Koşu sırasında ekrandaki göstergeler: puan tabelası, simit, güç süreleri, harfler, ipucu, uçuşan yazılar.
import { T } from './dil.js?v=25'; import { D } from './kayit.js?v=25'; import { $, simge, cizim, sayi, dokunmatik, azHareket } from './parca.js?v=25'; import { TOKEZ } from './motor.js?v=25'; import { gucAdi } from './guc.js?v=25';
const TUS = { sol: ['←', 'sol'], sag: ['→', 'sag'], zipla: ['↑', 'yukari'], kay: ['↓', 'asagi'] }, SOZ = { sag: ['Sağa geç', 'Go right'], sol: ['Sola geç', 'Go left'], zipla: ['Zıpla', 'Jump'], kay: ['Altından kay', 'Slide under'] }, DOK = { sag: ['Parmağını sağa kaydır', 'Swipe right'], sol: ['Parmağını sola kaydır', 'Swipe left'], zipla: ['Parmağını yukarı kaydır', 'Swipe up'], kay: ['Parmağını aşağı kaydır', 'Swipe down'] };
const metreYaz = n => sayi(n) + ' m';
export class Hud {
  constructor(kok, { hedef, hedefAd }) {
    this.hedef = hedef; kok.innerHTML = `<div class="hud"><div class="hud-sol"><button type="button" class="yuv" id="durBtn" aria-label="${T('Duraklat', 'Pause')}" title="${T('Duraklat (P)', 'Pause (P)')}">${simge('dur', 24)}</button><div class="hud-guc"></div></div><div class="hud-sag"><div class="tabela"><b class="h-puan">0</b><span><i class="h-carp"></i><u class="h-metre">0 m</u></span></div><div class="h-simit">${cizim('simit')}<b>0</b></div>${hedef ? `<div class="h-hedef"><span>${hedefAd}: <b>${sayi(hedef)}</b></span><i><u></u></i></div>` : ''}<div class="h-kitap" hidden>${cizim('kitap')}<i><u></u></i></div></div><div class="h-harf" aria-hidden="true"></div><div class="h-semt"></div><div class="h-gorev" role="status"></div><div class="h-ipucu" role="status"></div><div class="h-say" aria-hidden="true"></div><div class="h-ucan" aria-hidden="true"></div></div>`;
    const q = s => $(s, kok); this.e = { hud: q('.hud'), puan: q('.h-puan'), carp: q('.h-carp'), metre: q('.h-metre'), simit: q('.h-simit'), simitB: q('.h-simit b'), guc: q('.hud-guc'), hedef: q('.h-hedef u'), hedefK: q('.h-hedef'), harf: q('.h-harf'), semt: q('.h-semt'), gorev: q('.h-gorev'), ipucu: q('.h-ipucu'), say: q('.h-say'), ucan: q('.h-ucan'), kitap: q('.h-kitap'), kitapU: q('.h-kitap u') }; this.son = {}; this.gucler = {}; this.kuyruk = [];
  }
  yaz(ad, el, v, bicim = String) { if (this.son[ad] !== v) { this.son[ad] = v; el.textContent = bicim(v); } }
  kare(k) {
    const e = this.e; this.yaz('p', e.puan, Math.floor(k.puan), sayi); this.yaz('m', e.metre, Math.floor(k.s), metreYaz); this.yaz('c', e.carp, '×' + k.carpan * (k.g.cift > 0 ? 2 : 1)); this.yaz('s', e.simitB, k.simit, sayi); if (this.son.cift !== k.g.cift > 0) { this.son.cift = k.g.cift > 0; e.carp.classList.toggle('cift', this.son.cift); }
    if (this.hedef) { const puan = Math.floor(k.puan / k.carpan), o = Math.min(1, puan / this.hedef); e.hedef.style.scale = `${o.toFixed(3)} 1`; if (puan > this.hedef && !this.gecti) { this.gecti = true; e.hedefK.classList.add('gecti'); this.gectiCagir?.(); } }
    for (const g in k.g) { let p = this.gucler[g]; if (k.g[g] > 0) { if (!p) { p = this.gucler[g] = document.createElement('div'); p.className = 'guc-p'; p.innerHTML = `${cizim(g)}<i><u></u></i>`; p.setAttribute('role', 'img'); p.setAttribute('aria-label', gucAdi(g)); p.u = $('u', p); e.guc.append(p); } const o = Math.min(1, k.g[g] / k.sure(g)); p.u.style.scale = `${o.toFixed(3)} 1`; p.classList.toggle('az', k.g[g] < 2); } else if (p) { p.remove(); delete this.gucler[g]; } }
    const kt = k.tokez > 0 && !k.bitti; if (kt !== !e.kitap.hidden) e.kitap.hidden = !kt; if (kt) e.kitapU.style.scale = `${(k.tokez / TOKEZ).toFixed(3)} 1`;
  }
  simitZipla() {
    if (azHareket()) return;
    if (!this.simitAnim) {
      this.simitAnim = $('.esya', this.e.simit).animate([
        { scale: '1', rotate: '0deg', easing: 'ease' },
        { scale: '1.35', rotate: '18deg', offset: .4, easing: 'ease' },
        { scale: '1', rotate: '0deg' },
      ], 260);
    } else {
      this.simitAnim.currentTime = 0;
      this.simitAnim.play();
    }
  }
  harf({ n, tam, soz, odul }) { const h = this.e.harf; h.style.setProperty('--n', soz.length + (tam ? 2 : 0)); h.innerHTML = [...soz].map((c, i) => `<i class="${i < n ? 'on' : ''}${i === n - 1 ? ' yeni' : ''}">${c}</i>`).join('') + (tam ? `<b>+${odul} ${cizim('simit')}</b>` : ''); h.classList.add('var'); clearTimeout(this.hS); this.hS = setTimeout(() => h.classList.remove('var'), tam ? 3200 : 2200); }
  semt(ad, ust) { const s = this.e.semt; s.innerHTML = `<small>${ust}</small><b>${ad}</b>`; s.classList.remove('var'); void s.offsetWidth; s.classList.add('var'); clearTimeout(this.sS); this.sS = setTimeout(() => s.classList.remove('var'), 2300); this.semtSon = performance.now() + 2400; if (this.e.gorev.classList.contains('var')) { this.e.gorev.classList.remove('var'); clearTimeout(this.gS); this.siradaki(); } }
  /** Üstten inen haber; üst üste gelirse sıraya girer, mekân tabelası dururken bekler */
  haber(html) { this.kuyruk.push(html); if (this.kuyruk.length === 1) this.siradaki(); }
  siradaki() { const g = this.e.gorev; if (!this.kuyruk.length) return; const b = this.semtSon - performance.now(); if (b > 0) { this.gS = setTimeout(() => this.siradaki(), b); return; } g.innerHTML = this.kuyruk[0]; g.classList.add('var'); this.gS = setTimeout(() => { g.classList.remove('var'); this.gS = setTimeout(() => { this.kuyruk.shift(); this.siradaki(); }, 320); }, 2300); }
  ucan(yazi, p, sinif = '') { if (!p) return; const u = document.createElement('span'); u.className = sinif; u.textContent = yazi; u.style.left = Math.min(innerWidth - 70, Math.max(70, p[0])) + 'px'; u.style.top = p[1] + 'px'; this.e.ucan.append(u); setTimeout(() => u.remove(), azHareket() ? 900 : 1100); }
  ipucu(is, bekler) { const i = this.e.ipucu, im = is ? is + !!bekler : ''; if (this.son.ip === im) return; this.son.ip = im; if (!is) { i.classList.remove('var'); return; } const d = dokunmatik(); i.innerHTML = `<i class="${is}">${d ? simge(TUS[is][1], 34) : `<kbd>${TUS[is][0]}</kbd>`}</i><b>${T(...SOZ[is])}</b>${d ? `<span>${T(...DOK[is])}</span>` : ''}`; i.classList.add('var'); i.classList.toggle('bekler', !!bekler); }
  say(n) { const s = this.e.say; s.textContent = n || ''; s.classList.remove('var'); if (n) { void s.offsetWidth; s.classList.add('var'); } }
  gizle(g) { this.e.hud.classList.toggle('sonda', g); }
  bitir() { for (const s of [this.hS, this.sS, this.gS]) clearTimeout(s); this.simitAnim?.cancel(); }
}
