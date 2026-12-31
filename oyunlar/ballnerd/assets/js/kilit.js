import { T } from './dil.js?v=24';

const yendiMi = (d, s) => d.rakip?.['8-' + s]?.g > 0 || d.rakip?.['9-' + s]?.g > 0;
const okulYildiz = d => Object.values(d.okul || {}).reduce((a, k) => a + (k.y || 0), 0);

export const KILIT = {
  masa: { kahve: null, cati: null, su: null, kutup: [d => yendiMi(d, 1), () => T('Pofuduk’u yen', 'Beat Fluffy')], perde: [d => yendiMi(d, 7) || yendiMi(d, 9), () => T('Abra Kadabra’yı yen', 'Beat Abra Cadabra')], ay: [d => yendiMi(d, 8), () => T('Apollo’yu yen', 'Beat Apollo')] },
  ista: { akca: null, tebesir: null, mercan: [d => d.ist?.galip >= 3, () => T('3 maç kazan', 'Win 3 matches')], zebra: [d => yendiMi(d, 5), () => T('Kaptan Köpük’ü yen', 'Beat Captain Foam')], neon: [d => okulYildiz(d) >= 30, () => T('Atış Okulu’nda 30 yıldız topla', 'Collect 30 stars in Shot School')], altin: [d => yendiMi(d, 10), () => T('Nerdy’yi yen', 'Beat Nerdy')] },
  takim: { klasik: null, nerdy: [d => Object.keys(d.gun || {}).length >= 3, () => T('Günün Masası’nı 3 gün oyna', 'Play the Daily Table on 3 days')], meyve: [d => d.dakika?.p >= 1500, () => T('Doksan Saniye’de 1.500 puan yap', 'Score 1,500 in Ninety Seconds')], mermer: [d => d.ist?.enSokus >= 5, () => T('Tek sırada 5 top sok', 'Pot 5 balls in one turn')] },
  /* karakterin parçaları: çoğu baştan açık, birkaçı oynadıkça açılır */
  sapka: { yun: [d => yendiMi(d, 1), () => T('Pofuduk’u yen', 'Beat Fluffy')], silindir: [d => yendiMi(d, 7), () => T('Abra Kadabra’yı yen', 'Beat Abra Cadabra')], sekiz: [d => yendiMi(d, 8), () => T('Apollo’yu yen', 'Beat Apollo')], tac: [d => yendiMi(d, 9), () => T('Vezir’i yen', 'Beat Her Majesty')] },
  gozluk: { altin: [d => d.ist?.galip >= 10, () => T('10 maç kazan', 'Win 10 matches')] }, boyun: { madalya: [d => d.ist?.enSeri >= 3, () => T('Üst üste 3 maç kazan', 'Win 3 matches in a row')] }, yelek: { pirilti: [d => yendiMi(d, 6), () => T('Tempo’yu yen', 'Beat Tempo')] }, eldiven: { altin: [d => d.ist?.enSokus >= 4, () => T('Tek sırada 4 top sok', 'Pot 4 balls in one turn')] },
  ayak: { paten: [d => d.dakika?.p >= 1000, () => T('Doksan Saniye’de 1.000 puan yap', 'Score 1,000 in Ninety Seconds')], altin: [d => yendiMi(d, 10), () => T('Nerdy’yi yen', 'Beat Nerdy')] }, sirt: { kanat: [d => Object.keys(d.gun || {}).length >= 2, () => T('Günün Masası’nı 2 gün oyna', 'Play the Daily Table on 2 days')], roket: [d => okulYildiz(d) >= 45, () => T('Atış Okulu’nda 45 yıldız topla', 'Collect 45 stars in Shot School')] },
  sevinc: { robot: [d => okulYildiz(d) >= 15, () => T('Atış Okulu’nda 15 yıldız topla', 'Collect 15 stars in Shot School')], takla: [d => d.ist?.galip >= 5, () => T('5 maç kazan', 'Win 5 matches')] },
};
export function esyaAcik(d, tur, id) {
  const kural = KILIT[tur]?.[id];
  return !kural || (d.acik?.[tur]?.[id] ?? kural[0](d));
}
