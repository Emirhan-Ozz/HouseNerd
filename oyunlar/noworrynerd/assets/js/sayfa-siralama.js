// Her mini oyunun kendi sıralaması (#/siralama/<oyun>) ve profil. Sayfaların kendisi ortak/js/siralama.js ve profil.js'tedir.
import { T } from './dil.js?v=24';
import { OYUN, OYUNLAR } from './oyunlar.js?v=24';
import { yerSvg } from './yerler.js?v=24';
import { D } from './kayit.js?v=24';
import { esc } from './parca.js?v=24';
import { yaz } from './skor.js?v=24';
const modlar = () => OYUNLAR.map(o => ({ id: o.id, ad: o.ad, yon: o.tablo.yon, ozet: o.id === 'zar', tekil: !!o.kalici, resim: yerSvg(o.id),
  eski: () => (D.rekor[o.id]?.p > 0 ? { puan: D.rekor[o.id].p } : null) }));
// Zarda kazanma sayısı da görünür: aynı yanıtı veren, galibiyetleri ekleyen ayrı okuma.
const cagri = (s, sayfa, boyut) => (s.mod === 'zar'
  ? ['hn_noworry_zar', { p_donem: s.donem, p_kapsam: s.kapsam, p_sayfa: sayfa, p_boyut: boyut }]
  : ['hn_siralama', { p_oyun: 'noworrynerd', p_mod: s.mod, p_donem: s.donem, p_kapsam: s.kapsam, p_sayfa: sayfa, p_boyut: boyut }]);
const altBaslik = id => `<h2>${esc(T(...OYUN[id].ad))}</h2><span><a href="#/oyna/${id}">${T('Oyna', 'Play')}</a> · <a href="#/profil">${T('En iyilerim', 'My bests')}</a></span>`;
const enIyi = {
  baglanti: id => '#/oyna/' + id,
  kayit: () => Object.fromEntries(Object.entries(D.rekor).filter(([, r]) => r.p > 0).map(([id, r]) => [id, r.p])),
};
export default async (ic, k) => {
  const profil = k.sayfa === 'profil';
  const { default: ac } = profil ? await import('../../../ortak/js/profil.js?v=35') : await import('../../../ortak/js/siralama.js?v=35');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'noworrynerd', T, modlar: modlar(), yaz, cagri,
    ...(profil ? { enIyi } : { mod: k.yol[0], altBaslik, secildi: id => history.replaceState(history.state, '', '#/siralama/' + id) }) });
};
