// Görsel katmanın süsleri (assets/css/guzel.css): gökyüzündeki balon, kuşlar, bulutlar, kayan yıldız ve kar; katların ekrana girişi; odada imleçle bakış.
// Hiçbiri sayfanın işleyişine karışmaz; bu dosya inmezse apartman eskisi gibi görünür.
(function () {
  const root = document.documentElement, gok = document.querySelector('.gok');
  const az = matchMedia('(prefers-reduced-motion: reduce)'), calm = az.matches;
  root.classList.add('gz');
  const ekle = (html, yer = gok) => { const t = document.createElement('template'); t.innerHTML = html; const e = t.content.firstElementChild; e.setAttribute('aria-hidden', 'true'); yer.insertBefore(e, yer.querySelector('.sehir')); return e; };

  /* ---------- gökyüzü ---------- */
  ['b4', 'b5', 'b6'].forEach(b => ekle(`<div class="bulut gz-bulut ${b}"></div>`));
  ekle('<i class="gz-kayan"></i>'); ekle('<i class="gz-kayan"></i>');
  ekle('<svg class="gz-kuslar" viewBox="0 0 120 60"><path d="M4 30q8-12 14 0 6-12 14 0"/><path d="M40 14q7-10 12 0 5-10 12 0"/><path d="M52 46q7-10 12 0 5-10 12 0"/><path d="M86 26q6-9 10 0 4-9 10 0"/></svg>');
  if (innerWidth >= 1280) ekle('<div class="gz-balon"><svg viewBox="0 0 80 112"><path d="M40 2C17 2 3 19 3 39c0 21 18 33 27 45h20c9-12 27-24 27-45C77 19 63 2 40 2z" fill="#f0525a"/><path d="M40 2c-9 0-16 17-16 37 0 21 7 33 10 45h12c3-12 10-24 10-45C56 19 49 2 40 2z" fill="#ffcf3d"/><path d="M40 2c-3 0-5 17-5 37 0 21 2 33 3 45h4c1-12 3-24 3-45C45 19 43 2 40 2z" fill="#fff6df"/><path d="M31 84l3 12M49 84l-3 12" stroke="#5f3a1c" stroke-width="2"/><rect x="31" y="95" width="18" height="14" rx="3" fill="#b9793a"/><path d="M31 100h18" stroke="#8a5523" stroke-width="2"/><circle cx="37" cy="94" r="4" fill="#7fd08a"/><circle cx="36" cy="93.500" r="1.200" fill="#22161f"/><circle cx="38.600" cy="93.500" r="1.200" fill="#22161f"/></svg></div>');
  const ay = new Date().getMonth();
  if (!calm && (ay === 11 || ay < 2)) {
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; // hep aynı diziliş
    ekle(`<div class="gz-kar">${Array.from({ length: innerWidth < 720 ? 22 : 44 }, () => `<i style="--x:${(r() * 100).toFixed(1)};--b:${(2 + r() * 5).toFixed(1)};--s:${(9 + r() * 12).toFixed(1)};--g:${(r() * 20).toFixed(1)};--r:${(r() * 120 - 60).toFixed(0)}"></i>`).join('')}</div>`);
  }

  /* ---------- sıra numaraları: harfler ve kapı simgeleri art arda belirir ---------- */
  document.querySelectorAll('.tabela h1 i').forEach((e, i) => e.style.setProperty('--i', i));
  document.querySelectorAll('.alinlik li').forEach((e, i) => e.style.setProperty('--i', i));

  /* ---------- katlar ekrana girerken açılır ---------- */
  const katlar = [...document.querySelectorAll('.kat')];
  if (!('IntersectionObserver' in window)) katlar.forEach(k => k.classList.add('gor'));
  else {
    const g = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('gor'); g.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    katlar.forEach(k => g.observe(k));
    new IntersectionObserver(l => gok.classList.toggle('durgun', !l.at(-1).isIntersecting)).observe(gok); // görünmeyen gökyüzü durur
  }

  /* ---------- ekranın ortasındaki kat sahnededir: ışığı yanar, ekranı ve başlığı canlanır ---------- */
  if ('IntersectionObserver' in window) {
    const s = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('sahnede', e.isIntersecting)), { rootMargin: '-46% 0px -46% 0px' });
    katlar.forEach(k => s.observe(k));
  }

  /* ---------- çizimlerin içi saniyede 30 kare oynar ----------
     Tarayıcı, içinde bir şey kıpırdayan SVG'yi baştan çizer; 144 Hz ekranda bu saniyede 144 kez demektir. Sonsuz dönen hareketler burada durdurulur,
     zamanları hep birlikte ve 33 ms'de bir ilerletilir. Zil gibi bir kez oynayanlara ve görünmeyen (.durgun) çizimlere dokunulmaz. */
  if (!calm && Element.prototype.getAnimations) {
    const CIZIM = '.oda > svg, .kasa > svg, .zerre > svg:not(.isinlar), [data-cizim] > svg';
    let ARA = 1000 / 30, oynayan = [], son = 0, once = 0, yoklama = 0, kare = 0, ort = 16;
    const topla = () => {
      oynayan = [];
      for (const s of document.querySelectorAll(CIZIM)) {
        if (s.closest('.durgun')) continue;
        const l = [];
        for (const a of s.getAnimations({ subtree: true })) {
          if (a.playState === 'running' && a.effect.getTiming().iterations === Infinity) { a.pause(); a.kare = true; }
          if (a.kare) l.push(a);
        }
        if (l.length) oynayan.push([s, l]);
      }
    };
    const adim = t => {
      requestAnimationFrame(adim);
      // Ortalama kare süresi 34 ms'yi geçen zayıf cihazda uçuşan süsler kapanır (.hafif), çizimler saniyede 20 kare oynar.
      ort += (Math.min(t - kare, 100) - ort) * .01; kare = t;
      if (ort > 34 && ARA < 50) { ARA = 50; root.classList.add('hafif'); }
      if (t - son < ARA - 2) return; // pay: 60 Hz ekranda iki kare 33,3 ms'nin kıl payı altında kalabilir
      const ms = Math.min(t - once, 100); once = t; son = Math.max(son + ARA, t - ARA);
      if (t > yoklama) { yoklama = t + 400; topla(); }
      // zamanı boş olan, tarayıcının iptal ettiği harekettir (zil çalınca değişir); ona zaman yazmak onu yeniden başlatırdı
      for (const [s, l] of oynayan) if (!s.closest('.durgun')) for (const a of l) if (a.currentTime !== null) a.currentTime += ms;
    };
    requestAnimationFrame(adim);
  }

  /* ---------- odada imleç gezdikçe sahne hafifçe kayar, tanıtım ekranı imlece doğru eğilir ---------- */
  if (!calm && matchMedia('(hover: hover)').matches) {
    // ne: izlenen kutu, hedef: değişkenlerin yazıldığı öge, ad: değişkenlerin adı
    const IZ = [{ ne: '.oda', hedef: k => k, ad: ['--px', '--py'] }, { ne: '.sahanlik', hedef: k => k.querySelector('.cerceve'), ad: ['--ex', '--ey'] }];
    let kutu = null, oge = null, ad = null, bekle = false, x = 0, y = 0;
    const birak = () => { if (oge) ad.forEach(a => oge.style.removeProperty(a)); kutu = oge = null; };
    document.addEventListener('pointermove', e => {
      if (az.matches) return;
      const z = e.target.closest && IZ.find(i => e.target.closest(i.ne)), k = z ? e.target.closest(z.ne) : null;
      if (k !== kutu) { birak(); kutu = k; if (k) { oge = z.hedef(k); ad = z.ad; } }
      if (!oge) return;
      x = e.clientX; y = e.clientY;
      if (bekle) return;
      bekle = true;
      requestAnimationFrame(() => {
        bekle = false;
        if (!oge) return;
        const r = oge.getBoundingClientRect(), pay = (v, b, u) => Math.max(-.6, Math.min(.6, (v - b) / u - .5)).toFixed(3);
        oge.style.setProperty(ad[0], pay(x, r.left, r.width));
        oge.style.setProperty(ad[1], pay(y, r.top, r.height));
      });
    }, { passive: true });
    document.addEventListener('pointerleave', birak);
    az.addEventListener('change', birak);
  }
})();
