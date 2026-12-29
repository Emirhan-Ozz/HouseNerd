// Arkadaşla canlı maç. Kodu bilen girer: ilk giren iki kişi oynar, sonrakiler izler.
// Vuran kişi vuruşu hesaplar, sonucu (olaylar ve topların son yeri) yollar; öteki aynı vuruşu kendi ekranında oynatıp o sonuca oturtur.
import { oda, odaya } from './oda.js?v=22'; import { IPTAL } from './sahne.js?v=22'; import { T } from './dil.js?v=21'; import { $, esc, nerdy, canlandir, simge, bildir, kopyala, adresi, konfeti } from './parca.js?v=22'; import { D, sakla } from './kayit.js?v=22'; import { Oda, kodUret, kodGecerli } from './canli.js?v=21'; import { Hud } from './hud.js?v=22'; import { macOyna } from './akis.js?v=22'; import { macKur } from './kural.js?v=21'; import { diz, AZ, UZ, EN } from './fizik.js?v=21'; import { MEKAN } from './mekan.js?v=21'; import { skorHtml, sayiHtml, topYaz, topOku, arkadas } from './sayfa-mac.js?v=22'; import { benGor } from './rakipler.js?v=22'; import { gorunum, karakterKod, karakterOku } from './karakter.js?v=21'; import { ses } from './ses.js?v=22'; import { ver } from './cikartma.js?v=22';
import { rpc } from '../../../ortak/js/hesap.js?v=31';
import { dogal, macIdMi, maciYaz, sahipKim } from './mac-gecmisi.js?v=21';
const TEPKI = [['Güzel vuruş!', 'Nice shot!'], ['Yok artık!', 'No way!'], ['Az kaldı!', 'So close!'], ['Ha ha!', 'Ha ha!'], ['Eyvah!', 'Uh-oh!'], ['Bir daha!', 'Again!']], temizAd = a => String(a ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16), sayiMi = Number.isFinite, FAUL = ['beyaz', 'bos', 'yanlis', 'bant'];
/* Karşı taraftan gelen hiçbir şeye olduğu gibi güvenilmez */
const gorOku = s => { const k = karakterOku(s); return k ? karakterKod(k) : null; };
const topOkuG = l => (Array.isArray(l) && l.length <= 16 && l.length > 1 && l.every(t => Array.isArray(t) && Number.isInteger(t[0]) && t[0] >= 0 && t[0] <= 15 && sayiMi(t[1]) && sayiMi(t[2]) && Number.isInteger(t[3]) && t[3] >= 0 && t[3] <= 6) && new Set(l.map(t => t[0])).size === l.length && l.some(t => !t[0]) ? l.map(t => [t[0], AZ(-.1, t[1], UZ + .1), AZ(-.1, t[2], EN + .1), t[3]]) : null);
const olOku = (l, oyun) => (Array.isArray(l) && l.length < 900 ? l.filter(e => e && ['top', 'bant', 'cep'].includes(e.t) && dogal(e.a) && e.a <= (oyun === 9 ? 9 : 15)).map(e => ({ t: e.t, a: e.a, b: Number.isInteger(e.b) ? e.b : undefined, c: AZ(0, e.c | 0, 5) })) : null);
const vOku = v => (v && [v.a, v.g, v.yan, v.dik].every(sayiMi) ? { a: v.a, g: AZ(.02, v.g, 1), yan: AZ(-1, v.yan, 1), dik: AZ(-1, v.dik, 1) } : null);
function dOku(d, oyun) { if (!d || ![0, 1].includes(d.sira)) return null; const y = macKur(oyun, d.sira), gr = Array.isArray(d.grup) && (d.grup[0] === 'duz' && d.grup[1] === 'ciz' || d.grup[0] === 'ciz' && d.grup[1] === 'duz') ? d.grup.slice(0, 2) : [null, null], is = i => { const s = d.ist?.[i] || {}, adet = n => dogal(n) ? n : 0;
  const toplar = l => Array.isArray(l) ? l.filter(n => dogal(n) && n > 0 && n <= (oyun === 9 ? 9 : 15)) : [];
  return { ...Object.fromEntries(['sokus', 'faul', 'vurus', 'acilis', 'seri'].map(k => [k, adet(s[k])])),
    toplar: toplar(s.toplar).slice(0, adet(s.sokus)), cepler: toplar(s.cepler),
    eski_vurus: dogal(s.eski_vurus) ? s.eski_vurus : adet(s.vurus) }; }; return { ...y, grup: gr, acilis: !!d.acilis, el: ['mutfak', 'masa'].includes(d.el) ? d.el : null, kazanan: [0, 1].includes(d.kazanan) ? d.kazanan : null, neden: ['sekiz', 'erken', 'sekizfaul', 'dokuz', 'terk'].includes(d.neden) ? d.neden : null, seri: AZ(0, d.seri | 0, 99), ist: [is(0), is(1)], vuruslar: (Array.isArray(d.vuruslar) ? d.vuruslar.slice(-80) : []).map(v => ({ o: v?.o ? 1 : 0, n: AZ(0, v?.n | 0, 15), faul: FAUL.includes(v?.faul) ? v.faul : null })) }; }
