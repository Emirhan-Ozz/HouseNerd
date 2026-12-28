// Temalar ve mekânlar: ışığı, yolu, binaları, kaldırım eşyaları. Koşarken SEMT_BOY metrede bir kapıdan geçilip mekân değişir.
// Tema yalnız görüntü ve müziktir; parkur aynı kalır. Mekân alanları: bina [ad, en, ağırlık], esya [ad, ağırlık], uzak [ad, ağırlık, yakın x, uzak x, büyüklük payı]
import { renk as R } from './cizer.js?v=20'; import { V } from './gl.js?v=20'; import { SEMT_BOY } from './parkur.js?v=20'; export { SEMT_BOY };
const y = (...a) => V.bir(a), PEMBE = [1, .16, .56], CAM = [.10, .82, 1];
const isikYap = (gun, gunR, gok, yer, sis, ust, gece, ek = {}) => ({ gun: y(...gun), gunR, gok, yer, sis: R(sis), ust: R(ust), gece, kar: 0, gokE: [0, 0, 0], lamba: [1, .66, .3], neonA: [1, .25, .62], neonB: [.18, .85, 1], ufukR: [1, .75, .35], ...ek });
const PASTEL = ['#f7b7a3', '#ffd98a', '#a9dcc3', '#a8d4f0', '#f3a9b8', '#fff0cf', '#c9b8ec', '#f5c58c'], TAS = ['#e9d9bd', '#d9c3a0', '#efc9ae', '#cfd6cf', '#e6b9a0', '#d8cbe0'], YALI = ['#fbf6ea', '#c9473f', '#f2d9a0', '#8fc7c9', '#f0b9a8', '#fbf6ea'], GECE = ['#7d6bb0', '#a8648f', '#5f77b5', '#b5786a', '#6a8fa8', '#8f6fa8'];
const AHSAP = ['#d9a066', '#c98a4b', '#e0b57f', '#b9793e'], KUM = ['#e8cfa0', '#e0bd8a', '#f0dcb4', '#d9b27c'], SENLIK = ['#ff6f7d', '#ffd05a', '#5fc3e8', '#8fd27a', '#c79af0', '#ff9f5a'], MOR = ['#4a2f86', '#5b2a7d', '#33307f', '#6b2f77', '#2c3a86'], CELIK = ['#3a4666', '#2f3b5c', '#46466e', '#33506a', '#4a3a63'], BAHAR = ['#ffd3dc', '#fff0cf', '#cdebd5', '#d6e4fa', '#ffe0b8', '#e8d6f7'];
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
const RETRO_E = { lamba: [1, .30, .75], neonA: PEMBE, neonB: CAM, ufukR: [.25, .85, 1] }, RETRO_B = [['retroBlok1', 8.4, 2], ['retroBlok2', 8.4, 2], ['retroBlok3', 8.4, 2], ['retroKaset', 9, 1.6]], RETRO_Y = [['palmiye', 4], ['atari', 1.8], ['neonOk', 1.6], ['araba80', 1.6], ['kedi', 1.2]];
const RETRO = [
  { ad: ['Günbatımı Yolu', 'Sunset Drive'], yolTip: 4, yol: R('#2a1550'), kaldirim: R('#5a3a94'), zemin: R('#2a1147'), zeminTip: 1, boya: MOR, ip: '', direk: 'neonDirek',
    isik: isikYap([-.45, .72, .5], [.72, .42, .78], [.50, .30, .74], [.36, .14, .40], '#d9478f', '#1c0c4c', .85, { ...RETRO_E, gokE: [1, 0, 0] }), bina: [...RETRO_B, ['neonDag', 13, 3]], esya: RETRO_Y, uzak: [['neonDag', 3, 26, 46, .8], ['piramit', 1, 24, 40, .6]] },
  { ad: ['Neon Sahil', 'Neon Beach'], yolTip: 4, yol: R('#24205a'), kaldirim: R('#7a4a9c'), zemin: R('#3a1a55'), zeminTip: 1, boya: MOR, ip: '', direk: 'neonDirek', deniz: R('#5a2a9c'),
    isik: isikYap([-.45, .72, .5], [.80, .48, .66], [.52, .32, .66], [.40, .18, .36], '#ff7a6a', '#2c1470', .75, { ...RETRO_E, gokE: [1, 0, 0] }), bina: [['retroMotel', 9.5, 3], ['retroBlok1', 8.4, 1.4], ['neonDag', 13, 1.6]], esya: [['palmiye', 5], ['semsiyeN', 2], ['neonOk', 1], ['araba80', 1.4], ['kedi', 1.2]] },
  { ad: ['Kaset Caddesi', 'Cassette Avenue'], yolTip: 4, yol: R('#1c1440'), kaldirim: R('#4f3a8c'), zemin: R('#1f1140'), zeminTip: 1, boya: MOR, ip: 'ampulN', direk: 'neonDirek', arka: [['arkaKule', 1]],
    isik: isikYap([.4, .78, .45], [.46, .40, .86], [.36, .28, .72], [.30, .12, .40], '#6a2cae', '#0b0630', 1, { ...RETRO_E, gokE: [.0, 0, .5] }), bina: [...RETRO_B, ['retroMotel', 9.5, 1]], esya: [['atari', 3], ['palmiye', 2], ['neonOk', 2.4], ['araba80', 2], ['kedi', 1.4]] },
  { ad: ['Izgara Ovası', 'Grid Plains'], yolTip: 4, yol: R('#0f1c4a'), kaldirim: R('#24407f'), zemin: R('#0b1840'), zeminTip: 1, boya: MOR, ip: '', direk: 'neonDirek',
    isik: isikYap([-.4, .76, .5], [.40, .60, .84], [.26, .44, .74], [.12, .24, .40], '#2a86b8', '#0d0c3c', .95, { ...RETRO_E, neonA: CAM, neonB: PEMBE, ufukR: [1, .3, .7], gokE: [.85, 0, 0] }), bina: [['neonDag', 13, 3], ['piramit', 13, 2.4]], esya: [['palmiye', 2.4], ['neonOk', 2], ['atari', 1], ['araba80', 1]], uzak: [['piramit', 2, 26, 46, .9], ['neonDag', 3, 26, 48, 1]] },
];
const NEON_B = [['neonKule1', 9, 3], ['neonKule2', 9, 3], ['neonKule3', 9, 2], ['neonApt', 8.4, 3]], NEON_Y = [['neonBufe', 2], ['otomat', 2.6], ['neonOk', 1.4], ['robot', 1.8], ['kedi', 1.4], ['semsiyeN', 1]];
const NEON = [
  { ad: ['Yağmur Caddesi', 'Rain Street'], yolTip: 3, yol: R('#272d4a'), kaldirim: R('#4d5a86'), zemin: R('#1c2340'), boya: CELIK, ip: 'ampulN', direk: 'neonDirek', arka: [['arkaKule', 1]], hava: 'yagmur', ucan: true,
    isik: isikYap([.35, .8, .45], [.40, .50, .82], [.28, .36, .62], [.20, .20, .36], '#27518c', '#070a22', 1, { lamba: [.35, .8, 1], neonA: PEMBE, neonB: CAM, ufukR: [.4, .8, 1], gokE: [0, 0, 1] }), bina: NEON_B, esya: NEON_Y },
  { ad: ['Holo Pazar', 'Holo Market'], yolTip: 3, yol: R('#35204a'), kaldirim: R('#6d4a86'), zemin: R('#28173a'), boya: CELIK, ip: 'ampulN', direk: 'neonDirek', arka: [['arkaKule', 1]], ucan: true,
    isik: isikYap([-.4, .8, .45], [.62, .40, .76], [.40, .26, .58], [.32, .14, .32], '#8c2a80', '#0e0624', 1, { lamba: [1, .45, .8], neonA: PEMBE, neonB: [1, .78, .15], ufukR: [1, .5, .85], gokE: [0, 0, 1] }), bina: [['neonApt', 8.4, 3], ['holoDukkan', 8.4, 4], ['neonKule2', 9, 1.4]], esya: [['neonBufe', 4], ['holoSimit', 2.4], ['otomat', 2], ['robot', 2], ['kedi', 1.4]] },
  { ad: ['Neon Kanal', 'Neon Canal'], yolTip: 3, yol: R('#1f3a4a'), kaldirim: R('#3f6f80'), zemin: R('#16303c'), boya: CELIK, ip: '', direk: 'neonDirek', arka: [['arkaKule', 1]], deniz: R('#0f5a78'), ucan: true,
    isik: isikYap([-.4, .8, .45], [.36, .62, .74], [.24, .46, .56], [.14, .28, .34], '#1a7f8c', '#04121f', 1, { lamba: [.3, 1, .85], neonA: [.2, 1, .7], neonB: PEMBE, ufukR: [.4, 1, .85], gokE: [0, 0, .7] }), bina: NEON_B, esya: [['neonBufe', 2], ['otomat', 2], ['robot', 2], ['holoSimit', 1.4], ['semsiyeN', 2]] },
  { ad: ['Güç Santrali', 'The Power Plant'], yolTip: 3, yol: R('#3a2c26'), kaldirim: R('#7a5a44'), zemin: R('#2a1f1a'), boya: CELIK, ip: 'ampulN', direk: 'neonDirek', arka: [['arkaKule', 1]], ucan: true,
    isik: isikYap([-.5, .74, .45], [.80, .50, .30], [.46, .34, .36], [.34, .18, .12], '#a8541c', '#150a14', 1, { lamba: [1, .6, .2], neonA: [1, .50, .08], neonB: CAM, ufukR: [1, .65, .25], gokE: [0, 0, .6] }), bina: [['reaktor', 11, 2.6], ['neonApt', 8.4, 2], ['neonKule3', 9, 2]], esya: [['robot', 3], ['otomat', 2], ['neonOk', 2], ['kedi', 1]] },
];
const KAR = { kar: 1 }, YIL_Y = [['agacYil', 3], ['kardanAdam', 2.6], ['hediye', 2], ['sekerBaston', 1.8], ['cam', 1.4], ['kedi', 1.2]];
const YILBASI = [
  { ad: ['Karlı Mahalle', 'Snowy Neighbourhood'], yolTip: 5, yol: R('#8f8b94'), kaldirim: R('#e9eef7'), zemin: R('#eef3fb'), boya: PASTEL, ip: 'ampulY', arka: EV_ARKA, hava: 'kar',
    isik: isikYap([-.5, .72, .5], [.86, .70, .66], [.46, .46, .70], [.36, .32, .44], '#dcc6dc', '#4a63b0', .4, KAR), bina: [['evAhsap', 7.7, 4], ['apBakkal', 8, 2], ['apKitap', 8, 2], ['bahce', 7.4, 1.6], ['apFirin', 8, 2.4], ['kutuphane', 10, .8]], esya: YIL_Y },
  { ad: ['Yılbaşı Pazarı', 'Christmas Market'], yolTip: 5, yol: R('#6d6a86'), kaldirim: R('#aab2d6'), zemin: R('#98a4cf'), boya: GECE, ip: 'ampulY', arka: EV_ARKA, hava: 'kar',
    isik: isikYap([.35, .8, .42], [.40, .42, .68], [.28, .28, .50], [.26, .18, .26], '#6a4a80', '#121848', 1, KAR), bina: [['pazarKulube', 6, 6], ['tasCandy', 8.3, 1], ['tasSinema', 8.3, 1], ['evAhsap', 7.7, 1.2]], esya: [['agacYil', 4], ['hediye', 2.6], ['sekerBaston', 2.4], ['kardanAdam', 2], ['cayMasa', 1.4]] },
  { ad: ['Buz Sahil', 'Frozen Shore'], yolTip: 5, yol: R('#a9b6c4'), kaldirim: R('#eaf2fa'), zemin: R('#edf4fb'), boya: YALI, ip: '', deniz: R('#8fcbe6'), buz: true, arka: [['arkaEv', 1]], hava: 'kar',
    isik: isikYap([.42, .8, .4], [.98, .92, .84], [.46, .56, .68], [.40, .44, .50], '#e0f0f8', '#5fa6dc', .05, KAR), bina: [['yali', 8.2, 5], ['evAhsap', 7.7, 2], ['bahce', 7.4, 2]], esya: [['cam', 3], ['kardanAdam', 2.6], ['kizak', 2], ['bank', 1.4], ['agacYil', 1.6], ['kedi', 1]] },
  { ad: ['Kuzey Ormanı', 'Northern Forest'], yolTip: 5, yol: R('#5f6d8c'), kaldirim: R('#a9bfe0'), zemin: R('#93add6'), boya: AHSAP, ip: 'ampulY', hava: 'kar',
    isik: isikYap([-.4, .8, .45], [.36, .52, .70], [.26, .40, .56], [.20, .24, .34], '#2f6480', '#060d2e', .95, { ...KAR, gokE: [0, 1, 0] }), bina: [['yaylaEvi', 9, 2.6], ['citUzun', 10, 2.4], ['agacSira', 9, 3]], esya: [['koknar', 4], ['agacYil', 2], ['kizak', 1.4], ['kardanAdam', 2], ['hediye', 1.4]], uzak: [['koknar', 6, 15, 40, 1.4], ['dag', 1.3, 42, 56, .7]] },
];
const BAHAR_Y = [['erguvan', 4], ['lale', 3.4], ['cesme', .9], ['bank', 1.6], ['kedi', 2], ['cayMasa', 1.4]];
const BAHAR_S = [
  { ad: ['Lale Bahçesi', 'Tulip Garden'], yolTip: 0, yol: R('#c9b6a6'), kaldirim: R('#efdccb'), zemin: R('#8fc765'), boya: BAHAR, ip: 'bayrakB', hava: 'yaprak',
    isik: isikYap([-.5, .78, .5], [1.04, .90, .76], [.50, .52, .62], [.42, .34, .30], '#ffe3ea', '#6fbdf0', 0), bina: [['laleBahce', 9, 4], ['kameriye', 8, 2], ['evAhsap', 7.7, 2.4], ['bahce', 7.4, 2]], esya: BAHAR_Y, uzak: [['erguvan', 4, 15, 34, .5]] },
  { ad: ['Erguvan Yokuşu', 'Judas Tree Hill'], yolTip: 0, yol: R('#b3a2ae'), kaldirim: R('#e8cfd8'), zemin: R('#a5bf74'), boya: BAHAR, ip: 'bayrakB', arka: EV_ARKA, hava: 'yaprak',
    isik: isikYap([-.7, .5, .45], [1.16, .78, .64], [.50, .42, .62], [.44, .28, .30], '#ffcfd6', '#8f8ae0', .05), bina: [['evAhsap', 7.7, 4], ['apCay', 8, 1.6], ['apKitap', 8, 1.6], ['kutuphane', 10, .8], ['bahce', 7.4, 2]], esya: [['erguvan', 6], ['lale', 2], ['bank', 1.4], ['kedi', 2], ['simitci', 1]] },
  { ad: ['Boğaz Baharı', 'Bosphorus Spring'], yolTip: 2, yol: R('#dccfc8'), kaldirim: R('#f2e2d4'), zemin: R('#9fcb73'), boya: BAHAR, ip: '', deniz: R('#2aa6c0'), hava: 'yaprak',
    isik: isikYap([.42, .82, .4], [1.08, .94, .80], [.46, .56, .64], [.38, .38, .36], '#dff5f2', '#3aa6e6', 0), bina: [['yali', 8.2, 5], ['kameriye', 8, 1.4], ['laleBahce', 9, 2]], esya: [['erguvan', 4], ['lale', 3], ['bank', 2], ['semsiyeM', 1.4], ['kedi', 2]] },
  { ad: ['Mehtap Bahçesi', 'Moonlit Garden'], yolTip: 0, yol: R('#6f6890'), kaldirim: R('#a094c4'), zemin: R('#4f7a5c'), boya: GECE, ip: 'ampul', hava: 'ates',
    isik: isikYap([.35, .8, .42], [.40, .42, .70], [.28, .28, .52], [.22, .20, .28], '#7a5a9c', '#161a4e', .95), bina: [['laleBahce', 9, 3], ['kameriye', 8, 2.4], ['evAhsap', 7.7, 2], ['yali', 8.2, 1.4]], esya: BAHAR_Y, uzak: [['erguvan', 4, 15, 34, .5]] },
];
/** kapi: mekân sınırındaki kapı   ustluk: engellerin üstüne giydirilen süs   parca: müzik takımı   kart: seçim kartının renkleri */
export const TEMA = {
  istanbul: { ad: ['İstanbul', 'Istanbul'], ust: ['NERD MAHALLESİ', 'NERD DISTRICT'], semt: ISTANBUL, kapi: 'kemer', ufuk: 'istanbul', kart: ['#3a96e2', '#ffd98a', '#e23b2e'] },
  yilbasi: { ad: ['Yılbaşı', 'Christmas'], ust: ['YILBAŞI', 'CHRISTMAS'], semt: YILBASI, kapi: 'kapiYil', ufuk: 'kar', ustluk: 'yil', kart: ['#2b4f9c', '#eaf2fa', '#c62f2b'] },
  retro: { ad: ['Retrowave', 'Retrowave'], ust: ['RETROWAVE', 'RETROWAVE'], semt: RETRO, kapi: 'kapiRetro', ufuk: 'retro', ustluk: 'neon', kart: ['#2c1470', '#ff2a8f', '#ffd23f'] },
  neon: { ad: ['Neon Şehir', 'Neon City'], ust: ['NEON ŞEHİR', 'NEON CITY'], semt: NEON, kapi: 'kapiNeon', ufuk: 'neon', ustluk: 'neon', kart: ['#070a22', '#1ad1ff', '#ff2a8f'] },
  bahar: { ad: ['Bahar', 'Spring'], ust: ['BAHAR', 'SPRING'], semt: BAHAR_S, kapi: 'kemer', ufuk: 'istanbul', ustluk: 'bahar', kart: ['#8fd0f5', '#ff8fb5', '#8fc765'] },
};
/** En çok mekânı olan temanın mekân sayısı: günün başlangıç mekânı bununla seçilir */
export const MEKAN = Math.max(...Object.values(TEMA).map(t => t.semt.length));
/** 'karisik': her koşuda başka tema */
export const KARISIK = 'karisik', temaSec = id => TEMA[id] ? id : id === KARISIK ? Object.keys(TEMA)[Math.floor(Math.random() * Object.keys(TEMA).length)] : 'istanbul';
export const temaBul = id => TEMA[id] || TEMA.istanbul;
export const semtNo = (s, ilk = 0, t = TEMA.istanbul) => (Math.floor(Math.max(0, s) / SEMT_BOY) + ilk) % t.semt.length;
/** s noktasındaki ışık; mekân sınırında 80 metrede yumuşakça değişir */
export function isik(s, ilk = 0, t = TEMA.istanbul) {
  const n = t.semt.length, k = Math.max(0, s) / SEMT_BOY, i = Math.floor(k), kalan = (k - i) * SEMT_BOY, a = t.semt[(i + ilk) % n].isik; let b = a, u = 0; if (kalan > SEMT_BOY - 40) { b = t.semt[(i + 1 + ilk) % n].isik; u = (kalan - SEMT_BOY + 40) / 80; } else if (kalan < 40 && i > 0) { b = t.semt[(i + n - 1 + ilk) % n].isik; u = (40 - kalan) / 80; } if (!u) return a;
  const o = {}; for (const q in a) o[q] = Array.isArray(a[q]) ? V.ara(a[q], b[q], u) : a[q] + (b[q] - a[q]) * u; o.gun = V.bir(o.gun); return o;
}
