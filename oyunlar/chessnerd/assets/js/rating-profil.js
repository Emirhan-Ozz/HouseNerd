// Profildeki rating: tür başına şimdiki değer ve son oyunlardaki seyri. SQL uygulanmadıysa bölüm hiç görünmez.
import { rpc } from '../../../ortak/js/hesap.js?v=30';
import { ratingYazi, degisim } from './puanli.js?v=33';

const TUR = [['bullet', 'Bullet', 'Bullet'], ['blitz', 'Blitz', 'Blitz'], ['hizli', 'Hızlı', 'Rapid'], ['klasik', 'Klasik', 'Classical']];
const G = 200, Y = 56, K = 4; // çizim alanı ve kenar payı

/** noktalar: [[zaman, puan], …]. İlk nokta, ilk oyundan önceki 1500 başlangıcıdır. */
function cizgi(noktalar, aralik, etiket) {
  const p = noktalar.map(n => n[1]), alt = Math.min(...p), ust = Math.max(...p), yay = Math.max(1, ust - alt);
  const x = i => K + i * (G - 2 * K) / Math.max(1, p.length - 1), y = v => (ust === alt ? Y / 2 : K + (ust - v) * (Y - 2 * K) / yay);
  const iz = p.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${G} ${Y}" role="img" aria-label="${etiket}" tabindex="0" preserveAspectRatio="none"><polyline points="${iz}"/><line class="iz" y1="0" y2="${Y}" hidden/></svg>
    <p class="hn-rating-aralik"><span>${aralik(alt, ust)}</span><output></output></p>`;
}

export default async function ratingBolumu(alan, { ad, T, gecerli }) {
  const [r, s] = await Promise.all([rpc('hn_rating_oku', { p_ad: ad }), rpc('hn_rating_seyri', { p_ad: ad })]);
  if (!gecerli() || !r.veri?.ok) return;
  const yer = T('tr-TR', 'en-GB'), tarih = t => new Date(t).toLocaleDateString(yer, { day: 'numeric', month: 'short', year: 'numeric' });
  const kartlar = TUR.map(([id, tr, en]) => {
    const t = r.veri.turler[id], seyir = s.veri?.turler?.[id] || [];
    const noktalar = seyir.length ? [[null, 1500], ...seyir] : [];
    // Son 100 oyundan eskisi gelmez: o durumda çizgi 1500'den başlamaz.
    if (seyir.length >= 100) noktalar.shift();
    const sayilar = t.oyun ? T(`${t.oyun} oyun · ${t.galibiyet} galibiyet · ${t.maglubiyet} mağlubiyet · ${t.beraberlik} beraberlik`,
      `${t.oyun} ${t.oyun === 1 ? 'game' : 'games'} · ${t.galibiyet} won · ${t.maglubiyet} lost · ${t.beraberlik} drawn`) : T('Henüz puanlı oyun yok.', 'No rated games yet.');
    return { id, noktalar, html: `<li data-tur="${id}"><h3>${T(tr, en)}</h3><strong>${t.oyun ? ratingYazi(t) : '–'}</strong><small>${sayilar}</small>${noktalar.length > 1
      ? cizgi(noktalar, (a, u) => T(`En düşük ${a} · en yüksek ${u}`, `Low ${a} · high ${u}`), T(`${tr} rating grafiği, ${noktalar.length - 1} oyun`, `${en} rating chart, ${noktalar.length - 1} games`)) : ''}</li>` };
  });
  alan.innerHTML = `<h2>Rating</h2><ul class="hn-rating">${kartlar.map(k => k.html).join('')}</ul>${TUR.some(([id]) => r.veri.turler[id].oyun && r.veri.turler[id].sapma > 110)
    ? `<p class="hn-rating-not">${T('“?” işareti rating’in henüz oturmadığını gösterir.', 'A “?” means the rating is still provisional.')}</p>` : ''}`;
  // Üzerine gelince ya da ok tuşlarıyla: o oyundan sonraki rating ve tarihi.
  for (const { id, noktalar } of kartlar) {
    const kart = alan.querySelector(`[data-tur="${id}"]`), svg = kart.querySelector('svg'); if (!svg) continue;
    const iz = kart.querySelector('.iz'), yazi = kart.querySelector('output'), son = noktalar.length - 1;
    let secili = son;
    const goster = i => {
      secili = Math.max(0, Math.min(son, i));
      const [t, puan] = noktalar[secili], x = K + secili * (G - 2 * K) / Math.max(1, son);
      iz.setAttribute('x1', x); iz.setAttribute('x2', x); iz.removeAttribute('hidden');
      const fark = secili ? ` (${degisim({ puan, once: noktalar[secili - 1][1] }).fark})` : '';
      yazi.textContent = `${puan}${fark} · ${t ? tarih(t) : T('başlangıç', 'start')}`;
    };
    const gizle = () => { iz.setAttribute('hidden', ''); yazi.textContent = ''; };
    svg.addEventListener('pointermove', e => { const k = svg.getBoundingClientRect(); goster(Math.round((e.clientX - k.left) / k.width * son)); });
    svg.addEventListener('pointerleave', gizle);
    svg.addEventListener('blur', gizle);
    svg.addEventListener('focus', () => goster(secili));
    svg.addEventListener('keydown', e => { const i = { ArrowLeft: secili - 1, ArrowRight: secili + 1, Home: 0, End: son }[e.key]; if (i !== undefined) { e.preventDefault(); e.stopPropagation(); goster(i); } });
  }
}
