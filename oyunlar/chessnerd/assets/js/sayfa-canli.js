// Arkadaşla canlı oyun. Oda kodunu bilen girer: ilk giren iki kişi oynar, sonrakiler izler.
// İki tarayıcı birbirinin hamlesini denetler ve iki üye biten maçı aynı kimlikle bildirir.
import { kartSahne } from './arena.js?v=20';
import { D, sakla, oyunBul } from './kayit.js?v=20';
import { T } from './dil.js?v=20';
import { $, $$, esc, simge, nerdy, canlandir, bildir, pencere, sor, konfeti, kopyala, adresi } from './parca.js?v=20';
import { Ekran, sonucYazi } from './ekran.js?v=20';
import { Oda, kodUret, kodGecerli } from './canli.js?v=20';
import { sureHtml, renkHtml, sureBagla } from './secici.js?v=20';
import { SURELER } from './rakipler.js?v=20';
import { BASLANGIC, Konum } from './satranc.js?v=20';
import { pgnKopyala } from './baglanti.js?v=20';
import { cal } from './ses.js?v=20';
import { basar } from './basarim.js?v=20';
import { ben as hesap, rpc } from '../../../ortak/js/hesap.js?v=18';
import { K } from '../../../ortak/js/arkadas.js?v=18';
import { arsivle, sahipKim } from './gecmis.js?v=20';

const TEPKI = [['wave', 'Selam!', 'Hi!'], ['clap', 'Güzel hamle!', 'Nice move!'], ['laugh', 'Ha ha!', 'Ha ha!'], ['think', 'Düşünüyorum…', 'Thinking…'], ['surprise', 'Yok artık!', 'No way!'], ['panic', 'Eyvah!', 'Uh-oh!'], ['love', 'Çok iyisin', 'You are great'], ['no', 'Olmaz!', 'Nope!']];
const temizAd = a => String(a ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20);
const SONUC = ['mat', 'pat', 'yetersiz', 'tekrar', 'elli', 'terk', 'sure', 'anlasma'];
const macIdMi = id => typeof id === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

/** Odayı kuran tarafın kaydı: süre ve renk son seçilenler */
function odaKur(kod) {
  const renk = D.son.renk === 'r' ? (Math.random() < .5 ? 'w' : 'b') : D.son.renk, sure = D.son.sure;
  D.canli[kod] = { ev: true, kimlik: kodUret(), zaman: Date.now(), oyun: { no: 1, sure, w: null, b: null, evRenk: renk, hamleler: [], kalan: null, sonuc: null } };
  for (const [k] of Object.entries(D.canli).sort((a, b) => b[1].zaman - a[1].zaman).slice(20)) delete D.canli[k];
  sakla();
}

export default function (ana, { yol, sorgu, baslik }) {
  baslik(T('Arkadaşınla oyna', 'Play a friend'));
  if (!kodGecerli(yol[0])) return kurSayfasi(ana);
  // Arkadaş listesinden çağıran kişi buraya ?ev=1 ile gelir
  if (sorgu.get('ev') && !D.canli[yol[0]]) odaKur(yol[0]);
  if (sorgu.has('ev') || sorgu.has('ark')) history.replaceState(null, '', '#/canli/' + yol[0]);
  return odaSayfasi(ana, yol[0], sorgu.get('ark'));
}

