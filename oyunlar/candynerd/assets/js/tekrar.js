// Bir oyunun hamle kaydını motorla yeniden oynatır. İstemci kaydı tutar, hn-dogrula aynı dosyayla puanı kendisi hesaplar.
// Kayıt: [a, b] hamle (a === b: özel taşa dokunma) · ['k', c] kaşık · ['m', a, b] maşa · ['c'] çırpıcı · ['i'] 5 hamlelik ikram
import { Motor } from './motor.js?v=19';
import { BOLUMLER } from './bolumler.js?v=19';

export const SURUM = 1;
// Telaş'ta 90 saniyede (bonuslarla biraz fazlasında) yapılabilecek hamlenin çok üstü; bölümde hamle zaten sınırlıdır.
export const HAMLE_SINIRI = 1000;
// Sunucu oyuncunun elinde kaç alet olduğunu bilmez: bir geçişte en çok bu kadarını kabul eder.
export const ALET_SINIRI = 30;
export const tohumMu = n => Number.isInteger(n) && n >= 0 && n <= 0xffffffff;
export const telasTepsisi = () => ({ w: 8, h: 8, harita: Array(8).fill('._'.repeat(8)), renk: 5, hamle: 999, hedef: {}, puanli: true, ad: ['Telaş', 'Rush'] });
export const yildizSay = (b, puan) => { const [iki, uc] = b.yildiz || [15000, 30000]; return puan >= uc ? 3 : puan >= iki ? 2 : 1; };

/** Hamle bitince bir kez: 5 hamle daha. Canlandırılacak olayları döndürür. */
export function ikramVer(m) {
  m.durum = null; m.hamle = 5; m.olay = [];
  if (!m.hamleVar()) m.karistir();
  return m.olay;
}

const ALET = { k: ['kasik', 2], m: ['masa', 3], c: ['cirpici', 1] };

/** mod 'bolum' (no: 1..200) ya da 'telas'. Kurala uymayan ya da bitmemiş kayıtta null. */
export function yenidenOyna(mod, no, tohum, hamleler, sonZaman = Infinity) {
  const bolum = mod === 'bolum';
  if (!bolum && mod !== 'telas') return null;
  const b = bolum ? (Number.isInteger(no) ? BOLUMLER[no - 1] : null) : telasTepsisi();
  if (!b || !tohumMu(tohum) || !Array.isArray(hamleler) || !hamleler.length || hamleler.length > HAMLE_SINIRI) return null;
  const m = new Motor(b, tohum), kare = c => Number.isInteger(c) && c >= 0 && c < m.n;
  let kombo = 1, ikram = false, alet = 0;
  for (const h of hamleler) {
    if (performance.now() >= sonZaman || !Array.isArray(h)) return null;
    let olay = null;
    if (typeof h[0] === 'number') {
      if (h.length !== 2 || !kare(h[0]) || !kare(h[1])) return null;
      olay = m.oyna(h[0], h[1], { serbest: !bolum });
    } else if (h[0] === 'i') {
      if (!bolum || ikram || h.length !== 1 || m.durum !== 'kaybetti') return null;
      ikram = true; olay = ikramVer(m);
    } else {
      const a = Object.hasOwn(ALET, h[0]) ? ALET[h[0]] : null;
      // Aletler 8. bölümde açılır.
      if (!a || !bolum || no < 8 || h.length !== a[1] || !h.slice(1).every(kare) || ++alet > ALET_SINIRI) return null;
      olay = m.arac(a[0], h[1] ?? 0, h[2] ?? 0);
    }
    if (!olay) return null;
    for (const o of olay) if (o.tur === 'patla') kombo = Math.max(kombo, o.zincir);
  }
  const hamle = bolum ? b.hamle + (ikram ? 5 : 0) - m.hamle : hamleler.length;
  if (bolum) { if (m.durum !== 'kazandi') return null; } else m.hamle = 0; // süreli oyunda artan hamle yok
  m.solen();
  return { puan: m.puan, yildiz: bolum ? yildizSay(b, m.puan) : 0, hamle, kombo };
}
