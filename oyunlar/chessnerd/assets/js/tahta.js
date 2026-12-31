// Tahta: taşları çizer, sürükleme ve tıklamayı alır, hamleleri canlandırır. Oyunun kendisini bilmez;
// kimin hangi hamleyi yapabileceğini sayfa söyler (izin, yasal), oynanmak isteneni onHamle ile sayfaya bildirir.
import { Konum, kareAdi, kareNo, nereden, nereye, terfi, alinan, uci } from './satranc.js?v=35';
import { tasSvg, tasKodu, damaSvg, klasikTasSvg } from './taslar.js?v=35';
import { T, tasAdi } from './dil.js?v=35';

const sakin = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.2,.85,.25,1)';
export const tahtalar = new Set();

export class Tahta {
  /**
   * @param {HTMLElement} yer
   * @param {{ yon?: 'w'|'b', kucuk?: boolean, onHamle?: (uci: string, m: number) => void, onCiz?: Function, onsoz?: boolean }} o
   */
  constructor(yer, { yon = 'w', kucuk = false, onHamle = null, onsoz = true, serbest = null, kural = null, onKare = null, onizleme = false } = {}) {
    this.yon = yon; this.kucuk = kucuk; this.onHamle = onHamle; this.onsozAcik = onsoz; this.serbest = serbest; this.kural = kural; this.onKare = onKare;
    // serbest: konum kurarken (nereden, nereye). kural: derslerde satranç kuralı yerine { hedefler(kare), oyna(a, b, birak) }. onKare: yalnızca kareye basmak yeter
    this.izin = null; this.konum = new Konum(); this.taslar = new Map(); this.secili = null; this.onsoz = null; this.cizimler = []; this.oneri = []; this.sonHamle = null;
    this.kok = document.createElement('div');
    this.kok.className = 'tahta' + (kucuk ? ' kucuk' : '') + (onizleme ? ' onizleme' : '');
    this.kok.innerHTML = `<div class="tahta-ic"><div class="zemin">${damaSvg}</div><div class="izler"></div><div class="tas-kat"></div><svg class="oklar" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="koor" aria-hidden="true"></div><i class="kose"></i><i class="kose"></i><i class="kose"></i><i class="kose"></i></div>`;
    this.ic = this.kok.firstChild; this.izler = this.kok.querySelector('.izler'); this.kat = this.kok.querySelector('.tas-kat'); this.okSvg = this.kok.querySelector('.oklar'); this.koseler = [...this.kok.querySelectorAll('.kose')];
    yer.append(this.kok);
    this.koordinat();
    if (onizleme) this.kok.setAttribute('aria-hidden', 'true'); // ayarlardaki örnek: görünür, oynanmaz
    else if (!kucuk) this.dinle();
    tahtalar.add(this);
    this.kur(this.konum, { animasyon: false });
  }
  sil() { tahtalar.delete(this); this.kapat?.(); this.kok.remove(); }

  /* ---------- yerleşim ---------- */

  xy(ad) { const x = ad.charCodeAt(0) - 97, y = ad.charCodeAt(1) - 49; return this.yon === 'w' ? [x, 7 - y] : [7 - x, y]; }
  yerlestir(el, ad) { const [x, y] = this.xy(ad); el.style.transform = `translate(${x * 100}%,${y * 100}%)`; el.style.zIndex = y + 1; }
  /** Kabul edilmeyen hamleden sonra taşları yerlerine döndür */
  geriKoy() { this.taslar.forEach((el, ad) => { el.classList.remove('elde'); this.yerlestir(el, ad); }); }
  koordinat() {
    const x = [...'abcdefgh'], y = [...'87654321']; if (this.yon === 'b') { x.reverse(); y.reverse(); }
    this.kok.querySelector('.koor').innerHTML = y.map((c, i) => `<b class="y${i % 2 ? ' k' : ''}" style="top:${i * 12.5}%">${c}</b>`).join('') + x.map((c, i) => `<b class="x${i % 2 ? '' : ' k'}" style="left:${i * 12.5}%">${c}</b>`).join('');
  }
  cevir(yon = this.yon === 'w' ? 'b' : 'w') { if (yon === this.yon) return; this.yon = yon; this.koordinat(); this.taslar.forEach((el, ad) => this.yerlestir(el, ad)); this.boya(); this.okCiz(); }

