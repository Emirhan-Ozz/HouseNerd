// Oyun ekranı: tahta, iki oyuncunun şeridi, saatler, hamle listesi. Bilgisayara karşı, aynı ekranda ve canlı oyun bunu paylaşır.
import { Konum, uci } from './satranc.js?v=36';
import { Tahta } from './tahta.js?v=36';
import { acilisAdi } from './acilislar.js?v=36';
import { arsivle, eskiGecmisiAktar, sahipKim, sonucYazi as bitisYazisi } from './gecmis.js?v=36';
import { D, oyunEkle, sakla, kapanista } from './kayit.js?v=36';
import { T, figur, oku } from './dil.js?v=36';
import { $, $$, esc, simge, nerdy, saatYaz } from './parca.js?v=36';
import { hamleSesi, cal, titre } from './ses.js?v=36';
import { tasSvg } from './taslar.js?v=36';

const DEG = { P: 1, N: 3, B: 3, R: 5, Q: 9 }, harf = i => (i ? 'b' : 'w');
/** Bitiş yazısı: [başlık, neden] */
export const sonucYazi = (s, renk) => bitisYazisi(s, renk, T);
export const sonucKisa = s => (!s ? '*' : s.kazanan === null ? '½-½' : s.kazanan === 0 ? '1-0' : '0-1');

/** Yalnızca tahta: menü ve panel gizlenir */
export const odak = (ac = !document.documentElement.classList.contains('odak')) => { document.documentElement.classList.toggle('odak', ac); };

export class Ekran {
  /**
   * @param {HTMLElement} ana
   * @param {object} o  oyun kaydı; hamleler, süreler ve sonuç buna yazılır
   * @param {{ kisi: {w: object, b: object}, yon?: 'w'|'b', onHamle: Function, onSure: Function, yan?: string, eylem?: string, kayit?: boolean }} s
   */
  constructor(ana, o, s) {
    Object.assign(this, { ana, o, s, kisi: s.kisi, k: new Konum(o.bas), fenler: [o.bas], sanlar: [], isler: null, t0: 0, acilis: '' });
    this.sahip = sahipKim();
    if (s.kayit !== false) void eskiGecmisiAktar(this.sahip);
    this.ilkSiyah = this.k.sira === 1; this.ilkNo = this.k.tam;
    ana.innerHTML = `<div class="oyun">
      <div class="orta"><div class="serit-yer ust"></div><div class="tahta-yer"></div><div class="serit-yer alt-yer"></div></div>
      <section class="panel card" aria-label="${T('Oyun', 'Game')}"><div class="yan">${s.yan || ''}</div><p class="acilis" title="${T('Açılış', 'Opening')}"></p><div class="hamleler" tabindex="0" aria-label="${T('Hamleler', 'Moves')}"></div>
        <div class="gezin">${[['ilk', 'ilk', 'İlk konum', 'First position'], ['once', 'once', 'Önceki hamle', 'Previous move'], ['sonraki', 'sonraki', 'Sonraki hamle', 'Next move'], ['son', 'son', 'Son konum', 'Last position'], ['cevir', 'cevir', 'Tahtayı çevir (F)', 'Flip the board (F)'], ['odak', 'expand', 'Yalnızca tahta (Z)', 'Board only (Z)']].map(([g, i, tr, en]) => `<button type="button" class="icon-btn" data-gezin="${g}" title="${T(tr, en)}" aria-label="${T(tr, en)}">${simge(i, 22)}</button>`).join('')}</div>
        <div class="eylem">${s.eylem || ''}</div></section></div>`;
    this.tahta = new Tahta($('.tahta-yer', ana), { yon: s.yon || 'w', onHamle: (u, m) => (D.ayar.onay ? this.onayla(u) : s.onHamle(u, m)), onsoz: s.onsoz !== false });
    this.serit = {};
    for (const r of 'wb') { const el = document.createElement('div'), p = this.kisi[r]; el.className = 'serit'; el.innerHTML = `<span class="yuz"></span><span class="kisi"><b></b><small></small><span class="alinan"></span></span><span class="dusunuyor" aria-hidden="true"><i></i><i></i><i></i></span>${o.kalan ? `<span class="saat" role="timer"></span>` : ''}`; this.serit[r] = el; this.kisiYaz(r, p); }
    this.seritKoy();
    const l = o.hamleler; o.hamleler = []; for (const u of l) { const m = this.k.uciOku(u); if (!m) break; this.isle(m, u); }
    this.bakilan = this.fenler.length - 1;
    this.tahta.kur(this.k, { son: l.at(-1), animasyon: false });
    this.listele(); this.malzeme(); this.saatYaz();
    ana.addEventListener('click', this.tikla = e => { const g = e.target.closest('[data-gezin]')?.dataset.gezin, p = e.target.closest('[data-h]')?.dataset.h; if (p !== undefined) this.goster(+p); else if (g === 'cevir') this.cevir(); else if (g === 'odak') odak(); else if (g) this.goster({ ilk: 0, once: this.bakilan - 1, sonraki: this.bakilan + 1, son: this.fenler.length - 1 }[g]); });
    document.addEventListener('keydown', this.tus = e => {
      if (e.target.closest?.('input, textarea, select, dialog') || e.ctrlKey || e.metaKey || e.altKey) return;
      const h = { ArrowLeft: this.bakilan - 1, ArrowRight: this.bakilan + 1, ArrowUp: 0, ArrowDown: this.fenler.length - 1, Home: 0, End: this.fenler.length - 1 }[e.key];
      if (h !== undefined) { e.preventDefault(); this.goster(h); } else if (e.key === 'f' || e.key === 'F') this.cevir(); else if (e.key === 'z' || e.key === 'Z' || (e.key === 'Escape' && document.documentElement.classList.contains('odak'))) odak();
    });
    this.sayac = setInterval(() => this.tik(), 100);
    // Sayfa yenilenir ya da kapanırsa sil() çağrılmaz: işleyen süre o anda kayda yazılır, yoksa yenilemek süreyi geri verir.
    this.sabitle = () => this.saatSabitle();
    this.birakKapanis = kapanista(this.sabitle); document.addEventListener('visibilitychange', this.sabitle);
  }
  sil() { odak(false); this.birakKapanis(); document.removeEventListener('visibilitychange', this.sabitle); clearInterval(this.sayac);document.removeEventListener('keydown', this.tus); this.ana.removeEventListener('click', this.tikla); this.dondur(); this.tahta.sil(); }

