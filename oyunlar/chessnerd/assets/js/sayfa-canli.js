// Arkadaşla canlı oyun. Oda kodunu bilen girer: ilk giren iki kişi oynar, sonrakiler izler.
// Puansız oyunda iki tarayıcı birbirinin hamlesini denetler ve iki üye biten maçı aynı kimlikle bildirir.
// Puanlı oyunda hakem sunucudur (puanli.js): saat, sonuç ve rating oradan gelir, bağlantı kopunca oyun oradan yüklenir.
import { kartSahne } from './arena.js?v=35';
import { D, sakla, oyunBul } from './kayit.js?v=35';
import { T } from './dil.js?v=35';
import { $, $$, esc, simge, nerdy, canlandir, bildir, pencere, sor, konfeti, kopyala, adresi } from './parca.js?v=35';
import { Ekran, sonucYazi } from './ekran.js?v=35';
import { Oda, kodUret, kodGecerli, odaKur } from './canli.js?v=35';
import { oynaSekme } from './oyna-sekme.js?v=35';
import { sureHtml, renkHtml, sureBagla } from './secici.js?v=35';
import { SURELER } from './rakipler.js?v=35';
import { BASLANGIC, Konum } from './satranc.js?v=35';
import { pgnKopyala } from './baglanti.js?v=35';
import { cal } from './ses.js?v=35';
import { basar } from './basarim.js?v=35';
import { ben as hesap, rpc, degisince, dokun } from '../../../ortak/js/hesap.js?v=33';
import { K } from '../../../ortak/js/arkadas.js?v=33';
import { arsivle, sahipKim } from './gecmis.js?v=35';
import { hakem, sunucuIstegi, puanliHazir, ratingOku, ratingYazi, degisim, turAdi, turKimligi, secimHtml, secimBagla, davetKarti } from './puanli.js?v=35';

const TEPKI = [['wave', 'Selam!', 'Hi!'], ['clap', 'Güzel hamle!', 'Nice move!'], ['laugh', 'Ha ha!', 'Ha ha!'], ['think', 'Düşünüyorum…', 'Thinking…'], ['surprise', 'Yok artık!', 'No way!'], ['panic', 'Eyvah!', 'Uh-oh!'], ['love', 'Çok iyisin', 'You are great'], ['no', 'Olmaz!', 'Nope!']];
const temizAd = a => String(a ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20);
const SONUC = ['mat', 'pat', 'yetersiz', 'tekrar', 'elli', 'terk', 'sure', 'anlasma'];
const macIdMi = id => typeof id === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

export default function (ana, { yol, sorgu, baslik }) {
  baslik(kodGecerli(yol[0]) ? T('Canlı oyun', 'Live game') : T('Arkadaşınla oyna', 'Play a friend'));
  if (!kodGecerli(yol[0])) return kurSayfasi(ana);
  // Arkadaş listesinden çağıran kişi buraya ?ev=1 ile gelir
  if (sorgu.get('ev') && !D.canli[yol[0]]) odaKur(yol[0]);
  if (sorgu.has('ev') || sorgu.has('ark')) history.replaceState(null, '', '#/canli/' + yol[0]);
  return odaSayfasi(ana, yol[0], sorgu.get('ark'));
}

function kurSayfasi(ana) {
  ana.innerHTML = `${oynaSekme('canli')}<section class="card orta-kart genis-kart"><h1>${T('Arkadaşınla oyna', 'Play a friend')}</h1>
    <label class="alan">${T('Adın', 'Your name')}<input id="cAd" maxlength="20" autocomplete="nickname" value="${esc(D.ad)}" placeholder="${T('Oyuncu', 'Player')}"></label>
    <h3>${T('Süre', 'Time')}</h3>${sureHtml()}<h3>${T('Rengin', 'Your colour')}</h3>${renkHtml()}
    ${secimHtml()}
    <button type="button" class="btn big primary" id="olustur">${simge('link', 20)}${T('Bağlantı oluştur', 'Create link')}</button></section>`;
  const tazele = secimBagla(ana, () => ({ secili: !!D.son.puanli, sure: D.son.sure }), () => { });
  sureBagla(ana, () => void tazele());
  const birak = degisince(() => void tazele());
  $('#cAd', ana).addEventListener('input', e => { D.ad = temizAd(e.target.value); sakla(); });
  $('#olustur', ana).addEventListener('click', () => {
    const kod = kodUret(); odaKur(kod); location.hash = '#/canli/' + kod;
  });
  return birak;
}

