// Ulaşılan en yüksek sayfa ve o koşunun build'i. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=22';
import { SILAH } from './silahlar.js?v=22';
import { yapiHTML } from './yapi-gorunum.js?v=22';
import { D } from './kayit.js?v=22';
/** Sonuç geçmişinden önceki koşular yalnız skor listesindedir */
const eski = gunluk => () => {
  const k = D.skor.filter(s => !!s.g === gunluk && s.n > 0).sort((a, b) => b.n - a.n)[0];
  return k && { puan: k.n, t: k.t, ayrinti: k.b ?? { silah: k.s, skor: k.p, ...(k.y && { yardim: 1 }) } };
};
const modlar = [{ id: 'kosu', ad: ['Koşu', 'Run'], eski: eski(false) }, { id: 'gunluk', ad: ['Günün sayısı', 'Daily issue'], eski: eski(true) }];
const yaz = ({ puan, ayrinti: a }, { sayi }) => ({
  deger: `${T('Sayfa', 'Page')} ${sayi(puan)}`,
  ek: [Object.hasOwn(SILAH, a.silah) && T(...SILAH[a.silah].ad), a.skor !== undefined && `${sayi(a.skor)} ${T('puan', 'points')}`],
  rozet: a.yardim && T('yardımcı mod', 'helper mode'),
});
const detay = ({ ayrinti }) => yapiHTML(ayrinti), detayAdi = ['Build', 'Build'];

// Profildeki en iyi koşular: her modda doğrulanmış ilk beş, build'iyle.
async function enIyiKosular(alan, { ad, gecerli }) {
  const { rpc } = await import('../../../ortak/js/hesap.js?v=34');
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
  const { default: ac } = profil ? await import('../../../ortak/js/profil.js?v=34')
    : await import('../../../ortak/js/siralama.js?v=34');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'fightnerd', T, modlar, yaz, detay, detayAdi, ...(profil && { ek: enIyiKosular }) });
};
