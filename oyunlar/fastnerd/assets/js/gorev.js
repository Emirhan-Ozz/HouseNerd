// Görevler: her an üç görev açıktır, bitenin yerine sıradaki gelir. Üç görev bir Nerd seviyesi, her seviye puan çarpanına +0,1 ekler.
import { D, sakla } from './kayit.js?v=15'; import { T } from './dil.js?v=15';
const s = n => n.toLocaleString(typeof document !== 'undefined' && document.documentElement.lang === 'en' ? 'en-GB' : 'tr-TR');
/** tek: tek sürüşte sayılır, değilse sürüşler toplanır · h: seviye seviye hedef · o: motordan okunan sayı */
export const GOREV = [
  { id: 'yol', ik: 'yol', tek: 1, h: [600, 1500, 2500, 4000, 6000, 9000], y: h => [`Tek sürüşte ${s(h)} metre git`, `Drive ${s(h)} m in one run`], o: m => m.metre },
  { id: 'yakin', ik: 'yakin', h: [8, 40, 100, 200, 350, 600], y: h => [`Toplam ${s(h)} yakın geçiş yap`, `Make ${s(h)} close passes in total`], o: m => m.ist.yakin },
  { id: 'para', ik: 'para', h: [60, 300, 800, 1600, 3000, 6000], y: h => [`Toplam ${s(h)} para topla`, `Collect ${s(h)} coins in total`], o: m => m.para },
  { id: 'nitro', ik: 'nitro', tek: 1, h: [1, 3, 5, 7, 9, 12], y: h => [`Tek sürüşte ${h} kez nitro bas`, `Fire nitro ${h === 1 ? 'once' : h + ' times'} in one run`], o: m => m.ist.nitro },
  { id: 'hiz', ik: 'hiz', tek: 1, h: [140, 190, 240, 290, 340, 400], y: h => [`Göstergede ${h} km/sa gör`, `Reach ${h} km/h`], o: m => m.ist.enHiz },
  { id: 'harf', ik: 'harf', h: [1, 2, 4, 7, 11, 16], y: h => [`${h} kez N, E, R, D harflerini tamamla`, `Complete the letters N, E, R, D ${h === 1 ? 'once' : h + ' times'}`], o: m => m.ist.nerd },
  { id: 'jilet', ik: 'jilet', tek: 1, h: [1, 3, 5, 8, 12, 16], y: h => [`Tek sürüşte ${h} kez kıl payı geç`, `Make ${h} razor-thin pass${h > 1 ? 'es' : ''} in one run`], o: m => m.ist.jilet },
  { id: 'rampa', ik: 'rampa', h: [2, 6, 14, 25, 40, 60], y: h => [`Toplam ${h} rampadan uç`, `Fly off ${h} ramps in total`], o: m => m.ist.rampa },
  { id: 'kombo', ik: 'kombo', tek: 1, h: [4, 7, 11, 15, 20, 26], y: h => [`${h} kombo yap`, `Reach a ${h} combo`], o: m => m.enKombo },
  { id: 'guc', ik: 'guc', h: [4, 15, 35, 70, 120, 200], y: h => [`Toplam ${h} güç topla`, `Pick up ${h} power-ups in total`], o: m => m.ist.guc },
  { id: 'elmas', ik: 'elmas', h: [2, 6, 15, 30, 50, 80], y: h => [`Toplam ${h} elmas topla`, `Collect ${h} gems in total`], o: m => m.ist.elmas },
  { id: 'arasi', ik: 'arasi', h: [2, 6, 15, 30, 50, 80], y: h => [`${h} kez iki aracın arasından geç`, `Thread between two cars ${h} times`], o: m => m.ist.arasi },
  { id: 'ezik', ik: 'dev', h: [3, 10, 25, 50, 90, 150], y: h => [`Dev lastikle ${h} araç ez`, `Flatten ${h} cars with monster wheels`], o: m => m.ist.ezik },
  { id: 'savrulan', ik: 'nitro', h: [3, 10, 25, 50, 90, 150], y: h => [`Nitroyla ${h} araç uçur`, `Launch ${h} cars with nitro`], o: m => m.ist.savrulan },
  { id: 'ters', ik: 'ters', tek: 1, h: [300, 800, 1500, 2500, 4000, 6000], y: h => [`Çift Yön’de karşı şeritte ${s(h)} metre git`, `Drive ${s(h)} m in the oncoming lanes in Two-Way`], o: m => m.ist.tersM },
  { id: 'polis', ik: 'siren', h: [1, 2, 4, 7, 11, 16], y: h => [`${h} kez polisi ek`, `Shake off the police ${h === 1 ? 'once' : h + ' times'}`], o: m => m.ist.polis },
  { id: 'yolver', ik: 'siren', h: [1, 3, 6, 10, 15, 22], y: h => [`${h} kez ambulansa yol ver`, `Let ${h === 1 ? 'an ambulance' : h + ' ambulances'} through`], o: m => m.ist.yolver },
  { id: 'puan', ik: 'puan', tek: 1, h: [4000, 9000, 18000, 32000, 55000, 90000], y: h => [`Tek sürüşte ${s(h)} puan yap`, `Score ${s(h)} in one run`], o: m => m.puan },
  { id: 'kapi', ik: 'sure', tek: 1, h: [3, 6, 9, 13, 18, 24], y: h => [`Süreye Karşı’da ${h} kapıdan geç`, `Pass ${h} gates in Time Attack`], o: m => m.ist.kapi },
  { id: 'temiz', ik: 'kalkan', tek: 1, h: [800, 1600, 2600, 4000, 6000, 9000], y: h => [`Hiçbir araca sürtmeden ${s(h)} metre git`, `Drive ${s(h)} m without touching a car`], o: m => m.ist.temizM },
];
const N = GOREV.length; export const tanim = n => { const g = GOREV[n % N], k = Math.floor(n / N), h = g.h[Math.min(k, 5)] * (k > 5 && !g.tek ? k - 4 : 1); return { ...g, n, hedef: h, yazi: T(...g.y(h)), odul: 80 + Math.min(k, 8) * 120 + (n % N) * 6 }; };
export const seviye = () => Math.floor(D.gorev.bit / 3), carpan = () => 1 + Math.min(30, seviye()) * .1;
const UNVAN = [['Stajyer Şoför', 'Trainee Driver'], ['Ehliyet Adayı', 'Learner'], ['Mahalle Pilotu', 'Local Pilot'], ['Sol Şerit Müdavimi', 'Fast Lane Regular'], ['Şehir Kurdu', 'City Fox'], ['Yol Kaptanı', 'Road Captain'], ['Asfalt Uzmanı', 'Asphalt Expert'], ['Direksiyon Doktoru', 'Doctor of Steering'], ['Trafik Profesörü', 'Traffic Professor'], ['Baş Nerd', 'Head Nerd']];
export const unvan = (v = seviye()) => T(...UNVAN[Math.min(UNVAN.length - 1, Math.floor(v / 2))]);
/** Şu anki sayı (tek sürüşlükse yalnız bu sürüş) */
export const deger = (k, m) => { const t = tanim(k.n); return t.tek ? (m ? t.o(m) : k.en || 0) : k.i + (m ? t.o(m) : 0); };
/** Sürüş sırasında bitenleri bulur: [{ k, t }] */
export const bitenler = m => D.gorev.l.filter(k => !k.ok && deger(k, m) >= tanim(k.n).hedef).map(k => { k.ok = 1; return { k, t: tanim(k.n) }; });
/** Sürüş bitince: ilerlemeyi yazar, bitenlerin yerine yenisini koyar. Biten görevleri döner */
export function kapat(m) { const g = D.gorev, l = [], once = seviye(); for (const k of g.l) { const t = tanim(k.n), v = deger(k, m); if (t.tek) k.en = Math.max(k.en || 0, Math.floor(v)); else k.i = Math.floor(v); if (v >= t.hedef) k.ok = 1; if (k.ok) l.push(t); } g.l = g.l.map(k => { if (!k.ok) return k; g.bit++; return { n: g.no++, i: 0 }; }); sakla(); return { biten: l, yeniSev: seviye() > once ? seviye() : 0 }; }
export const ATLA = 150; export function atla(i) { if (D.para < ATLA) return false; D.para -= ATLA; D.gorev.l[i] = { n: D.gorev.no++, i: 0 }; sakla(); return true; }
