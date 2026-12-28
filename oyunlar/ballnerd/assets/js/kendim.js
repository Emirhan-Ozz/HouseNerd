// Dolabın ilk bölümü: oyuncunun kendi karakteri. Solda dönen canlı hâli, sağda on bölümün parçaları.
import { oda } from './oda.js?v=21'; import { T } from './dil.js?v=21'; import { $, $$, simge } from './parca.js?v=21'; import { D, sakla } from './kayit.js?v=21'; import { BOLUM, BOLUMLER, gorunum, rastgele } from './karakter.js?v=21'; import { acikMi, nasil, benGor } from './rakipler.js?v=21'; import { manken, kesitKam, parcaResmi } from './vitrin.js?v=21'; import { yuzSvg } from './yuz.js?v=21'; import { ses } from './ses.js?v=21';
/** kok içine kurulur, geriye temizleyen işlev döner. bolum: ilk açılan bölüm */
export function kendim(kok, bolum = 'renk') {
  if (!BOLUM[bolum]) bolum = 'renk'; const duz = oda.duz; let n = null, don = 0, donH = 0, kam = null, kuyruk = [], z = 0, basla = 0;
  kok.innerHTML = `<div class="kendim-ust"><h2>${T('Karakterim', 'My character')}</h2><button type="button" class="dug" data-is="rast">${simge('refresh', 18)}${T('Rastgele', 'Shuffle')}</button></div><p>${T('Masada, köşedeki pencerede ve canlı maçta arkadaşının ekranında böyle görünürsün.', 'This is how you look at the table, in the corner window and on your friend’s screen in live matches.')}</p>
    <div class="kendim"><div class="vitrin">${duz ? '' : `<canvas width="520" height="600" role="img" aria-label="${T('Karakterinin önizlemesi, sürükleyince döner', 'Preview of your character, drag to turn')}"></canvas>`}</div><div class="kendim-sag"><div class="bolumler" role="group" aria-label="${T('Bölümler', 'Sections')}">${BOLUMLER.map(b => `<button type="button" data-bolum="${b}">${T(...BOLUM[b].ad)}</button>`).join('')}</div><div class="parcalar" role="group"></div></div></div>`;
  const vit = $('.vitrin', kok), tuval = $('canvas', vit), kutu = $('.parcalar', kok);
  const duzVitrin = () => { if (duz) vit.innerHTML = yuzSvg(benGor()); };
  const kur = () => { duzVitrin(); if (duz) return; const e = n; n = manken(oda.c, D.karakter); if (e) { n.z = e.z; e.sil(); } n.yap(bolum === 'sevinc' ? 'sevin' : 'dur'); };
  /** Kilitli parçanın altında nasıl açılacağı yazar */
  const kartlar = odak => {
    for (const b of $$('[data-bolum]', kok)) b.setAttribute('aria-pressed', b.dataset.bolum === bolum); kutu.setAttribute('aria-label', T(...BOLUM[bolum].ad));
    kutu.innerHTML = Object.entries(BOLUM[bolum].l).map(([id, p]) => { const a = acikMi(bolum, id), secili = D.karakter[bolum] === id; return `<button type="button" class="esya parca" data-parca="${id}" aria-pressed="${secili}"${a ? '' : ' disabled'}>${duz ? yuzSvg(gorunum({ ...D.karakter, [bolum]: id })) : '<canvas width="168" height="168" aria-hidden="true"></canvas>'}${T(...p.ad)}${a ? '' : `<small>${simge('lock', 13)} ${nasil(bolum, id)}</small>`}</button>`; }).join('');
    kuyruk = duz ? [] : $$('.parca', kutu); if (odak) $(`[data-parca="${odak}"]`, kutu)?.focus({ preventScroll: true });
  };
  const sec = b => { bolum = b; kam = kam && { ...kam }; basla = 0; don = donH = 0; n?.yap(b === 'sevinc' ? 'sevin' : 'dur'); kartlar(); const s = $(`[data-bolum="${b}"]`, kok), l = s.parentElement; l.scrollTo({ left: s.offsetLeft - (l.clientWidth - s.offsetWidth) / 2, behavior: oda.az ? 'auto' : 'smooth' }); };
  const ara = (a, b, k) => a + (b - a) * k, V = (a, b, k) => a.map((x, i) => ara(x, b[i], k));
  /* oda her karede çizmeden hemen önce çağırır: önce küçük resimlerden birkaçı, sonra önizleme */
  if (!duz) oda.vitrin = dt => {
    z += dt; basla += dt; for (const b of kuyruk.splice(0, 3)) if (b.isConnected && !parcaResmi(oda.c, $('canvas', b), { ...D.karakter, [bolum]: b.dataset.parca }, bolum)) kuyruk.push(b);
    if (!n) return; const r = tuval.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; if (n.hal !== 'sevin' && bolum === 'sevinc') n.yap('sevin'); don += (donH - don) * Math.min(1, dt * 10);
    const h = kesitKam(bolum === 'sevinc' || bolum === 'sirt' || bolum === 'ayak' ? bolum : 'hepsi', tuval.width / tuval.height, don + (tut || oda.az ? 0 : Math.sin(z * .7) * .16)), k = oda.az ? 1 : Math.min(1, dt * 7); kam = kam ? { g: V(kam.g, h.g, k), h: V(kam.h, h.h, k), f: h.f } : h; n.bak = bolum === 'sirt' ? null : kam.g; n.guncelle(dt, oda.az); oda.c.portre(tuval, { kam, ekler: n.ekler });
  };
  let tut = null; tuval?.addEventListener('pointerdown', e => { tut = { x: e.clientX, d: donH }; tuval.setPointerCapture(e.pointerId); }); tuval?.addEventListener('pointermove', e => { if (tut) donH = tut.d - (e.clientX - tut.x) * .011; }); for (const t of ['pointerup', 'pointercancel']) tuval?.addEventListener(t, () => { tut = null; });
  const degis = () => { sakla(); kur(); oda.benim(benGor()); };
  kok.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.bolum) { ses('dugme'); sec(b.dataset.bolum); return; } if (b.dataset.is === 'rast') { D.karakter = rastgele(acikMi); degis(); ses('koy', .5); n?.yap('sevin', 1.4); kartlar(); return; }
    if (!b.dataset.parca || D.karakter[bolum] === b.dataset.parca) return; D.karakter[bolum] = b.dataset.parca; degis(); ses('koy', .5); for (const q of $$('.parca', kutu)) q.setAttribute('aria-pressed', q === b);
  });
  /* önizleme yapışkan menünün altında kalmasın */ const boy = () => { vit.style.top = (($('.menu')?.offsetHeight || 60) + 10) + 'px'; }; boy(); addEventListener('resize', boy);
  kur(); kartlar(); return () => { removeEventListener('resize', boy); oda.vitrin = null; n?.sil(); n = null; };
}
