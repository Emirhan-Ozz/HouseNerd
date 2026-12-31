// En yüksek skor, yanında metre. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=24';
const modlar = [{ id: 'kosu', ad: ['Koşu', 'Run'] }, { id: 'gunluk', ad: ['Günün Koşusu', 'Daily Run'] }];
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({ deger: sayi(puan), ek: [a.metre !== undefined && `${sayi(a.metre)} m`] });

// Profildeki en iyi koşular: her modda doğrulanmış ilk beş.
async function enIyiKosular(alan, { ad, T, gecerli }) {
  const { rpc } = await import('../../../ortak/js/hesap.js?v=34');
  const { veri } = await rpc('hn_runnerd_en_iyi', { p_ad: ad });
  if (!gecerli() || !veri?.ok || !veri.satirlar.length) return;
  const yer = T('tr-TR', 'en-GB'), sayi = n => Number(n).toLocaleString(yer);
  alan.innerHTML = `<h2>${T('En iyi koşular', 'Best runs')}</h2>` + modlar.map(m => {
    const l = veri.satirlar.filter(s => s.mod === m.id);
    return l.length ? `<h3>${T(...m.ad)}</h3><ol class="hn-profil-liste">${l.map(s =>
      `<li><div><b>${sayi(s.metre)} m</b><small>${new Date(s.t).toLocaleDateString(yer)}</small></div><strong>${sayi(s.puan)}</strong></li>`).join('')}</ol>` : '';
  }).join('');
}

export default async (ic, k) => {
  const profil = k.sayfa === 'profil';
  const { default: ac } = profil ? await import('../../../ortak/js/profil.js?v=34')
    : await import('../../../ortak/js/siralama.js?v=34');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'runnerd', T, modlar, yaz, ...(profil ? { ek: enIyiKosular } : { mod: k.soru?.get('mod') }) });
};