  tasKoy(ad, p) {
    const el = document.createElement('div');
    el.className = 'tas ' + p; el.dataset.p = p; el.innerHTML = tasSvg(p);
    this.yerlestir(el, ad); this.kat.append(el); this.taslar.set(ad, el);
    return el;
  }
  /** Takım ya da dil değişince çizimleri tazele */
  tazele() { this.taslar.forEach(el => { el.innerHTML = tasSvg(el.dataset.p); }); }

  /**
   * Konumu göster. Taşlar eski yerlerinden yeni yerlerine kayar.
   * @param {Konum|string} k
   * @param {{ son?: string, animasyon?: boolean, birak?: boolean }} o  son: "e2e4"; birak: taş elle bırakıldı, kayma gerekmez
   */
  kur(k, { son = null, animasyon = true, birak = false } = {}) {
    if (typeof k === 'string') k = new Konum(k);
    this.kapat?.(); // konum değişti: açık terfi penceresi eski konumundu
    this.konum = new Konum(k.fen()); this.sonHamle = son; this.secili = null;
    const yeni = k.taslar(), eksik = [], fazla = [];
    for (const [ad, c] of Object.entries(yeni)) { const el = this.taslar.get(ad), p = tasKodu(c); if (!el || el.dataset.p !== p) eksik.push([ad, p]); }
    for (const [ad, el] of this.taslar) if (!yeni[ad] || tasKodu(yeni[ad]) !== el.dataset.p) { fazla.push([ad, el]); this.taslar.delete(ad); }
    const hizli = !animasyon || sakin.matches || document.hidden;
    const uzak = (a, b) => Math.abs(a.charCodeAt(0) - b.charCodeAt(0)) + Math.abs(a.charCodeAt(1) - b.charCodeAt(1));
    const oynayan = [];
    for (const [ad, p] of eksik) {
      let en = -1; fazla.forEach(([f, el], i) => { if (el && el.dataset.p === p && (en < 0 || uzak(f, ad) < uzak(fazla[en][0], ad))) en = i; });
      // Terfi: piyon son sıraya yürür, orada taşa dönüşür
      if (en < 0 && son && son.slice(2, 4) === ad && son[4]) en = fazla.findIndex(([f, el]) => el && f === son.slice(0, 2));
      if (en < 0) { const el = this.tasKoy(ad, p); if (!hizli) el.firstChild.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: ease }); continue; }
      const [f, el] = fazla[en]; fazla[en] = [f, null]; this.taslar.set(ad, el); oynayan.push([el, f, ad, p]);
    }
    for (const [el, f, ad, p] of oynayan) {
      const donus = el.dataset.p !== p;
      el.classList.remove('elde');
      if (hizli || birak && f === son?.slice(0, 2)) { this.yerlestir(el, ad); }
      else {
        el.classList.add('gidiyor');
        const [x0, y0] = this.xy(f), [x1, y1] = this.xy(ad), sure = this.kucuk ? 260 : 190 + Math.hypot(x1 - x0, y1 - y0) * 18;
        this.yerlestir(el, ad);
        el.animate([{ transform: `translate(${x0 * 100}%,${y0 * 100}%)` }, { transform: `translate(${x1 * 100}%,${y1 * 100}%)` }], { duration: sure, easing: ease }).onfinish = () => el.classList.remove('gidiyor');
        // At zıplar, diğerleri hafifçe kalkar
        const yuk = p[1] === 'N' ? 34 : 8;
        el.firstChild.animate([{ translate: '0 0', scale: 1 }, { translate: `0 -${yuk}%`, scale: 1.1, offset: .45 }, { translate: '0 0', scale: 1 }], { duration: sure, easing: 'ease-in-out' });
      }
      if (donus) { el.dataset.p = p; el.className = 'tas ' + p; setTimeout(() => { el.innerHTML = tasSvg(p); if (!hizli) el.firstChild.animate([{ transform: 'scale(1.7)', filter: 'brightness(2.4)' }, { transform: 'none', filter: 'none' }], { duration: 420, easing: ease }); }, hizli ? 0 : 160); }
    }
    for (const [ad, el] of fazla) if (el) {
      const vuruldu = son && !hizli && !this.kucuk && (son.slice(2, 4) === ad || el.dataset.p[1] === 'P');
      if (hizli) el.remove();
      else if (vuruldu) this.vurulma(el, ad, son);
      else el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).onfinish = () => el.remove();
    }
    this.boya(); this.bak();
  }

  /** Vurulan taş savrulur, karesinden kıvılcım çıkar */
  vurulma(el, ad, son) {
    const [x0, y0] = this.xy(son.slice(0, 2)), [x1, y1] = this.xy(ad), b = Math.hypot(x1 - x0, y1 - y0) || 1, dx = (x1 - x0) / b, dy = (y1 - y0) / b;
    el.classList.add('vuruldu');
    el.firstChild.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * 70}%,${dy * 60 - 55}%) rotate(${dx < 0 ? -110 : 110}deg) scale(.75)`, opacity: 1, offset: .5 }, { transform: `translate(${dx * 120}%,${dy * 100 + 20}%) rotate(${dx < 0 ? -230 : 230}deg) scale(.3)`, opacity: 0 }], { duration: 560, delay: 90, easing: 'cubic-bezier(.25,.6,.5,1)', fill: 'forwards' }).onfinish = () => el.remove();
    setTimeout(() => this.patlat(ad, el.dataset.p[0] === 'w' ? ['#fff6df', '#ecdcbc', '#ffcf3d'] : ['#655c78', '#3a3349', '#ff8a5c']), 110);
  }
  patlat(ad, renkler, adet = 12) {
    if (sakin.matches || this.kucuk) return;
    const [x, y] = this.xy(ad), kutu = document.createElement('div');
    kutu.className = 'patla'; kutu.style.transform = `translate(${x * 100}%,${y * 100}%)`;
    kutu.innerHTML = '<u></u>' + '<i></i>'.repeat(adet); this.kat.append(kutu);
    kutu.firstChild.animate([{ transform: 'scale(.2)', opacity: .9 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 480, easing: 'ease-out', fill: 'forwards' });
    [...kutu.children].slice(1).forEach((p, i) => {
      const a = i / adet * Math.PI * 2 + Math.random() * .6, r = 60 + Math.random() * 110, b = 7 + Math.random() * 12;
      p.style.cssText = `background:${renkler[i % renkler.length]};width:${b}%;height:${b * (Math.random() < .5 ? 1 : .55)}%`;
      p.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r * 5}%,${Math.sin(a) * r * 5 - 160}%) rotate(${Math.random() * 400}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * r * 7}%,${Math.sin(a) * r * 6 + 260}%) rotate(${Math.random() * 700}deg)`, opacity: 0 }], { duration: 620 + Math.random() * 260, easing: 'cubic-bezier(.15,.7,.5,1)', fill: 'forwards' });
    });
    setTimeout(() => kutu.remove(), 950);
  }
  salla() { if (!sakin.matches) this.kok.animate([{ translate: 0 }, { translate: '-5px 2px' }, { translate: '5px -2px' }, { translate: '-3px 1px' }, { translate: 0 }], { duration: 300 }); }
  /** Mat anı: tahta kararır, ışık devrilen şahın üstünde kalır */
  isikla(ad) { if (sakin.matches || this.kucuk) return; const [x, y] = this.xy(ad), i = document.createElement('i'); i.className = 'mat-isik'; i.style.setProperty('--x', (x + .5) * 12.5 + '%'); i.style.setProperty('--y', (y + .5) * 12.5 + '%'); this.ic.append(i); setTimeout(() => i.remove(), 3200); }
  /** Mat olan şah devrilir */
  devir(renk) { this.taslar.forEach((el, ad) => { if (el.dataset.p === renk + 'K') { el.classList.add('devrik'); this.isikla(ad); this.patlat(ad, ['#ff5a5f', '#ffcf3d', '#63c05f', '#3f8df0'], 22); } }); }

  /** Canlı taşlar son hamleye bakar; üstünde fare varken onu izler */
  bak() {
    if (this.kucuk) return;
    const sahta = this.konum.sahta(), sah = sahta ? kareAdi(this.konum.sah[this.konum.sira]) : null;
    this.taslar.forEach((el, ad) => el.classList.toggle('korkuyor', ad === sah));
    if (this.sonHamle) this.bakis(...this.xy(this.sonHamle.slice(2, 4)).map(v => v + .5));
  }
  bakis(x, y) {
    this.taslar.forEach((el, ad) => { const [a, b] = this.xy(ad), dx = x - a - .5, dy = y - b - .4, u = Math.hypot(dx, dy) || 1, g = Math.min(1, u) * 3; el.style.setProperty('--gx', (dx / u * g).toFixed(2) + 'px'); el.style.setProperty('--gy', (dy / u * g).toFixed(2) + 'px'); });
  }

  /* ---------- işaretler ---------- */

  boya() {
    const o = [], koy = (ad, s) => { const [x, y] = this.xy(ad); o.push(`<i class="${s}" style="transform:translate(${x * 100}%,${y * 100}%)"></i>`); };
    if (this.sonHamle) { koy(this.sonHamle.slice(0, 2), 'son'); koy(this.sonHamle.slice(2, 4), 'son'); }
    if (this.konum.sahta()) koy(kareAdi(this.konum.sah[this.konum.sira]), 'sah');
    if (this.onsoz) { koy(this.onsoz.slice(0, 2), 'onsoz'); koy(this.onsoz.slice(2, 4), 'onsoz'); }
    (this.isaretler || []).forEach(([ad, s]) => koy(ad, s));
    if (this.secili) {
      koy(this.secili, 'secili');
      if (this.kok.dataset.nokta !== 'kapali') this.hedefler(this.secili).forEach(h => koy(h, this.taslar.has(h) ? 'al' : 'git'));
    }
    if (this.imlec) koy(this.imlec, 'imlec');
    this.izler.innerHTML = o.join('');
  }
  /** [['e4','iyi'], ...]: sayfaya özgü kare boyaları */
  isaretle(l) { this.isaretler = l; this.boya(); }
  hedefler(ad) {
    if (this.serbest) return [];
    if (this.kural) return this.kural.hedefler(ad);
    const p = this.taslar.get(ad)?.dataset.p; if (!p) return [];
    if (this.sirasi(p[0])) return [...new Set(this.konum.hamleler().filter(m => nereden(m) === kareNo(ad)).map(m => kareAdi(nereye(m))))];
    return [];
  }
  sirasi(renk) { return (this.izin === 'iki' || this.izin === renk) && (this.konum.sira ? 'b' : 'w') === renk; }
  tutulur(ad) {
    const p = this.taslar.get(ad)?.dataset.p; if (!p) return false;
    if (this.serbest) return true;
    if (this.kural) return this.kural.hedefler(ad).length > 0;
    return this.sirasi(p[0]) || (this.onsozAcik && this.izin === p[0] && !this.konum.sonuc());
  }

  /* ---------- oklar ---------- */

  /** Bilgisayarın önerdiği oklar: [{ a: 'e2', b: 'e4', renk: 'iyi' }] */
  oklar(l) { this.oneri = l; this.okCiz(); }
  okCiz() {
    const ok = ({ a, b, renk = 'el', kalin = 1 }) => {
      const [x0, y0] = this.xy(a).map(v => v + .5);
      if (a === b) return `<circle class="ok ${renk}" cx="${x0}" cy="${y0}" r=".44" fill="none" stroke-width=".07"/>`;
      const [x1, y1] = this.xy(b).map(v => v + .5), u = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / u, dy = (y1 - y0) / u, g = .085 * kalin, bas = .36 * Math.sqrt(kalin), kx = x1 - dx * (.1 + bas), ky = y1 - dy * (.1 + bas), nx = -dy, ny = dx, s = .32;
      const n = v => v.toFixed(3);
      return `<path class="ok ${renk}" d="M${n(x0 + dx * s + nx * g)} ${n(y0 + dy * s + ny * g)}L${n(kx + nx * g)} ${n(ky + ny * g)}L${n(kx + nx * bas * .58)} ${n(ky + ny * bas * .58)}L${n(x1 - dx * .1)} ${n(y1 - dy * .1)}L${n(kx - nx * bas * .58)} ${n(ky - ny * bas * .58)}L${n(kx - nx * g)} ${n(ky - ny * g)}L${n(x0 + dx * s - nx * g)} ${n(y0 + dy * s - ny * g)}Z"/>`;
    };
    this.okSvg.innerHTML = [...this.oneri, ...this.cizimler].map(ok).join('');
  }

  /* ---------- fare ve dokunma ---------- */

  /** Ekran noktası -> tahta birimi (0-8). Tahta 3B eğikken de doğru: dört köşeden perspektif dönüşümü çözülür */
  nokta(px, py) {
    const k = this.koseler.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top]; }), [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = k; // sol üst, sağ üst, sağ alt, sol alt
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, det = dx1 * dy2 - dx2 * dy1;
    const g = (dx3 * dy2 - dx2 * dy3) / det, h = (dx1 * dy3 - dx3 * dy1) / det, a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
    const A = e - f * h, B = c * h - b, C = b * f - c * e, D = f * g - d, E = a - c * g, F = c * d - a * f, G = d * h - e * g, H = b * g - a * h, I = a * e - b * d, w = G * px + H * py + I;
    return [(A * px + B * py + C) / w * 8, (D * px + E * py + F) / w * 8];
  }
  kare(px, py) { const [x, y] = this.nokta(px, py); if (!(x >= 0 && x < 8 && y >= 0 && y < 8)) return null; const a = Math.floor(x), b = Math.floor(y); return this.yon === 'w' ? 'abcdefgh'[a] + (8 - b) : 'abcdefgh'[7 - a] + (b + 1); }

  dinle() {
    const kok = this.kok; let tut = null, okBas = null;
    kok.addEventListener('contextmenu', e => e.preventDefault());
    kok.addEventListener('pointerdown', e => {
      if (e.target.closest('.terfi')) return;
      const ad = this.kare(e.clientX, e.clientY); if (!ad) return;
      if (this.onKare) { if (!e.button) { e.preventDefault(); this.onKare(ad); } return; }
      if (e.button === 2) { okBas = ad; return; }
      if (e.button) return;
      // Bir taş tutulurken ikinci parmak yok sayılır; yoksa ilk taş parmağın kaldığı yerde asılı kalır
      if (tut && e.pointerId !== tut.id && this.taslar.get(tut.ad) === tut.el) return;
      if (this.cizimler.length) { this.cizimler = []; this.okCiz(); }
      if (this.onsoz) { this.onsoz = null; this.boya(); }
      if (this.secili && this.secili !== ad && this.dene(this.secili, ad)) { e.preventDefault(); return; }
      if (!this.tutulur(ad)) { if (this.secili) { this.secili = null; this.boya(); } return; }
      e.preventDefault();
      const el = this.taslar.get(ad);
      tut = { ad, el, x: e.clientX, y: e.clientY, once: this.secili === ad, tasidi: false, id: e.pointerId };
      this.secili = ad; this.boya(); kok.setPointerCapture?.(e.pointerId);
    });
    kok.addEventListener('pointermove', e => {
      if (!tut) { if (e.pointerType === 'mouse' && !sakin.matches) { const [x, y] = this.nokta(e.clientX, e.clientY); this.bakis(x, y); } return; }
      if (e.pointerId !== tut.id) return;
      if (!tut.tasidi && Math.hypot(e.clientX - tut.x, e.clientY - tut.y) < 5) return;
      if (this.taslar.get(tut.ad) !== tut.el) { tut = null; this.ustu(null); return; } // rakip bu sırada taşı aldı
      tut.tasidi = true; tut.el.classList.add('elde');
      const [x, y] = this.nokta(e.clientX, e.clientY), parmak = e.pointerType === 'touch' ? .35 : 0;
      tut.el.style.transform = `translate(${(x - .5) * 100}%,${(y - .5 - parmak) * 100}%)`;
      this.ustu(this.kare(e.clientX, e.clientY));
    });
    const birak = e => {
      if (okBas) { const b = this.kare(e.clientX, e.clientY); if (b) { const i = this.cizimler.findIndex(c => c.a === okBas && c.b === b); if (i >= 0) this.cizimler.splice(i, 1); else this.cizimler.push({ a: okBas, b, renk: e.shiftKey ? 'el2' : e.altKey ? 'el3' : 'el' }); this.okCiz(); } okBas = null; return; }
      if (!tut || e.pointerId !== tut.id) return;
      const t = tut; tut = null; this.ustu(null);
      if (this.taslar.get(t.ad) !== t.el) return;
      if (!t.tasidi) { if (t.once) { this.secili = null; this.boya(); } return; }
      const b = e.type === 'pointercancel' ? null : this.kare(e.clientX, e.clientY);
      t.el.classList.remove('elde');
      if (this.serbest) { this.serbest(t.ad, b); return; }
      if (!b || b === t.ad || !this.dene(t.ad, b, true)) { this.yerlestir(t.el, t.ad); if (b !== t.ad) { this.secili = null; this.boya(); } }
    };
    kok.addEventListener('pointerup', birak); kok.addEventListener('pointercancel', birak);
    kok.addEventListener('pointerleave', () => { if (!tut) this.bak(); });
    // Klavye: tahtaya odaklanınca oklar imleci gezdirir, Enter taşı alır ve bırakır
    kok.tabIndex = 0; kok.setAttribute('role', 'application'); kok.setAttribute('aria-label', T('Satranç tahtası. Oklarla gez, Enter ile taşı seç ve bırak.', 'Chess board. Move with the arrow keys, press Enter to pick up and drop a piece.'));
    const ses = document.createElement('p'); ses.className = 'sr-only'; ses.setAttribute('aria-live', 'polite'); kok.append(ses); this.sesli = y => { ses.textContent = y; };
    const adi = ad => { const p = this.taslar.get(ad)?.dataset.p; return ad + (p ? ', ' + (p[0] === 'w' ? T('beyaz ', 'white ') : T('siyah ', 'black ')) + tasAdi(p[1]) : ''); };
    kok.addEventListener('blur', () => { this.imlec = null; this.boya(); });
    kok.addEventListener('keydown', e => {
      const y = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], w = this.yon === 'w' ? 1 : -1;
      if (e.target !== kok || !(y || e.key === 'Enter' || e.key === ' ') || e.ctrlKey || e.metaKey) return;
      e.preventDefault(); e.stopPropagation();
      if (!this.imlec) { this.imlec = this.sonHamle?.slice(2, 4) || (w > 0 ? 'e2' : 'e7'); this.boya(); this.sesli(adi(this.imlec)); return; }
      if (y) { const a = this.imlec.charCodeAt(0) - 97 + y[0] * w, b = +this.imlec[1] - 1 + y[1] * w; if (a >= 0 && a < 8 && b >= 0 && b < 8) this.imlec = 'abcdefgh'[a] + (b + 1); this.sesli(adi(this.imlec) + (this.secili && this.hedefler(this.secili).includes(this.imlec) ? T(', gidebilir', ', legal') : '')); this.boya(); return; }
      const ad = this.imlec;
      if (this.onKare) return this.onKare(ad);
      if (this.serbest) { if (this.secili) { const a = this.secili; this.secili = null; this.serbest(a, ad); } else if (this.taslar.has(ad)) { this.secili = ad; this.boya(); } return; }
      if (this.secili && this.secili !== ad && this.dene(this.secili, ad)) return;
      this.secili = this.secili !== ad && this.tutulur(ad) ? ad : null; this.boya(); this.sesli(this.secili ? T('Seçildi: ', 'Selected: ') + adi(ad) : T('Seçim yok', 'Nothing selected'));
    });
  }
  ustu(ad) { if (this.ustEl) { this.ustEl.remove(); this.ustEl = null; } if (!ad) return; const i = document.createElement('i'), [x, y] = this.xy(ad); i.className = 'ustu'; i.style.transform = `translate(${x * 100}%,${y * 100}%)`; this.izler.append(this.ustEl = i); }

  /** Hamleyi oynamayı dene; rakibin sırasıysa ön hamle olarak sakla */
  dene(a, b, birak = false) {
    const p = this.taslar.get(a)?.dataset.p; if (!p) return false;
    if (this.kural) { if (!this.kural.hedefler(a).includes(b)) return false; this.secili = null; this.boya(); this.kural.oyna(a, b, birak); return true; }
    if (this.sirasi(p[0])) {
      const l = this.konum.hamleler().filter(m => nereden(m) === kareNo(a) && nereye(m) === kareNo(b));
      if (!l.length) return false;
      this.secili = null; this.boya(); this.birakildi = birak;
      if (terfi(l[0]) && document.documentElement.dataset.vezir !== 'on') { this.terfiSor(a, b, p[0]); return true; }
      const m = terfi(l[0]) ? this.konum.uciOku(a + b + 'q') : l[0]; this.onHamle?.(uci(m), m);
      return true;
    }
    if (this.onsozAcik && this.izin === p[0]) { if (birak) this.yerlestir(this.taslar.get(a), a); this.onsoz = a + b; this.secili = null; this.boya(); return true; }
    return false;
  }
  /** Sıra gelince saklanan ön hamleyi oyna */
  onsozOyna() { const o = this.onsoz; if (!o) return false; this.onsoz = null; this.boya(); const m = this.konum.uciOku(o); if (!m) return false; this.birakildi = false; this.onHamle?.(uci(m), m); return true; }

  terfiSor(a, b, renk) {
    this.kapat?.();
    const [x, y] = this.xy(b), ust = y === 0, kutu = document.createElement('div');
    kutu.className = 'terfi'; kutu.setAttribute('role', 'dialog'); kutu.setAttribute('aria-label', T('Piyon neye dönüşsün?', 'Promote to'));
    kutu.innerHTML = [...'QNRB'].map((t, i) => `<button type="button" data-t="${t.toLowerCase()}" aria-label="${tasAdi(t)}" style="left:${x * 12.5}%;top:${(ust ? i : 7 - i) * 12.5}%;--i:${i}">${tasSvg(renk + t)}</button>`).join('');
    this.ic.append(kutu);
    this.kapat = () => { kutu.remove(); this.kapat = null; const el = this.taslar.get(a); if (el) this.yerlestir(el, a); };
    kutu.addEventListener('click', e => { const t = e.target.closest('button')?.dataset.t; this.kapat?.(); if (t) { const m = this.konum.uciOku(a + b + t); if (m) { this.birakildi = false; this.onHamle?.(uci(m), m); } } });
    kutu.addEventListener('keydown', e => { if (e.key === 'Escape') this.kapat?.(); });
    kutu.querySelector('button').focus({ preventScroll: true });
  }
}

/** Oynamak için olmayan küçük tahta: tek parça HTML, dinleyici yok */
export function miniTahta(fen, { yon = 'w', son = '', tekBasina = false } = {}) {
  let k; try { k = new Konum(fen); } catch { k = new Konum(); }
  const yer = ad => { const x = ad.charCodeAt(0) - 97, y = ad.charCodeAt(1) - 49; return `left:${(yon === 'w' ? x : 7 - x) * 12.5}%;top:${(yon === 'w' ? 7 - y : y) * 12.5}%`; };
  const tas = tekBasina ? klasikTasSvg : tasSvg;
  return `<span class="mini-tahta${tekBasina ? ' mini-bagimsiz' : ''}" aria-hidden="true">${tekBasina ? '' : damaSvg}${son ? [son.slice(0, 2), son.slice(2, 4)].map(a => `<i style="${yer(a)}"></i>`).join('') : ''}${Object.entries(k.taslar()).map(([ad, c]) => `<b data-tas="${tasKodu(c)}" style="${yer(ad)}">${tas(tasKodu(c))}</b>`).join('')}</span>`;
}
export { alinan };
