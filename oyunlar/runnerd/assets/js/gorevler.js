// Görevler: üçerli takımlar. Üçü bitince puan çarpanı kalıcı olarak bir artar, sıradaki takım gelir.
import { D, sakla, carpan, AZAMI } from './kayit.js?v=13'; import { T } from './dil.js?v=13'; import { sayi } from './parca.js?v=13'; import { SEMT_BOY } from './mekan.js?v=13'; import { gucAdi } from './guc.js?v=13'; import { rng } from './parkur.js?v=13';
const topla = o => Object.values(o).reduce((a, b) => a + b, 0);
/** tip → [koşudan ölçülen değer, türkçe metin, ingilizce metin, simge] ; metinler (yazıyla sayı, tek koşuda mı, sayı) alır */
const TIP = {
  simit: [k => k.simit, n => `${n} simit topla`, n => `collect ${n} simit`, 'simit'], metre: [k => Math.floor(k.s), n => `${n} metre koş`, n => `run ${n} m`, 'ayak'], puan: [k => Math.floor(k.puan), n => `${n} puan yap`, n => `score ${n}`, 'trophy'],
  zipla: [k => k.ist.zipla, n => `${n} kere zıpla`, n => `jump ${n} times`, 'yukari'], kay: [k => k.ist.kay, n => `${n} kere kay`, n => `slide ${n} times`, 'asagi'], serit: [k => k.ist.serit, n => `${n} kere şerit değiştir`, n => `change lanes ${n} times`, 'sag'],
  kilpayi: [k => k.ist.kilpayi, n => `${n} kere kıl payı kaç`, n => `make ${n} close calls`, 'ates'], cati: [k => Math.floor(k.ist.cati), n => `araçların tepesinde ${n} metre koş`, n => `run ${n} m on top of vehicles`, 'yildirim'], guc: [k => topla(k.ist.guc), n => `${n} güç topla`, n => `pick up ${n} power-ups`, 'spark'],
  simitsiz: [k => Math.floor(k.ist.simitsiz), n => `hiç simit almadan ${n} metre koş`, n => `run ${n} m without touching a simit`, 'close'], temiz: [k => Math.floor(k.ist.temiz), n => `hiç sendelemeden ${n} metre koş`, n => `run ${n} m without a stumble`, 'tik'],
  harf: [k => k.ist.harf, n => `${n} NERDY harfi topla`, n => `collect ${n} NERDY letters`, 'book'], kelime: [k => k.kelime || 0, n => n === '1' ? 'NERDY kelimesini tamamla' : `NERDY kelimesini ${n} kere tamamla`, n => n === '1' ? 'complete the word NERDY' : `complete the word NERDY ${n} times`, 'book'],
  ucus: [k => Math.floor(k.ist.ucus), n => `martıyla ${n} metre uç`, n => `fly ${n} m with the seagull`, 'ucus'], kirdi: [k => k.ist.kirdi, n => n === '1' ? 'baretle bir çarpmayı atlat' : `baretle ${n} çarpmayı atlat`, n => n === '1' ? 'survive a crash with the hard hat' : `survive ${n} crashes with the hard hat`, 'baret'],
  gunluk: [k => k.gunluk ? 1 : 0, n => n === '1' ? 'Günün Koşusu’na çık' : `${n} kere Günün Koşusu’na çık`, n => n === '1' ? 'do a Daily Run' : `do ${n} Daily Runs`, 'calendar'],
  semt: [k => k.ilk ? 0 : Math.floor(k.s / SEMT_BOY), (n, t, x) => ['', 'Cadde’ye ulaş', 'Sahil’e ulaş', 'Gece Çarşısı’na ulaş', 'bütün semtleri geçip Mahalle’ye dön'][x], (n, t, x) => ['', 'reach the Avenue', 'reach the Seafront', 'reach the Night Bazaar', 'pass every district and get back to the Neighbourhood'][x], 'flag'],
  ...Object.fromEntries(['miknatis', 'zipzip', 'cift', 'baret', 'marti'].map(g => [g, [k => k.ist.guc[g] || 0, n => `${n} kere ${gucAdi(g)} al`, n => `pick up ${n} × ${gucAdi(g)}`, g]])),
};
/** [tip, sayı, tek koşuda mı] */
const TAKIM = [
  [['simit', 60], ['zipla', 15], ['metre', 400, 1]], [['kay', 15], ['guc', 3], ['simit', 80, 1]], [['semt', 1, 1], ['kilpayi', 3], ['serit', 80]], [['miknatis', 2], ['cati', 120], ['puan', 3000, 1]], [['harf', 4], ['metre', 3000], ['temiz', 700, 1]], [['gunluk', 1], ['simit', 600], ['zipzip', 2]], [['semt', 2, 1], ['ucus', 250], ['kilpayi', 10]],
  [['simitsiz', 200, 1], ['kay', 60], ['cift', 3]], [['kelime', 1], ['cati', 200, 1], ['puan', 12000, 1]], [['kirdi', 1], ['simit', 350, 1], ['gunluk', 2]], [['semt', 3, 1], ['zipla', 150], ['guc', 6, 1]], [['temiz', 1500, 1], ['kilpayi', 5, 1], ['metre', 15000]], [['semt', 4, 1], ['ucus', 800], ['puan', 40000, 1]],
];
/** Yazılı takımlar bitince sıradakiler tohumdan üretilir: aynı takım herkeste aynıdır */
const URET = [['simit', 500, 250], ['metre', 6000, 2500], ['zipla', 80, 25], ['kay', 70, 20], ['kilpayi', 12, 4], ['cati', 500, 150], ['guc', 12, 3], ['harf', 6, 1], ['ucus', 500, 120], ['gunluk', 2, .2], ['simit', 250, 25, 1], ['metre', 1500, 120, 1], ['temiz', 1000, 90, 1], ['cati', 250, 25, 1], ['kilpayi', 4, .5, 1], ['miknatis', 3, .5], ['cift', 3, .5], ['baret', 3, .5], ['marti', 2, .4]];
export function takim(no = D.gorev.set) { if (no < TAKIM.length) return TAKIM[no].map(([t, n, tek]) => ({ t, n, tek: !!tek })); const r = rng(no * 7919), l = URET.slice(), o = []; while (o.length < 3) { const [t, a, b, tek] = l.splice(Math.floor(r() * l.length), 1)[0]; if (o.some(q => q.t === t)) continue; const n = a + b * (no - TAKIM.length); o.push({ t, n: n > 400 ? Math.round(n / 50) * 50 : n > 60 ? Math.round(n / 5) * 5 : Math.round(n), tek: !!tek }); } return o; }
const buyut = s => s.charAt(0).toLocaleUpperCase(document.documentElement.lang === 'en' ? 'en' : 'tr') + s.slice(1);
export const gorevYazi = g => { const m = T(TIP[g.t][1], TIP[g.t][2])(sayi(g.n), g.tek, g.n); return buyut(g.tek && g.t !== 'semt' ? T('tek koşuda ', '') + m + T('', ' in one run') : m); };
export const gorevSimge = g => TIP[g.t][3], olc = (g, k) => TIP[g.t][0](k), tipVar = t => t in TIP;
/** Koşu sürerken ya da biterken i. görevin ulaştığı sayı */
export const ilerleme = (g, i, k) => { const e = D.gorev.il[i] || 0; if (D.gorev.ok[i]) return g.n; if (!k) return Math.min(g.n, e); const v = olc(g, k); return Math.min(g.n, g.tek ? Math.max(e, v) : e + v); };
/** Koşu sürerken yeni biten görevler; her biri bir kez söylenir */
export function canliBak(k) { const l = []; k.soylenen ||= new Set(); takim().forEach((g, i) => { if (!D.gorev.ok[i] && !k.soylenen.has(i) && ilerleme(g, i, k) >= g.n) { k.soylenen.add(i); l.push(g); } }); return l; }
/** Koşu bitince ilerlemeyi yazar. Döner: { l: [{ g, once, simdi, bitti }], terfi } */
export function gorevYaz(k) { const t = takim(), l = t.map((g, i) => { const once = ilerleme(g, i), simdi = ilerleme(g, i, k), eskiden = !!D.gorev.ok[i]; D.gorev.il[i] = simdi; if (simdi >= g.n) D.gorev.ok[i] = 1; return { g, once, simdi, bitti: !eskiden && simdi >= g.n, eskiden }; }); return { l, terfi: terfiBak() }; }
function terfiBak() { if (!D.gorev.ok.every(Boolean)) return 0; D.gorev = { set: D.gorev.set + 1, il: [0, 0, 0], ok: [0, 0, 0] }; D.simit += ODUL; sakla(); return carpan(); }
export const ODUL = 100, atlaFiyat = () => Math.min(1500, 150 + D.gorev.set * 50), sonda = () => carpan() >= AZAMI;
/** Simit ödeyip bir görevi geçer; üçü tamamlandıysa yeni çarpanı döner */
export function atla(i) { if (D.gorev.ok[i] || D.simit < atlaFiyat()) return -1; D.simit -= atlaFiyat(); D.gorev.ok[i] = 1; D.gorev.il[i] = takim()[i].n; sakla(); return terfiBak(); }