  /** "Hamleyi onayla" ayarı: oynanmadan önce ok çizilir, ✓ ile oynanır */
  onayla(u) {
    const t = this.tahta, say = this.sanlar.length; t.geriKoy(); t.oklar([{ a: u.slice(0, 2), b: u.slice(2, 4), renk: 'iyi' }]); $('.onay', this.ana)?.remove();
    const k = document.createElement('div'); k.className = 'onay'; k.innerHTML = `<button type="button" class="btn primary">${T('Oyna', 'Play')}</button><button type="button" class="btn">${T('Vazgeç', 'Cancel')}</button>`;
    k.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; k.remove(); t.oklar([]); if (b.classList.contains('primary') && this.sanlar.length === say) this.s.onHamle(u); });
    $('.orta', this.ana).append(k); k.firstChild.focus({ preventScroll: true });
  }
  kisiYaz(r, p) { this.kisi[r] = p; const el = this.serit[r]; $('b', el).textContent = p.ad; $('small', el).textContent = p.alt || ''; const y = $('.yuz', el); if (y.dataset.k !== (p.tema || '-')) { y.dataset.k = p.tema || '-'; y.innerHTML = nerdy('idle', '', p.tema || ''); if (el.isConnected) WN.nerdy(y.firstChild, 'idle'); } }
  seritKoy() { const y = this.tahta.yon; $('.ust', this.ana).append(this.serit[y === 'w' ? 'b' : 'w']); $('.alt-yer', this.ana).append(this.serit[y]); }
  cevir(yon) { this.tahta.cevir(yon); this.seritKoy(); }

  isle(m, u) { const san = this.k.san(m); this.k.yap(m); this.sanlar.push(san); this.o.hamleler.push(u); this.fenler.push(this.k.fen()); const a = acilisAdi(this.fenler.at(-1)); if (a) this.acilis = a; return san; }
  /** Hamleyi oyna; kural dışıysa false. kalan: canlı oyunda karşı tarafın bildirdiği süre */
  oyna(u, { rakip = false, kalan = null } = {}) {
    const o = this.o, m = this.k.uciOku(u); if (!m || o.sonuc) return false;
    const r = this.k.sira, basladi = this.sanlar.length >= 2;
    if (o.kalan) { if (this.isler === r) o.kalan[r] = this.kalan(r); if (kalan !== null) o.kalan[r] = kalan; else if (basladi) o.kalan[r] += o.ek; }
    const san = this.isle(m, uci(m)); o.saatler.push(o.kalan ? o.kalan[r] : 0); o.fen = this.k.fen(); this.isler = null;
    hamleSesi(san, rakip); if (/[x+#]/.test(san)) titre(san.includes('x') ? 18 : 35);
    if (this.bakilan >= this.fenler.length - 2) { this.bakilan = this.fenler.length - 1; this.tahta.kur(this.k, { son: uci(m), birak: !rakip && this.tahta.birakildi }); } // geçmişe bakıyorsa yeri değişmesin
    $('.onay', this.ana)?.remove(); this.tahta.birakildi = false; this.tahta.oklar([]); this.tahta.isaretle([]);
    this.tahta.sesli?.((r ? T('Siyah: ', 'Black: ') : T('Beyaz: ', 'White: ')) + oku(san));
    this.listele(); this.malzeme(); this.saatBaslat(); this.sakla();
    return san;
  }
  gerial(n) {
    const o = this.o; n = Math.min(n, this.sanlar.length);
    for (let i = 0; i < n; i++) { this.k.geri(); this.sanlar.pop(); this.fenler.pop(); o.hamleler.pop(); o.saatler.pop(); }
    if (o.kalan) { const ilk = (o.sure.split('+')[0]) * 60000, bas = this.ilkSiyah ? 1 : 0; for (const r of [0, 1]) { let j = o.saatler.length - 1; while (j >= 0 && (j + bas) % 2 !== r) j--; o.kalan[r] = j >= 0 ? o.saatler[j] : ilk; } }
    this.acilis = ''; this.fenler.forEach(f => { const a = acilisAdi(f); if (a) this.acilis = a; });
    o.fen = this.k.fen(); this.bakilan = this.fenler.length - 1; this.tahta.onsoz = null; this.tahta.oklar([]); this.tahta.isaretle([]); this.tahta.kur(this.k, { son: o.hamleler.at(-1) }); cal('hamle');
    this.listele(); this.malzeme(); this.saatBaslat(); this.sakla();
  }
  izinVer(i) { if (!i) this.tahta.kapat?.(); this.izin = i;this.tahta.izin = this.bakilan === this.fenler.length - 1 ? i : null; }
  goster(p) {
    p = Math.max(0, Math.min(this.fenler.length - 1, p)); if (p === this.bakilan) return;
    const yakin = Math.abs(p - this.bakilan) === 1; this.bakilan = p; const son = this.o.hamleler[p - 1];
    this.tahta.oklar([]); this.tahta.isaretle([]); this.tahta.onsoz = null;
    this.tahta.kur(this.fenler[p], { son, animasyon: yakin || p === this.fenler.length - 1 }); if (yakin && p) hamleSesi(this.sanlar[p - 1]);
    this.tahta.izin = p === this.fenler.length - 1 ? this.izin : null; this.isaretleHamle(); this.malzeme();
  }
  listele() {
    const y = $('.hamleler', this.ana), o = []; let no = this.ilkNo, i = 0;
    const dugme = j => `<button type="button" data-h="${j + 1}">${figur(esc(this.sanlar[j]))}</button>`;
    if (this.ilkSiyah && this.sanlar.length) { o.push(`<span class="no">${no++}</span><span class="bos">…</span>${dugme(0)}`); i = 1; }
    for (; i < this.sanlar.length; i += 2) o.push(`<span class="no">${no++}</span>${dugme(i)}${i + 1 < this.sanlar.length ? dugme(i + 1) : '<span></span>'}`);
    y.innerHTML = o.join('') + (this.o.sonuc ? `<p class="son-satir"><b>${sonucKisa(this.o.sonuc)}</b> ${sonucYazi(this.o.sonuc, null)[1]}</p>` : o.length ? '' : '');
    $('.acilis', this.ana).textContent = this.acilis ? T(...this.acilis) : '';
    this.isaretleHamle();
  }
  isaretleHamle() {
    const y = $('.hamleler', this.ana); $$('button.simdi', y).forEach(b => b.classList.remove('simdi'));
    const b = $(`[data-h="${this.bakilan}"]`, y); if (b) { b.classList.add('simdi'); const t = b.offsetTop - y.clientHeight / 2; y.scrollTo({ top: t, left: b.offsetLeft - y.clientWidth / 2 }); }
    const son = this.fenler.length - 1; $$('[data-gezin]', this.ana).forEach(g => { g.disabled = { ilk: this.bakilan === 0, once: this.bakilan === 0, sonraki: this.bakilan === son, son: this.bakilan === son }[g.dataset.gezin] || false; });
    this.ana.firstChild.classList.toggle('gecmis', this.bakilan !== son);
  }
  /** Alınan taşlar ve fark */
  malzeme() {
    const say = f => { const s = {}; for (const c of f.split(' ')[0]) if (/[a-z]/i.test(c)) s[c] = (s[c] || 0) + 1; return s; }, a = say(this.fenler[this.bakilan]);
    let fark = 0; for (const t in DEG) fark += DEG[t] * ((a[t] || 0) - (a[t.toLowerCase()] || 0));
    for (const r of 'wb') {
      const o = []; for (const t of 'PNBRQ') { const kendi = a[r === 'w' ? t : t.toLowerCase()] || 0, oteki = a[r === 'w' ? t.toLowerCase() : t] || 0, n = kendi - oteki; if (n > 0) o.push(`<span class="grup">${tasSvg((r === 'w' ? 'b' : 'w') + t, 'klasik').repeat(n)}</span>`); }
      const f = r === 'w' ? fark : -fark; $('.alinan', this.serit[r]).innerHTML = o.join('') + (f > 0 ? `<b>+${f}</b>` : '');
    }
  }

  /* ---------- saat ---------- */

  kalan(r) { return Math.max(0, this.o.kalan[r] - (this.isler === r ? Date.now() - this.t0 : 0)); }
  saatBaslat(gecen = 0) { const o = this.o; this.isler = o.kalan && !o.sonuc && this.sanlar.length >= 2 ? this.k.sira : null; this.t0 = Date.now() - gecen; this.saatYaz(); }
  /** Saat işlemeyi sürdürür; yalnızca o ana kadar harcanan süre kayda geçer. Canlı oyunun saati odanın kaydındadır. */
  saatSabitle() {
    if (this.isler === null || this.s.kayit === false || this.o.tur === 'canli') return;
    this.o.kalan[this.isler] = this.kalan(this.isler); this.t0 = Date.now(); this.sakla();
  }
  /** Sayfadan ayrılırken:çalışan saati durdur, kalan süreyi kaydet */
  dondur() { if (this.isler !== null && this.s.kayit !== false) { this.o.kalan[this.isler] = this.kalan(this.isler); this.isler = null; this.sakla(); } }
  tik() { if (this.isler === null) return; this.saatYaz(); const r = this.isler; if (this.kalan(r) <= 0) { this.s.onSure?.(r); } }
  saatYaz() {
    for (const r of [0, 1]) {
      const el = this.serit[harf(r)], sirada = !this.o.sonuc && this.k.sira === r; el.classList.toggle('sirada', sirada);
      if (!this.o.kalan) continue; const k = this.kalan(r), s = $('.saat', el), y = saatYaz(k); if (s.textContent !== y) s.textContent = y;
      const az = k < Math.min(20000, this.o.sure.split('+')[0] * 6000 + 2000); s.classList.toggle('az', az && !this.o.sonuc);
      if (this.isler === r && k < 10000 && this.s.benMi?.(harf(r)) !== false) { const sn = Math.ceil(k / 1000); if (sn !== this.sonTik) { this.sonTik = sn; if (sn > 0) cal('tik'); } }
    }
  }
  /** Süresi biten r kaybeder; karşıda mat edecek taş yoksa berabere */
  sureSonucu(r) { const oteki = r ? /[PNBRQ]/ : /[pnbrq]/; return { tur: 'sure', kazanan: oteki.test(this.k.fen().split(' ')[0]) ? 1 - r : null }; }

  bitir(sonuc, { sessiz = false } = {}) {
    const o = this.o; if (o.kalan && this.isler !== null) o.kalan[this.isler] = this.kalan(this.isler);
    this.isler = null; o.sonuc = sonuc; o.fen = this.k.fen(); o.ac = this.acilis || null; o.bitis ||= Date.now();
    if (this.s.kayit !== false) {
      void arsivle({ ...o, rakip: this.s.rakip }, this.sahip, this.s.bildirim?.(o), this.s.bilet?.());
    }
    this.izinVer(null); this.tahta.onsoz = null; this.tahta.boya(); this.saatYaz(); this.listele(); this.sakla();
    if (sonuc.tur === 'mat' && !sessiz) { setTimeout(() => { this.tahta.devir(harf(1 - sonuc.kazanan)); this.tahta.salla(); }, 260); }
    this.ana.firstChild.classList.add('bitti');
  }
  dusun(r, evet) { this.serit[r].classList.toggle('dusunen', evet); }
  sakla() { if (this.s.kayit !== false) oyunEkle(this.o); else sakla(); }
}
