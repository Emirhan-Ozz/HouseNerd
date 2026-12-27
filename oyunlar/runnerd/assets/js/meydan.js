// Meydan okuma bağlantısının yazımı: #/meydan/<sürüm>.<tohum>/<puan>/<ad> . Aynı sokak, çarpansız puan. Sokakların dizilişi değişince SOKAK bir artar; eski bağlantının puanı yeni sokakla yarıştırılmaz.
const SOKAK = '2';
export const meydanCoz = ([t, p, ad]) => { const [sr, th] = String(t).includes('.') ? t.split('.') : ['1', t], tohum = parseInt(th, 36), hedef = parseInt(p, 36); return sr === SOKAK && tohum >= 0 && tohum < 2 ** 32 && hedef > 0 && hedef < 1e7 ? { tip: 'meydan', tohum, hedef, ad: String(ad || '').slice(0, 16), ilk: 0 } : null; };
export const meydanYolu = (tohum, ham, ad) => `meydan/${SOKAK}.${(tohum >>> 0).toString(36)}/${ham.toString(36)}/${encodeURIComponent(ad || '')}`;
