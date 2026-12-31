// node --test test/tur-tarayici.js · hata turunda (docs/hatalar.md) bulunanlar. Yerel Chrome; dış ağ kesik, canlı kanal sahte.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as bekle } from 'node:timers/promises';
import { duzenek } from '../../../test/tarayici.mjs';

const d = duzenek();
before(d.ac);
after(d.kapat);
const yol = '/oyunlar/chessnerd/', ekran = { width: 390, height: 844, mobile: true };

async function sekme(t) {
  const { ac } = await d.tarayici(t), s = await ac(yol, { ekran });
  s.kur = async () => {
    await s.olana("!!document.querySelector('#main .ic')");
    await s.al("(async()=>{window.S=await import('./test/surucu.js'); window.B=await S.m('baslat.js')})()");
  };
  s.oyun = async o => { await s.al(`B.oyunBaslat(${JSON.stringify(o)}); 1`); await s.olana("!!document.querySelector('.oyun .tahta .tas')"); await bekle(400); };
  s.hamleler = async (...l) => { for (const u of l) { await s.al(`S.hamle('${u}').then(()=>1)`); await bekle(300); } };
  s.saatler = () => s.al("[...document.querySelectorAll('.saat')].map(x => x.textContent)");
  s.git = async (hash, hazir) => { await s.al(`location.hash='${hash}'`); await s.olana(hazir); };
  s.dokun = (type, ...n) => s.komut('Input.dispatchTouchEvent', { type, touchPoints: n.map(([x, y, id = 1]) => ({ x, y, id })) });
  await s.kur();
  return s;
}

test('bir taş sürüklenirken ikinci parmak onu havada bırakmaz', async t => {
  const s = await sekme(t);
  await s.oyun({ tur: 'ikili', sure: '' });
  const [a, b, c] = [await s.al("S.nokta('e2')"), await s.al("S.nokta('e4')"), await s.al("S.nokta('d2')")];
  await s.dokun('touchStart', a);
  await s.dokun('touchMove', b);
  await s.dokun('touchStart', b, [...c, 2]);
  await s.dokun('touchEnd', b);
  await s.dokun('touchEnd');
  await bekle(400);
  assert.equal(await s.al("document.querySelectorAll('.tas.elde').length"), 0);
  assert.equal(await s.al("S.D.oyunlar[0].hamleler.join()"), 'e2e4');
});

test('terfi penceresi süre bitince ve hamle geri alınınca kapanır', async t => {
  const s = await sekme(t);
  const acik = () => s.al("document.querySelectorAll('.terfi').length");
  await s.oyun({ tur: 'ikili', sure: '1+0', fen: '7k/P7/8/8/8/8/7p/K7 b - - 0 1' });
  await s.hamleler('h8g8', 'a1b1', 'g8h8', 'a7a8');
  assert.equal(await acik(), 1);
  await s.al('(()=>{const n=Date.now; Date.now=()=>n()+70000})()');
  await s.olana("S.D.oyunlar[0].sonuc?.tur === 'sure'");
  assert.equal(await acik(), 0);
  await s.oyun({ tur: 'ikili', sure: '', fen: '7k/P7/8/8/8/8/8/K7 b - - 0 1' });
  await s.hamleler('h8h7', 'a7a8');
  assert.equal(await acik(), 1);
  await s.al("document.querySelector('[data-is=gerial]').click()");
  assert.equal(await acik(), 0);
});

test('sayfayı yenilemek harcanan süreyi geri vermez', async t => {
  const s = await sekme(t);
  await s.oyun({ tur: 'ikili', sure: '1+0' });
  await s.hamleler('e2e4', 'e7e5');
  await bekle(3000);
  await s.yenile();
  await s.olana("!!document.querySelector('.saat')");
  const [siyah, beyaz] = await s.saatler(); // üstte siyah, altta beyaz
  assert.equal(siyah, '1:00');
  assert.ok(beyaz <= '0:57', 'beyazın saati: ' + beyaz);
});

test('günün bulmacasından çıkıp girmek can tazelemez', async t => {
  const s = await sekme(t);
  const giden = () => s.al("document.querySelectorAll('#gCan .gitti').length");
  await s.git('#/bulmaca/gunluk', "!!document.querySelector('#gCan') && !!document.querySelector('.tahta')");
  const yanlis = () => s.al(`(async()=>{for(let i=0;i<60&&!S.tahta().izin;i++) await S.w(50);
    const {uci}=await S.m('satranc.js'), {gunluk}=await S.m('gunluk.js'), {gunNo}=await S.m('kayit.js'), {Konum}=await S.m('satranc.js');
    const b=gunluk(gunNo()), t=S.tahta(), h=t.konum.hamleler().map(uci).find(u=>{if(u===b.hamleler[1]||u[4]) return false; const k=new Konum(t.konum.fen()); k.yap(k.uciOku(u)); return k.sonuc()?.tur!=='mat'});
    await S.hamle(h); await S.w(300)})()`);
  await yanlis();
  await yanlis();
  assert.equal(await giden(), 2);
  await s.git('#/', "!!document.querySelector('#vitrin')");
  await s.git('#/bulmaca/gunluk', "!!document.querySelector('#gCan')");
  assert.equal(await giden(), 2);
  await s.yenile();
  await s.kur();
  await s.olana("!!document.querySelector('#gCan')");
  assert.equal(await giden(), 2);
});

