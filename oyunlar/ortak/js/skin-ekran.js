// Skinler: profilin görünüşünü değiştiren tek yer. Yalnız NerdHouse ana sayfasında açılır (docs/skinler.md).
// Hangi skinin var ve açık olduğunu sunucu söyler: get_profile WordNerd'inkileri, hn_skinler öteki oyunlarınkini.
// Pencerenin kendisi (geri tuşu, "kaydetmeden çıkılsın mı") hesap-ekran.js'teki kutu()'dur.
import { ikon } from './ikon.js?v=35';
import { OYUNLAR } from './arkadas.js?v=35';
import { PARCA, BASARIM, unvanAdi } from './avatar-ad.js?v=35';
import { SART, skinBul, skinOyunu, skinRenk } from './skin-liste.js?v=35';
import { hepsiHazir } from './skin-ciz.js?v=35';
import { kapakHtml, renkVer, stil, stilYukle, unvan } from './gorunum.js?v=35';

const WORDNERD = 'https://emirhan-ozz.github.io/WordNerdRevolution/';
const TUR = {
  face: ['Yüz', 'Face'], skin: ['Ten', 'Skin tone'], hair: ['Saç', 'Hair'], hairColor: ['Saç rengi', 'Hair color'], outfit: ['Kıyafet', 'Outfit'], hat: ['Şapka', 'Hat'], glasses: ['Gözlük', 'Glasses'],
  bg: ['Arka plan', 'Background'], frame: ['Çerçeve', 'Frame'], banner: ['Kapak', 'Cover'], renk: ['Renk', 'Color'], title: ['Unvan', 'Title'],
};
const DUZ = ['skin', 'hairColor']; // adı değil rengi seçilen türler
const BOS = ['hat', 'glasses', 'frame', 'banner', 'renk', 'title']; // "yok" seçeneği olanlar
const ARADA = ['hat', 'glasses', 'frame', 'title']; // rastgelede her seferinde takılmasın

