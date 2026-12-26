// Apartmanı oyunlar.js listesinden kurar: katlar, ziller, ışık anahtarları, asansör ve gökyüzü.
(function () {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const oyunlar = window.OYUNLAR;
  const surum = (document.currentScript.src.match(/\?.*$/) || [''])[0];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DURUM = { acik: 'Oynanıyor', fikir: 'Henüz oynanmıyor', bos: 'Kiralık' };

  /* ---------- çizimler: svg sayfanın içine alınır ki gözler, ışık ve zil çalışsın ---------- */

  async function ciz(kutu, yol) {
    const src = 'assets/img/' + yol + '.svg' + surum;
    try {
      const yanit = await fetch(src);
      if (!yanit.ok) throw new Error(yanit.status);
      kutu.insertAdjacentHTML('afterbegin', await yanit.text());
      kutu.querySelector('svg').setAttribute('focusable', 'false');
    } catch (e) { // dosyadan açılınca fetch çalışmaz: düz resim göster
      const img = new Image();
      img.alt = '';
      img.src = src;
      kutu.prepend(img);
    }
  }
  document.querySelectorAll('[data-cizim]').forEach(k => ciz(k, k.dataset.cizim));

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
  $('liste').innerHTML = oyunlar.map((o, i) => `
    <li class="kat" id="${o.id}" style="--duvar:${o.renk.duvar};--lambri:${o.renk.lambri};--yazi:${o.renk.yazi};--vurgu:${o.renk.vurgu};--vurgu-yazi:${o.renk.vurguYazi}">
      <article class="sahanlik" aria-labelledby="${o.id}-ad">
        <p class="no"><b>${katNo(i)}</b> <span>${o.durum === 'bos' ? 'Anahtar güvercinde' : `Zil: ${esc(o.sakin)}`}</span>
          <button type="button" class="anahtar" role="switch" aria-checked="true" data-isik="${i}" aria-label="${esc(o.ad)} odasının ışığı"><span>Işık</span><i></i></button></p>
        <h2 id="${o.id}-ad"${o.ad.length > 10 ? ' class="uzun"' : ''}>${esc(o.ad)}</h2>
        <p class="slogan">${esc(o.slogan)}</p>
        <p class="anlat">${esc(o.anlat)}</p>
        ${o.adimlar.length ? `<ol class="adimlar">${o.adimlar.map(a => `<li>${esc(a)}</li>`).join('')}</ol>` : ''}
        ${o.sure ? `<p class="bilgi">${esc(o.kisi)}. Bir tur ${esc(o.sure)}.${o.yapan ? ` Yapan: ${esc(o.yapan)}.` : ''}</p>` : ''}
        <div class="isler">
          ${o.durum === 'acik' && o.link ? `<a class="dugme ana oyna" href="${esc(o.link)}">Oyna</a>` : ''}
          <button type="button" class="dugme zil${o.durum === 'acik' ? '' : ' ana'}" data-zil="${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a2 2 0 0 0-2 2v.6A7 7 0 0 0 5 11v5l-2 3h18l-2-3v-5a7 7 0 0 0-5-6.400V4a2 2 0 0 0-2-2zm-2.500 18a2.500 2.500 0 0 0 5 0z"/></svg>Zili çal</button>
        </div>
        <div class="paspas" aria-hidden="true">${paspas(o)}</div>
      </article>
      <div class="oda durgun" data-i="${i}" role="img" aria-label="${esc(o.sakin)} adlı karakterin odası">
        <span class="durum ${o.durum}">${DURUM[o.durum]}</span>
        <p class="balon" role="status"></p>
      </div>
    </li>`).join('');

  const katlar = [...document.querySelectorAll('.kat')];
  const odalar = katlar.map(k => k.querySelector('.oda'));

  // Yakındaki odayı yükle, ekranda olmayan odanın hareketini durdur.
  const yukleyici = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    yukleyici.unobserve(e.target);
    ciz(e.target, 'daireler/' + oyunlar[e.target.dataset.i].id);
  }), { rootMargin: '900px 0px' });
  const izleyici = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('durgun', !e.isIntersecting)), { rootMargin: '80px 0px' });
  odalar.forEach(o => { yukleyici.observe(o); izleyici.observe(o); });
  izleyici.observe(maskot);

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
    balon.textContent = o.laflar[sira[i]++ % o.laflar.length];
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
    sure[i] = setTimeout(() => { oda.classList.remove('zil'); setTimeout(() => balon.classList.remove('acik'), 1400); }, 2800);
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

  const SELAM = ['Hoş geldin! Hangi kapıyı açalım?', 'Bu anahtarların her biri bir oyunun kapısı.', 'Şapkam çatı, bacam da tütüyor.', 'Komşulardan birine dokun, seni katına indirsin.'];
  let selamNo = 0, selamSure;
  function selam(sesli) {
    const s = $('selamlama');
    s.textContent = SELAM[selamNo++ % SELAM.length];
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
  let bekle = false;
  addEventListener('scroll', () => { if (!bekle) { bekle = true; requestAnimationFrame(() => { bekle = false; kat(); }); } }, { passive: true });
  addEventListener('resize', kat);
  const git = i => katlar[i].scrollIntoView({ block: katlar[i].offsetHeight < innerHeight ? 'center' : 'start' });
  $('yukari').onclick = () => git(Math.max(0, simdi - 1));
  $('asagi').onclick = () => git(Math.min(katlar.length - 1, simdi + 1));
  kat();

  /* ---------- zil paneli ---------- */

  const acik = oyunlar.filter(o => o.durum === 'acik').length, fikir = oyunlar.filter(o => o.durum === 'fikir').length;
  $('ozet').textContent = `${acik} oyunun kapısı açık${fikir ? `, ${fikir} oyun şimdilik fikir` : ''}. Bir zile bas, asansör seni kapıya götürsün.`;
  $('ziller').innerHTML = oyunlar.map((o, i) => `<li><a href="#${o.id}" style="--vurgu:${o.renk.vurgu}"><span class="no2">${katNo(i)}</span>${esc(o.ad)}<small>${o.durum === 'acik' ? 'Oynanıyor' : o.durum === 'fikir' ? 'Fikir' : 'Boş'}</small><i></i></a></li>`).join('');

  /* ---------- vakit: güneşe (ya da aya) basınca sıradaki vakte geçer ---------- */

  const VAKIT = { sabah: 'sabah', gunduz: 'gündüz', aksam: 'akşam', gece: 'gece' }, adlar = Object.keys(VAKIT);
  const vakit = v => { root.dataset.vakit = v; $('vakit').setAttribute('aria-label', `Vakti değiştir, şu an ${VAKIT[v]}`); $('vakit').title = 'Vakti değiştir'; };
  vakit(root.dataset.vakit);
  $('vakit').onclick = () => vakit(adlar[(adlar.indexOf(root.dataset.vakit) + 1) % 4]);

  // Adreste daire varsa (#chessnerd) çizim bitince oraya in.
  if (location.hash && $(location.hash.slice(1))) requestAnimationFrame(() => $(location.hash.slice(1)).scrollIntoView());
})();
