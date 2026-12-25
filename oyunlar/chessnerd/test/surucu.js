// Tarayıcı denemeleri için sürücü: gerçek işaretçi olaylarıyla oynar.  Konsolda:  const s = await import('./test/surucu.js'); await s.oyna(1)
const kok = new URL('../assets/js/', import.meta.url), v = '?v=' + (document.querySelector('script[type=module]').src.match(/v=(\d+)/)?.[1] || 1);
export const m = ad => import(kok + ad + v), bekle = ms => new Promise(r => setTimeout(r, ms));
export const { D } = await m('kayit.js'); const { Konum } = await m('satranc.js'), { Beyin } = await m('beyin.js'), { tahtalar } = await m('tahta.js');
export const tahta = () => [...tahtalar].find(t => !t.kucuk);
/** Karenin ekrandaki ortası; 3B eğimde de doğru olsun diye izler katmanına konan görünmez bir kareden ölçülür */
export const nokta = a => { const t = tahta(), i = document.createElement('i'), [x, y] = t.xy(a); i.style.transform = `translate(${x * 100}%,${y * 100}%)`; t.izler.append(i); const r = i.getBoundingClientRect(); i.remove(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const olay = (tur, [x, y], b = 0) => (document.elementFromPoint(x, y)?.closest('.tahta') || tahta().kok).dispatchEvent(new PointerEvent(tur, { clientX: x, clientY: y, button: b, buttons: 1, pointerId: 1, bubbles: true, cancelable: true, pointerType: 'mouse' }));
export async function hamle(u, surukle = false) {
  tahta().kok.setPointerCapture = () => { }; const a = nokta(u.slice(0, 2)), b = nokta(u.slice(2, 4)); olay('pointerdown', a);
  if (surukle) { olay('pointermove', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); olay('pointermove', b); olay('pointerup', b); } else { olay('pointerup', a); olay('pointerdown', b); olay('pointerup', b); }
  if (u[4]) { await bekle(60); document.querySelector(`.terfi [data-t=${u[4]}]`)?.click(); }
}
/** Açık olan oyunu bilgisayar gücüyle bitirir. sure: hamle başına düşünme */
export async function oyna(sure = 60, enCok = 200) {
  const id = location.hash.split('/').pop(), o = () => D.oyunlar.find(x => x.id === id || location.hash.includes(x.id.split('-')[1] || '#')), b = new Beyin(); let n = 0;
  for (; n < enCok && !o().sonuc; n++) {
    const k = new Konum(o().bas); o().hamleler.forEach(h => k.yap(k.uciOku(h)));
    if (o().ben && (k.sira ? 'b' : 'w') !== o().ben) { await bekle(60); n--; continue; }
    const r = await b.bak(k.fen(), { sure }), u = r.yollar[0].pv[0], say = o().hamleler.length; await hamle(u, n % 2 === 0); await bekle(30); if (o().hamleler.length === say && !o().sonuc) return { takildi: u, fen: k.fen(), say };
  }
  b.sil(); return { n, sonuc: o().sonuc, hamle: o().hamleler.length };
}
const { BULMACALAR } = await m('bulmacalar.js'); let harita = null;
/** Tahtadaki bulmacayı tanıyıp çözer. yanlis: önce yanlış bir hamle dener */
export async function coz(yanlis = false) {
  if (!harita) { harita = new Map(); BULMACALAR.forEach(b => { const k = new Konum(b.fen); k.yap(k.uciOku(b.hamleler[0])); harita.set(k.yerlesim(), b); }); }
  for (let i = 0; i < 60 && !tahta().izin; i++) await bekle(50); const t = tahta(), b = harita.get(t.konum.yerlesim()); if (!b) return { tanimadi: t.konum.fen() };
  if (yanlis) { const k = new Konum(t.konum.fen()), h = k.hamleler(), { uci } = await m('satranc.js'), y = h.map(uci).find(u => u !== b.hamleler[1] && !u[4]); await hamle(y); await bekle(500); if (!t.izin) return { no: b.no, yanlis: y }; }
  for (let i = 1; i < b.hamleler.length; i += 2) { for (let j = 0; j < 60 && !t.izin; j++) await bekle(50); await hamle(b.hamleler[i], i % 4 === 1); await bekle(80); }
  return { no: b.no, puan: b.puan, konular: b.konular };
}
export const w = bekle, hatalar = []; window.w = bekle; window.hatalar = hatalar;
addEventListener('error', e => hatalar.push(e.message)); addEventListener('unhandledrejection', e => hatalar.push(String(e.reason?.stack || e.reason)));
/** Verilen sayfaları gezer; yatay taşma, boş sayfa ve hata arar */
export async function gez(yollar = ['', 'oyna', 'oyna/ikili', 'canli', 'bulmaca', 'bulmaca/gunluk', 'bulmaca/firtina', 'bulmaca/seri', 'bulmaca/konular', 'analiz', 'analiz/unlu/0', 'analiz/acilis/3', 'kur', 'ogren', 'ogren/tas/R/0', 'ogren/gorev/rok', 'ogren/kare', 'ogren/acilis', 'defter', 'defter/sayilar', 'defter/basarim'], bek = 700) {
  const sorun = [];
  for (const y of yollar) {
    document.querySelectorAll('dialog').forEach(d => d.close()); location.hash = '#/' + y; await bekle(bek); const g = document.documentElement.clientWidth, ic = document.querySelector('.ic');
    const tasan = [...ic.querySelectorAll('*')].filter(n => { const r = n.getBoundingClientRect(); return r.width && r.right > g + 1 && !n.closest('.yollar,.rakipler,.sureler,.tabs,.tepkiler,svg,.yatay-kay') && getComputedStyle(n).position !== 'fixed'; });
    if (document.documentElement.scrollWidth > g + 1 || tasan.length) sorun.push([y, document.documentElement.scrollWidth, tasan.slice(0, 4).map(n => n.tagName + '.' + n.className + ' ' + Math.round(n.getBoundingClientRect().right))]);
    if (ic.innerText.trim().length < 20) sorun.push([y, 'boş']);
    const kirpik = [...ic.querySelectorAll('.btn, h1, h2, h3, .chip, .tab')].filter(n => n.scrollWidth > n.clientWidth + 2 && n.clientWidth && getComputedStyle(n).overflow !== 'visible' ); if (kirpik.length) sorun.push([y, 'kırpık', kirpik.slice(0, 3).map(n => n.innerText)]);
  }
  return { sorun, hatalar };
}
/** Oyun sayfasının düğmeleri ve özel hamleleri: terfi, ön hamle, ipucu, geri alma, uyarı, terk, yenileme öncesi durum */
export async function senaryo() {
  const { oyunBaslat } = await m('baslat.js'), o = [], tik = s => document.querySelector(s)?.click(), son = () => D.oyunlar[0];
  const bas = async x => { document.querySelectorAll('dialog').forEach(d => d.close()); await bekle(250); oyunBaslat(x); await bekle(1100); };
  // terfi penceresi: at seç
  await bas({ seviye: 1, sure: '', renk: 'w', fen: '7k/P7/8/8/8/8/8/K7 w - - 0 1' });
  const [x1, y1] = nokta('a7'), [x2, y2] = nokta('a8'), at = (t, x, y) => (document.elementFromPoint(x, y) || tahta().kok).dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, button: 0, buttons: 1, bubbles: true, cancelable: true, pointerId: 1 }));
  at('pointerdown', x1, y1); at('pointerup', x1, y1); await bekle(60); at('pointerdown', x2, y2); at('pointerup', x2, y2); await bekle(150);
  o.push(['terfi seçenekleri', document.querySelectorAll('.terfi [data-t]').length]); tik('.terfi [data-t=n]'); await bekle(200); o.push(['terfi', son().hamleler[0]]);
  // ön hamle
  await bas({ seviye: 3, sure: '5+0', renk: 'w' }); await hamle('e2e4'); await bekle(30); await hamle('d2d4'); o.push(['ön hamle sırada', !!tahta().onsoz]); for (let i = 0; i < 60 && son().hamleler.length < 3; i++) await bekle(100); o.push(['ön hamle sonrası', son().hamleler.join(' ')]);
  for (let i = 0; i < 60 && son().hamleler.length < 4; i++) await bekle(100);
  // ipucu ve geri al
  tik('[data-is=ipucu]'); await bekle(900); const i1 = document.querySelectorAll('.ipucu').length; tik('[data-is=ipucu]'); await bekle(500); o.push(['ipucu', i1, document.querySelectorAll('.ipucu').length]); const n0 = son().hamleler.length; tik('[data-is=gerial]'); await bekle(400); o.push(['geri al', n0, son().hamleler.length, son().yardim]);
  // hata uyarısı: veziri bedavaya ver
  await bas({ seviye: 3, sure: '', renk: 'w', fen: 'rnbqkbnr/ppp2ppp/8/3pp3/4P3/3Q4/PPPP1PPP/RNB1KBNR w KQkq - 0 3' }); await bekle(700); await hamle('d3d5'); for (let i = 0; i < 40 && !document.querySelector('.koc-kutu'); i++) await bekle(100); o.push(['uyarı', document.querySelector('.koc-kutu')?.innerText || null]);
  tik('[data-is=kocGeri]'); await bekle(500); o.push(['uyarıdan geri', son().hamleler.length]);
  // erken beraberlik, sonra terk
  tik('[data-is=berabere]'); await bekle(300); o.push(['beraberlik', document.querySelector('.say')?.innerText || '']); tik('[data-is=terk]'); await bekle(400); tik('dialog .danger, dialog [data-kapat=evet], dialog [data-kapat="1"]'); await bekle(1100); o.push(['terk', JSON.stringify(son().sonuc), document.querySelector('dialog h2')?.innerText]);
  // aynı ekranda: çoban matı
  await bas({ tur: 'ikili', sure: '3+2' }); for (const u of ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7']) { for (let i = 0; i < 30 && !tahta().izin; i++) await bekle(50); await bekle(600); await hamle(u); } await bekle(2200); o.push(['ikili', JSON.stringify(son().sonuc), document.querySelector('dialog h2')?.innerText]);
  document.querySelectorAll('dialog').forEach(d => d.close());
  return { o, hatalar };
}
