// Menü sayfalarının arkasındaki canlı tahta: bilgisayar oyuncu bir piksel resmi yavaş yavaş kırar.
import { Oyun, Bot } from './motor.js?v=23'; import { BOLUMLER } from './bolumler.js?v=23'; import { oda, odaAc } from './oda.js?v=23'; import { T } from './dil.js?v=23'; import { bildir } from './parca.js?v=23'; import { muzik } from './ses.js?v=23'; import { balonYer, dunyaKur } from './uygulama.js?v=23';
export async function gosteri(dunya, { ic, hiz = 1, kay = null } = {}) {
  // Dünya inerken başka sayfaya geçilmiş olabilir: sahne artık oranındır, geç kalan gösteri ona dokunmaz
  let kapali = false; const gecti = () => kapali || !ic.isConnected, bosu = { dunya() {}, kapat() {} };
  const s = await odaAc(); if (gecti()) return bosu; let g, b, h = null, t = 1.4, bek = 0, id = dunya; s.kip = 'ana'; s.anaKay = kay; s.olaylar = {}; s.ipucu = null; s.duzen({ sol: 0, ust: 0, sag: 0, alt: 0 });
  // Dar telefonda menü iki satıra çıkabilir: sahne o kadar aşağı iner, bayrak ve tarih menünün altında kalmaz
  const menu = document.querySelector('.menu'), goz = new ResizeObserver(() => { s.ustPay = menu.offsetHeight; }); goz.observe(menu);
  const yeni = () => { const l = BOLUMLER.filter(q => q.d === id), q = l[Math.floor(Math.random() * l.length)]; g = new Oyun({ tohum: Math.random() * 1e9 | 0, mod: 'ana', zor: 0, b: { resim: q.resim, hedef: {} } }); b = new Bot(g, { en: 5, tohum: g.hamle + 3 }); h = null; t = 1.6; s.bagla(g); s.giris = 0; };
  // Hiç açılmamış atölyenin gölgelendiricisi ilk seferde birkaç saniye derlenebilir: o sırada sayfa çalışır, eski dünya görünür, temanın simgesi zıplar
  const kur = async d => { id = d; dunyaKur(d); const k = document.documentElement.classList, z = setTimeout(() => id === d && !gecti() && k.add('dizilir'), 200); let v; try { v = await s.getir(d); } finally { clearTimeout(z); if (id === d) k.remove('dizilir'); } if (id !== d || gecti()) return;
    if (v !== d) { id = v; dunyaKur(v); bildir(T('Bu atölye inemedi. Bağlantını kontrol et.', 'This workshop could not load. Check your connection.')); } s.tema(v); yeni(); };
  const ilk = kur(dunya); if (!s.id) try { await ilk; } catch (e) { goz.disconnect(); throw e; } if (gecti()) { goz.disconnect(); return bosu; }
  oda.kare = dt => { muzik(id, .22, .82, .34); t -= dt * hiz; if (!g) { /* dünya hazırlanıyor */ } else if (h && t <= 0) { s.tut_ = null; const o = g.oyna(...h); h = null; bek = o ? s.olay(o, true) : 0; t = .55 + bek; } else if (!h && t <= 0) { h = g.bitti || g.kare.filter(Boolean).length < 5 ? null : b.hamle(); if (h) { s.gotur(...h); t = .62; } else yeni(); } s.guncelle(dt); s.ciz(dt); balonYer(dt); };
  return { sahne: s, dunya: kur, kapat: () => { kapali = true; goz.disconnect(); document.documentElement.classList.remove('dizilir'); s.tut_ = null; s.anaKay = null; } };
}
