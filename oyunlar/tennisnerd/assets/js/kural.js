// Puan kuralları: tenis (15, 30, 40, oyun, set, eşitlik oyunu) ve masa tenisi (11 sayı, iki fark). Topla ilgilenmez; "sayıyı kim aldı" söylenir.
export const BICIM = {
  tenis: { hizli: { tb: 7, setS: 1, oyunS: 0, ad: ['Hızlı', 'Quick'], ne: ['7 sayılık eşitlik oyunu', 'One tie-break to 7'] }, kisa: { oyunS: 3, setS: 1, altin: true, ad: ['Kısa', 'Short'], ne: ['3 oyun alan kazanır', 'First to 3 games'] }, set: { oyunS: 6, setS: 1, tb: 7, ad: ['Tek set', 'One set'], ne: ['6 oyunluk set', 'A set of 6 games'] }, uzun: { oyunS: 4, setS: 2, tb: 7, ad: ['Uzun', 'Long'], ne: ['4 oyunluk 2 set alan kazanır', 'Best of three sets to 4'] } },
  masa: { hizli: { sayi: 7, setS: 1, ad: ['Hızlı', 'Quick'], ne: ['7 sayı alan kazanır', 'First to 7 points'] }, kisa: { sayi: 11, setS: 1, ad: ['Tek set', 'One set'], ne: ['11 sayılık tek set', 'One set to 11'] }, set: { sayi: 11, setS: 2, ad: ['Üç set', 'Best of 3'], ne: ['2 set alan kazanır', 'First to 2 sets'] }, uzun: { sayi: 11, setS: 3, ad: ['Beş set', 'Best of 5'], ne: ['3 set alan kazanır', 'First to 3 sets'] } },
};
const AD = ['0', '15', '30', '40'];
export class Skor {
  constructor(oyun, bicim, ilk = 0) { this.oyun = oyun; this.bicim = bicim; this.k = BICIM[oyun][bicim]; this.p = [0, 0]; this.o = [0, 0]; this.s = [0, 0]; this.gecmis = []; this.ilk = ilk; this.oyunNo = 0; this.kazanan = -1; }
  get tb() { return this.oyun === 'tenis' && !!this.k.tb && (this.k.oyunS === 0 || (this.o[0] === this.k.oyunS && this.o[1] === this.k.oyunS)); }
  get n() { return this.p[0] + this.p[1]; }
  /** Servis kimde */
  get servis() { const n = this.n; if (this.oyun === 'masa') { const s = this.k.sayi - 1, b = this.p[0] >= s && this.p[1] >= s; return (this.ilk + this.gecmis.length + (b ? n : Math.floor(n / 2))) % 2; } if (this.tb) return (this.ilk + this.oyunNo + Math.floor((n + 1) / 2)) % 2; return (this.ilk + this.oyunNo) % 2; }
  /** Teniste servis hangi yandan atılır: 1 sağdan, -1 soldan (atana göre) */
  get yan() { return this.n % 2 ? -1 : 1; }
  /** Bu sayıyı i alırsa ne biter? 'oyun' | 'set' | 'mac' | '' */
  onemi(i) { const y = this.kopya(), l = y.puan(i); return l.includes('mac') ? 'mac' : l.includes('set') ? 'set' : l.includes('oyun') ? 'oyun' : ''; }
  kopya() { const y = new Skor(this.oyun, this.bicim, this.ilk); y.al(this.ver()); return y; }
  ver() { return { p: [...this.p], o: [...this.o], s: [...this.s], g: this.gecmis.map(q => [...q]), n: this.oyunNo, k: this.kazanan }; }
  al(d) { this.p = [...d.p]; this.o = [...d.o]; this.s = [...d.s]; this.gecmis = d.g.map(q => [...q]); this.oyunNo = d.n; this.kazanan = d.k; return this; }
  /** Sayıyı i alır. Dönen: ['puan', 'oyun'?, 'set'?, 'mac'?] */
  puan(i) {
    if (this.kazanan >= 0) return []; const j = 1 - i, l = ['puan']; this.p[i]++; const a = this.p[i], b = this.p[j];
    if (this.oyun === 'masa') { if (a >= this.k.sayi && a - b >= 2) this.setBitti(i, [...this.p], l); return l; }
    if (this.tb) { if (a >= this.k.tb && a - b >= 2) { if (this.k.oyunS === 0) this.setBitti(i, [...this.p], l); else { this.o[i]++; l.push('oyun'); this.setBitti(i, [...this.o], l); } } return l; }
    const altin = this.k.altin && b === 3 && a === 4; if (a >= 4 && (a - b >= 2 || altin)) { this.p = [0, 0]; this.o[i]++; this.oyunNo++; l.push('oyun'); const x = this.o[i], y = this.o[j]; if (x >= this.k.oyunS && (this.k.altin || x - y >= 2)) this.setBitti(i, [...this.o], l); } return l;
  }
  setBitti(i, skor, l) { this.gecmis.push(skor); this.s[i]++; if (this.oyun === 'tenis' && this.tb) this.oyunNo++; this.p = [0, 0]; this.o = [0, 0]; l.push('set'); if (this.s[i] >= this.k.setS) { this.kazanan = i; l.push('mac'); } }
  /** Tabelada görünen sayı */
  yaz(i) { if (this.oyun === 'masa' || this.tb) return String(this.p[i]); const a = this.p[i], b = this.p[1 - i]; if (a >= 3 && b >= 3) return this.k.altin ? '40' : a > b ? 'Av' : '40'; return AD[Math.min(3, a)]; }
  /** Hakemin söyleyeceği, hakem-ses.js'teki sözlerle; servis atanın sayısı önce gelir. i5 "beş,", s3 "üç.", e5 "beş eşit." Yirmiden sonrası kayıtta yok, hakem susar */
  sozler() {
    const s = this.servis, a = this.p[s], b = this.p[1 - s]; if (this.oyun === 'masa' || this.tb) return a > 20 || b > 20 || !(a + b) ? [] : a === b ? [`e${a}`] : [`i${a}`, `s${b}`];
    if (a >= 3 && b >= 3) return [a === b ? (this.k.altin ? 'altin' : 'berabere') : a > b ? 'avS' : 'avK']; return a + b ? [`${AD[a]}-${AD[b]}`] : [];
  }
}