function odaSayfasi(ana, kod, ark) {
  const ben = D.canli[kod] ||= { ev: false, kimlik: kodUret(), zaman: Date.now(), oyun: null }; sakla();
  if (ark && Object.hasOwn(K.ark, ark)) ben.ark = ark;
  let e = null, renk = null, oda = null, kapali = false, durum = 'baglaniyor', sonHaber = 0, rovans = { ben: false, o: false }, teklif = null, izin = 0, nabiz = 0, evYok = 0;
  const g = () => ben.oyun, rengim = () => (g()?.w?.id === ben.kimlik ? 'w' : g()?.b?.id === ben.kimlik ? 'b' : null);
  const adim = () => (sahipKim() && hesap()?.username) || D.ad || T('Oyuncu', 'Player');
  const merhaba = () => ({ t: 'merhaba', ad: adim(), uye: !!sahipKim() });
  let rakipUye = false, acilanNo = 0, macDene = 0;
  /* puanlı: h hakem · davet: katılanın gördüğü çağrı · konuk: kuranın beklettiği arkadaş */
  let h = null, davet = null, konuk = null, konukIster = false, davetSuruyor = false, katilimBakiliyor = false, katiliyor = false;
  let once = null, sonYoklama = 0, ratingDeneme = 0, hakemKopuk = false;
  const puanli = () => !!g()?.sunucu && !!rengim();
  const sahibim = () => g()?.sahip === sahipKim();
  const bittiMi = () => !!(g()?.sonuc || g()?.iptal);
  const yokla = () => { if (Date.now() - sonYoklama < 1500) return; sonYoklama = Date.now(); void h?.esitle(); };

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
    ana.innerHTML = ben.eslesme ? `<section class="card orta-kart eslesme"><i class="arama-halka buyuk" aria-hidden="true"></i><h1>${T('Rakibin geliyor', 'Your opponent is joining')}</h1><div class="konuk-kutu" role="status"></div><p class="baglanti-durum small muted"></p><div class="eylem-dugme"><button type="button" class="btn" data-yeniden-ara>${T('Başka rakip bul', 'Find someone else')}</button></div></section>`
      : ben.ev ? `<section class="card orta-kart genis-kart">${kartSahne('classic', nerdy('wave'))}<h1>${T('Arkadaşın bekleniyor', 'Waiting for your friend')}<span class="noktalar"><i>.</i><i>.</i><i>.</i></span></h1><div class="bag-satir"><input readonly id="bag" value="${esc(bag)}" aria-label="${T('Oyun bağlantısı', 'Game link')}"><button type="button" class="btn primary" id="bagK">${simge('copy', 18)}${T('Kopyala', 'Copy')}</button>${navigator.share ? `<button type="button" class="btn" id="bagP">${simge('paylas', 18)}${T('Yolla', 'Share')}</button>` : ''}</div><p class="muted small">${g().sure || '∞'} · ${g().evRenk === 'w' ? T('Beyaz', 'White') : T('Siyah', 'Black')}</p>${secimHtml()}<div class="konuk-kutu" role="status"></div><p class="baglanti-durum small muted"></p></section>`
      : `<section class="card orta-kart">${kartSahne('stardust', nerdy('think'))}<h1>${T('Oyuna bağlanıyor', 'Joining the game')}<span class="noktalar"><i>.</i><i>.</i><i>.</i></span></h1><p class="ev-yok" hidden>${T('Oyunu kuran kişi çevrimdışı.', 'The host is offline.')}</p><p class="baglanti-durum small muted"></p></section>`;
    canlandir(ana);
    $('#bagK', ana)?.addEventListener('click', () => kopyala(bag, T('Bağlantı kopyalandı', 'Link copied'))); $('#bagP', ana)?.addEventListener('click', () => navigator.share({ title: 'ChessNerd', url: bag }).catch(() => { })); $('#bag', ana)?.addEventListener('focus', ev => ev.target.select());
    if (ben.ev) { void secimTazele?.(); konukYaz(); }
  }

  /* ---------- puanlı: oyun başlamadan ---------- */
  let secimTazele = null;
  /** Arkadaş geldi ama puanlı başlayamıyor: kuran ne olduğunu görür ve isterse puansız başlatır */
  function konukYaz(hata) {
    const y = $('.konuk-kutu', ana); if (!y || !konuk) return;
    const yazi = konukIster ? T('Arkadaşın puansız oynamak istiyor.', 'Your friend wants to play casual.')
      : hata ? T('Puanlı oyun açılamadı.', 'Could not open a rated game.')
        : !konuk.uye ? T('Arkadaşın giriş yapmamış. Puanlı oynamak için giriş yapması gerek.', 'Your friend is not signed in. Rated games need an account.')
          : T('Arkadaşın katılması bekleniyor.', 'Waiting for your friend to join.');
    y.innerHTML = `<div class="teklif konuk"><p>${esc(konuk.ad)}: ${yazi}</p><button type="button" class="btn small" data-puansiz-baslat>${T('Puansız başlat', 'Start casual')}</button></div>`;
  }
  /** Puansız oyun: ilk gelen, boş yere oturur */
  function oturt() {
    const o = g(); if (!konuk || (o.w && o.b)) return;
    davetBirak(); o.puanli = false;
    const kisi = { id: konuk.id, ad: konuk.ad }, benimki = { id: ben.kimlik, ad: adim() };
    o[o.evRenk] = benimki; o[o.evRenk === 'w' ? 'b' : 'w'] = kisi; o.kalan = null; rakipUye = konuk.uye; sonHaber = Date.now(); sakla(); cal('haber'); ac();
    gonder(durumMesaji(), false); void maciAc();
  }
  /** Açılmış ama katılınmamış sunucu oyunu iptal edilir */
  function davetBirak() { if (!ben.davet) return; void sunucuIstegi({ is: 'terk', oyun: ben.davet.oyun }); delete ben.davet; sakla(); }
  function davetYolla(d = ben.davet) { if (d) gonder({ t: 'davet', no: d.no, oyun: d.oyun, sure: g().sure, evRenk: d.evRenk, ad: hesap()?.username || adim() }, false); }
  /** Kuran: sunucuda oyunu açar ve arkadaşı çağırır */
  async function davetAc(no, evRenk) {
    if (davetSuruyor) return;
    if (ben.davet?.no === no) return davetYolla();
    davetSuruyor = true;
    const r = await sunucuIstegi({ is: 'ac', sure: g().sure, renk: evRenk });
    davetSuruyor = false;
    if (kapali) return;
    if (r.hata) { bildir(T('Puanlı oyun açılamadı.', 'Could not open a rated game.')); konukYaz(r.hata); rovansBirak(); return; }
    ben.davet = { oyun: r.oyun.id, no, evRenk }; sakla(); davetYolla(); konukYaz();
  }
  /** Rövanş kurulamadı: düğme "Bekleniyor"da kalmasın */
  function rovansBirak() { if (!g()?.w) return; rovans = { ben: false, o: false }; dugmeler(); }
  async function davetEt() {
    const o = g(); if (davetSuruyor) return;
    const hazir = !!o.sure && await puanliHazir();
    if (kapali || g() !== o || (o.w && o.b)) return;
    if (!o.puanli || !hazir) return oturt(); // misafir kuran ya da sunucu yok: eskisi gibi
    konukYaz();
    if (!konuk.uye) return davetYolla({ no: o.no, oyun: null, evRenk: o.evRenk });
    await davetAc(o.no, o.evRenk);
  }
  /** Kuran: arkadaş "katıldım" dedi; sunucudan doğrulanır */
  async function katilimBak(konukKimlik) {
    const d = ben.davet; if (!d || katilimBakiliyor) return;
    katilimBakiliyor = true;
    const r = await sunucuIstegi({ is: 'sure', oyun: d.oyun });
    katilimBakiliyor = false;
    if (kapali || ben.davet !== d || r.hata) return;
    if (r.oyun.durum === 'bekliyor') return davetYolla();
    delete ben.davet; sakla();
    if (r.oyun.durum === 'iptal' && !(r.oyun.beyaz_ad && r.oyun.siyah_ad)) { if (konuk) void davetEt(); return; }
    puanliBaslat(r.oyun, d.no, d.evRenk, ben.kimlik, konukKimlik);
  }
  /** Katılan: Puanlı yazısını, iki rating'i ve düğmeyi gösterir */
  function davetCiz() {
    const d = davet; if (!d) return;
    e?.sil(); e = null;
    const renkYazi = d.evRenk === 'w' ? T('Sen siyahsın', 'You are Black') : T('Sen beyazsın', 'You are White');
    const ciz = () => { ana.innerHTML = `<section class="card orta-kart genis-kart davet">${kartSahne('classic', nerdy('wave'))}${davetKarti({ davet: d, renkYazi, kurucu: d.kurucu, benim: d.benim })}<p class="baglanti-durum small muted"></p></section>`; canlandir(ana); };
    ciz();
    const tur = turKimligi(d.sure), uye = sahipKim() ? hesap().username : null;
    if (!uye) return;
    void Promise.all([ratingOku(d.ad), ratingOku(uye)]).then(([a, b]) => {
      if (kapali || davet !== d) return;
      d.kurucu = ratingYazi(a?.[tur]); d.benim = ratingYazi(b?.[tur]); ciz();
    });
  }
  function davetGeldi(m) {
    const o = g();
    if (ben.ev || typeof m.ad !== 'string' || !Number.isInteger(m.no) || !m.sure || !SURELER.includes(m.sure) || !['w', 'b'].includes(m.evRenk) || (m.oyun !== null && !macIdMi(m.oyun))) return;
    if (m.oyun && o?.sunucu === m.oyun) return gonder({ t: 'katildi', oyun: m.oyun }, false);
    if (o?.w) { if (!rengim() || m.no !== o.no + 1 || !oyuncuMu(m.k)) return; }
    const d = { k: m.k, no: m.no, oyun: m.oyun, sure: m.sure, evRenk: m.evRenk, ad: temizAd(m.ad) };
    if (d.oyun && (o?.w ? rovans.ben : ben.eslesme)) return void katil(d); // rövanşı iki taraf da istedi ya da lobide puanlı arandı
    if (davet && davet.oyun === d.oyun && davet.no === d.no && davet.k === d.k) return;
    davet = d; davetCiz();
  }
  async function katil(d) {
    if (katiliyor || !d?.oyun) return;
    katiliyor = true;
    const r = await sunucuIstegi({ is: 'katil', oyun: d.oyun });
    katiliyor = false;
    if (kapali) return;
    if (r.hata) {
      bildir(r.hata === 'err_dolu' ? T('Bu oyunda yer kalmadı.', 'This game is full.') : T('Oyuna katılınamadı.', 'Could not join the game.'));
      if (['err_sure', 'err_oyun', 'err_bitti'].includes(r.hata)) { gonder({ t: 'davet-eski', oyun: d.oyun }); davet = null; if (!g()?.w) bekleme(); } else if (davet) davetCiz();
      return;
    }
    puanliBaslat(r.oyun, d.no, d.evRenk, d.k, ben.kimlik);
    gonder({ t: 'katildi', oyun: r.oyun.id });
  }
  function puanliBaslat(S, no, evRenk, kurucuKimlik, konukKimlik) {
    const kisi = (id, ad) => ({ id, ad: temizAd(ad) || T('Oyuncu', 'Player') });
    ben.oyun = { no, sure: S.sure, evRenk, w: kisi(evRenk === 'w' ? kurucuKimlik : konukKimlik, S.beyaz_ad), b: kisi(evRenk === 'w' ? konukKimlik : kurucuKimlik, S.siyah_ad),
      hamleler: [...S.hamleler], kalan: [S.beyaz_ms, S.siyah_ms], t0: Date.now(), sonuc: null, puanli: true, sunucu: S.id, sahip: sahipKim() };
    davet = null; konuk = null; konukIster = false; rovans = { ben: false, o: false }; teklif = null; macDene = 0; once = null; ratingDeneme = 0; sonHaber = Date.now();
    $$('dialog.sonuc-pencere').forEach(d => d.close()); sakla(); cal('haber'); ac();
    uygula(S, null, { sorulan: 0 });
  }

  /* ---------- puanlı: sunucunun söylediği ---------- */
  function hakemKur() {
    const o = g();
    if (!puanli() || !sahibim()) { h?.kapat(); h = null; return; }
    if (h?.id === o.sunucu) return;
    h?.kapat(); hakemKopuk = false;
    h = hakem(o.sunucu, {
      uygula, sayi: () => g().hamleler.length,
      kopuk: evet => { hakemKopuk = evet; durumYaz(); },
      ret: kod => {
        if (kod === 'oturum') bildir(T('Oturumun kapandı. Oyuna devam etmek için giriş yap.', 'You were signed out. Sign in to continue the game.'));
        else if (kod === 'err_oyun') bildir(T('Oyun sunucuda bulunamadı.', 'The game was not found on the server.'));
      },
      gitti: (no, veri) => {
        const o = g(); if (o.giden?.no === no) { delete o.giden; sakla(); }
        gonder({ t: 'hamle', no: o.no, n: no - 1, u: o.hamleler[no - 1], kalan: veri.oyun?.[renk === 'w' ? 'beyaz_ms' : 'siyah_ms'] });
      },
    });
    // Sayfa kapanmadan gidemeyen hamle yeniden yollanır; sunucu aynısını iki kez yazmaz.
    if (o.giden && o.giden.no === o.hamleler.length) void h.hamle(o.giden.no, o.giden.uci); else delete o.giden;
    void h.esitle();
  }
  function uygula(S, rating, { sorulan, zorla }) {
    const o = g();
    if (kapali || !e || !o || S.id !== o.sunucu) return;
    const l = S.hamleler, onek = o.hamleler.every((u, i) => i >= l.length || u === l[i]);
    if (!zorla && onek && l.length < o.hamleler.length && l.length >= sorulan) return; // soru yoldayken yeni hamle geldi
    const kalan = S.beyaz_ms === null ? null : [S.beyaz_ms, S.siyah_ms];
    const sonuc = S.durum === 'bitti' ? { tur: S.neden, kazanan: S.kazanan === null ? null : S.kazanan === 'w' ? 0 : 1 } : null;
    const iptal = S.durum === 'iptal';
    o.ilkSon = Number.isFinite(S.ilk_ms) ? Date.now() + S.ilk_ms : null;
    if (rating) ratingAl(rating);
    const yeniTeklif = !sonuc && !iptal && S.teklif ? (S.teklif === renk ? 'ben' : 'o') : null;
    const farkli = !onek || l.length < o.hamleler.length || l.length > o.hamleler.length + 1 || (!!o.sonuc && (!sonuc || sonuc.tur !== o.sonuc.tur || sonuc.kazanan !== o.sonuc.kazanan));
    if (farkli) { o.hamleler = [...l]; o.sonuc = null; delete o.iptal; o.kalan = kalan; o.t0 = Date.now(); delete o.giden; ac(); }
    else if (l.length > o.hamleler.length) {
      if (e.oyna(l.at(-1), { rakip: true })) { o.hamleler = [...e.o.hamleler]; if (e.tahta.onsoz) setTimeout(() => { if (!kapali && !bittiMi()) e.tahta.onsozOyna(); }, 60); }
      else { o.hamleler = [...l]; ac(); }
    }
    if (yeniTeklif === 'o' && teklif !== 'o') cal('haber');
    teklif = yeniTeklif;
    if (kalan && !o.sonuc && !o.iptal) { e.o.kalan = [...kalan]; o.kalan = [...kalan]; o.t0 = Date.now(); e.saatBaslat(); }
    if (sonuc && !o.sonuc) bitir(sonuc);
    else if (iptal && !o.iptal) iptalEt();
    else if (!sonuc && !iptal) e.izinVer(renk);
    dugmeler(); ilkSureYaz(); sakla();
  }
  /** Puansız oyunda iki taraf da oynamadan ayrılınca kimse kaybetmez */
  function iptalYolla() { if (bittiMi() || g().hamleler.length >= 2) return; gonder({ t: 'iptal', no: g().no }); iptalEt(); }
  function iptalEt() {
    const o = g(); o.iptal = true; delete o.ilkSon; delete o.giden; teklif = null; sakla(); iptalGoster(); dugmeler();
    const bas = T('Oyun iptal edildi', 'Game cancelled');
    const p = pencere(`<div class="sonuc">${nerdy('think', 'dev')}<h2>${bas}</h2><div class="sonuc-dugme"><button type="button" class="btn primary big" data-kapat="rovans">${simge('refresh', 20)}${T('Rövanş', 'Rematch')}</button>${yeniRakip()}</div></div>`, { sinif: 'sonuc-pencere', ad: bas });
    p.soz.then(v => { if (kapali) return; if (v === 'rovans') IS.rovans(); else if (v === 'rakip') IS.rakip(); });
  }
  const yeniRakip = () => (ben.eslesme ? `<button type="button" class="btn big" data-kapat="rakip">${simge('swords', 20)}${T('Yeni rakip', 'New opponent')}</button>` : '');
  function iptalGoster() { e.isler = null; e.izinVer(null); e.tahta.onsoz = null; e.tahta.boya(); e.saatYaz(); $('.oyun', ana)?.classList.add('bitti'); }

  /* ---------- puanlı: rating ---------- */
  function degisimYazi() {
    const r = g().rating?.[renk === 'w' ? 'beyaz' : 'siyah']; if (!r) return '';
    const d = degisim(r);
    return `Rating: ${d.yazi} (${d.fark})`;
  }
  function ratingAl(r) {
    g().rating = r; sakla(); isimler();
    $$('dialog .puan-degisim').forEach(x => { x.textContent = degisimYazi(); });
  }
  /** Şeritlerde iki oyuncunun rating'i; maçtan sonra değişimiyle */
  function isimler() {
    if (!e || !puanli()) return;
    for (const r of 'wb') {
      const yeni = g().rating?.[r === 'w' ? 'beyaz' : 'siyah'];
      const alt = yeni ? (({ yazi, fark }) => `${yazi} (${fark})`)(degisim(yeni)) : ratingYazi(once?.[r]);
      e.kisiYaz(r, { ...e.kisi[r], alt });
    }
  }
  async function ratingleriOku() {
    const o = g(), id = o.sunucu; if (once?.id === id) return isimler();
    const tur = turKimligi(o.sure);
    const [w, b] = await Promise.all([ratingOku(o.w.ad), ratingOku(o.b.ad)]);
    if (kapali || g().sunucu !== id) return;
    once = { id, w: w?.[tur], b: b?.[tur] }; isimler();
  }
  function ilkSureYaz() {
    const y = $('.ilk-sure', ana), o = g(); if (!y || !o) return;
    if (ben.eslesme && !puanli() && renk && o.hamleler.length < 2 && !bittiMi()) o.ilkSon ||= Date.now() + 60_000;
    const goster = renk && !!o.ilkSon && o.hamleler.length < 2 && !bittiMi();
    y.hidden = !goster;
    if (!goster) return;
    const sn = Math.max(0, Math.ceil((o.ilkSon - Date.now()) / 1000));
    y.textContent = T(`Oyun · ilk hamle için ${sn} sn`, `${sn} s for the first move`);
    if (!sn) { if (puanli()) yokla(); else iptalYolla(); }
  }

  /* ---------- oyun ekranı ---------- */
  function ac() {
    e?.sil(); davet = null; const o = g(); renk = rengim(); const [dk, ek] = o.sure ? o.sure.split('+').map(Number) : [0, 0], id = `c-${kod}-${o.no}`, eski = oyunBul(id);
    if (renk && o.sahip === undefined) { o.sahip = sahipKim(); sakla(); }
    const f = Object.hasOwn(K.ark, ben.ark) ? K.ark[ben.ark] : null;
    const ad = renk ? o[renk === 'w' ? 'b' : 'w'].ad : `${o.w.ad} – ${o.b.ad}`;
    const rakip = f ? { ad, kanal: f.kanal, id: f.id } : { ad };
    const kayit = { id, tur: 'canli', seviye: 0, ben: renk, sure: o.sure, ek: ek * 1000, kalan: o.sure ? (o.kalan ? [...o.kalan] : [dk * 60000, dk * 60000]) : null, bas: BASLANGIC, fen: BASLANGIC, hamleler: [...o.hamleler], saatler: eski?.saatler?.length === o.hamleler.length ? eski.saatler : o.hamleler.map(() => 0), sonuc: null, yardim: 0, zaman: eski?.zaman || Date.now(), bitis: eski?.bitis, ad };
    ana.replaceChildren();
    e = new Ekran(ana, kayit, {
      kisi: { w: { ad: o.w.ad, tema: renk === 'b' ? 'ruby' : '' }, b: { ad: o.b.ad, tema: renk === 'b' ? '' : 'ruby' } }, yon: renk || 'w', onsoz: D.ayar.onsoz, benMi: x => x === renk, kayit: !!renk,
      yan: `<div class="canli-durum"><span class="nokta"></span><span></span></div>${renk ? `<div class="tepkiler" role="group" aria-label="${T('Tepki yolla', 'Send a reaction')}">${TEPKI.map(([h, tr, en]) => `<button type="button" class="chip" data-tepki="${h}">${T(tr, en)}</button>`).join('')}</div>` : `<p class="muted">${T('İzliyorsun', 'You are watching')}</p>`}`,
      eylem: `${o.sunucu || o.izlenenPuanli || ben.eslesme ? `<p class="hakem-sorun" role="status" hidden></p><p class="ilk-sure" role="status" hidden></p>` : ''}<div class="teklif-yer"></div><div class="eylem-dugme"></div>${o.sunucu || o.izlenenPuanli ? `<p class="puanli-etiket">${T('Puanlı', 'Rated')} · ${turAdi(o.sure)}</p>` : ''}`, onHamle: benimHamlem, onSure: sureBitti, bildirim, rakip,
    });
    e.sahip = o.sahip ?? null;
    e.dondur = () => { }; // canlı oyunda saat, sayfadan çıkınca durmaz
    canlandir(ana); dugmeler();
    if (o.sonuc) { e.bitir(o.sonuc, { sessiz: true }); dugmeler(); } else if (o.iptal) iptalGoster(); else { e.saatBaslat(o.hamleler.length >= 2 && o.t0 ? Math.max(0, Date.now() - o.t0) : 0); e.izinVer(o.sunucu && renk && !sahibim() ? null : renk); if (!o.hamleler.length) cal('basla'); }
    hakemKur(); durumYaz(); ilkSureYaz();
    if (puanli()) void ratingleriOku();
  }
  function dugmeler() {
    if (!e) return; const y = $('.eylem-dugme', ana), d = (is, i, tr, en, s = '') => `<button type="button" class="btn small ${s}" data-is="${is}">${simge(i, 18)}<span>${T(tr, en)}</span></button>`;
    y.innerHTML = bittiMi() ? (renk ? d('rovans', 'refresh', rovans.ben ? 'Bekleniyor…' : 'Rövanş', rovans.ben ? 'Waiting…' : 'Rematch', 'primary') + (g().sonuc ? `<a class="btn small" href="#/analiz/oyun/${e.o.id}">${simge('chart', 18)}<span>${T('İncele', 'Review')}</span></a>` : '') : '') + (renk && ben.eslesme ? d('rakip', 'swords', 'Yeni rakip', 'New opponent') : '') + d('pgn', 'copy', 'PGN', 'PGN') : renk && !(puanli() && !sahibim()) ? d('berabere', 'el', teklif === 'ben' ? 'Teklif ettin' : 'Beraberlik', teklif === 'ben' ? 'Offered' : 'Draw') + d('terk', 'flag', 'Terk et', 'Resign', 'danger') : '';
    const t = $('.teklif-yer', ana); t.innerHTML = !renk ? '' : teklif === 'o' && !bittiMi() ? `<div class="teklif"><p>${T('Rakibin beraberlik istiyor.', 'Your opponent offers a draw.')}</p>${d('kabul', 'el', 'Kabul', 'Accept', 'primary')}${d('ret', 'close', 'Hayır', 'Decline')}</div>` : rovans.o && !rovans.ben && bittiMi() ? `<div class="teklif"><p>${T('Rakibin rövanş istiyor!', 'Your opponent wants a rematch!')}</p></div>` : '';
  }
  function durumYaz() {
    const var_ = Date.now() - sonHaber < 26000, y = durum !== 'acik' ? T('Bağlanıyor…', 'Connecting…') : !renk ? T('Bağlı', 'Connected') : var_ ? T('Rakibin burada', 'Your opponent is here') : T('Rakibinin bağlantısı koptu', 'Your opponent is offline');
    const cikti = puanli() && !bittiMi() && !sahipKim();
    const sorun = !puanli() ? '' : cikti ? T('Oturumun kapandı', 'You were signed out') : !sahibim() ? T('Bu puanlı oyun başka hesapla oynanıyor', 'This rated game belongs to another account') : hakemKopuk ? T('Sunucuya ulaşılamıyor, yeniden deneniyor', 'Cannot reach the server, retrying') : '';
    const k = $('.canli-durum', ana); if (k) { k.className = 'canli-durum ' + (durum !== 'acik' || sorun ? 'bekle' : var_ || !renk ? 'iyi' : 'yok'); k.lastChild.textContent = sorun || y; }
    // Telefonda yan sütun tahtanın altında kalır: sorun panelde de yazar
    const u = $('.hakem-sorun', ana); if (u && u.dataset.sorun !== sorun) { u.dataset.sorun = u.textContent = sorun; u.hidden = !sorun; if (cikti) u.insertAdjacentHTML('beforeend', ` <button type="button" class="btn small" data-hesap-pencere>${T('Giriş yap', 'Sign in')}</button>`); }
    if (e && renk) { const rr = renk === 'w' ? 'b' : 'w'; e.serit[rr].classList.toggle('uzakta', !var_ || durum !== 'acik'); e.serit[renk].classList.toggle('uzakta', durum !== 'acik'); }
    const b = $('.baglanti-durum', ana); if (b) b.textContent = durum === 'acik' ? '' : durum === 'koptu' ? T('Bağlantı koptu, yeniden deneniyor.', 'Connection lost, retrying.') : T('Bağlanıyor…', 'Connecting…');
  }

  /* ---------- mesajlar ---------- */
  const gonder = (m, kuyrukla) => oda.gonder({ ...m, k: ben.kimlik }, kuyrukla);
  const durumMesaji = () => { const o = g(); return { t: 'durum', no: o.no, sure: o.sure, w: o.w, b: o.b, evRenk: o.evRenk, h: o.hamleler, kalan: o.kalan, gecen: o.t0 ? Date.now() - o.t0 : 0, sonuc: o.sonuc, sunucu: o.sunucu }; };
  const oyuncuMu = id => g() && (g().w?.id === id || g().b?.id === id);
  function sonucOku(s) { return s && SONUC.includes(s.tur) && [0, 1, null].includes(s.kazanan) ? { tur: s.tur, kazanan: s.kazanan } : null; }
  function mesaj(m) {
    if (kapali || typeof m.k !== 'string' || m.k === ben.kimlik) return;
    const o = g(); if (oyuncuMu(m.k)) { sonHaber = Date.now(); if (e) durumYaz(); }
    if (m.t === 'merhaba') {
      if (ben.ev && o && !(o.w && o.b)) {
        konuk = { id: m.k, ad: temizAd(m.ad) || T('Misafir', 'Guest'), uye: m.uye === true }; konukIster = false;
        if (o.puanli) return void davetEt();
        return oturt();
      }
      if (ben.ev && ben.davet) davetYolla();
      if (oyuncuMu(m.k)) rakipUye = m.uye === true;
      if (o?.w && o?.b && (rengim() || ben.ev)) gonder(durumMesaji(), false);
      void maciAc();
      return;
    }
    if (m.t === 'durum') return durumGeldi(m);
    if (m.t === 'davet') return davetGeldi(m);
    if (ben.ev && ben.davet && m.oyun === ben.davet.oyun) {
      if (m.t === 'davet-eski') { delete ben.davet; sakla(); rovansBirak(); if (konuk) void davetEt(); return; }
      if (m.t === 'katildi' || m.t === 'nabiz') return void katilimBak(m.k);
    }
    if (m.t === 'puansiz') { if (ben.ev && o && !o.w && konuk?.id === m.k) { konukIster = true; cal('haber'); konukYaz(); } return; }
    if (!e || !oyuncuMu(m.k)) return;
    if (m.t === 'hakem') return void h?.esitle();
    // Puanlı oyunda sonucu ve teklifi yalnızca sunucu söyler
    if (puanli() && (m.t === 'bitti' || m.t === 'berabere')) return;
    const onun = o.w.id === m.k ? 'w' : 'b';
    if (m.t === 'mac' && !ben.ev && renk && o.sahip && o.sahip === sahipKim() && m.no === o.no
      && onun === o.evRenk && !o.mac && macIdMi(m.mac)) {
      maciSakla(o, m.mac);
      void rpc('hn_mac_katil', { p_mac: m.mac, p_sahip: o.sahip });
    } else if (m.t === 'hamle') {
      if (m.no !== o.no || bittiMi()) return;
      if (m.n > o.hamleler.length) return puanli() ? void h?.esitle() : gonder(merhaba(), false); // arada kaçan hamle var, durumu iste
      if (m.n < o.hamleler.length || (e.k.sira ? 'b' : 'w') !== onun || typeof m.u !== 'string') return;
      const kalan = o.sure && Number.isFinite(m.kalan) ? Math.max(0, Math.min(m.kalan, 36e5)) : null;
      if (!e.oyna(m.u, { rakip: true, kalan })) return;
      hamleOldu(); if (e.tahta.onsoz) setTimeout(() => { if (!kapali && !o.sonuc) e.tahta.onsozOyna(); }, 60);
    } else if (m.t === 'bitti' && m.no === o.no && !o.sonuc) {
      const s = sonucOku(m.sonuc); if (!s) return; const r = onun === 'w' ? 0 : 1;
      const gecerli = s.tur === 'terk' ? s.kazanan === 1 - r : s.tur === 'anlasma' ? s.kazanan === null && (!renk || teklif === 'ben') : s.tur === 'sure' ? o.sure && e.isler !== null && e.kalan(e.isler) < 4000 && e.sureSonucu(e.isler).kazanan === s.kazanan : false; // mat, pat gibi sonuçları herkes kendisi hesaplar
      if (gecerli) bitir(s); else gonder(durumMesaji(), false);
    } else if (m.t === 'iptal' && m.no === o.no && !puanli() && o.hamleler.length < 2 && !bittiMi()) iptalEt();
    else if (m.t === 'nabiz') { rakipUye = m.uye === true; void maciAc(); }
    else if (m.t === 'berabere' && renk) { teklif = m.v ? 'o' : null; if (!m.v) bildir(T('Beraberliği kabul etmedi', 'Draw declined')); else cal('haber'); dugmeler(); }
    else if (m.t === 'rovans' && renk && bittiMi()) { rovans.o = true; cal('haber'); dugmeler(); if (rovans.ben) yeniOyun(); }
    else if (m.t === 'tepki') { const t = TEPKI.find(x => x[0] === m.h); if (t) tepkiGoster(onun, t); }
  }
  function durumGeldi(m) {
    const kisi = p => (p && typeof p.id === 'string' ? { id: p.id, ad: temizAd(p.ad) || T('Oyuncu', 'Player') } : null), w = kisi(m.w), b = kisi(m.b), o = g();
    if (!w || !b || !Array.isArray(m.h) || !SURELER.includes(m.sure) || !Number.isInteger(m.no) || (m.k !== w.id && m.k !== b.id)) return;
    if (o?.w && o?.b && (o.w.id + o.b.id !== w.id + b.id && o.w.id + o.b.id !== b.id + w.id)) return; // başka iki kişinin oyunu buraya yazılamaz
    // Puanlı oyunum kanaldan değiştirilemez: eksik varsa sunucuya sorulur
    if (puanli() && (m.no <= o.no || m.sunucu)) { if (m.no === o.no && (m.h.length > o.hamleler.length || (m.sonuc && !o.sonuc))) void h?.esitle(); return; }
    const sunucu = macIdMi(m.sunucu) ? m.sunucu : null, benimPuanli = !!sunucu && (w.id === ben.kimlik || b.id === ben.kimlik);
    if (o?.w && (m.no < o.no || (m.no === o.no && (m.h.length < o.hamleler.length || (m.h.length === o.hamleler.length && (e && (!m.sonuc || o.sonuc))))))) { if (m.no < o.no || m.h.length < o.hamleler.length) { if (rengim()) gonder(durumMesaji(), false); } return; }
    const k = new Konum(); for (const u of m.h) { const x = typeof u === 'string' && k.uciOku(u); if (!x) return; k.yap(x); } // baştan sona kurallı mı
    const kalan = m.sure && Array.isArray(m.kalan) && m.kalan.length === 2 && m.kalan.every(Number.isFinite) ? m.kalan.map(x => Math.max(0, Math.min(x, 36e5))) : null, ilk = !o?.w || m.no !== o.no;
    ben.oyun = { no: m.no, sure: m.sure, w, b, evRenk: m.evRenk === 'b' ? 'b' : 'w', hamleler: m.h.slice(), kalan, t0: Date.now() - (Number.isFinite(m.gecen) ? Math.max(0, m.gecen) : 0), sonuc: benimPuanli ? null : k.sonuc() || sonucOku(m.sonuc), ...(!ilk && { mac: o.mac, sahip: o.sahip }),
      ...(benimPuanli ? { sunucu, puanli: true, sahip: sahipKim() } : sunucu && { izlenenPuanli: true }) };
    if (ilk) { rovans = { ben: false, o: false }; $$('dialog.sonuc-pencere').forEach(d => d.close()); } teklif = null; sonHaber = Date.now(); sakla(); ac();
  }

  /* ---------- hamle ve bitiş ---------- */
  function hamleOldu() { const o = g(); o.hamleler = [...e.o.hamleler]; o.kalan = e.o.kalan ? [...e.o.kalan] : null; o.t0 = Date.now(); if (teklif) { teklif = null; dugmeler(); } sakla(); ilkSureYaz(); const s = e.k.sonuc(); if (!s) return e.izinVer(renk); if (!puanli()) return bitir(s); e.izinVer(null); void h?.esitle(); }
  function benimHamlem(u) {
    const o = g(), hakemli = puanli();
    if (bittiMi() || (hakemli && !h) || !e.oyna(u)) return;
    const uci = e.o.hamleler.at(-1);
    if (!hakemli) { gonder({ t: 'hamle', no: o.no, n: o.hamleler.length, u: uci, kalan: e.o.kalan?.[renk === 'w' ? 0 : 1] }); return hamleOldu(); }
    // Puanlı: rakibe sunucu kabul edince duyurulur (hakemKur → gitti)
    const no = e.o.hamleler.length; o.giden = { no, uci }; void h.hamle(no, uci); hamleOldu();
  }
  function sureBitti(r) {
    if (bittiMi() || !renk) return; if (puanli()) return yokla(); const s = e.sureSonucu(r), benim = r === (renk === 'w' ? 0 : 1); if (izin) return;
    // Kendi sürem bittiyse hemen; rakibinki bittiyse hamlesi yolda olabilir, biraz bekle
    izin = setTimeout(() => { izin = 0; if (kapali || g().sonuc || e.isler !== r || e.kalan(r) > 0) return; gonder({ t: 'bitti', no: g().no, sonuc: s }); bitir(s); }, benim ? 0 : 1500);
  }
  function bitir(s) {
    const o = g(); if (o.sonuc) return; o.sonuc = s; o.kalan = e.o.kalan ? [0, 1].map(r => e.kalan(r)) : null; teklif = null; sakla(); e.bitir(s); dugmeler();
    const k = s.kazanan, kazandi = renk && k === (renk === 'w' ? 0 : 1), kaybetti = renk && k !== null && !kazandi; if (renk) basar('canli');
    if (puanli()) { delete o.ilkSon; delete o.giden; sakla(); ilkSureYaz(); gonder(durumMesaji(), false); gonder({ t: 'hakem' }, false); }
    setTimeout(() => {
      if (kapali) return; cal(kazandi ? 'kazan' : kaybetti ? 'kaybet' : 'berabere'); if (kazandi) konfeti(); const [b, n] = sonucYazi(s, renk);
      const p = pencere(`<div class="sonuc">${nerdy(kazandi ? 'cheer' : kaybetti ? 'sad' : 'clap', 'dev')}<h2>${b}</h2><p>${n}.</p>${puanli() ? `<p class="puan-degisim" role="status">${degisimYazi()}</p>` : ''}<div class="sonuc-dugme">${renk ? `<button type="button" class="btn primary big" data-kapat="rovans">${simge('refresh', 20)}${T('Rövanş', 'Rematch')}</button><button type="button" class="btn big" data-kapat="incele">${simge('chart', 20)}${T('Oyunu incele', 'Review game')}</button>${yeniRakip()}` : ''}</div></div>`, { sinif: 'sonuc-pencere', ad: b });
      p.soz.then(v => { if (kapali) return; if (v === 'rovans') IS.rovans(); else if (v === 'rakip') IS.rakip(); else if (v === 'incele') location.hash = '#/analiz/oyun/' + e.o.id + '?incele=1'; });
    }, s.tur === 'mat' ? 1500 : 400);
  }
  function yeniOyun() { // yalnızca kuran kişi yeni oyunu açar, öteki "durum" mesajıyla alır
    if (!ben.ev) return; const o = g();
    if (puanli()) return void davetAc(o.no + 1, o.evRenk === 'w' ? 'b' : 'w'); // yeni puanlı oyunu sunucu açar
    ben.oyun = { no: o.no + 1, sure: o.sure, w: o.b, b: o.w, evRenk: o.evRenk === 'w' ? 'b' : 'w', hamleler: [], kalan: null, t0: Date.now(), sonuc: null }; rovans = { ben: false, o: false }; macDene = 0; sakla(); $$('dialog.sonuc-pencere').forEach(d => d.close()); ac(); gonder(durumMesaji()); void maciAc();
  }
  function tepkiGoster(r, t) { const n = $('.nerdy', e.serit[r]); WN.nerdyReact(n, t[0], 2200); WN.nerdySay(n, T(t[1], t[2]), 2600); }
  const IS = {
    async terk() {
      if (!await sor(T('Oyunu bırakıyor musun?', 'Resign the game?'), g().hamleler.length < 2 ? T('Oyun iptal olur, kimse kaybetmez.', 'The game is cancelled, nobody loses.') : '', T('Terk et', 'Resign'), { tehlike: true }) || bittiMi() || kapali) return;
      if (puanli()) return hakemIstegi({ is: 'terk' });
      if (g().hamleler.length < 2) return iptalYolla();
      const s = { tur: 'terk', kazanan: renk === 'w' ? 1 : 0 }; gonder({ t: 'bitti', no: g().no, sonuc: s }); bitir(s);
    },
    berabere() { if (teklif || g().hamleler.length < 2) return; teklif = 'ben'; dugmeler(); if (puanli()) return void hakemIstegi({ is: 'teklif', v: 'teklif' }); gonder({ t: 'berabere', v: 1 }); },
    kabul() { if (puanli()) return void hakemIstegi({ is: 'teklif', v: 'kabul' }); const s = { tur: 'anlasma', kazanan: null }; gonder({ t: 'bitti', no: g().no, sonuc: s }); bitir(s); },
    ret() { teklif = null; dugmeler(); if (puanli()) return void hakemIstegi({ is: 'teklif', v: 'ret' }); gonder({ t: 'berabere', v: 0 }); },
    rovans() { if (rovans.ben) return; rovans.ben = true; gonder({ t: 'rovans' }); dugmeler(); if (rovans.o) yeniOyun(); },
    pgn() { pgnKopyala(e.o); },
    rakipBul() { const { sure, puanli: p } = g() || { sure: D.son.sure, puanli: !!D.son.puanli }; delete D.canli[kod]; sakla(); location.hash = '#/'; void import('./lobi.js?v=35').then(l => l.ara(sure, !!p)); },
    rakip() { const o = g(); location.hash = '#/'; void import('./lobi.js?v=35').then(l => l.ara(o.sure, !!o.puanli)); },
  };
  async function hakemIstegi(govde) {
    const r = await h?.istek(govde);
    if (kapali || !r) return;
    if (r.ok) return gonder({ t: 'hakem' }, false);
    if (govde.v === 'teklif') { teklif = null; dugmeler(); }
    if (r.hata !== 'kapali') bildir(T('İstek sunucuya iletilemedi.', 'The server did not accept the request.'));
  }
  const tikla = ev => { if (ev.target.closest('[data-puansiz-baslat]')) return oturt();
    if (ev.target.closest('[data-yeniden-ara]')) { if (ben.ev) davetBirak(); return IS.rakipBul(); }
    const d = ev.target.closest('[data-davet]')?.dataset.davet;
    if (d === 'katil') void katil(davet);
    else if (d === 'giris') document.querySelector('.ek-hesap')?.click();
    else if (d === 'puansiz') { gonder({ t: 'puansiz' }); bildir(T('Arkadaşına soruldu.', 'Asked your friend.')); }
    const is = ev.target.closest('[data-is]')?.dataset.is, t = ev.target.closest('[data-tepki]')?.dataset.tepki; if (is) IS[is]?.(); if (t && !tikla.dur) { tikla.dur = setTimeout(() => { tikla.dur = 0; }, 1200); const x = TEPKI.find(y => y[0] === t); gonder({ t: 'tepki', h: t }, false); tepkiGoster(renk, x); } };
  ana.addEventListener('click', tikla);

  if (ben.ev) secimTazele = secimBagla(ana, () => ({ secili: !!g()?.puanli, sure: g()?.sure }), evet => {
    const o = g(); if (o.w) return;
    o.puanli = evet; sakla();
    if (!evet) { davetBirak(); if (konuk) oturt(); }
  });
  oda = new Oda(kod, { mesaj: m => { try { mesaj(m); } catch (x) { console.error(x); } }, durum: d => { durum = d; durumYaz(); if (d === 'acik') { gonder(merhaba()); void h?.esitle(); } } });
  if (g()?.w && g()?.b) ac(); else bekleme();
  const yenidenBak = () => { if (!document.hidden) void h?.esitle(); };
  addEventListener('online', yenidenBak); document.addEventListener('visibilitychange', yenidenBak);
  const birak = degisince(() => {
    if (kapali) return;
    once = null;
    if (davet) davetCiz(); else if (g()?.w && g()?.b) ac(); else void secimTazele?.();
    gonder(merhaba(), false);
  });
  const sayac = setInterval(() => { if (!kapali) ilkSureYaz(); }, 500);
  nabiz = setInterval(() => {
    if (kapali) return;
    if (ben.ev && ben.davet) davetYolla();
    if (puanli()) {
      if (!bittiMi()) { dokun(); void h?.esitle(); }
      else if (g().sonuc && !g().rating && g().hamleler.length >= 2 && ratingDeneme++ < 6) void h?.esitle();
    }
    if (rengim()) gonder({ t: 'nabiz', uye: !!g().sahip && g().sahip === sahipKim(), oyun: g().sunucu }, false); else if (!g()?.w && (!ben.ev || ben.eslesme) && durum === 'acik') { gonder(merhaba(), false); if (++evYok > 0) { const x = $('.ev-yok', ana); if (x) x.hidden = false; } }
    durumYaz();
  }, 9000);
  return () => { kapali = true; h?.kapat(); birak(); clearInterval(sayac); removeEventListener('online', yenidenBak); document.removeEventListener('visibilitychange', yenidenBak); clearInterval(nabiz); clearTimeout(izin); ana.removeEventListener('click', tikla); oda.kapat(); e?.sil(); };
}
