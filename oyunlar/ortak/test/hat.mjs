// Hattın gerçek serviste çalıştığını dener: iki sahte istemci rastgele bir kanalda buluşur. Hiçbir yere yazılmaz.   node test/hat.mjs
import { Hat, rastKod, kodMu } from '../js/hat.js';
const kod = rastKod(), bek = ms => new Promise(r => setTimeout(r, ms)), gor = { a: [], b: [] }, mes = { a: [], b: [] }; let hata = 0;
const ol = (ad, k) => { console.log((k ? '✓ ' : '✗ ') + ad); if (!k) hata++; };
const yap = x => new Hat({ anahtar: 'deneme-' + x, mesaj: (k, m) => mes[x].push(m), kimler: (k, l) => { gor[x] = l; } });
const a = yap('a'), b = yap('b'); ol('kod biçimi', kodMu(kod) && !kodMu('kısa') && !kodMu('a'.repeat(50)));
a.gir(kod, { ad: 'A', oyun: 'candynerd' }); b.gir(kod, { ad: 'B', oyun: 'ballnerd' }); a.ac(); b.ac(); await bek(3500);
ol('A, B yi görüyor', gor.a.length === 1 && gor.a[0].ad === 'B' && gor.a[0].oyun === 'ballnerd'); ol('B, A yı görüyor', gor.b.length === 1 && gor.b[0].ad === 'A');
a.gonder(kod, { t: 'tepki', hal: 'wave' }); await bek(900); ol('mesaj gitti', mes.b.length === 1 && mes.b[0].hal === 'wave' && !mes.a.length);
b.iz(kod, { ad: 'B', oyun: 'chessnerd' }); await bek(4000); ol('durum değişti', gor.a.length === 1 && gor.a[0].oyun === 'chessnerd');
b.iz(kod, null); await bek(4000); ol('görünmez oldu', gor.a.length === 0); a.gonder(kod, { t: 'x' }); await bek(900); ol('görünmezken mesaj alıyor', mes.b.length === 2);
b.iz(kod, { ad: 'B' }); await bek(4000); ol('geri geldi', gor.a.length === 1); b.kapat(); await bek(4000); ol('kapanınca düştü', gor.a.length === 0); a.kapat();
console.log(hata ? hata + ' hata' : 'hepsi geçti'); process.exit(hata ? 1 : 0);
