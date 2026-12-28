// Dolabın aynası: dönen canlı karakter ve parça resimleri. Masanın çizerini kullanır; ayrı bir 3D tuval açılmaz.
import { Nerdy3B } from './nerdy3b.js?v=21';
import { gorunum } from './karakter.js?v=21';
const YER = [0, 1.36], { sin, cos } = Math;
/** Bölümün en iyi göründüğü yer: bakılan yükseklik, sığan boy, yandan açı, sağa kayma, duruş */
const KESIT = { hepsi: [-.12, 1.72, .28], renk: [.02, 1.08, .3], sapka: [.4, .92, .34], gozluk: [.19, .56, .16], yuz: [.14, .5, .14], boyun: [.0, .5, .12], yelek: [-.07, .58, .2], eldiven: [-.13, .36, .0, .4], ayak: [-.68, .5, .55], sirt: [-.02, 1.16, 2.75], sevinc: [.1, 1.62, .25] };
export function kesitKam(bolum, oran = 1, don = 0) { const [y, boy, a, kay = 0] = KESIT[bolum] || KESIT.hepsi, f = .42, u = boy / 2 / Math.tan(f / 2) / Math.min(1, oran), q = Math.PI + a + don, h = [YER[0] - kay, y, YER[1]]; return { g: [h[0] + sin(q) * u, y + u * .1, h[2] + cos(q) * u], h, f }; }
/** Ayakta bekleyen bir karakter; işi bitince sil() */
export function manken(cizer, secim) { const n = new Nerdy3B(cizer, gorunum(secim)); [n.x, n.z] = YER; n.yon = n.bakYon = Math.PI; n.kirp = 3; return n; }
/** Tek kare resim: tuval doldurulur, karakter silinir */
export function parcaResmi(cizer, tuval, secim, bolum) { const n = manken(cizer, secim), kam = kesitKam(bolum, tuval.width / tuval.height); n.bak = kam.g; if (bolum === 'sevinc') n.yap('sevin'); for (let i = 0; i < (bolum === 'sevinc' ? 22 : 8); i++) n.guncelle(.04, false, i > 4); const oldu = cizer.portre(tuval, { kam, ekler: n.ekler }); n.sil(); return oldu; }