test('fırtına sonucu kapatılınca yeniden başlanabilir', async t => {
  const s = await sekme(t);
  await s.git('#/bulmaca/firtina', "!!document.querySelector('#fSaat')");
  await s.al('S.coz().then(()=>1)');
  await s.al('(()=>{const n=Date.now; Date.now=()=>n()+200000})()');
  await s.olana("!!document.querySelector('dialog[open]')");
  await s.al("document.querySelector('dialog .dialog-x').click()");
  await s.olana("!!document.querySelector('#fEylem [data-is=yine]')");
  await s.al("document.querySelector('#fEylem [data-is=yine]').click()");
  await s.olana("document.querySelector('#fSaat').textContent === '3:00' && !document.querySelector('#fEylem button')");
});

test('yanıt vermeyen ya da ağ değişince ölen canlı bağlantı yenilenir', async t => {
  const s = await sekme(t);
  // Ana sayfanın lobi bağlantısı sayımı karıştırmasın: sayfadan çıkınca 4 sn sonra kapanır
  await s.git('#/ogren', "!!document.querySelector('.ders-izgara')"); await bekle(4500);
  await s.al(`(async()=>{
    window.soketler=[]; window.WebSocket=class{constructor(){this.readyState=0; soketler.push(this); setTimeout(()=>{this.readyState=1; this.onopen?.()},10)}
      send(v){const m=JSON.parse(v); if(!this.olu) setTimeout(()=>this.onmessage?.({data:JSON.stringify({topic:m.topic,event:'phx_reply',payload:{status:'ok'},ref:m.ref})}),5)}
      close(){this.readyState=3}};
    const araliklar=[]; const asil=setInterval; window.setInterval=(f,ms)=>{araliklar.push({f,ms}); return asil(f,ms)};
    const C=await import('./assets/js/canli.js'); window.durumlar=[]; window.oda=new C.Oda('abcdefgh12',{mesaj(){},durum:x=>durumlar.push(x)});
    window.atis=()=>araliklar.at(-1).f(); })()`);
  await s.olana('oda.acik');
  await s.al("dispatchEvent(new Event('online'))");
  await s.olana('soketler.length === 2 && oda.acik');
  await s.al('soketler.at(-1).olu=true; atis()'); // yanıtsız kalacak kalp atışı
  await bekle(50);
  assert.equal(await s.al('soketler.length'), 2);
  await s.al('atis()');
  await s.olana('soketler.length === 3 && oda.acik');
  await s.al('oda.kapat()');
});

test('200 kayıtlı Defterim açılır; taşlar sürekli animasyon çalıştırmaz ama göz kırpar', async t => {
  const s = await sekme(t);
  await bekle(400);
  await s.al(`(()=>{const d=JSON.parse(localStorage.getItem('chessnerd-1'));
    d.oyunlar=Array.from({length:200},(_,i)=>({id:'k'+i,tur:'bot',seviye:1,ben:'w',sure:'',bas:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      hamleler:['e2e4','e7e5'],saatler:[0,0],sonuc:{tur:'terk',kazanan:0},zaman:Date.now()-i*60000,bitis:Date.now()-i*60000}));
    localStorage.setItem('chessnerd-1',JSON.stringify(d))})()`);
  await s.yenile();
  await s.git('#/defter', "document.querySelectorAll('.oyun-satir').length === 30");
  assert.equal(await s.al("getComputedStyle(document.querySelector('.oyun-satir')).contentVisibility"), 'auto');
  await s.git('#/oyna/ikili', "!!document.querySelector('#bas')");
  await s.al("document.querySelector('#bas').click()");
  await s.olana("!!document.querySelector('.oyun .tahta use[href^=\"#canli-\"]')");
  assert.equal(await s.al("document.getAnimations().filter(a => a.animationName === 'kirp').length"), 0);
  // Kapak sembolün gölge kopyasında: değişkenin ona ulaştığı, taşın kalıtılan değerinden okunur
  await s.olana("getComputedStyle(document.querySelector('.tahta svg.kirpiyor use') || document.body).getPropertyValue('--kapak').trim() === '1'", 8000);
});
