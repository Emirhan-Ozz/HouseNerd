// Apartmanı oyunlar.js listesinden kurar: katlar, ziller, ışık anahtarları, asansör ve gökyüzü.
(function () {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const oyunlar = window.OYUNLAR;
  const surum = (document.currentScript.src.match(/\?.*$/) || [''])[0];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const en = root.lang === 'en', T = (tr, e) => (en ? e : tr);
  const DURUM = { fikir: T('Yakında', 'Soon'), bos: T('Kiralık', 'For rent') };

  /* ---------- dil: seçilmediyse tarayıcının dili (index.html); seçilince bütün oyunlarda geçerli olur ---------- */

  document.querySelectorAll('[data-en]').forEach(e => { if (en) e.textContent = e.dataset.en; });
  document.querySelectorAll('[data-en-ad]').forEach(e => { if (en) e.setAttribute('aria-label', e.dataset.enAd); });
  $('dil').querySelectorAll('button').forEach(b => {
    b.setAttribute('aria-pressed', b.lang === root.lang);
    b.onclick = () => { if (b.lang === root.lang) return; try { localStorage.setItem('wn_ui_lang', b.lang); } catch (e) { } location.reload(); };
  });
  addEventListener('languagechange', () => { let sec = null; try { sec = localStorage.getItem('wn_ui_lang'); } catch (e) { } if (!sec && (/^tr/i.test(navigator.language) ? 'tr' : 'en') !== root.lang) location.reload(); });
  addEventListener('storage', e => { if (e.key === 'wn_ui_lang' && e.newValue && e.newValue !== root.lang) location.reload(); });

  /* ---------- çizimler: svg sayfanın içine alınır ki gözler, ışık ve zil çalışsın ---------- */

  async function ciz(kutu, yol) {
    const src = 'assets/img/' + yol + '.svg' + surum;
    try {
      const yanit = await fetch(src);
      if (!yanit.ok) throw new Error(yanit.status);
      kutu.insertAdjacentHTML(yol.startsWith('cerceve/') ? 'beforeend' : 'afterbegin', await yanit.text()); // çerçeve ekranın önünde durur
      kutu.querySelectorAll('svg').forEach(s => s.setAttribute('focusable', 'false'));
      if (T(0, 1)) kutu.querySelectorAll('text[data-en]').forEach(t => { t.textContent = t.dataset.en; });
    } catch (e) { // dosyadan açılınca fetch çalışmaz: düz resim göster
      const img = new Image();
      img.alt = '';
      img.src = src;
      kutu.prepend(img);
    }
  }
  document.querySelectorAll('[data-cizim]').forEach(k => ciz(k, k.dataset.cizim).then(() => {
    if (!en || k.dataset.cizim !== 'bina/cati') return;
    const y = [...k.querySelectorAll('text')], yeni = ['H₂O', 'P', 'L', 'A', 'Y']; // çatıdaki depo ve çamaşır ipindeki harfler: SU, OYUN
    if (y.length === yeni.length) y.forEach((t, i) => { t.textContent = yeni[i]; });
  }));

  const maskot = $('maskot');

  /* ---------- katlar ---------- */

  const AYAKKABI = {
    spor: c => `<path d="M0 0c0-14 4-20 12-20 4 6 12 6 16 2 6 8 14 10 22 12 6 2 8 6 8 10z" fill="${c}"/><path d="M-1 0h60q2 7-4 7H3q-5 0-4-7z" fill="#fff"/><path d="M22-14l8-5M28-10l8-5" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    terlik: (c, k) => `<path d="M-1 0h60q2 7-4 7H3q-5 0-4-7z" fill="${k}"/><path d="M20 0q0-20 20-20 18 2 19 20z" fill="${c}"/><circle cx="42" cy="-19" r="7" fill="#fff"/>`,
    cizme: (c, k) => `<path d="M2 0v-42h26v24q26 0 31 18z" fill="${c}"/><path d="M0-44h30v9H0z" fill="${k}"/><path d="M0 0h60v7H0z" fill="${k}"/>`,
    topuklu: c => `<path d="M0-24q16 0 26 12t34 14q2 5-3 5H34Q18 4 6-8L4 7H-1z" fill="${c}"/>`,
    corap: c => `<path d="M4 6q-4-4-2-12v-28h24v20q18 4 26 10 8 10-4 10z" fill="#fffaf0"/><path d="M2-30h24v6H2zM2-20h24v6H2z" fill="${c}"/>`,
    yok: () => '',
  };
  const paspas = o => {
    const a = AYAKKABI[o.ayakkabi || 'spor'](o.renk.vurgu, o.renk.yazi);
    return `<svg viewBox="0 0 300 64" aria-hidden="true"><path d="M20 36h160l14 24H6z" fill="${o.renk.yazi}" opacity=".92"/><path d="M27 41h146l8 14H19z" fill="none" stroke="${o.renk.duvar}" stroke-width="2" stroke-dasharray="5 4"/><g transform="translate(212 42) scale(.8)">${a}</g><g transform="translate(228 54) scale(.86)">${a}</g></svg>`;
  };

  const katNo = i => oyunlar.length - i;
  // Kaç kişiyle oynandığı yazıyla değil simgeyle: tek, yan yana iki kişi, çevrimiçi
  const KIS = x => `<circle cx="${x}" cy="7.500" r="4"/><path d="M${x - 7} 21q0-8 7-8t7 8z"/>`;
  const KISI = { 1: `<svg viewBox="0 0 24 24">${KIS(12)}</svg>`, 2: `<svg viewBox="0 0 34 24">${KIS(9)}${KIS(25)}</svg>`, c: '<svg class="hat" viewBox="0 0 26 24"><path d="M3 10a14 14 0 0 1 20 0M7 14.500a8.500 8.500 0 0 1 12 0"/><circle cx="13" cy="19" r="2.200"/></svg>' };
  const KISI_AD = k => k.split(' ').map(x => ({ 1: T('Tek kişi', 'Single player'), 2: T('iki kişi', 'two players'), c: T('çevrimiçi', 'online') }[x])).join(', ');
  // ekranın arkasında dönen ışınlar: 15 dilim
  const ISIN = Array.from({ length: 15 }, (_, i) => [i * 24, i * 24 + 9].map(a => a * Math.PI / 180).map(a => `${(Math.cos(a) * 100).toFixed(1)} ${(Math.sin(a) * 100).toFixed(1)}`)).map(([a, b]) => `M0 0L${a}L${b}Z`).join('');
  $('liste').innerHTML = oyunlar.map((o, i) => `
    <li class="kat" id="${o.id}" style="--duvar:${o.renk.duvar};--lambri:${o.renk.lambri};--yazi:${o.renk.yazi};--vurgu:${o.renk.vurgu};--vurgu-yazi:${o.renk.vurguYazi}">
      <article class="sahanlik" aria-labelledby="${o.id}-ad">
        <p class="no"><b>${katNo(i)}</b><span class="kisiler" role="img" aria-label="${o.kisi ? KISI_AD(o.kisi) : ''}">${(o.kisi || '').split(' ').map(k => KISI[k] || '').join('')}</span>
          <button type="button" class="anahtar" role="switch" aria-checked="true" data-isik="${i}" title="${T('Işık', 'Light')}" aria-label="${T(`${esc(o.ad)} odasının ışığı`, `Light in the ${esc(o.ad)} room`)}"><i></i></button></p>
        <h2 id="${o.id}-ad"${o.ad.length > 10 ? ' class="uzun"' : ''} aria-label="${esc(o.ad)}">${[...o.ad].map((h, k) => `<i aria-hidden="true" style="--i:${k}">${esc(h)}</i>`).join('')}</h2>
        ${o.tek ? `<p class="tek">${esc(T(...o.tek))}</p>` : ''}
        ${o.durum === 'acik' && o.link ? `<a class="cerceve oyna" href="${esc(o.link)}" tabindex="-1" aria-hidden="true"><span class="kasa"><span class="ekran"><video muted loop playsinline preload="none" poster="assets/oyun/${o.id}.webp${surum}" data-src="assets/oyun/${o.id}.webm${surum}" width="720" height="450"></video><span class="cerceve-ok"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg></span></span></span></a>` : ''}
        <div class="isler">
          ${o.durum === 'acik' && o.link ? `<a class="dugme ana oyna" href="${esc(o.link)}" aria-label="${T(`${esc(o.ad)} oyna`, `Play ${esc(o.ad)}`)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>${T('Oyna', 'Play')}</a>` : ''}
          <button type="button" class="dugme zil${o.durum === 'acik' ? '' : ' ana'}" data-zil="${i}" title="${T('Zili çal', 'Ring the bell')}" aria-label="${T(`${esc(o.ad)} zilini çal`, `Ring the ${esc(o.ad)} bell`)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a2 2 0 0 0-2 2v.6A7 7 0 0 0 5 11v5l-2 3h18l-2-3v-5a7 7 0 0 0-5-6.400V4a2 2 0 0 0-2-2zm-2.500 18a2.500 2.500 0 0 0 5 0z"/></svg></button>
        </div>
        <div class="paspas" aria-hidden="true">${paspas(o)}</div>
        <div class="zerre" aria-hidden="true"><svg class="isinlar" viewBox="-100 -100 200 200"><radialGradient id="isin-${o.id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="92"><stop offset=".2" stop-color="var(--vurgu)"/><stop offset="1" stop-color="var(--vurgu)" stop-opacity="0"/></radialGradient><path d="${ISIN}" fill="url(#isin-${o.id})"/></svg></div>
      </article>
      <div class="oda durgun" data-i="${i}" role="img" aria-label="${T(`${esc(o.sakin[0])} adlı karakterin odası`, `The room of ${esc(o.sakin[1])}`)}">
        ${DURUM[o.durum] ? `<span class="durum ${o.durum}">${DURUM[o.durum]}</span>` : ''}
        <p class="balon" role="status"></p>
      </div>
    </li>`).join('');

  const katlar = [...document.querySelectorAll('.kat')];
  const odalar = katlar.map(k => k.querySelector('.oda'));

  // Yakındaki odayı yükle, ekranda olmayan odanın hareketini durdur.
  const yukleyici = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    yukleyici.unobserve(e.target);
    const { id } = oyunlar[e.target.dataset.i], kat = e.target.closest('.kat'), kasa = kat.querySelector('.kasa');
    ciz(e.target, 'daireler/' + id);
    if (kasa) { ciz(kasa, 'cerceve/' + id); ciz(kat.querySelector('.zerre'), 'cerceve/zerre-' + id); }
  }), { rootMargin: '900px 0px' });
  // Katların beşte birinden azı görünüyorsa da durur: çizimin kıpırdaması pahalıdır, kenardan görünen komşu kat boşuna yük olmasın.
  const izleyici = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('durgun', !e.isIntersecting || (!!e.target.closest('.kat') && e.intersectionRatio < .2))), { threshold: [0, .2] });
  odalar.forEach(o => { yukleyici.observe(o); izleyici.observe(o); });
  [maskot, ...document.querySelectorAll('.sahanlik, .sokak')].forEach(e => izleyici.observe(e));
  // Oyun görüntüsü yalnızca ekrandayken indirilir ve oynar; az hareket isteyende resmi kalır.
  const videolar = new IntersectionObserver(list => list.forEach(e => {
    const v = e.target;
    if (!e.isIntersecting || calm.matches) return v.pause();
    if (!v.src) v.src = v.dataset.src;
    v.play().catch(() => { });
  }), { rootMargin: '60px 0px' });
  document.querySelectorAll('.cerceve video').forEach(v => videolar.observe(v));

  /* ---------- ses ---------- */

  let ses;
  function nota(f, t, uzun = .9, tur = 'sine', guc = .16) {
    const o = ses.createOscillator(), g = ses.createGain();
    o.type = tur; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + uzun);
    o.connect(g).connect(ses.destination); o.start(t); o.stop(t + uzun);
  }
  function cal(f) {
    try { ses = ses || new (window.AudioContext || window.webkitAudioContext)(); ses.resume(); f(ses.currentTime + .02); } catch (e) { }
  }

  /* ---------- zil: karakter tepki verir ve konuşur ---------- */

  const sira = oyunlar.map(() => 0), sure = [];
  function zil(i) {
    const o = oyunlar[i], oda = odalar[i], balon = oda.querySelector('.balon');
    cal(t => o.zil.forEach((f, k) => { nota(f, t + k * .26); nota(f * 2.01, t + k * .26, .5, 'triangle', .05); }));
    balon.textContent = T(...o.laflar[sira[i]++ % o.laflar.length]);
    // balonun ucu karakterin başında, kendisi odanın içinde kalsın (sahne kırpılsa da)
    const kisi = oda.querySelector('.kisi'), k = oda.getBoundingClientRect(), sahne = oda.querySelector('svg');
    if (kisi) {
      const b = kisi.getBoundingClientRect(), w = balon.offsetWidth, m = sahne.getScreenCTM();
      const x = (o.balon ? o.balon.x * m.a + m.e : b.left + b.width / 2) - k.left;
      const y = (o.balon ? o.balon.y * m.d + m.f : b.top - 12) - k.top;
      const sol = Math.max(14, Math.min(k.width - w - 14, x - w * ({ sag: .13, sol: .87 }[o.balon && o.balon.yan] || .5)));
      balon.style.left = sol + 'px';
      balon.style.top = Math.max(balon.offsetHeight + 24, y) + 'px';
      balon.style.setProperty('--uc', Math.max(28, Math.min(w - 28, x - sol)) + 'px');
    }
    oda.classList.remove('zil'); void oda.offsetWidth; oda.classList.add('zil');
    balon.classList.add('acik');
    clearTimeout(sure[i]);
    sure[i] = setTimeout(() => { oda.classList.remove('zil'); sure[i] = setTimeout(() => balon.classList.remove('acik'), 1400); }, 2800);
    if (k.top > innerHeight * .75 || k.bottom < innerHeight * .25) oda.scrollIntoView({ block: 'center' });
  }

  document.addEventListener('click', e => {
    const z = e.target.closest('[data-zil]'), s = e.target.closest('[data-isik]'), kisi = e.target.closest('.kisi');
    if (z) zil(+z.dataset.zil);
    else if (kisi) zil(+kisi.closest('.oda').dataset.i);
    else if (s) {
      const acik = s.getAttribute('aria-checked') !== 'true';
      s.setAttribute('aria-checked', acik);
      odalar[s.dataset.isik].classList.toggle('karanlik', !acik);
      cal(t => nota(acik ? 1500 : 900, t, .05, 'square', .05));
    }
  });

  /* ---------- maskot: Nerdy selam verir; komşusuna dokunan o kata iner (çizimdeki bağlantılar) ---------- */

  const SELAM = [['Hangi kapı?', 'Which door?'], ['Her anahtar bir oyun.', 'Every key is a game.'], ['Şapkam çatı!', 'My hat’s a roof!'], ['Bir komşuya dokun.', 'Tap a neighbour.']];
  let selamNo = 0, selamSure;
  function selam(sesli) {
    const s = $('selamlama');
    s.textContent = T(...SELAM[selamNo++ % SELAM.length]);
    s.classList.add('acik');
    maskot.classList.remove('selam'); void maskot.offsetWidth; maskot.classList.add('selam');
    if (sesli) cal(t => [523, 659, 784, 1047].forEach((f, k) => nota(f, t + k * .09, .5, 'triangle', .1)));
    clearTimeout(selamSure);
    selamSure = setTimeout(() => { maskot.classList.remove('selam'); s.classList.remove('acik'); }, 4600);
  }
  // Oyna'ya basılınca o daire büyüyüp ekranı kaplar (ortak/css/gecis.css)
  $('liste').addEventListener('click', e => { const oda = e.target.closest('.oyna')?.closest('.kat')?.querySelector('.oda'); if (oda) { odalar.forEach(o => { o.style.viewTransitionName = ''; }); oda.style.viewTransitionName = 'oda'; } });
  addEventListener('pageshow', () => odalar.forEach(o => { o.style.viewTransitionName = ''; }));
  maskot.addEventListener('click', e => { if (e.target.closest('.mk-ev')) selam(true); });
  setTimeout(() => { if (scrollY < innerHeight * .5) selam(false); }, 1300);

  /* ---------- gözler imleci izler ---------- */

  let nokta = null, bekliyor = false;
  function bak() {
    bekliyor = false;
    [maskot, ...odalar].forEach(oda => {
      if (oda.classList.contains('durgun')) return;
      oda.querySelectorAll('.goz').forEach(g => {
        const m = g.parentNode.getScreenCTM && g.parentNode.getScreenCTM();
        if (!m) return;
        const k = g.getBoundingClientRect(), dx = nokta[0] - k.left - k.width / 2, dy = nokta[1] - k.top - k.height / 2;
        const det = m.a * m.d - m.b * m.c || 1, x = (m.d * dx - m.c * dy) / det, y = (m.a * dy - m.b * dx) / det;
        const u = Math.hypot(x, y) || 1, r = (+g.dataset.r || 5) * Math.min(1, u / 90);
        g.style.transform = `translate(${(x / u * r).toFixed(1)}px,${(y / u * r).toFixed(1)}px)`;
      });
    });
  }
  if (!calm.matches) addEventListener('pointermove', e => { nokta = [e.clientX, e.clientY]; if (!bekliyor) { bekliyor = true; requestAnimationFrame(bak); } }, { passive: true });

  /* ---------- asansör ---------- */

  const gosterge = $('gosterge'), asansor = document.querySelector('.asansor'), blok = $('daireler');
  let simdi = -1;
  function kat() {
    const orta = innerHeight / 2, kutular = katlar.map(k => k.getBoundingClientRect());
    let i = kutular.findIndex(k => k.bottom > orta);
    if (i < 0) i = katlar.length - 1;
    const b = blok.getBoundingClientRect();
    asansor.classList.toggle('gorunur', b.top < innerHeight * .6 && b.bottom > innerHeight * .5);
    if (i === simdi) return;
    simdi = i;
    gosterge.innerHTML = `<b>${katNo(i)}</b><small>${esc(oyunlar[i].ad)}</small>`;
    $('yukari').disabled = i === 0;
    $('asagi').disabled = i === katlar.length - 1;
  }
  let bekle = false, hedef = -1, hedefSure; // art arda basışlar kayma bitmeden de sayılır: her basış bir kat
  const durunca = () => { clearTimeout(hedefSure); hedefSure = setTimeout(() => { hedef = -1; }, 250); };
  addEventListener('scroll', () => { durunca(); if (!bekle) { bekle = true; requestAnimationFrame(() => { bekle = false; kat(); }); } }, { passive: true });
  addEventListener('resize', kat);
  const git = yon => { const i = hedef = Math.max(0, Math.min(katlar.length - 1, (hedef < 0 ? simdi : hedef) + yon)); durunca(); katlar[i].scrollIntoView({ block: katlar[i].offsetHeight < innerHeight ? 'center' : 'start' }); };
  $('yukari').onclick = () => git(-1);
  $('asagi').onclick = () => git(1);
  kat();

  /* ---------- zil paneli ---------- */

  // Çatının altındaki kapı numaraları ve sokaktaki zil paneli aynı listedir
  const ziller = oyunlar.map((o, i) => `<li><a href="#${o.id}" style="--vurgu:${o.renk.vurgu}"><span class="no2">${katNo(i)}</span>${esc(o.ad)}<i></i></a></li>`).join('');
  $('ziller').innerHTML = ziller;
  $('kisayol').innerHTML = oyunlar.map(o => `<li><a href="#${o.id}" title="${esc(o.ad)}" aria-label="${esc(o.ad)}"><img src="assets/img/simge/${o.id}.svg${surum}" alt="" width="64" height="64"></a></li>`).join('');

  /* ---------- vakit: güneşe (ya da aya) basınca sıradaki vakte geçer ---------- */

  const VAKIT = { sabah: T('sabah', 'morning'), gunduz: T('gündüz', 'day'), aksam: T('akşam', 'evening'), gece: T('gece', 'night') }, adlar = Object.keys(VAKIT);
  const vakit = v => { root.dataset.vakit = v; $('vakit').setAttribute('aria-label', T(`Vakti değiştir, şu an ${VAKIT[v]}`, `Change the time of day, now ${VAKIT[v]}`)); $('vakit').title = VAKIT[v]; };
  vakit(root.dataset.vakit);
  $('vakit').onclick = () => vakit(adlar[(adlar.indexOf(root.dataset.vakit) + 1) % 4]);

  // Adreste daire varsa (#chessnerd) çizim bitince oraya in.
  const inilecek = $(location.hash.slice(1));
  if (inilecek) requestAnimationFrame(() => inilecek.scrollIntoView());
})();
