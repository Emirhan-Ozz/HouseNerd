// Her mini oyunun kendi sıralaması. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=13';
import { OYUN, OYUNLAR } from './oyunlar.js?v=13';
import { kisalt } from './oyun/cay.js?v=13';
const modlar = OYUNLAR.map(o => ({ id: o.id, ad: o.ad, yon: o.tablo.yon, ozet: o.id === 'zar' }));
// Sonuç ayrıntısındaki sayılar, satırın altında bu sırayla yazılır.
const EK = [['kat', 'kat', 'floors'], ['kelime', 'kelime', 'words'], ['tur', 'tur', 'rounds'], ['toplam_galibiyet', 'galibiyet', 'wins'],
  ['tam', 'tam isabet', 'spot on'], ['kaplumbaga', 'kaplumbağa', 'turtles'], ['ortalama_ms', 'ms ortalama', 'ms on average'], ['parca', 'parça', 'items'], ['tezgah', 'tezgâh', 'stands'],
  ['sinek', 'sinek', 'flies'], ['zincir', 'zincir', 'chain'], ['meyve', 'meyve', 'fruits'], ['bahce', 'bahçe', 'gardens'], ['hamle', 'hamle', 'moves'], ['yanlis', 'yanlış', 'misses'],
  ['sandik', 'sandık', 'chests'], ['balon', 'balon', 'bubbles'], ['naylon', 'naylon', 'sheets'], ['basis', 'basış', 'presses'], ['dogru', 'doğru', 'right'], ['seri', 'seri', 'streak'], ['altin', 'altın', 'coins']];
const yaz = ({ mod, puan, ayrinti: a }, { sayi }) => ({
  // Çay sayısı çok büyür: ocaktaki gibi kısaltılır.
  deger: `${mod === 'cay' && Number.isFinite(puan) ? kisalt(puan, T(true, false)) : sayi(puan)} ${T(...(OYUN[mod]?.tablo.birim || ['puan', 'points']))}`,
  ek: EK.filter(([ad]) => Number.isFinite(a[ad])).map(([ad, tr, en]) => `${sayi(a[ad])} ${T(tr, en)}`),
});
// Zarda kazanma sayısı da görünür: aynı yanıtı veren, galibiyetleri ekleyen ayrı okuma.
const cagri = (s, sayfa, boyut) => (s.mod === 'zar'
  ? ['hn_noworry_zar', { p_donem: s.donem, p_kapsam: s.kapsam, p_sayfa: sayfa, p_boyut: boyut }]
  : ['hn_siralama', { p_oyun: 'noworrynerd', p_mod: s.mod, p_donem: s.donem, p_kapsam: s.kapsam, p_sayfa: sayfa, p_boyut: boyut }]);
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=21')
    : await import('../../../ortak/js/siralama.js?v=21');
  if (ic.isConnected) return ac(ic, { ...k, oyun: 'noworrynerd', T, modlar, yaz, cagri });
};
