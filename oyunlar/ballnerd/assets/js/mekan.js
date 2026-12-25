// Altı masa, altı mekân. Renkler çizici tarafından ışığa çevrilir; odaların kendisi golge.js'te hesaplanır.
export const MEKAN = {
  kahve: { ad: ['Kıraathane', 'Coffee House'], cuha: '#0f8a52', ah: ['#2c1206', '#8a4318'], sedef: '#fff1cf', metal: '#d9a441', lam: [1.12, .93, .66], gok: [.17, .13, .09], yer: [.055, .04, .03], serit: [0, 0, 0], gece: '#1d7a4f', kap: '#0e5a3c' },
  cati: { ad: ['Çatı Katı', 'Rooftop'], cuha: '#4a2bb0', ah: ['#0b0817', '#2a1c52'], sedef: '#ff7ad9', metal: '#ff4fb4', lam: [.92, .78, 1.05], gok: [.12, .08, .22], yer: [.07, .025, .09], serit: [1.0, .10, .62], gece: '#7b4dff', kap: '#ff3ea5' },
  su: { ad: ['Akvaryum', 'Aquarium'], cuha: '#0b93a8', ah: ['#a9713c', '#f0cd93'], sedef: '#ff7a5c', metal: '#ffd9a0', lam: [.78, 1.02, .98], gok: [.10, .28, .32], yer: [.05, .10, .10], serit: [0, 0, 0], gece: '#13b3c4', kap: '#ff7a5c', su: 1 },
  perde: { ad: ['Kırmızı Perde', 'Red Curtain'], cuha: '#b3122c', ah: ['#1a0a06', '#54250f'], sedef: '#ffd368', metal: '#f0b23f', lam: [1.2, .95, .66], gok: [.15, .08, .07], yer: [.06, .03, .02], serit: [0, 0, 0], gece: '#d61f3f', kap: '#8e0f22' },
  kutup: { ad: ['Kutup Evi', 'Polar Lodge'], cuha: '#2f7fd6', ah: ['#b9a58c', '#f4ead9'], sedef: '#17395e', metal: '#dfe9f2', lam: [1.02, .98, .92], gok: [.16, .25, .36], yer: [.08, .13, .18], serit: [0, 0, 0], gece: '#4aa3ff', kap: '#d94a3a' },
  ay: { ad: ['Ay Üssü', 'Moon Base'], cuha: '#4b5566', ah: ['#c9ccd2', '#ffffff'], sedef: '#ff7a1a', metal: '#ff8a2a', lam: [1.08, 1.04, 1.0], gok: [.10, .11, .15], yer: [.12, .115, .11], serit: [0, 0, 0], gece: '#ff8a2a', kap: '#ff7a1a' },
};
export const MEKANLAR = Object.keys(MEKAN);
/** Istakalar: uçtan sapa renkler */
export const ISTAKA = {
  akca: { ad: ['Akçaağaç', 'Maple'], sap: '#e8c48a', orta: '#8a3b16', son: '#3a1608', sus: '#f6e3b8' },
  tebesir: { ad: ['Tebeşir', 'Chalk'], sap: '#efe2c4', orta: '#1f6fd0', son: '#0d2f63', sus: '#ffffff' },
  mercan: { ad: ['Mercan', 'Coral'], sap: '#f2d6a8', orta: '#e8432f', son: '#6f1410', sus: '#ffd45a' },
  zebra: { ad: ['Zebra', 'Zebra'], sap: '#f0e6d2', orta: '#15161a', son: '#f4f1ea', sus: '#15161a', cizgili: 1 },
  neon: { ad: ['Neon', 'Neon'], sap: '#2b2350', orta: '#ff2fa0', son: '#160f33', sus: '#39e6ff', isik: 1 },
  altin: { ad: ['Altın Nerd', 'Golden Nerd'], sap: '#f4d58a', orta: '#d99a1c', son: '#5a3406', sus: '#fff3c0', metal: 1 },
};
/** Top takımları. renk: 1-8 (9-15 aynı renklerin çizgilisi) */
export const TAKIM = {
  klasik: { ad: ['Klasik', 'Classic'], renk: ['#f6b40e', '#1450c8', '#dd1f1f', '#5b2196', '#f2660f', '#0a7f45', '#7e1420', '#111114'] },
  nerdy: { ad: ['Gözlüklü', 'Bespectacled'], renk: ['#ffbe1a', '#2a72e8', '#f03a3a', '#8b45d8', '#ff7a1a', '#22a55a', '#b0243a', '#1a1a20'], gozluk: 1 },
  meyve: { ad: ['Meyve', 'Fruit'], renk: ['#ffd82e', '#3f5fd6', '#ff4058', '#8a3fb0', '#ff8f1f', '#6cc02a', '#c71f5b', '#2a1712'], gozluk: 0 },
  mermer: { ad: ['Mermer', 'Marble'], renk: ['#e0a92a', '#2f62b0', '#b8352f', '#6a3f96', '#d8723a', '#2c7d5a', '#7a2a36', '#1c1d22'], desen: 1 },
};