function kurSayfasi(ana) {
  ana.innerHTML = `<section class="card orta-kart genis-kart">${kartSahne('ruby', nerdy('wave') + nerdy('hop', '', 'ruby'))}<h1>${T('Arkadaşınla canlı oyna', 'Play a friend live')}</h1>
    <p>${T('Bir bağlantı oluştur, arkadaşına yolla. Açtığı anda oyun başlar. İkinizin de hesap açması gerekmez.', 'Create a link and send it to your friend. The game starts the moment they open it. Neither of you needs an account.')}</p>
    <label class="alan">${T('Adın', 'Your name')}<input id="cAd" maxlength="20" autocomplete="nickname" value="${esc(D.ad)}" placeholder="${T('Oyuncu', 'Player')}"></label>
    <h3>${T('Süre', 'Time')}</h3>${sureHtml()}<h3>${T('Rengin', 'Your colour')}</h3>${renkHtml()}
    <button type="button" class="btn big primary" id="olustur">${simge('link', 20)}${T('Bağlantı oluştur', 'Create link')}</button></section>`;
  sureBagla(ana);
  $('#cAd', ana).addEventListener('input', e => { D.ad = temizAd(e.target.value); sakla(); });
  $('#olustur', ana).addEventListener('click', () => {
    const kod = kodUret(); odaKur(kod); location.hash = '#/canli/' + kod;
  });
}

