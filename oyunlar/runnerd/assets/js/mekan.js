// Temalar ve mekânlar: ışığı, yolu, binaları, kaldırım eşyaları. Koşarken SEMT_BOY metrede bir kapıdan geçilip mekân değişir.
// Tema yalnız görüntü ve müziktir; parkur aynı kalır. Mekân alanları: bina [ad, en, ağırlık], esya [ad, ağırlık], uzak [ad, ağırlık, yakın x, uzak x, büyüklük payı]; şehirlere özgü olanlar dunya.js'in başındadır
import { renk as R } from './cizer.js?v=25'; import { V } from './gl.js?v=25'; import { SEMT_BOY } from './parkur.js?v=25'; export { SEMT_BOY };
const y = (...a) => V.bir(a);
export const isikYap = (gun, gunR, gok, yer, sis, ust, gece, ek = {}) => ({ gun: y(...gun), gunR, gok, yer, sis: R(sis), ust: R(ust), gece, kar: 0, gokE: [0, 0, 0], lamba: [1, .66, .3], neonA: [1, .25, .62], neonB: [.18, .85, 1], ufukR: [1, .75, .35], sisK: 1, ufukK: V.kat(R(ust), .5), ...ek });
const PASTEL = ['#f7b7a3', '#ffd98a', '#a9dcc3', '#a8d4f0', '#f3a9b8', '#fff0cf', '#c9b8ec', '#f5c58c'], TAS = ['#e9d9bd', '#d9c3a0', '#efc9ae', '#cfd6cf', '#e6b9a0', '#d8cbe0'], YALI = ['#fbf6ea', '#c9473f', '#f2d9a0', '#8fc7c9', '#f0b9a8', '#fbf6ea'], GECE = ['#7d6bb0', '#a8648f', '#5f77b5', '#b5786a', '#6a8fa8', '#8f6fa8'];
const AHSAP = ['#d9a066', '#c98a4b', '#e0b57f', '#b9793e'], KUM = ['#e8cfa0', '#e0bd8a', '#f0dcb4', '#d9b27c'], SENLIK = ['#ff6f7d', '#ffd05a', '#5fc3e8', '#8fd27a', '#c79af0', '#ff9f5a'];
const TAS_B = [['tasSinema', 8.3, 2], ['tasWord', 8.3, 1.6], ['tasChess', 8.3, 1.6], ['tasCandy', 8.3, 1.6], ['tasBall', 8.3, 1.6], ['tasTatil', 8.3, 1.6]], EV_ARKA = [['arkaEv', 3], ['arkaApt', 2]];
const ISTANBUL = [
  { ad: ['Mahalle', 'The Neighbourhood'], yolTip: 0, yol: R('#a39a8d'), kaldirim: R('#d8ccb4'), zemin: R('#8dbb62'), boya: PASTEL, ip: 'bayrak', arka: EV_ARKA,
    isik: isikYap([-.5, .78, .5], [1.02, .9, .7], [.44, .52, .62], [.36, .30, .23], '#cfe9f5', '#3a96e2', 0),
    bina: [['evAhsap', 7.7, 4], ['apBakkal', 8, 2.4], ['apKitap', 8, 2.4], ['bahce', 7.4, 2.2], ['apCay', 8, 1.6], ['apFirin', 8, 2.2], ['kutuphane', 10, .7]], esya: [['agac', 3], ['cayMasa', 2.4], ['kedi', 2.2], ['bank', 1.6], ['simitci', 1], ['kumbara', .8], ['elektrik', .8]] },
  { ad: ['Cadde', 'The Avenue'], yolTip: 1, yol: R('#8b8078'), kaldirim: R('#cdb79c'), zemin: R('#b59f7f'), boya: TAS, ip: 'bayrak', arka: [['arkaApt', 3], ['arkaEv', 1]],
    isik: isikYap([-.72, .46, .42], [1.2, .74, .42], [.46, .40, .54], [.42, .28, .22], '#ffcf9c', '#6f74cf', .1),
    bina: [...TAS_B, ['apKitap', 8, 1.4], ['kutuphane', 10, .9]], esya: [['bank', 2], ['simitci', 2], ['cayMasa', 1.6], ['kedi', 2], ['kumbara', 1.4], ['agac', 1.6]] },
  { ad: ['Sahil', 'The Seafront'], yolTip: 2, yol: R('#cfd3cc'), kaldirim: R('#e6dcc6'), zemin: R('#a9c777'), boya: YALI, ip: '', deniz: R('#1f9fb8'), arka: [['arkaEv', 1]],
    isik: isikYap([.42, .82, .4], [1.06, .96, .78], [.42, .56, .64], [.34, .38, .36], '#cdf1f0', '#1f9bdc', 0),
    bina: [['yali', 8.2, 5], ['evAhsap', 7.7, 2], ['bahce', 7.4, 2.4], ['apCay', 8, .9]], esya: [['cam', 3], ['semsiyeK', 1.6], ['semsiyeM', 1.6], ['bank', 2.4], ['kedi', 2.4], ['simitci', 1.2], ['cayMasa', 1.6]] },
  { ad: ['Gece Çarşısı', 'Night Bazaar'], yolTip: 3, yol: R('#4a4666'), kaldirim: R('#7d749c'), zemin: R('#4a4a6e'), boya: GECE, ip: 'ampul', arka: [['arkaApt', 1]],
    isik: isikYap([.35, .8, .42], [.34, .38, .66], [.22, .21, .42], [.20, .13, .25], '#5a3a8c', '#120d3a', 1),
    bina: [...TAS_B.map(([a, w]) => [a, w, 2]), ['apBakkal', 8, 1.2], ['apFirin', 8, 1.2]], esya: [['cayMasa', 2.4], ['simitci', 2.4], ['kedi', 2.4], ['semsiyeK', 1.2], ['bank', 1.2], ['kumbara', 1]] },
  { ad: ['Köprü', 'The Bridge'], yolTip: 6, yol: R('#6d6f78'), kaldirim: R('#c9ccd2'), zemin: R('#c9ccd2'), boya: YALI, ip: '', deniz: R('#1a7fae'), kopru: true,
    isik: isikYap([-.6, .6, .4], [1.12, .84, .60], [.46, .50, .64], [.38, .34, .34], '#ffd9b8', '#4a86d6', .05),
    bina: [], esya: [['olta', 4], ['bank', 1.4], ['kedi', 2], ['simitci', 1.2], ['kumbara', .8]] },
  { ad: ['Yayla', 'The Highlands'], yolTip: 7, yol: R('#a07a52'), kaldirim: R('#86b84e'), zemin: R('#7fbd4a'), boya: AHSAP, ip: '',
    isik: isikYap([.5, .74, .45], [1.0, .95, .76], [.44, .56, .60], [.32, .40, .24], '#d9efe6', '#4aa7dc', 0),
    bina: [['yaylaEvi', 9, 2.4], ['citUzun', 10, 3.4], ['serender', 7, 1.2]], esya: [['koknar', 4], ['inek', 2.4], ['saman', 1.6], ['cicekler', 2.4], ['kedi', 1], ['bank', .8]], uzak: [['koknar', 5, 15, 40, 1.4], ['dag', 1.3, 42, 56, .7], ['yaylaEvi', .7, 20, 30, 0]] },
  { ad: ['Kapadokya', 'Cappadocia'], yolTip: 8, yol: R('#d9bd90'), kaldirim: R('#e6cfa6'), zemin: R('#dcb981'), boya: KUM, ip: 'bayrak', balon: true,
    isik: isikYap([-.66, .56, .46], [1.22, .88, .58], [.48, .44, .54], [.44, .34, .24], '#ffe0bb', '#6aa6e0', .05),
    bina: [['periBacasi', 7.5, 3], ['periIkili', 8.5, 3], ['magaraEv', 9, 2.4]], esya: [['testi', 3], ['bank', 1.2], ['kedi', 2], ['cayMasa', 1.4], ['cicekler', 1.4], ['simitci', .8]], uzak: [['periBacasi', 3, 17, 34, 1], ['periIkili', 3, 20, 44, 1.2]] },
  { ad: ['Lunapark', 'The Funfair'], yolTip: 9, yol: R('#b98a58'), kaldirim: R('#e0a5b0'), zemin: R('#6f9a5a'), boya: SENLIK, ip: 'ampul',
    isik: isikYap([-.5, .62, .5], [.86, .56, .62], [.44, .36, .58], [.36, .24, .30], '#ff9f9a', '#4a3a9c', .6),
    bina: [['cadir', 10, 2.6], ['oyunStand', 6, 4], ['atliKarinca', 10, 2], ['donmeDolap', 12, 1.5]], esya: [['balonDemet', 3], ['pamukSeker', 2.4], ['bank', 1.4], ['kedi', 1.6], ['cayMasa', 1], ['simitci', 1]] },
];
/** Şehir: ortak tema adı, şehrin adı, kapı yazısının üstündeki ad, dört mekânı ve kart renkleri. Işığı, yolu, binaları, levhaları ve müziği sehir-<kimlik>.js'tedir; tema seçilince iner (sehir.js) */
const sehir = (ad, yer, ust, kart, ...semt) => ({ ad, yer, ust, kart, semt: semt.map(q => ({ ad: q })) });
/** kapi: mekân sınırındaki kapı   yer: Dolap'ta temanın altında yazan yer */
export const TEMA = {
  istanbul: { ad: ['İstanbul', 'Istanbul'], yer: ['Oyunun kendi sokağı', 'The game’s own street'], ust: ['NERD MAHALLESİ', 'NERD DISTRICT'], semt: ISTANBUL, kapi: 'kemer', kart: ['#3a96e2', '#ffd98a', '#e23b2e'], hazir: true },
  classic: sehir(['Klasik', 'Classic'], ['Paris', 'Paris'], ['PARİS', 'PARIS'], ['#8fb4d8', '#f3e3c3', '#c8465a'], ['Kafeler Sokağı', 'Café Street'], ['Sen Kıyısı', 'The Seine Banks'], ['Ressamlar Tepesi', 'Painters’ Hill'], ['Işıklar Bulvarı', 'Boulevard of Lights']),
  'classic-dark': sehir(['Klasik Koyu', 'Classic Dark'], ['Londra gecesi', 'London by Night'], ['LONDRA', 'LONDON'], ['#101a38', '#c8202c', '#ffc873'], ['Yağmurlu Cadde', 'Rainy High Street'], ['Kule Köprüsü', 'Tower Crossing'], ['Kitapçılar Geçidi', 'Booksellers’ Row'], ['Sisli Park', 'Foggy Park']),
  aqua: sehir(['Okyanus', 'Ocean'], ['Venedik', 'Venice'], ['VENEDİK', 'VENICE'], ['#2aa7b8', '#f2b48a', '#fff1d6'], ['Gondol Kanalı', 'Gondola Canal'], ['Maskeler Meydanı', 'Square of Masks'], ['Cam Adası', 'Glass Island'], ['Gece Kanalı', 'Canal by Night']),
  neon: sehir(['Neon', 'Neon'], ['Tokyo', 'Tokyo'], ['TOKYO', 'TOKYO'], ['#0a0c26', '#ff2f8a', '#22d3ff'], ['Büyük Kavşak', 'The Big Crossing'], ['Fener Sokağı', 'Lantern Alley'], ['Tren Altı', 'Under the Tracks'], ['Oyun Mahallesi', 'Arcade Quarter']),
  granite: sehir(['Granit', 'Granite'], ['Edinburgh', 'Edinburgh'], ['EDINBURGH', 'EDINBURGH'], ['#6f7f8c', '#b9b2a4', '#7a5aa8'], ['Taş Sokak', 'Cobble Close'], ['Kale Yolu', 'Castle Road'], ['Fundalık', 'Heather Moor'], ['Gaydacılar Gecesi', 'Pipers’ Night']),
  chill: sehir(['Toprak', 'Earth'], ['Marakeş', 'Marrakech'], ['MARAKEŞ', 'MARRAKECH'], ['#c8583a', '#f0b25a', '#2f8f8a'], ['Kızıl Çarşı', 'The Red Souk'], ['Boyacılar Avlusu', 'Dyers’ Yard'], ['Palmiye Vahası', 'Palm Oasis'], ['Fenerciler', 'Lantern Makers']),
  ruby: sehir(['Yakut', 'Ruby'], ['Pekin', 'Beijing'], ['PEKİN', 'BEIJING'], ['#a8141f', '#ffc24a', '#2a6b5a'], ['Kızıl Kapılar', 'Red Gates'], ['Eski Avlular', 'Old Courtyards'], ['Uzun Duvar', 'The Long Wall'], ['Ejderha Şenliği', 'Dragon Festival']),
  forest: sehir(['Orman', 'Forest'], ['Rize', 'Rize'], ['RİZE', 'RIZE'], ['#2f7a3f', '#a8cf5a', '#d8e6e0'], ['Çay Bahçeleri', 'Tea Gardens'], ['Dere Boyu', 'Creekside'], ['Bulut Yaylası', 'Cloud Plateau'], ['Ateş Böceği Gecesi', 'Firefly Night']),
  retro: sehir(['Retro Dalga', 'Retro Wave'], ['Los Angeles 86', 'Los Angeles 86'], ['LOS ANGELES 86', 'LOS ANGELES 86'], ['#3a1466', '#ff5a8f', '#ffc24a'], ['Palmiye Bulvarı', 'Palm Boulevard'], ['Arabalı Sinema', 'Drive-in Cinema'], ['Okyanus Yolu', 'Ocean Drive'], ['Tepe Işıkları', 'Hillside Lights']),
  gold: sehir(['Altın', 'Gold'], ['Kahire', 'Cairo'], ['KAHİRE', 'CAIRO'], ['#d9a03a', '#fff0c0', '#3a6f9c'], ['Piramitler Yolu', 'Pyramid Road'], ['Han Çarşısı', 'The Khan Bazaar'], ['Nil Kıyısı', 'Nile Bank'], ['Bin Minare', 'A Thousand Minarets']),
  stardust: sehir(['Yıldız Tozu', 'Stardust'], ['Mars kolonisi', 'Mars Colony'], ['MARS', 'MARS'], ['#2a1430', '#e0683a', '#8fe0ff'], ['Cam Tünel', 'Glass Tunnel'], ['Kızıl Ova', 'Red Plain'], ['Sera Kubbesi', 'Greenhouse Dome'], ['Roket Alanı', 'Launch Site']),
  ekim29: sehir(['29 Ekim', 'Republic Day'], ['Ankara', 'Ankara'], ['29 EKİM 1923', '29 OCTOBER 1923'], ['#c8102e', '#e8dcc0', '#1c2a4a'], ['Cumhuriyet Bulvarı', 'Republic Boulevard'], ['Anıttepe Yolu', 'Anıttepe Road'], ['Kale Mahallesi', 'Castle Quarter'], ['Fener Alayı', 'Lantern Parade']),
  nisan23: sehir(['23 Nisan', 'Children’s Day'], ['Oyuncak şehir', 'Toy City'], ['23 NİSAN 1920', '23 APRIL 1920'], ['#5fc3e8', '#ffcf3d', '#ff6f61'], ['Küp Mahallesi', 'Block Town'], ['Tahta Demiryolu', 'Wooden Railway'], ['Kalem Ormanı', 'Crayon Forest'], ['Uçurtma Bayramı', 'Kite Festival']),
  xmas: sehir(['X-mas', 'X-mas'], ['Laponya', 'Lapland'], ['LAPONYA', 'LAPLAND'], ['#16305c', '#eaf2fa', '#c62f2b'], ['Kütük Köyü', 'Log Village'], ['Geyik Yolu', 'Reindeer Trail'], ['Donmuş Göl', 'Frozen Lake'], ['Oyuncak Atölyesi', 'Toy Workshop']),
};
/** En çok mekânı olan temanın mekân sayısı: günün başlangıç mekânı bununla seçilir */
export const MEKAN = Math.max(...Object.values(TEMA).map(t => t.semt.length));
/** 'karisik': her koşuda başka tema. Sıradaki şehir önceden belli olur ki koşudan önce hazırlansın; koşu başlayınca karisikGec() yenisini seçer */
export const KARISIK = 'karisik'; let sirada = '';
export const karisikGec = once => { const l = Object.keys(TEMA).filter(q => q !== once); return sirada = l[Math.floor(Math.random() * l.length)]; };
/** Kayıttaki ad: eski iki temanın yerine geçenler var, bilinmeyen İstanbul sayılır */
const ESKI = { yilbasi: 'xmas', bahar: 'nisan23' }; export const temaKimlik = id => Object.hasOwn(TEMA, id) || id === KARISIK ? id : Object.hasOwn(ESKI, id) ? ESKI[id] : 'istanbul';
export const temaSec = id => { const k = temaKimlik(id); return k === KARISIK ? sirada || karisikGec() : k; };
export const temaBul = id => TEMA[temaKimlik(id)] || TEMA.istanbul;
export const semtNo = (s, ilk = 0, t = TEMA.istanbul) => (Math.floor(Math.max(0, s) / SEMT_BOY) + ilk) % t.semt.length;
/** s noktasındaki ışık; mekân sınırında 80 metrede yumuşakça değişir */
export function isik(s, ilk = 0, t = TEMA.istanbul) {
  const n = t.semt.length, k = Math.max(0, s) / SEMT_BOY, i = Math.floor(k), kalan = (k - i) * SEMT_BOY, a = t.semt[(i + ilk) % n].isik; let b = a, u = 0; if (kalan > SEMT_BOY - 40) { b = t.semt[(i + 1 + ilk) % n].isik; u = (kalan - SEMT_BOY + 40) / 80; } else if (kalan < 40 && i > 0) { b = t.semt[(i + n - 1 + ilk) % n].isik; u = (40 - kalan) / 80; } if (!u) return a;
  const o = {}; for (const q in a) o[q] = Array.isArray(a[q]) ? V.ara(a[q], b[q], u) : a[q] + (b[q] - a[q]) * u; o.gun = V.bir(o.gun); return o;
}