export function skinPenceresi({ C, T, H, kutu, esc, pen }) {
  const ben = () => H.ben(), kim = ben().id;
  let gonderiliyor = false, kirli = () => false;
  const k = kutu({ kirli: () => kirli(), kilit: () => (gonderiliyor ? T('İşlemin tamamlanmasını bekle.', 'Please wait for the request to finish.') : ''),
    uyari: T('Seçtiğin skinler kaydedilmeyecek.', 'The skins you picked will not be saved.') });
  const d = k.d, bul = s => d.querySelector(s), hepsi = s => d.querySelectorAll(s);
  const sayi = n => Number(n).toLocaleString(T('tr-TR', 'en-GB'));
  const simge = o => `<img src="${new URL(`../../../web/assets/img/simge/${o}.svg`, import.meta.url).href}" alt="" width="26" height="26">`;
  pen({ degisti: () => { if (!gonderiliyor && ben()?.id !== kim) k.kapat(); } });
  const bicim = Promise.all([stilYukle(), stil(new URL('../css/skin.css?v=35', import.meta.url).href)]);

  let gorunus = 'parca', tur = 'face', oyun = 'wordnerd';

  /** taslak: kaydedilmemiş seçim; kilitler yenilenince korunur. */
  async function yukle(ilkAcilis, taslak) {
    kirli = () => false;
    k.ciz(T('Skinler', 'Skins'), `<div class="ek-hp-govde" aria-busy="true"><p>${T('Yükleniyor…', 'Loading…')}</p></div>`);
    if (!ilkAcilis) bul('[data-kapat]').focus();
    const bekleyen = bul('.ek-hp-govde');
    const [w, n, WN] = await Promise.all([H.rpc('get_profile', {}), H.rpc('hn_skinler', {}), hepsiHazir().catch(() => null), bicim]);
    if (!bekleyen.isConnected) return;
    // Oyun skinleri sunucuda henüz yoksa ("fonksiyon") pencere yalnız WordNerd'inkilerle açılır; başka hatada yeniden denenir.
    if (w.veri?.ok && WN && (n.veri?.ok || n.hata === 'fonksiyon')) return kur(w.veri, n.veri?.ok ? n.veri : null, WN, taslak);
    bekleyen.removeAttribute('aria-busy');
    bekleyen.innerHTML = `<p>${T('Skinler alınamadı.', 'Could not load your skins.')}</p><button type="button" class="ek-dug">${T('Yeniden dene', 'Try again')}</button>`;
    bekleyen.querySelector('button').addEventListener('click', () => yukle(false, taslak));
  }

  function kur(w, n, WN, taslak = {}) {
    let ilk = { ...(n && { renk: 'none' }), ...w.avatar };
    const secim = { ...ilk }, svg = WN.avatarSVG;

    /* ---------- liste ---------- */
    // Parça: { t: yuva, i: kimlik, o: oyun, ad, sart: null ya da { ad?, nasil, durum, hedef }, kapali }
    const parcalar = [], basarim = new Map(w.achievements.map(a => [a.id, a]));
    for (const t of w.season_titles || []) parcalar.push({ t: 'title', i: t, o: 'wordnerd', ad: unvanAdi(t) || [t, t], sart: null, kapali: false });
    for (const [t, i, need] of w.items) {
      const a = need && basarim.get(need);
      parcalar.push({ t, i, o: 'wordnerd', ad: PARCA[`${t}_${i}`] || [i, i], kapali: !!need && !w.unlock_all && !a?.unlocked,
        sart: need ? { nasil: BASARIM[need] || [need, need], durum: a?.progress ?? 0, hedef: a?.target ?? 1 } : null });
    }
    if (n) {
      parcalar.push({ t: 'renk', i: 'none', o: 'wordnerd', ad: ['Temanın rengi', 'Theme color'], sart: null, kapali: false });
      for (const [t, i, id] of n.skinler) {
        const s = skinBul(t, i), o = skinOyunu(i), q = id && SART[o]?.[id.split(':')[1]], ilerleme = n.sartlar[id];
        if (!s || id && (!q || !ilerleme)) continue; // sayfa sunucudan eskiyse
        parcalar.push({ t, i, o, ad: s[2], kapali: !!id && !w.unlock_all && !ilerleme.acik, sart: id ? { ad: q[1], nasil: q[2], durum: Number(ilerleme.durum), hedef: Number(ilerleme.hedef) } : null });
      }
    }
    const turler = Object.keys(TUR).filter(t => parcalar.some(p => p.t === t));
    const oyunlar = Object.keys(OYUNLAR).filter(o => parcalar.some(p => p.o === o && (p.sart || o !== 'wordnerd')));
    const bulParca = (t, i) => parcalar.find(p => p.t === t && p.i === i);
    for (const t of turler) if (bulParca(t, taslak[t])?.kapali === false) secim[t] = taslak[t];
    kirli = () => d.isConnected && turler.some(t => secim[t] !== ilk[t]);

    /* ---------- pencere ---------- */
    k.ciz(T('Skinler', 'Skins'), `<div class="ek-sk">
        <div class="ek-sk-kart"><span class="hn-kapak" aria-hidden="true"></span><span class="ek-sk-yuz" aria-hidden="true"></span>
          <div class="ek-sk-kim"><b>@${esc(ben().username)}</b><span class="hn-unvan"></span></div>
          <button type="button" class="ek-dug yuv" data-zar aria-label="${T('Rastgele', 'Random')}" title="${T('Rastgele', 'Random')}">${ikon('zar', 20)}</button></div>
        <div class="ek-sk-sec">
          ${oyunlar.length > 1 ? `<div class="ek-hp-sek" role="group" aria-label="${T('Skinleri sırala', 'Browse skins')}"><button type="button" data-gorunus="parca">${T('Parçalar', 'Parts')}</button><button type="button" data-gorunus="oyun">${T('Oyunlar', 'Games')}</button></div>` : ''}
          <div class="ek-sk-serit"><button type="button" data-kay="-1" aria-label="${T('Sola kaydır', 'Scroll left')}">${ikon('geri', 20)}</button><div class="ek-hs-turler" role="group"></div><button type="button" data-kay="1" aria-label="${T('Sağa kaydır', 'Scroll right')}">${ikon('ileri', 20)}</button></div>
          <div class="ek-hp-govde ek-sk-liste"></div>
        </div></div>
      <div class="ek-hp-alt"><p class="ek-hs-not" role="status"></p><p class="ek-hp-hata" role="alert"></p>
        ${w.admin ? `<label class="ek-hp-onay"><input type="checkbox" data-hepsiac${w.unlock_all ? ' checked' : ''}><span>${T('Hepsini aç (yönetici)', 'Unlock everything (admin)')}</span></label>` : ''}
        <button type="button" class="ek-dug ana" data-kaydet>${T('Kaydet', 'Save')}</button></div>`);
    const kaydet = bul('[data-kaydet]'), not = bul('.ek-hs-not'), kart = bul('.ek-sk-kart'), liste = bul('.ek-sk-liste'), sekmeler = bul('.ek-hs-turler');
    let kapak = null;

    function goster() {
      bul('.ek-sk-yuz').innerHTML = svg(secim);
      if (kapak !== secim.banner) { kapak = secim.banner; bul('.ek-sk-kart .hn-kapak').innerHTML = kapakHtml(kapak); }
      bul('.ek-sk-kart .hn-unvan').textContent = unvan(secim, T);
      renkVer(kart, secim);
      kaydet.disabled = !kirli();
      for (const b of hepsi('[data-parca]')) b.setAttribute('aria-pressed', String(secim[b.dataset.yuva] === b.dataset.parca));
    }

    const ornek = p => {
      if (DUZ.includes(p.t)) return `<i style="background:${WN.avatarSwatch(p.t, p.i)}"></i>`;
      if (p.t === 'renk') { const r = skinRenk(p.i); return `<i${r ? ` style="background:linear-gradient(120deg, ${r.join(', ')})"` : ' class="tema"'}></i>`; }
      if (p.t === 'banner') return `<span class="hn-kapak">${kapakHtml(p.i) || ikon('close', 24)}</span>`;
      if (p.t === 'bg') return WN.avatarPart('bg', p.i);
      if (p.t === 'title') return ikon(p.i === 'none' ? 'close' : 'rozet', 24);
      // Denenen parça görünsün diye onu örtenler çıkarılır.
      return svg({ ...secim, frame: 'none', ...(p.t === 'hair' ? { hat: 'none' } : p.t === 'face' ? { glasses: 'none' } : {}), [p.t]: p.i });
    };
    const nasil = p => T(...p.sart.nasil) + (p.sart.hedef > 1 ? ` (${sayi(Math.min(p.sart.durum, p.sart.hedef))}/${sayi(p.sart.hedef)})` : '');
    const ozellik = p => `data-parca="${esc(p.i)}" data-yuva="${p.t}"${p.kapali ? ' data-kilit' : ''}`;
    const kilit = `<em>${ikon('kilit', 14)}</em>`;

    function kare(p) {
      const ad = esc(T(...p.ad)), oyunlu = p.o !== 'wordnerd';
      return `<button type="button" ${ozellik(p)} aria-label="${ad}${oyunlu ? ', ' + OYUNLAR[p.o] : ''}${p.kapali ? T(', kilitli', ', locked') : ''}" title="${ad}">
        <span aria-hidden="true">${ornek(p)}</span>${DUZ.includes(p.t) ? '' : `<small aria-hidden="true">${ad}</small>`}${oyunlu ? simge(p.o) : ''}${p.kapali ? kilit : ''}</button>`;
    }
    function satir(p) {
      const { t, sart } = p, oran = sart ? Math.min(1, sart.durum / sart.hedef) : 1;
      return `<li><button type="button" ${ozellik(p)} class="tur-${t}"><span class="ek-sk-ornek" aria-hidden="true">${ornek(p)}</span>
        <span class="ek-sk-yazi"><b>${esc(T(...p.ad))}</b><small>${T(...TUR[t])} · ${sart ? esc(nasil(p)) : T('Ücretsiz', 'Free')}</small>${p.kapali ? `<i class="ek-sk-cubuk" style="--o:${oran.toFixed(3)}"></i>` : ''}</span>
        ${p.kapali ? `${kilit}<span class="ek-gizli">${T('Kilitli', 'Locked')}</span>` : ''}</button></li>`;
    }

    function ciz() {
      for (const b of hepsi('[data-gorunus]')) b.setAttribute('aria-pressed', String(b.dataset.gorunus === gorunus));
      not.textContent = '';
      const parcali = gorunus === 'parca' || oyunlar.length < 2;
      if (!turler.includes(tur)) tur = turler[0];
      if (!oyunlar.includes(oyun)) oyun = oyunlar[0];
      sekmeler.setAttribute('aria-label', parcali ? T('Parçalar', 'Parts') : T('Oyunlar', 'Games'));
      // Şerit yalnız görünüş değişince kurulur: her seçimde yeniden kurulsa kaydırılan yer kaybolurdu.
      if (sekmeler.dataset.ne === gorunus) for (const b of sekmeler.children) b.setAttribute('aria-pressed', String((b.dataset.tur ?? b.dataset.oyun) === (parcali ? tur : oyun)));
      else { sekmeler.dataset.ne = gorunus; sekmeler.scrollLeft = 0; sekmeler.innerHTML = parcali ? turler.map(t => `<button type="button" data-tur="${t}" aria-pressed="${t === tur}">${T(...TUR[t])}</button>`).join('')
        : oyunlar.map(o => {
          const l = parcalar.filter(p => p.o === o && (p.sart || o !== 'wordnerd')), acik = l.filter(p => !p.kapali).length;
          return `<button type="button" class="oyun" data-oyun="${o}" aria-pressed="${o === oyun}">${simge(o)}<span>${OYUNLAR[o]}<small>${acik}/${l.length}</small></span></button>`;
        }).join(''); }
      if (parcali) {
        const l = parcalar.filter(p => p.t === tur).sort((a, b) => a.kapali - b.kapali);
        liste.innerHTML = `<div class="ek-hs-parca ek-sk-kare tur-${tur}">${l.map(kare).join('')}</div>`;
      } else {
        const l = parcalar.filter(p => p.o === oyun && (p.sart || oyun !== 'wordnerd')).sort((a, b) => a.kapali - b.kapali);
        liste.innerHTML = `<ul class="ek-sk-satirlar">${l.map(satir).join('')}</ul>
          <a class="ek-hp-bag" href="${oyun === 'wordnerd' ? WORDNERD : new URL(`../../${oyun}/`, import.meta.url).href}" data-git>${T(`${OYUNLAR[oyun]}’i aç`, `Open ${OYUNLAR[oyun]}`)}</a>`;
      }
      liste.scrollTop = 0;
      goster();
      ortala();
    }

    /* ---------- şerit: oklar, fare tekeri, sürükleme ve klavye okları ---------- */
    const serit = bul('.ek-sk-serit'), oklar = serit.querySelectorAll('[data-kay]'), yumusak = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    // Basışlar üst üste eklenir: yavaş bilgisayarda yarım kalan kayma baştan başlamaz. Süre dolunca şerit hedefte değilse oraya konur.
    let hedef = null, bekci = 0;
    const birak = () => { clearTimeout(bekci); hedef = null; };
    function kaydir(x) {
      const son = sekmeler.scrollWidth - sekmeler.clientWidth, pay = Math.min(60, sekmeler.clientWidth / 4, son / 2);
      hedef = Math.max(0, Math.min(son, x));
      if (hedef < pay) hedef = 0; else if (hedef > son - pay) hedef = son; // uca az kaldıysa ucuna git
      sekmeler.scrollTo({ left: hedef, behavior: yumusak });
      clearTimeout(bekci);
      bekci = setTimeout(() => { if (Math.abs(sekmeler.scrollLeft - hedef) > 1) sekmeler.scrollTo({ left: hedef, behavior: 'instant' }); hedef = null; uclar(); }, 700);
    }
    function ortala() {
      const y = sekmeler.querySelector('[aria-pressed="true"]');
      if (y) kaydir(y.offsetLeft - sekmeler.offsetLeft - (sekmeler.clientWidth - y.offsetWidth) / 2);
      uclar();
    }
    function uclar() {
      const son = sekmeler.scrollWidth - sekmeler.clientWidth, x = sekmeler.scrollLeft;
      serit.classList.toggle('sigar', son < 2);
      oklar[0].disabled = x < 2; oklar[1].disabled = x > son - 2;
    }
    let bas = null, suruklendi = false;
    sekmeler.addEventListener('scroll', uclar, { passive: true });
    new ResizeObserver(uclar).observe(sekmeler);
    sekmeler.addEventListener('wheel', e => {
      if (e.ctrlKey || serit.classList.contains('sigar')) return;
      e.preventDefault(); birak(); // yana kaydırma da burada yapılır: tarayıcı, okun süren kaymasını bırakıp ona uymaz
      sekmeler.scrollLeft += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 32 : 1);
    }, { passive: false });
    sekmeler.addEventListener('dragstart', e => e.preventDefault()); // simgeden tutunca resim değil şerit sürüklenir
    sekmeler.addEventListener('focusin', e => { if (e.target.getAttribute('aria-pressed') !== 'true') birak(); }); // Tab ile gezerken şerit geri dönmez
    sekmeler.addEventListener('pointerdown', e => { suruklendi = false; birak(); if (e.pointerType === 'mouse' && e.button === 0) bas = { x: e.clientX, sol: sekmeler.scrollLeft }; });
    sekmeler.addEventListener('pointermove', e => {
      if (!bas) return;
      if (!(e.buttons & 1)) { bas = null; return; }
      if (!suruklendi && Math.abs(e.clientX - bas.x) > 6) { suruklendi = true; sekmeler.setPointerCapture(e.pointerId); }
      if (suruklendi) sekmeler.scrollLeft = bas.sol + bas.x - e.clientX;
    });
    for (const ad of ['pointerup', 'pointercancel']) sekmeler.addEventListener(ad, () => { bas = null; });
    sekmeler.addEventListener('click', e => { if (suruklendi) { suruklendi = false; e.stopPropagation(); } }, true); // sürükleyip bırakmak seçim değildir
    sekmeler.addEventListener('keydown', e => {
      const l = [...sekmeler.children], i = l.indexOf(e.target.closest('button')), y = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: l.length - 1 }[e.key];
      if (i < 0 || y === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      l[y]?.click();
    });

    /* ---------- olaylar ---------- */
    d.querySelector('.ek-sk').addEventListener('click', e => {
      const b = e.target.closest('button, a[data-git]');
      if (!b || gonderiliyor) return;
      const s = b.dataset;
      if ('git' in s) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); k.iste(() => { location.href = b.href; }); }
      else if (s.gorunus) { gorunus = s.gorunus; ciz(); }
      else if (s.tur || s.oyun) {
        if (s.tur) tur = s.tur; else oyun = s.oyun;
        ciz();
        sekmeler.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
      } else if (s.kay) kaydir((hedef ?? sekmeler.scrollLeft) + s.kay * sekmeler.clientWidth * .75);
      else if ('zar' in s) rastgele();
      else if (s.parca) {
        const p = bulParca(s.yuva, s.parca);
        not.textContent = p.sart && p.kapali ? `${OYUNLAR[p.o]}: ${nasil(p)}` : '';
        if (p.kapali) return;
        // Oyunlar görünüşünde "yok" karesi yoktur: seçili parçaya yeniden basmak onu çıkarır.
        secim[p.t] = gorunus === 'oyun' && secim[p.t] === p.i && BOS.includes(p.t) ? 'none' : p.i;
        goster();
      }
    });
    function rastgele() {
      for (const t of turler) {
        const l = parcalar.filter(p => p.t === t && !p.kapali);
        secim[t] = ARADA.includes(t) && Math.random() < .45 ? 'none' : l[Math.floor(Math.random() * l.length)]?.i ?? secim[t];
      }
      ciz();
    }
    bul('[data-hepsiac]')?.addEventListener('change', async e => {
      const kutucuk = e.currentTarget;
      gonderiliyor = kutucuk.disabled = kaydet.disabled = true;
      const r = await H.rpc('set_unlock_all', { enabled: kutucuk.checked });
      gonderiliyor = kutucuk.disabled = false;
      if (!kutucuk.isConnected) return;
      if (ben()?.id !== kim) return void k.kapat();
      if (r.veri?.ok) return void yukle(false, { ...secim });
      goster();
      kutucuk.checked = !kutucuk.checked;
      bul('.ek-hp-hata').textContent = T('Olmadı, yeniden dene.', 'That did not work, try again.');
    });
    kaydet.addEventListener('click', async () => {
      if (gonderiliyor || !kirli()) return;
      const hata = bul('.ek-hp-hata'), kutucuk = bul('[data-hepsiac]');
      hata.textContent = '';
      gonderiliyor = kaydet.disabled = true;
      if (kutucuk) kutucuk.disabled = true;
      const giden = { ...secim }, r = await H.rpc('save_avatar', { avatar: giden });
      if (r.veri?.ok) await H.profil();
      gonderiliyor = false;
      if (!kaydet.isConnected) return;
      if (ben()?.id !== kim) return void k.kapat(); // kayıt sürerken başka sekmede hesap değişti
      if (kutucuk) kutucuk.disabled = false;
      if (r.veri?.ok) {
        ilk = { ...giden, ...r.veri.avatar };
        Object.assign(secim, ilk);
        C.bildir(T('Yeni görünüşün hazır.', 'Your new look is ready.'));
      } else hata.textContent = r.veri?.error === 'err_rate_limit' ? T('Çok fazla deneme oldu. Biraz sonra yeniden dene.', 'Too many attempts. Please try again later.') : T('Kaydedilemedi. Yeniden dene.', 'Could not save. Please try again.');
      goster();
    });
    ciz();
  }

  d.classList.add('ek-skinler');
  void yukle(true);
  k.goster();
}
