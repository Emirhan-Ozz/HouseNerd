// Oyuncunun kendi karakteri: on bölüm, her birinden bir parça seçilir. Bedeni nerdy3b.js çizer, kilitler rakipler.js'te.
const o = (tr, en, x) => ({ ad: [tr, en], ...x });
/** Bölümün ilk parçası başlangıçta giyilen parçadır */
export const BOLUM = {
  renk: { ad: ['Renk', 'Colour'], l: {
    sari: o('Sarı', 'Yellow', { renk: '#e8960c', acik: '#ffd96b' }), turuncu: o('Mercan', 'Coral', { renk: '#e2542f', acik: '#ffa27c' }), pembe: o('Sakız', 'Bubblegum', { renk: '#e0508a', acik: '#ffa9cd' }), kirmizi: o('Vişne', 'Cherry', { renk: '#b3202f', acik: '#f2606a' }), mor: o('Üzüm', 'Grape', { renk: '#6b35c9', acik: '#b58bff' }), lacivert: o('Gece', 'Midnight', { renk: '#233a7d', acik: '#6f8fe0' }),
    gok: o('Gök', 'Sky', { renk: '#2f8fd6', acik: '#9bd8ff' }), nane: o('Nane', 'Mint', { renk: '#1fa58c', acik: '#8ff0d4' }), cimen: o('Çuha', 'Baize', { renk: '#1f8f4d', acik: '#8fe08a' }), kar: o('Fildişi', 'Ivory', { renk: '#cfc4a8', acik: '#fffaf0' }), kahve: o('Fındık', 'Hazelnut', { renk: '#7a4a28', acik: '#c99463' }), komur: o('Kömür', 'Charcoal', { renk: '#24262e', acik: '#6a7080' }),
  } },
  sapka: { ad: ['Şapka', 'Hat'], l: {
    yok: o('Şapkasız', 'No hat', {}), kep: o('Kep', 'Cap', { tur: 'kep', renk: '#2f7fd6', serit: '#ffffff' }), kepk: o('Kırmızı kep', 'Red cap', { tur: 'kep', renk: '#dd1f1f', serit: '#14151a' }), kulaklik: o('Kulaklık', 'Headphones', { tur: 'kulaklik', renk: '#1b1c22', serit: '#39e6ff' }), bant: o('Saç bandı', 'Headband', { tur: 'bant', renk: '#1b1c22', serit: '#ff3ea5' }), siperlik: o('Kurpiyer siperliği', 'Dealer visor', { tur: 'siperlik', renk: '#14522e', serit: '#1f9e57' }),
    kovboy: o('Kovboy', 'Cowboy', { tur: 'kovboy', renk: '#8a5a2e', serit: '#3c2413' }), sef: o('Aşçı', 'Chef', { tur: 'sef', renk: '#fffdf6', serit: '#e9e2cf' }), melon: o('Melon', 'Bowler', { tur: 'melon', renk: '#5b2196', serit: '#ffd34d' }), parti: o('Parti', 'Party', { tur: 'parti', renk: '#ffc933', serit: '#2a72e8' }), bere: o('Ressam beresi', 'Beret', { tur: 'bere', renk: '#c5283d', serit: '#c5283d' }), buyucu: o('Büyücü', 'Wizard', { tur: 'buyucu', renk: '#33217a', serit: '#ffd34d' }),
    yun: o('Yün bere', 'Woolly hat', { tur: 'yun', renk: '#0b8f9c', serit: '#fff4e2' }), silindir: o('Silindir', 'Top hat', { tur: 'silindir', renk: '#15151c', serit: '#dd1f1f' }), sekiz: o('Sekiz top', 'Eight ball', { tur: 'sekiz', renk: '#101114', serit: '#101114' }), tac: o('Taç', 'Crown', { tur: 'tac', renk: '#ffc42e', serit: '#2f7fd6' }),
  } },
  gozluk: { ad: ['Gözlük', 'Glasses'], l: {
    klasik: o('Klasik', 'Classic', { tur: 'yuvarlak', renk: '#15161a' }), kirmizi: o('Kırmızı çerçeve', 'Red rims', { tur: 'yuvarlak', renk: '#dd1f1f' }), kare: o('Kare', 'Square', { tur: 'kare', renk: '#15161a' }), karemavi: o('Mavi kare', 'Blue square', { tur: 'kare', renk: '#2f7fd6' }), gunes: o('Güneş gözlüğü', 'Sunglasses', { tur: 'kare', renk: '#15161a', cam: ['#0c0d12', '#0c0d12'] }), aviator: o('Pilot', 'Aviator', { tur: 'yuvarlak', renk: '#c9a24a', metal: 1, cam: ['#4a2f12', '#4a2f12'] }),
    ucboyut: o('Üç boyut', '3D specs', { tur: 'kare', renk: '#fffaf0', cam: ['#ff3b4e', '#1fc8ff'], acikcam: 1 }), kalp: o('Kalp', 'Hearts', { tur: 'kalp', renk: '#ff3f7f' }), yildiz: o('Yıldız', 'Stars', { tur: 'yildiz', renk: '#ffb300' }), monokl: o('Monokl', 'Monocle', { tur: 'tek', renk: '#ffc42e', metal: 1 }), altin: o('Altın çerçeve', 'Gold rims', { tur: 'yuvarlak', renk: '#ffc42e', metal: 1 }),
  } },
  yuz: { ad: ['Yüz', 'Face'], l: {
    yok: o('Sade', 'Plain', {}), biyik: o('Burma bıyık', 'Handlebar', { tur: 'biyik' }), pala: o('Pala bıyık', 'Walrus', { tur: 'pala' }), sakal: o('Keçi sakalı', 'Goatee', { tur: 'sakal' }), cil: o('Çil', 'Freckles', { tur: 'cil' }), kirpik: o('Kirpik', 'Lashes', { tur: 'kirpik' }), bant: o('Yara bandı', 'Plaster', { tur: 'bant' }), boya: o('Maç boyası', 'War paint', { tur: 'boya' }), dis: o('Tavşan dişi', 'Buck teeth', { tur: 'dis' }),
  } },
  boyun: { ad: ['Boyun', 'Neck'], l: {
    mavi: o('Mavi papyon', 'Blue bow tie', { tur: 'papyon', renk: '#2f7fd6' }), kirmizi: o('Kırmızı papyon', 'Red bow tie', { tur: 'papyon', renk: '#dd1f1f' }), altin: o('Altın papyon', 'Gold bow tie', { tur: 'papyon', renk: '#ffc42e', metal: 1 }), kravat: o('Kravat', 'Tie', { tur: 'kravat', renk: '#7e1420' }), kravatm: o('Mor kravat', 'Purple tie', { tur: 'kravat', renk: '#5b2196' }), atki: o('Atkı', 'Scarf', { tur: 'atki', renk: '#dd1f1f', iki: '#fffaf0' }), atkiy: o('Yeşil atkı', 'Green scarf', { tur: 'atki', renk: '#0a7f45', iki: '#ffd34d' }), yok: o('Boş', 'None', {}), madalya: o('Madalya', 'Medal', { tur: 'madalya', renk: '#2f7fd6' }),
  } },
  yelek: { ad: ['Yelek', 'Waistcoat'], l: {
    lacivert: o('Lacivert', 'Navy', { renk: '#1d2333' }), bordo: o('Bordo', 'Burgundy', { renk: '#6d1524' }), zumrut: o('Zümrüt', 'Emerald', { renk: '#0b5a3a' }), mor: o('Mor', 'Purple', { renk: '#3f1d78' }), kot: o('Kot', 'Denim', { renk: '#2f5f93', desen: 'dikis', iki: '#ffb648' }), cizgili: o('Çizgili', 'Pinstripe', { renk: '#252a38', desen: 'cizgi', iki: '#d9dfef' }), ekose: o('Ekose', 'Tartan', { renk: '#9c1f2a', desen: 'ekose', iki: '#14522e' }), puanli: o('Puantiyeli', 'Polka dot', { renk: '#f0b71e', desen: 'puan', iki: '#14151a' }), forma: o('8 numara', 'Number 8', { renk: '#dd1f1f', desen: 'forma', iki: '#ffffff' }), pirilti: o('Pırıltılı', 'Sequins', { renk: '#0d1c33', desen: 'pirilti', iki: '#7fe0ff' }),
  } },
  eldiven: { ad: ['Eldiven', 'Gloves'], l: {
    krem: o('Krem', 'Cream', { renk: '#fffaf0' }), siyah: o('Siyah', 'Black', { renk: '#1b1c22' }), kirmizi: o('Kırmızı', 'Red', { renk: '#dd1f1f' }), mavi: o('Tebeşir mavisi', 'Chalk blue', { renk: '#2f7fd6' }), yesil: o('Yeşil', 'Green', { renk: '#17a05a' }), pembe: o('Pembe', 'Pink', { renk: '#ff7fb0' }), altin: o('Altın', 'Gold', { renk: '#ffc42e', metal: 1 }),
  } },
  ayak: { ad: ['Ayakkabı', 'Shoes'], l: {
    klasik: o('Klasik', 'Classic', { tur: 'duz', renk: '#14151a' }), spor: o('Kırmızı spor', 'Red trainers', { tur: 'spor', renk: '#dd1f1f', iki: '#ffffff' }), sporm: o('Mavi spor', 'Blue trainers', { tur: 'spor', renk: '#2f7fd6', iki: '#ffd34d' }), cizme: o('Sarı çizme', 'Rain boots', { tur: 'cizme', renk: '#ffc21a', iki: '#e09a00' }), bot: o('Kovboy çizmesi', 'Cowboy boots', { tur: 'cizme', renk: '#7a4a28', iki: '#3c2413' }), tavsan: o('Tavşan terlik', 'Bunny slippers', { tur: 'tavsan', renk: '#ffc4dc', iki: '#ff7fb0' }), paten: o('Paten', 'Roller skates', { tur: 'paten', renk: '#fffaf0', iki: '#ff3ea5' }), altin: o('Altın', 'Gold', { tur: 'duz', renk: '#ffc42e', metal: 1 }),
  } },
  sirt: { ad: ['Sırt', 'Back'], l: {
    yok: o('Boş', 'None', {}), pelerin: o('Kırmızı pelerin', 'Red cape', { tur: 'pelerin', renk: '#c5162a', iki: '#ffc42e' }), pelerinm: o('Gece pelerini', 'Night cape', { tur: 'pelerin', renk: '#1e1b4b', iki: '#b58bff' }), canta: o('Sırt çantası', 'Backpack', { tur: 'canta', renk: '#2f7fd6', iki: '#ffd34d' }), kilif: o('Istaka kılıfı', 'Cue case', { tur: 'kilif', renk: '#3c2413', iki: '#ffc42e' }), kabuk: o('Kaplumbağa kabuğu', 'Turtle shell', { tur: 'kabuk', renk: '#46a552', iki: '#d9b35c' }), kanat: o('Kanat', 'Wings', { tur: 'kanat', renk: '#ffffff', iki: '#d9ecff' }), roket: o('Roket', 'Jetpack', { tur: 'roket', renk: '#c9ced8', iki: '#dd1f1f' }),
  } },
  sevinc: { ad: ['Sevinç', 'Celebration'], l: {
    zipla: o('Zıpla', 'Jump', {}), dans: o('Dans', 'Dance', {}), don: o('Fırıldak', 'Spin', {}), selam: o('Selam ver', 'Take a bow', {}), robot: o('Robot', 'Robot', {}), takla: o('Takla', 'Somersault', {}),
  } },
};
export const BOLUMLER = Object.keys(BOLUM), ILK_KARAKTER = () => Object.fromEntries(BOLUMLER.map(b => [b, Object.keys(BOLUM[b].l)[0]]));
/** Tanınmayan parça başlangıçtakine döner */
export const karakterDuzelt = k => { const i = ILK_KARAKTER(); for (const b of BOLUMLER) if (k && typeof k === 'object' && typeof k[b] === 'string' && Object.hasOwn(BOLUM[b].l, k[b])) i[b] = k[b]; return i; };
/** Canlı maçta karşı tarafa giden kısa yazı; geri okunurken yalnız bilinen parçalar kabul edilir */
export const karakterKod = k => { const t = karakterDuzelt(k); return BOLUMLER.map(b => t[b]).join('.'); };
export const karakterOku = s => { if (typeof s !== 'string' || s.length > 120) return null; const p = s.split('.'); return p.length === BOLUMLER.length ? karakterDuzelt(Object.fromEntries(BOLUMLER.map((b, i) => [b, p[i]]))) : null; };
/** Seçimlerden çizerin istediği görünüm (rakiplerinkiyle aynı alanlar ve fazlası). sev yüz resminin kimliğidir */
export function gorunum(secim, sev = 0) {
  const k = karakterDuzelt(secim), p = b => BOLUM[b].l[k[b]], s = p('sapka'), b = p('boyun');
  return { sev, kod: karakterKod(k), renk: p('renk').renk, acik: p('renk').acik, sapka: s.tur, sapkaRenk: s.renk, serit: s.serit, gozluk: p('gozluk'), yuz: p('yuz').tur, boyun: b, papyon: b.renk, yelek: p('yelek').renk, desen: p('yelek'), eldiven: p('eldiven'), pabuc: p('ayak').renk, ayak: p('ayak'), sirt: p('sirt'), sevinc: k.sevinc };
}
export const rastgele = acik => Object.fromEntries(BOLUMLER.map(b => { const l = Object.keys(BOLUM[b].l).filter(id => acik(b, id)); return [b, l[Math.floor(Math.random() * l.length)]]; }));
