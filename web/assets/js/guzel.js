// Görsel katmanın süsleri (assets/css/guzel.css): gökyüzündeki balon, kuşlar, bulutlar, kayan yıldız ve kar; katların ekrana girişi; odada imleçle bakış.
// Hiçbiri sayfanın işleyişine karışmaz; bu dosya inmezse apartman eskisi gibi görünür.
(function () {
  const root = document.documentElement, gok = document.querySelector('.gok');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  /* ---------- odada imleç gezdikçe sahne hafifçe kayar ---------- */
  if (!calm && matchMedia('(hover: hover)').matches) {
    let oda = null, bekle = false, x = 0, y = 0;
    const birak = () => { if (oda) { oda.style.removeProperty('--px'); oda.style.removeProperty('--py'); oda = null; } };
    document.addEventListener('pointermove', e => {
      const o = e.target.closest ? e.target.closest('.oda') : null;
      if (o !== oda) birak();
      if (!o) return;
      oda = o; x = e.clientX; y = e.clientY;
      if (bekle) return;
      bekle = true;
      requestAnimationFrame(() => {
        bekle = false;
        if (!oda) return;
        const k = oda.getBoundingClientRect();
        oda.style.setProperty('--px', ((x - k.left) / k.width - .5).toFixed(3));
        oda.style.setProperty('--py', ((y - k.top) / k.height - .5).toFixed(3));
      });
    }, { passive: true });
    document.addEventListener('pointerleave', birak);
  }
})();