function odaSayfasi(ana, kod, ark) {
  const ben = D.canli[kod] ||= { ev: false, kimlik: kodUret(), zaman: Date.now(), oyun: null }; sakla();
  if (ark && Object.hasOwn(K.ark, ark)) ben.ark = ark;
  let e = null, renk = null, oda = null, kapali = false, durum = 'baglaniyor', sonHaber = 0, rovans = { ben: false, o: false }, teklif = null, izin = 0, nabiz = 0, evYok = 0;
  const g = () => ben.oyun, rengim = () => (g()?.w?.id === ben.kimlik ? 'w' : g()?.b?.id === ben.kimlik ? 'b' : null);
  const adim = () => (sahipKim() && hesap()?.username) || D.ad || T('Oyuncu', 'Player');
  const merhaba = () => ({ t: 'merhaba', ad: adim(), uye: !!sahipKim() });
  let rakipUye = false, acilanNo = 0, macDene = 0;

  function bildirim(k) {
    const o = g(), s = k.sonuc;
    if (!o.mac || !o.sahip || !renk) return undefined;
    const kazanan = s.kazanan === null ? 0 : (s.kazanan === 0 ? 'w' : 'b') === o.evRenk ? 1 : 2;
    return { id: o.mac, katil: !ben.ev, kazanan, ayrinti: { ev_renk: o.evRenk, kazanan: s.kazanan,
      neden: s.tur, sure: k.sure, ac: k.ac, fen: k.fen, hamleler: [...k.hamleler] } };
  }

  function maciSakla(o, mac) {
    o.mac = mac; sakla();
    if (e?.o.sonuc) void arsivle({ ...e.o, rakip: e.s.rakip }, o.sahip, bildirim(e.o));
  }

  async function maciAc() {
    const o = g();
    if (!ben.ev || !o?.sahip || o.sahip !== sahipKim() || !rakipUye || durum !== 'acik') return;
    if (o.mac) { gonder({ t: 'mac', no: o.no, mac: o.mac }, false); return; }
    if (o.sonuc || acilanNo === o.no || Date.now() < macDene) return;
    acilanNo = o.no; macDene = Date.now() + 20_000;
    const { veri } = await rpc('hn_mac_ac', { p_oyun: 'chessnerd', p_mod: 'canli', p_sahip: o.sahip });
    if (acilanNo === o.no) acilanNo = 0;
    if (g()?.no !== o.no || o.sahip !== sahipKim() || !veri?.ok || !macIdMi(veri.mac)) return;
    maciSakla(g(), veri.mac);
    if (!kapali) gonder({ t: 'mac', no: o.no, mac: veri.mac });
  }

  /* ---------- bekleme ekranı ---------- */
  function bekleme() {
    const bag = adresi('canli/' + kod);
    ana.innerHTML = ben.ev ? `<section class="card orta-kart genis-kart">${kartSahne('classic', nerdy('wave'))}<h1>${T('Arkadaşın bekleniyor', 'Waiting for your friend')}<span class="noktalar"><i>.</i><i>.</i><i>.</i></span></h1><p>${T('Bu bağlantıyı yolla. Sayfayı açık tut, oyun kendiliğinden başlar.', 'Send this link. Keep this page open and the game will start by itself.')}</p><div class="bag-satir"><input readonly id="bag" value="${esc(bag)}" aria-label="${T('Oyun bağlantısı', 'Game link')}"><button type="button" class="btn primary" id="bagK">${simge('copy', 18)}${T('Kopyala', 'Copy')}</button>${navigator.share ? `<button type="button" class="btn" id="bagP">${simge('paylas', 18)}${T('Yolla', 'Share')}</button>` : ''}</div><p class="muted small">${g().sure || '∞'} · ${g().evRenk === 'w' ? T('Sen beyazsın', 'You are White') : T('Sen siyahsın', 'You are Black')}</p><p class="baglanti-durum small muted"></p></section>`
      : `<section class="card orta-kart">${kartSahne('stardust', nerdy('think'))}<h1>${T('Oyuna bağlanıyor', 'Joining the game')}<span class="noktalar"><i>.</i><i>.</i><i>.</i></span></h1><p class="ev-yok" hidden>${T('Oyunu kuran kişi şu an sayfada değil. O açınca oyun başlar.', 'The person who created the game is not on the page right now. The game starts when they open it.')}</p><p class="baglanti-durum small muted"></p></section>`;
    canlandir(ana);
    $('#bagK', ana)?.addEventListener('click', () => kopyala(bag, T('Bağlantı kopyalandı', 'Link copied'))); $('#bagP', ana)?.addEventListener('click', () => navigator.share({ title: 'ChessNerd', url: bag }).catch(() => { })); $('#bag', ana)?.addEventListener('focus', ev => ev.target.select());
  }

  /* ---------- oyun ekranı ---------- */
  function ac() {
    e?.sil(); const o = g(); renk = rengim(); const [dk, ek] = o.sure ? o.sure.split('+').map(Number) : [0, 0], id = `c-${kod}-${o.no}`, eski = oyunBul(id);
    if (renk && o.sahip === undefined) { o.sahip = sahipKim(); sakla(); }
    const f = Object.hasOwn(K.ark, ben.ark) ? K.ark[ben.ark] : null;
    const ad = renk ? o[renk === 'w' ? 'b' : 'w'].ad : `${o.w.ad} – ${o.b.ad}`;
    const rakip = f ? { ad, kanal: f.kanal, id: f.id } : { ad };
    const kayit = { id, tur: 'canli', seviye: 0, ben: renk, sure: o.sure, ek: ek * 1000, kalan: o.sure ? (o.kalan ? [...o.kalan] : [dk * 60000, dk * 60000]) : null, bas: BASLANGIC, fen: BASLANGIC, hamleler: [...o.hamleler], saatler: eski?.saatler?.length === o.hamleler.length ? eski.saatler : o.hamleler.map(() => 0), sonuc: null, yardim: 0, zaman: eski?.zaman || Date.now(), bitis: eski?.bitis, ad };
    ana.replaceChildren();
    e = new Ekran(ana, kayit, {
      kisi: { w: { ad: o.w.ad, tema: renk === 'b' ? 'ruby' : '' }, b: { ad: o.b.ad, tema: renk === 'b' ? '' : 'ruby' } }, yon: renk || 'w', onsoz: D.ayar.onsoz, benMi: x => x === renk, kayit: !!renk,
      yan: `<div class="canli-durum"><span class="nokta"></span><span></span></div>${renk ? `<div class="tepkiler" role="group" aria-label="${T('Tepki yolla', 'Send a reaction')}">${TEPKI.map(([h, tr, en]) => `<button type="button" class="chip" data-tepki="${h}">${T(tr, en)}</button>`).join('')}</div>` : `<p class="muted">${T('İzliyorsun', 'You are watching')}</p>`}`,
      eylem: '<div class="teklif-yer"></div><div class="eylem-dugme"></div>', onHamle: benimHamlem, onSure: sureBitti, bildirim, rakip,
    });
    e.sahip = o.sahip ?? null;
    e.dondur = () => { }; // canlı oyunda saat, sayfadan çıkınca durmaz
    canlandir(ana); dugmeler(); durumYaz();
    if (o.sonuc) { e.bitir(o.sonuc, { sessiz: true }); dugmeler(); } else { e.saatBaslat(o.hamleler.length >= 2 && o.t0 ? Math.max(0, Date.now() - o.t0) : 0); e.izinVer(renk); if (!o.hamleler.length) cal('basla'); }
  }
  function dugmeler() {
    if (!e) return; const y = $('.eylem-dugme', ana), d = (is, i, tr, en, s = '') => `<button type="button" class="btn small ${s}" data-is="${is}">${simge(i, 18)}<span>${T(tr, en)}</span></button>`;
    y.innerHTML = g().sonuc ? (renk ? d('rovans', 'refresh', rovans.ben ? 'Bekleniyor…' : 'Rövanş', rovans.ben ? 'Waiting…' : 'Rematch', 'primary') + `<a class="btn small" href="#/analiz/oyun/${e.o.id}">${simge('chart', 18)}<span>${T('İncele', 'Review')}</span></a>` : '') + d('pgn', 'copy', 'PGN', 'PGN') : renk ? d('berabere', 'el', teklif === 'ben' ? 'Teklif ettin' : 'Beraberlik', teklif === 'ben' ? 'Offered' : 'Draw') + d('terk', 'flag', 'Terk et', 'Resign', 'danger') : '';
    const t = $('.teklif-yer', ana); t.innerHTML = !renk ? '' : teklif === 'o' && !g().sonuc ? `<div class="teklif"><p>${T('Rakibin beraberlik istiyor.', 'Your opponent offers a draw.')}</p>${d('kabul', 'el', 'Kabul', 'Accept', 'primary')}${d('ret', 'close', 'Hayır', 'Decline')}</div>` : rovans.o && !rovans.ben && g().sonuc ? `<div class="teklif"><p>${T('Rakibin rövanş istiyor!', 'Your opponent wants a rematch!')}</p></div>` : '';
  }
  function durumYaz() {
    const var_ = Date.now() - sonHaber < 26000, y = durum !== 'acik' ? T('Bağlanıyor…', 'Connecting…') : !renk ? T('Bağlı', 'Connected') : var_ ? T('Rakibin burada', 'Your opponent is here') : T('Rakibinin bağlantısı koptu', 'Your opponent is offline');
    const k = $('.canli-durum', ana); if (k) { k.className = 'canli-durum ' + (durum !== 'acik' ? 'bekle' : var_ || !renk ? 'iyi' : 'yok'); k.lastChild.textContent = y; }
    if (e && renk) { const rr = renk === 'w' ? 'b' : 'w'; e.serit[rr].classList.toggle('uzakta', !var_ || durum !== 'acik'); e.serit[renk].classList.toggle('uzakta', durum !== 'acik'); }
    const b = $('.baglanti-durum', ana); if (b) b.textContent = durum === 'acik' ? '' : durum === 'koptu' ? T('Bağlantı koptu, yeniden deneniyor.', 'Connection lost, retrying.') : T('Bağlanıyor…', 'Connecting…');
  }

  /* ---------- mesajlar ---------- */
  const gonder = (m, kuyrukla) => oda.gonder({ ...m, k: ben.kimlik }, kuyrukla);
  const durumMesaji = () => { const o = g(); return { t: 'durum', no: o.no, sure: o.sure, w: o.w, b: o.b, evRenk: o.evRenk, h: o.hamleler, kalan: o.kalan, gecen: o.t0 ? Date.now() - o.t0 : 0, sonuc: o.sonuc }; };
  const oyuncuMu = id => g() && (g().w?.id === id || g().b?.id === id);
  function sonucOku(s) { return s && SONUC.includes(s.tur) && [0, 1, null].includes(s.kazanan) ? { tur: s.tur, kazanan: s.kazanan } : null; }
  function mesaj(m) {
    if (kapali || typeof m.k !== 'string' || m.k === ben.kimlik) return;
    const o = g(); if (oyuncuMu(m.k)) { sonHaber = Date.now(); if (e) durumYaz(); }
    if (m.t === 'merhaba') {
      if (ben.ev && o && !(o.w && o.b)) { // ilk gelen, boş yere oturur
        const kisi = { id: m.k, ad: temizAd(m.ad) || T('Misafir', 'Guest') }, benimki = { id: ben.kimlik, ad: adim() };
        o[o.evRenk] = benimki; o[o.evRenk === 'w' ? 'b' : 'w'] = kisi; o.kalan = null; sonHaber = Date.now(); sakla(); cal('haber'); ac();
      }
      if (oyuncuMu(m.k)) rakipUye = m.uye === true;
      if (o?.w && o?.b && (rengim() || ben.ev)) gonder(durumMesaji(), false);
      void maciAc();
      return;
    }
    if (m.t === 'durum') return durumGeldi(m);
    if (!e || !oyuncuMu(m.k)) return;
    const onun = o.w.id === m.k ? 'w' : 'b';
    if (m.t === 'mac' && !ben.ev && renk && o.sahip && o.sahip === sahipKim() && m.no === o.no
      && onun === o.evRenk && !o.mac && macIdMi(m.mac)) {
      maciSakla(o, m.mac);
      void rpc('hn_mac_katil', { p_mac: m.mac, p_sahip: o.sahip });
    } else if (m.t === 'hamle') {
      if (m.no !== o.no || o.sonuc) return;
      if (m.n > o.hamleler.length) return gonder(merhaba(), false); // arada kaçan hamle var, durumu iste
      if (m.n < o.hamleler.length || (e.k.sira ? 'b' : 'w') !== onun || typeof m.u !== 'string') return;
      const kalan = o.sure && Number.isFinite(m.kalan) ? Math.max(0, Math.min(m.kalan, 36e5)) : null;
      if (!e.oyna(m.u, { rakip: true, kalan })) return;
      hamleOldu(); if (e.tahta.onsoz) setTimeout(() => { if (!kapali && !o.sonuc) e.tahta.onsozOyna(); }, 60);
    } else if (m.t === 'bitti' && m.no === o.no && !o.sonuc) {
      const s = sonucOku(m.sonuc); if (!s) return; const r = onun === 'w' ? 0 : 1;
      const gecerli = s.tur === 'terk' ? s.kazanan === 1 - r : s.tur === 'anlasma' ? s.kazanan === null && (!renk || teklif === 'ben') : s.tur === 'sure' ? o.sure && e.isler !== null && e.kalan(e.isler) < 4000 && e.sureSonucu(e.isler).kazanan === s.kazanan : false; // mat, pat gibi sonuçları herkes kendisi hesaplar
      if (gecerli) bitir(s); else gonder(durumMesaji(), false);
    } else if (m.t === 'nabiz') { rakipUye = m.uye === true; void maciAc(); }
    else if (m.t === 'berabere' && renk) { teklif = m.v ? 'o' : null; if (!m.v) bildir(T('Beraberliği kabul etmedi', 'Draw declined')); else cal('haber'); dugmeler(); }
    else if (m.t === 'rovans' && renk && o.sonuc) { rovans.o = true; cal('haber'); dugmeler(); if (rovans.ben) yeniOyun(); }
    else if (m.t === 'tepki') { const t = TEPKI.find(x => x[0] === m.h); if (t) tepkiGoster(onun, t); }
  }
  function durumGeldi(m) {
    const kisi = p => (p && typeof p.id === 'string' ? { id: p.id, ad: temizAd(p.ad) || T('Oyuncu', 'Player') } : null), w = kisi(m.w), b = kisi(m.b), o = g();
    if (!w || !b || !Array.isArray(m.h) || !SURELER.includes(m.sure) || !Number.isInteger(m.no) || (m.k !== w.id && m.k !== b.id)) return;
    if (o?.w && o?.b && (o.w.id + o.b.id !== w.id + b.id && o.w.id + o.b.id !== b.id + w.id)) return; // başka iki kişinin oyunu buraya yazılamaz
    if (o?.w && (m.no < o.no || (m.no === o.no && (m.h.length < o.hamleler.length || (m.h.length === o.hamleler.length && (e && (!m.sonuc || o.sonuc))))))) { if (m.no < o.no || m.h.length < o.hamleler.length) { if (rengim()) gonder(durumMesaji(), false); } return; }
    const k = new Konum(); for (const u of m.h) { const x = typeof u === 'string' && k.uciOku(u); if (!x) return; k.yap(x); } // baştan sona kurallı mı
    const kalan = m.sure && Array.isArray(m.kalan) && m.kalan.length === 2 && m.kalan.every(Number.isFinite) ? m.kalan.map(x => Math.max(0, Math.min(x, 36e5))) : null, ilk = !o?.w || m.no !== o.no;
    ben.oyun = { no: m.no, sure: m.sure, w, b, evRenk: m.evRenk === 'b' ? 'b' : 'w', hamleler: m.h.slice(), kalan, t0: Date.now() - (Number.isFinite(m.gecen) ? Math.max(0, m.gecen) : 0), sonuc: k.sonuc() || sonucOku(m.sonuc), ...(!ilk && { mac: o.mac, sahip: o.sahip }) };
    if (ilk) { rovans = { ben: false, o: false }; $$('dialog.sonuc-pencere').forEach(d => d.close()); } teklif = null; sonHaber = Date.now(); sakla(); ac();
  }

  /* ---------- hamle ve bitiş ---------- */
  function hamleOldu() { const o = g(); o.hamleler = [...e.o.hamleler]; o.kalan = e.o.kalan ? [...e.o.kalan] : null; o.t0 = Date.now(); if (teklif) { teklif = null; dugmeler(); } sakla(); const s = e.k.sonuc(); if (s) bitir(s); else e.izinVer(renk); }
  function benimHamlem(u) { const o = g(); if (o.sonuc || !e.oyna(u)) return; gonder({ t: 'hamle', no: o.no, n: o.hamleler.length, u: e.o.hamleler.at(-1), kalan: e.o.kalan?.[renk === 'w' ? 0 : 1] }); hamleOldu(); }
  function sureBitti(r) {
    if (g().sonuc || !renk) return; const s = e.sureSonucu(r), benim = r === (renk === 'w' ? 0 : 1); if (izin) return;
    // Kendi sürem bittiyse hemen; rakibinki bittiyse hamlesi yolda olabilir, biraz bekle
    izin = setTimeout(() => { izin = 0; if (kapali || g().sonuc || e.isler !== r || e.kalan(r) > 0) return; gonder({ t: 'bitti', no: g().no, sonuc: s }); bitir(s); }, benim ? 0 : 1500);
  }
  function bitir(s) {
    const o = g(); if (o.sonuc) return; o.sonuc = s; o.kalan = e.o.kalan ? [0, 1].map(r => e.kalan(r)) : null; teklif = null; sakla(); e.bitir(s); dugmeler();
    const k = s.kazanan, kazandi = renk && k === (renk === 'w' ? 0 : 1), kaybetti = renk && k !== null && !kazandi; if (renk) basar('canli');
    setTimeout(() => {
      if (kapali) return; cal(kazandi ? 'kazan' : kaybetti ? 'kaybet' : 'berabere'); if (kazandi) konfeti(); const [b, n] = sonucYazi(s, renk);
      const p = pencere(`<div class="sonuc">${nerdy(kazandi ? 'cheer' : kaybetti ? 'sad' : 'clap', 'dev')}<h2>${b}</h2><p>${n}.</p><div class="sonuc-dugme">${renk ? `<button type="button" class="btn primary big" data-kapat="rovans">${simge('refresh', 20)}${T('Rövanş', 'Rematch')}</button><button type="button" class="btn big" data-kapat="incele">${simge('chart', 20)}${T('Oyunu incele', 'Review game')}</button>` : ''}</div></div>`, { sinif: 'sonuc-pencere', ad: b });
      p.soz.then(v => { if (kapali) return; if (v === 'rovans') IS.rovans(); else if (v === 'incele') location.hash = '#/analiz/oyun/' + e.o.id + '?incele=1'; });
    }, s.tur === 'mat' ? 1500 : 400);
  }
  function yeniOyun() { // yalnızca kuran kişi yeni oyunu açar, öteki "durum" mesajıyla alır
    if (!ben.ev) return; const o = g();
    ben.oyun = { no: o.no + 1, sure: o.sure, w: o.b, b: o.w, evRenk: o.evRenk === 'w' ? 'b' : 'w', hamleler: [], kalan: null, t0: Date.now(), sonuc: null }; rovans = { ben: false, o: false }; macDene = 0; sakla(); $$('dialog.sonuc-pencere').forEach(d => d.close()); ac(); gonder(durumMesaji()); void maciAc();
  }
  function tepkiGoster(r, t) { const n = $('.nerdy', e.serit[r]); WN.nerdyReact(n, t[0], 2200); WN.nerdySay(n, T(t[1], t[2]), 2600); }
  const IS = {
    async terk() { if (await sor(T('Oyunu bırakıyor musun?', 'Resign the game?'), T('Rakibin kazanır.', 'Your opponent wins.'), T('Terk et', 'Resign'), { tehlike: true }) && !g().sonuc && !kapali) { const s = { tur: 'terk', kazanan: renk === 'w' ? 1 : 0 }; gonder({ t: 'bitti', no: g().no, sonuc: s }); bitir(s); } },
    berabere() { if (teklif || g().hamleler.length < 2) return; teklif = 'ben'; gonder({ t: 'berabere', v: 1 }); dugmeler(); },
    kabul() { const s = { tur: 'anlasma', kazanan: null }; gonder({ t: 'bitti', no: g().no, sonuc: s }); bitir(s); },
    ret() { teklif = null; gonder({ t: 'berabere', v: 0 }); dugmeler(); },
    rovans() { if (rovans.ben) return; rovans.ben = true; gonder({ t: 'rovans' }); dugmeler(); if (rovans.o) yeniOyun(); },
    pgn() { pgnKopyala(e.o); },
  };
  const tikla = ev => { const is = ev.target.closest('[data-is]')?.dataset.is, t = ev.target.closest('[data-tepki]')?.dataset.tepki; if (is) IS[is]?.(); if (t && !tikla.dur) { tikla.dur = setTimeout(() => { tikla.dur = 0; }, 1200); const x = TEPKI.find(y => y[0] === t); gonder({ t: 'tepki', h: t }, false); tepkiGoster(renk, x); } };
  ana.addEventListener('click', tikla);

  if (g()?.w && g()?.b) ac(); else bekleme();
  oda = new Oda(kod, { mesaj: m => { try { mesaj(m); } catch (x) { console.error(x); } }, durum: d => { durum = d; durumYaz(); if (d === 'acik') gonder(merhaba()); } });
  nabiz = setInterval(() => {
    if (kapali) return;
    if (rengim()) gonder({ t: 'nabiz', uye: !!g().sahip && g().sahip === sahipKim() }, false); else if (!g()?.w && !ben.ev && durum === 'acik') { gonder(merhaba(), false); if (++evYok > 0) { const x = $('.ev-yok', ana); if (x) x.hidden = false; } }
    durumYaz();
  }, 9000);
  return () => { kapali = true; clearInterval(nabiz); clearTimeout(izin); ana.removeEventListener('click', tikla); oda.kapat(); e?.sil(); };
}
