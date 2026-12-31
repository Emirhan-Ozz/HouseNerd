// Menü sayfalarının arkasındaki canlı tahta: bilgisayar oyuncu bir piksel resmi yavaş yavaş kırar.
import { Oyun, Bot } from './motor.js?v=22'; import { BOLUMLER } from './bolumler.js?v=22'; import { oda, odaAc } from './oda.js?v=22'; import { muzik } from './ses.js?v=22'; import { balonYer, dunyaKur } from './uygulama.js?v=22';
export async function gosteri(dunya, { hiz = 1, kay = null } = {}) {
  const s = await odaAc(); let g, b, h = null, t = 1.4, bek = 0, id = dunya; s.kip = 'ana'; s.anaKay = kay; s.olaylar = {}; s.ipucu = null; s.duzen({ sol: 0, ust: 0, sag: 0, alt: 0 });
  const yeni = () => { const l = BOLUMLER.filter(q => q.d === id), q = l[Math.floor(Math.random() * l.length)]; g = new Oyun({ tohum: Math.random() * 1e9 | 0, mod: 'ana', zor: 0, b: { resim: q.resim, hedef: {} } }); b = new Bot(g, { en: 5, tohum: g.hamle + 3 }); h = null; t = 1.6; s.bagla(g); s.giris = 0; };
  const kur = d => { id = d; dunyaKur(d); s.tema(d); yeni(); }; kur(dunya);
  oda.kare = dt => { muzik(id, .22, .82, .34); t -= dt * hiz; if (h && t <= 0) { s.tut_ = null; const o = g.oyna(...h); h = null; bek = o ? s.olay(o, true) : 0; t = .55 + bek; } else if (!h && t <= 0) { h = g.bitti || g.kare.filter(Boolean).length < 5 ? null : b.hamle(); if (h) { s.gotur(...h); t = .62; } else yeni(); } s.guncelle(dt); s.ciz(dt); balonYer(dt); };
  return { sahne: s, dunya: kur, kapat: () => { s.tut_ = null; s.anaKay = null; } };
}