export default function (ana, { yol, soru, baslik, git }) {
  const kod = yol[0]; if (!kodGecerli(kod)) { git('ikili'); return; } baslik(T('Canlı maç', 'Live match')); D.canli ||= {}; const o0 = soru.get('o'); let ben = D.canli[kod]; if (!ben) { ben = D.canli[kod] = { ev: !!o0, kimlik: kodUret(), z: Date.now(), m: o0 ? { no: 1, oyun: o0 === '9' ? 9 : 8, masa: MEKAN[soru.get('m')] ? soru.get('m') : 'kahve', p: null } : null }; for (const [k] of Object.entries(D.canli).sort((a, b) => b[1].z - a[1].z).slice(12)) delete D.canli[k]; sakla(); } if (o0) history.replaceState(null, '', '#/canli/' + kod);
  let hud = null, kapali = false, durum = 'baglaniyor', haber = 0, bekle = null, sira = [], alinan = 0, rov = [false, false], kosu = 0, sonA = null; const m = () => ben.m, bana = () => (m()?.p ? m().p.findIndex(q => q.id === ben.kimlik) : -1), adim = () => temizAd(D.ad) || T('Oyuncu', 'Player');
  /** Oyuncunun seçtiği karakter. Eski sayfadan gelen maçta görünüm yoktur; iki karakter tıpatıp aynıysa ötekinin rengi değişir */
  const gorOf = (p, i, be) => { if (i === be) return benGor(); const k = karakterOku(p[i].gor), o = be >= 0 ? D.karakter : i ? karakterOku(p[0].gor) : null; if (!k) return i || be >= 0 ? arkadas() : gorunum({}, 20); return gorunum(o && karakterKod(o) === karakterKod(k) ? { ...k, renk: k.renk === 'cimen' ? 'gok' : 'cimen' } : k, 20 + i); };
  function bekleme() {
    odaya('ana', {}); oda.giy(m()?.masa || D.secim.masa, D.secim.takim, D.secim.ista); oda.rakip(null); oda.benim(benGor(), [-1.4, 1.2]); oda.kur(diz(m()?.oyun || 8)); const bag = adresi('canli/' + kod); ana.innerHTML = `<section class="secim">${nerdy(ben.ev ? 'wave' : 'think')}<h1>${ben.ev ? T('Arkadaşın bekleniyor', 'Waiting for your friend') : T('Maça bağlanıyor', 'Joining the match')}</h1><p>${ben.ev ? T('Bu bağlantıyı yolla. Sayfayı açık tut, arkadaşın açtığı an maç başlar.', 'Send this link. Keep this page open and the match starts when your friend opens it.') : T('Maçı kuran kişi sayfayı açık tutuyorsa birazdan başlıyoruz.', 'If the person who created the match has the page open, we start in a moment.')}</p>${ben.ev ? `<div class="baglanti"><input readonly value="${esc(bag)}" aria-label="${T('Maç bağlantısı', 'Match link')}"><button type="button" class="dug ana" id="kop">${simge('copy', 18)}${T('Kopyala', 'Copy')}</button></div>` : ''}<p id="cd"></p><div class="secim-alt"><a class="dug" href="#/ikili">${T('Vazgeç', 'Cancel')}</a>${ben.ev && navigator.share ? `<button type="button" class="dug" id="yol">${simge('paylas', 18)}${T('Yolla', 'Send')}</button>` : ''}</div></section>`; canlandir(ana); const s = $('.secim', ana), dik = innerWidth < innerHeight * .85; Object.assign(oda.pay, dik ? { ust: 20, alt: s.offsetHeight } : { sol: s.offsetWidth + 60 }); $('#kop', ana)?.addEventListener('click', () => kopyala(bag, T('Bağlantı kopyalandı', 'Link copied'))); $('#yol', ana)?.addEventListener('click', () => navigator.share({ title: '8BallNerd', url: bag }).catch(() => { })); durumYaz();
  }
  function durumYaz() { const v = Date.now() - haber < 24000, c = $('#cd', ana); if (c) c.textContent = durum === 'acik' ? '' : durum === 'koptu' ? T('Bağlantı koptu, yeniden deneniyor.', 'Connection lost, retrying.') : T('Bağlanıyor…', 'Connecting…'); const b = $('#bg', ana); if (b) b.innerHTML = `<i class="bagli ${durum === 'acik' && v ? '' : 'kopuk'}"></i>${durum !== 'acik' ? T('Bağlanıyor…', 'Connecting…') : bana() < 0 ? T('İzliyorsun', 'Watching') : v ? '' : T('Rakibinin bağlantısı koptu', 'Your opponent is offline')}`; }
  const merhaba = () => ({ t: 'merhaba', ad: adim(), uye: !!sahipKim(), gor: karakterKod(D.karakter) });
  const acilislar = new WeakMap(), katilinan = new Set();
  function arsivle(q) {
    const taraf = q.p.findIndex(p => p.id === ben.kimlik);
    if (taraf < 0 || q.d.kazanan === null) return;
    q.bitis ||= Date.now();
    void maciYaz(q.d, {
      id: `canli:${kod}:${q.no}:${ben.kimlik}`, sahip: q.sahip ?? null, tur: 'canli', taraf,
      adlar: q.p.map(p => p.ad), bitis: q.bitis, sure: q.sure ?? null, eksik_sure: !q.bas,
      sunucu: q.sonVurusuIsledi ? q.mac : null, katil: !ben.ev,
    });
  }
  async function macAc(q) {
    if (!ben.ev || !q?.p?.[1].uye || !q.sahip || q.sahip !== sahipKim() || q.mac || durum !== 'acik'
        || Date.now() < (acilislar.get(q) || 0)) return;
    acilislar.set(q, Infinity);
    const { veri, hata } = await rpc('hn_mac_ac', { p_oyun: 'ballnerd', p_mod: `canli-${q.oyun}`, p_sahip: q.sahip });
    acilislar.set(q, hata === 'fonksiyon' || veri?.error === 'err_bad_request' ? Infinity : Date.now() + 20_000);
    const guncel = m();
    if (guncel.no !== q.no || guncel.mac || guncel.sahip !== q.sahip || !veri?.ok || !macIdMi(veri.mac)) return;
    guncel.mac = veri.mac; arsivle(guncel); sakla();
    if (!kapali) gonder(durumMsj(), false);
  }
  async function macKatil(q) {
    if (bana() !== 1 || !q.mac || !q.sahip || q.sahip !== sahipKim() || katilinan.has(q.mac)) return;
    katilinan.add(q.mac);
    const { veri } = await rpc('hn_mac_katil', { p_mac: q.mac, p_sahip: q.sahip });
    if (!veri?.ok) katilinan.delete(q.mac);
  }
  const gonder = (x, kuy) => hat.gonder({ ...x, k: ben.kimlik }, kuy);
  function durumMsj() {
    const { no, oyun, masa, p, d, l, n, bas, sure, mac, son } = m();
    return { t: 'durum', no, oyun, masa, p, d, l, n, bas, sure, mac,
      ...(d.kazanan !== null && son?.n === n && { son }) };
  }
  function yeniMac(no) {
    const { oyun, masa, p } = m();
    ben.m = { no, oyun, masa, p, d: macKur(oyun, (no + 1) % 2), l: topYaz(diz(oyun)), n: 0,
      bas: Date.now(), sure: 0, sahip: sahipKim(), bitis: null, sonVurusuIsledi: false, mac: null, son: null };
    rov = [false, false]; sakla(); void macAc(m());
  }
  function baslat() {
    const q = m(), be = bana(), no = ++kosu, uz = be === 0 ? 1 : be === 1 ? 0 : -1; hud?.kapat(); sira = []; alinan = q.n; bekle = null; odaya(be === q.d.sira ? (D.ayar.bakis === 'ust' ? 'ust' : 'vurus') : 'yayin', { pay: { ust: 78, alt: 90, sag: 74, sol: 12 } }); oda.giy(q.masa, D.secim.takim, D.secim.ista); const yer = be < 0 ? 0 : be, gor = q.p.map((_, i) => gorOf(q.p, i, be)); oda.rakip(gor[1 - yer], oda.n ? null : [1.88, .3]); oda.benim(gor[yer], oda.ben ? null : [-1.88, -.3]); oda.kur(topOku(q.l)); oda.istaDur(true); oda.istaDur(true, oda.ben);
    const bas = q.bas || Date.now(); let vurusSuresi = q.sure ?? 0;
    const kim = q.p.map((x, i) => ({ ad: x.ad, tur: i === be ? 'ben' : 'uzak', yuz: gor[i], kisi: i === yer ? 'ben' : 'n', al: async kritik => { const s = sira.shift() || await new Promise((ok, no2) => { bekle = { ok, no: no2 }; }); vurusSuresi = s.sure ?? Math.max(vurusSuresi, Date.now() - bas); const r = await oda.vurdur({ v: s.v, yer: s.yer }, { kritik, kisi: i === yer ? oda.ben : oda.n }); for (const t of topOku(s.son)) { const b = oda.l.find(y => y.no === t.no); if (b) Object.assign(b, { x: t.x, y: t.y, cep: t.cep }); } return { ...r, ol: s.ol }; } }));
    hud = new Hud(ana, { geri: '#/ikili', ust: '<div id="skor"></div>' }); const tp = document.createElement('div'); tp.className = 'tepkiler'; tp.innerHTML = `<span class="oyuncu" style="padding:8px 14px" id="bg"></span>${be < 0 ? '' : `<button type="button" class="yuv" id="tpA" aria-expanded="false" aria-label="${T('Tepki yolla', 'Send a reaction')}">${simge('chat', 20)}</button><div class="tepki-l" hidden>${TEPKI.map((t, i) => `<button type="button" data-t="${i}">${T(...t)}</button>`).join('')}</div>`}`; ana.firstChild.append(tp); durumYaz();
    $('#tpA', ana)?.addEventListener('click', e => { const l = $('.tepki-l', ana); l.hidden = !l.hidden; e.currentTarget.setAttribute('aria-expanded', !l.hidden); }); $('.tepki-l', ana)?.addEventListener('click', e => { const i = e.target.dataset.t; if (i === undefined) return; gonder({ t: 'tepki', i: +i }, false); bildir(`${T('Sen', 'You')}: ${T(...TEPKI[i])}`, 1400); $('.tepki-l', ana).hidden = true; });
    const ki = oda.dinle.kare; let za = 0; oda.dinle.kare = dt => { ki?.(dt); if (oda.mod !== 'nisan' || (za += dt) < .5) return; const a = +oda.a.toFixed(3), g = +oda.g.toFixed(2), b = oda.beyaz; if (sonA === a + '/' + g + '/' + b.x + b.y) return; za = 0; sonA = a + '/' + g + '/' + b.x + b.y; gonder({ t: 'nisan', a, g, x: +b.x.toFixed(3), y: +b.y.toFixed(3) }, false); };
    (async () => {
      const ciz = (e, ms) => { $('#skor', ana).innerHTML = skorHtml(e, ms, kim); }; ses('tebesir'); if (uz >= 0) oda.kenardaDur(0);
      if (q.d.kazanan !== null) { arsivle(q); sakla(); }
      const yolla = ({ v, yer, on }) => {
        vurusSuresi = Math.max(vurusSuresi, Date.now() - bas);
        q.son = { t: 'vurus', no: q.no, n: q.n + 1, sure: vurusSuresi,
          v: { a: v.a, g: v.g, yan: v.yan, dik: v.dik }, yer, son: topYaz(on.l),
          ol: on.ol.map(({ t, a, b, c }) => ({ t, a, b, c })) };
        gonder(q.son);
      };
      const sonra = s => {
        if (no !== kosu) throw IPTAL;
        q.d = { ...s.d, vuruslar: s.d.vuruslar.slice(-80) };
        q.l = topYaz(oda.l); q.n++; q.sure = vurusSuresi;
        q.sonVurusuIsledi = s.d.kazanan !== null;
        alinan = Math.max(alinan, q.n);
        if (q.sonVurusuIsledi) arsivle(q);
        sakla();
        if (s.d.kazanan === null && s.d.sira === be && oda.n) { oda.n.istaDik = true; oda.kenardaDur(); }
      };
      const d = q.d.kazanan !== null ? (ciz(q.d, oda.l.filter(t => !t.cep).map(t => t.no)), q.d)
        : await macOyna({ hud, d: q.d, kim, ciz, yolla, sonra });
      if (no !== kosu) return; const kz = d.kazanan === be; oda.kutla(d.kazanan === yer ? { ben: 'sevin', n: 'uz' } : { ben: 'uz', n: 'sevin' }); oda.konfeti(); ses(kz || be < 0 ? 'kazan' : 'kaybet'); const c = be >= 0 && ver('arkadas', 1); await oda.bekle(1.1); if (no !== kosu) return;
      hud.kart.innerHTML = `<section class="sonuc" aria-label="${T('Maç sonucu', 'Match result')}"><div class="sonuc-ust">${nerdy(kz || be < 0 ? 'cheer' : 'sad')}<div><h2>${kz ? T('Kazandın!', 'You win!') : T(`${esc(q.p[d.kazanan].ad)} kazandı`, `${esc(q.p[d.kazanan].ad)} wins`)}</h2><p id="rv"></p></div></div>${sayiHtml(d, kim)}${c ? `<div class="kazanc"><span>${esc(c)}</span></div>` : ''}<div class="sonuc-alt">${be < 0 ? '' : `<button type="button" class="dug ana" id="rov">${simge('refresh', 18)}${T('Rövanş', 'Rematch')}</button>`}<a class="dug" href="#/">${T('Salon', 'Hall')}</a></div></section>`; canlandir(hud.kart); if (kz) konfeti(2.2); rovYaz(); $('#rov', ana)?.addEventListener('click', () => { rov[0] = true; gonder({ t: 'rovans', no: q.no }); rovYaz(); });
    })().catch(e => { if (e !== IPTAL) { console.error(e); gonder(merhaba(), false); } });
  }
  function rovYaz() { const r = $('#rv', ana); if (r) r.textContent = rov[1] && !rov[0] ? T('Rakibin rövanş istiyor!', 'Your opponent wants a rematch!') : rov[0] && !rov[1] ? T('Rakibin bekleniyor…', 'Waiting for your opponent…') : ''; if (rov[0] && rov[1] && ben.ev) { yeniMac(m().no + 1); gonder(durumMsj()); baslat(); } }
  function mesaj(x) {
    if (kapali || typeof x.k !== 'string' || x.k === ben.kimlik) return; const q = m(), oy = q?.p?.findIndex(p => p.id === x.k) ?? -1; if (oy >= 0) { haber = Date.now(); durumYaz(); }
    if (x.t === 'merhaba') { if (ben.ev && q && !q.p) { const a1 = adim(), a2 = temizAd(x.ad) || T('Misafir', 'Guest'); q.p = [{ id: ben.kimlik, ad: a1, gor: karakterKod(D.karakter) }, { id: x.k.slice(0, 20), ad: a1 === a2 ? a2.slice(0, 14) + ' 2' : a2, uye: x.uye === true, gor: gorOku(x.gor) }]; yeniMac(1); haber = Date.now(); gonder(durumMsj()); baslat(); } else if (q?.p && bana() >= 0) {
      if (ben.ev && oy === 1) { q.p[1].uye = x.uye === true; void macAc(q); }
      if (oda.mod !== 'vur') gonder(durumMsj(), false);
    } return; }
    if (x.t === 'durum') { const p = Array.isArray(x.p) && x.p.length === 2 && x.p.every(y => typeof y?.id === 'string') ? x.p.map(y => ({ id: y.id.slice(0, 20), ad: temizAd(y.ad) || T('Oyuncu', 'Player'), gor: gorOku(y.gor) })) : null, l = topOkuG(x.l), oyun = x.oyun === 9 ? 9 : 8, d = dOku(x.d, oyun); if (!p || !l || !d || !dogal(x.no) || !dogal(x.n) || !p.some(y => y.id === x.k) || q?.p && q.p.some((y, i) => y.id !== p[i].id)) return; const evden = x.k === p[0].id, ayni = q?.p && x.no === q.no;
      const mac = (ayni && q.mac) || (!ben.ev && evden && macIdMi(x.mac) ? x.mac : null);
      if (ayni && mac && mac !== q.mac) { q.mac = mac; void macKatil(q); arsivle(q); sakla(); }
      if (q?.p && (x.no < q.no || x.no === q.no && x.n <= q.n)) { if (x.no === q.no && x.n < q.n && bana() >= 0 && q.son && q.son.n === x.n + 1) gonder(q.son, false); else if ((x.no < q.no || x.n < q.n) && bana() >= 0) gonder(durumMsj(), false); return; } if (ayni && x.n <= alinan) return;
      // Son vuruş kaçtıysa ve önceki konum hazırsa rakibin sonucuna geçmeden vuruşu yargıla.
      if (ayni && d.kazanan !== null && x.n === q.n + 1 && x.son?.t === 'vurus' && x.son.n === x.n && x.son.no === x.no) {
        mesaj({ ...x.son, k: x.k });
        if (alinan === x.n) return;
      }
      bekle?.no(IPTAL);
      ben.m = { no: x.no, oyun, masa: MEKAN[x.masa] ? x.masa : 'kahve', p: ayni ? q.p : p, d, l, n: x.n, mac,
        bas: (ayni && q.bas) || (dogal(x.bas) ? x.bas : null), sure: dogal(x.sure) ? x.sure : null,
        sahip: ayni ? q.sahip : p.some(y => y.id === ben.kimlik) ? sahipKim() : null,
      }; rov = [false, false]; haber = Date.now(); void macKatil(m()); sakla(); baslat(); return; }
    if (oy < 0 || !q) return; if (x.t === 'vurus') { const v = vOku(x.v), son = topOkuG(x.son), ol = olOku(x.ol, q.oyun); if (!v || !son || !ol || x.no !== q.no || q.d.sira !== oy && x.n === q.n + 1) return; if (x.n !== alinan + 1) { if (x.n > alinan) gonder(merhaba(), false); return; } alinan = x.n; const s = { v, son, ol, sure: dogal(x.sure) ? x.sure : null, yer: Array.isArray(x.yer) && x.yer.every(sayiMi) ? [AZ(0, x.yer[0], UZ), AZ(0, x.yer[1], EN)] : null }; if (bekle) { const b = bekle; bekle = null; b.ok(s); } else sira.push(s); }
    else if (x.t === 'nabiz' && bana() >= 0 && Number.isInteger(x.n) && Number.isInteger(x.no)) { if (x.no === q.no && x.n < q.n && q.son?.n === x.n + 1) gonder(q.son, false); else if (x.no < q.no || x.no === q.no && x.n < q.n) gonder(durumMsj(), false); }
    else if (x.t === 'nisan' && q.d.sira === oy && [x.a, x.g, x.x, x.y].every(sayiMi) && oda.mod !== 'vur' && oda.mod !== 'nisan' && bekle) { if (q.d.el) Object.assign(oda.beyaz, { x: AZ(0, x.x, UZ), y: AZ(0, x.y, EN) }); oda.gozEt('yayin', 1.2); oda.uzakNisan(x.a, AZ(0, x.g, 1), oy === (bana() < 0 ? 0 : bana()) ? oda.ben : oda.n); }
    else if (x.t === 'rovans' && x.no === q.no) { rov[1] = true; ses('sira'); rovYaz(); } else if (x.t === 'tepki' && TEPKI[x.i]) { ses('dugme'); if (oda.n) oda.konus(T(...TEPKI[x.i]), 2.6, bana() < 0 && oy === 0 ? oda.ben : oda.n); else bildir(T(...TEPKI[x.i])); }
  }
  if (m()?.p) baslat(); else bekleme(); const hat = new Oda(kod, { mesaj: x => { try { mesaj(x); } catch (e) { console.error(e); } }, durum: s => { durum = s; durumYaz(); if (s === 'acik') setTimeout(() => !kapali && gonder(merhaba()), 0); } });
  const nz = setInterval(() => { if (kapali) return; if (bana() >= 0) { void macAc(m()); void macKatil(m()); gonder({ t: 'nabiz', no: m().no, n: m().n }, false); } else if (!m()?.p && durum === 'acik') gonder(merhaba(), false); durumYaz(); }, 9000);
  return () => { kapali = true; kosu++; clearInterval(nz); bekle?.no(IPTAL); hat.kapat(); hud?.kapat(); oda.temizle(); };
}
