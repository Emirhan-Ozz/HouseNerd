// Ulaşılan en yüksek sayfa ve o koşunun build'i. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=20';
import { SILAH } from './silahlar.js?v=20';
import { yapiHTML } from './yapi-gorunum.js?v=20';
const modlar = [{ id: 'kosu', ad: ['Koşu', 'Run'] }, { id: 'gunluk', ad: ['Günün sayısı', 'Daily issue'] }];
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({
  deger: `${T('Sayfa', 'Page')} ${sayi(puan)}`,
  ek: [Object.hasOwn(SILAH, a.silah) && T(...SILAH[a.silah].ad), a.skor !== undefined && `${sayi(a.skor)} ${T('puan', 'points')}`],
  rozet: a.yardim && T('yardımcı mod', 'helper mode'),
});
const detay = ({ ayrinti }) => yapiHTML(ayrinti), detayAdi = ['Build', 'Build'];

// Profildeki en iyi koşular: her modda doğrulanmış ilk beş, build'iyle.
async function enIyiKosular(alan, { ad, gecerli }) {
  const { rpc } = await import('../../../ortak/js/hesap.js?v=30');
  const { veri } = await rpc('hn_fightnerd_en_iyi', { p_ad: ad });
  if (!gecerli() || !veri?.ok || !veri.satirlar.length) return;
  const yer = T('tr-TR', 'en-GB'), sayi = n => Number(n).toLocaleString(yer);
  alan.innerHTML = `<h2>${T('En iyi koşular', 'Best runs')}</h2>` + modlar.map(m => {
    const l = veri.satirlar.filter(s => s.mod === m.id);
    return l.length ? `<h3>${T(...m.ad)}</h3><ol class="hn-profil-liste">${l.map(s => {
      const a = s.ayrinti || {}, y = yaz({ puan: Number(s.puan), ayrinti: a }, { sayi }), h = yapiHTML(a);
      return `<li${h ? ' class="hn-acilir"' : ''}><div><b>${y.deger}</b>${y.rozet ? ` <em class="hn-rozet">${y.rozet}</em>` : ''}<small>${[...y.ek.filter(Boolean), new Date(s.t).toLocaleDateString(yer)].join(' · ')}</small></div>${h ? `<details class="hn-detay"><summary>Build</summary>${h}</details>` : ''}</li>`;
    }).join('')}</ol>` : '';
  }).join('');
}

export default async (ic, k) => {
  const profil = k.sayfa === 'profil';
  const { default: ac } = profil ? await import('../../../ortak/js/profil.js?v=30')
    : await import('../../../ortak/js/siralama.js?v=30');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'fightnerd', T, modlar, yaz, detay, detayAdi, ...(profil && { ek: enIyiKosular }) });
};
