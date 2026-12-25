// Yarış kaydı: süren puan, arkadaş listesi kaydedilince ya da başka sekme kaydı değiştirince kaybolmamalı.   node ortak/test/arkadas.mjs
const depo = new Map(), olaylar = {};
globalThis.localStorage = { getItem: k => depo.get(k) ?? null, setItem: (k, v) => depo.set(k, String(v)), removeItem: k => depo.delete(k) };
globalThis.addEventListener = (ad, f) => { (olaylar[ad] ||= []).push(f); };
globalThis.document = { documentElement: { dataset: {} }, hidden: false, addEventListener() {} };
const m = await import('../js/arkadas.js'); let hata = 0;
const bak = (ad, a, b) => { const iyi = JSON.stringify(a) === JSON.stringify(b); if (!iyi) hata++; console.log(iyi ? '✓' : '✗', ad, iyi ? '' : `beklenen ${JSON.stringify(b)}, çıkan ${JSON.stringify(a)}`); };
const f = { kanal: 'kanalkanal12345678', id: 'arkadasarkadas12', ad: 'Deneme' };
m.degis(k => { k.ark[f.kanal] = f; }); m.yarisKur(f, 'candynerd', 'yariskodu1');
m.yarisPuan('yariskodu1', 1540); m.K.yaris.o = { p: 900, b: 0 };
bak('puan yazıldı', m.K.yaris.ben, { p: 1540, b: 0 });
m.degis(k => { k.ark[f.kanal].son = 1; });
bak('liste kaydedilince kendi puanım durur', m.K.yaris.ben, { p: 1540, b: 0 }); bak('rakibin puanı durur', m.K.yaris.o, { p: 900, b: 0 });
m.yarisPuan('yariskodu1', 2100); m.degis(() => {});
bak('kayıttaki eski puan yenisinin yerine geçmez', m.K.yaris.ben, { p: 2100, b: 0 });
const d = JSON.parse(depo.get('nerd-1')); d.yaris.o = { p: 3000, b: 1 }; depo.set('nerd-1', JSON.stringify(d)); m.degis(() => {});
bak('başka sekmede yazılan bitmiş puan geçerli', m.K.yaris.o, { p: 3000, b: 1 });
m.yarisKur(f, 'candynerd', 'yariskodu2'); bak('yeni yarış sıfırdan başlar', [m.K.yaris.ben, m.K.yaris.o], [null, null]);
console.log(hata ? `${hata} hata` : 'hepsi geçti'); process.exit(hata ? 1 : 0);
