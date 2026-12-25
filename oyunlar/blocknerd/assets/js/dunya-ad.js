// Dünyaların adı, tek cümlelik tanıtımı, vurgu rengi ve yedi blok rengi. 3D kodunu yüklemeden bütün sayfalar kullanır.
export const TEMALAR = ['classic', 'classic-dark', 'aqua', 'neon', 'granite', 'chill', 'ruby', 'forest', 'retro', 'gold', 'stardust', 'ekim29', 'nisan23', 'xmas'];
export const DUNYA = {
  classic: { ad: ['Harf Bahçesi', 'Letter Garden'], soz: ['Her blok bir harf taşı.', 'Every block is a letter tile.'], vurgu: '#57a55c' },
  'classic-dark': { ad: ['Fener Sokağı', 'Lantern Street'], soz: ['Kâğıt fenerler gecenin içinde yanar.', 'Paper lanterns glow in the night.'], vurgu: '#8fcf6f' },
  aqua: { ad: ['Jöle Koyu', 'Jelly Cove'], soz: ['Bloklar jöle gibi, içinde kabarcık gezer.', 'Wobbly jelly blocks with bubbles inside.'], vurgu: '#16b4c6' },
  neon: { ad: ['Işık Devresi', 'Light Circuit'], soz: ['Siyah cam, ışıklı kenarlar, uçan arabalar.', 'Black glass, glowing edges and flying cars.'], vurgu: '#ff2bd6' },
  granite: { ad: ['Rün Vadisi', 'Rune Valley'], soz: ['Yontulmuş taşlarda eski işaretler parlar.', 'Ancient signs glow on carved stone.'], vurgu: '#8fb8d8' },
  chill: { ad: ['Seramik Avlu', 'Ceramic Courtyard'], soz: ['Elle boyanmış karolar, sıcak kum, balonlar.', 'Hand-painted tiles, warm sand and balloons.'], vurgu: '#e2782a' },
  ruby: { ad: ['Kristal Ocağı', 'Crystal Quarry'], soz: ['Kesilmiş mücevherler ışığı kırar.', 'Cut gems that bend the light.'], vurgu: '#ff3d64' },
  forest: { ad: ['Kütük Köyü', 'Log Village'], soz: ['Halkalı kütükler, mantarlar, ateşböcekleri.', 'Ringed logs, mushrooms and fireflies.'], vurgu: '#6fc46a' },
  retro: { ad: ['Piksel 88', 'Pixel 88'], soz: ['Sert köşeler, parlak pikseller, sentez ritmi.', 'Hard edges, bright pixels and a synth beat.'], vurgu: '#ff4fa3' },
  gold: { ad: ['Hazine Odası', 'Treasure Vault'], soz: ['Altın çerçeveli taşlar, tepeleme sikke.', 'Gold-framed stones and heaps of coins.'], vurgu: '#f2b705' },
  stardust: { ad: ['Galaksi İstasyonu', 'Galaxy Station'], soz: ['Her küpün içinde küçük bir gökada.', 'A tiny galaxy inside every cube.'], vurgu: '#ff72b8' },
  ekim29: { ad: ['Cumhuriyet Meydanı', 'Republic Square'], soz: ['Çini desenli taşlar, bayraklar, havai fişekler.', 'Turkish tile blocks, flags and fireworks.'], vurgu: '#e30a17' },
  nisan23: { ad: ['Bayram Parkı', 'Festival Park'], soz: ['Gülen balon bloklar, dönme dolap, uçurtmalar.', 'Smiling balloon blocks, a Ferris wheel and kites.'], vurgu: '#2f8df0' },
  xmas: { ad: ['Hediye Köyü', 'Gift Village'], soz: ['Kurdeleli paketler, dev çam, ılık pencereler.', 'Ribboned gifts, a giant tree and warm windows.'], vurgu: '#d8202f' },
};
// kırmızı, turuncu, sarı, yeşil, mavi, mor, açık
export const RENK = {
  classic: ['#e8453c', '#f58a24', '#f5c21c', '#57a95a', '#3d86ea', '#9757dc', '#eef0ea'], 'classic-dark': ['#ff5548', '#ff9a3a', '#ffd257', '#5fd873', '#55a4ff', '#b377ff', '#ffeccb'], aqua: ['#ff5d6e', '#ff9d42', '#ffd84a', '#2fd19a', '#23a9f0', '#8f7bf5', '#e6fbff'], neon: ['#ff2a55', '#ff7a18', '#fff02a', '#2bff7a', '#19d7ff', '#c04dff', '#f2f2ff'],
  granite: ['#d3553f', '#d98a45', '#dcbb50', '#6da468', '#5c96cf', '#8f79c4', '#d9e0e4'], chill: ['#cf3f2c', '#e2782a', '#eeb02f', '#4e9a5b', '#2489a6', '#8d4f9e', '#f3e3c3'], ruby: ['#ff2247', '#ff7a1c', '#ffc72b', '#22cf6e', '#2f82ff', '#a33cff', '#e9efff'], forest: ['#d8473a', '#e2812f', '#e8bd3c', '#5fae45', '#3f8fc4', '#9460b8', '#efe3c8'],
  retro: ['#ff3b6b', '#ff8a2a', '#ffe23a', '#2df08c', '#24c8ff', '#b24dff', '#f4ecff'], gold: ['#e02442', '#f5851f', '#ffd23c', '#13a868', '#1f66e0', '#8f35c9', '#fff4dc'], stardust: ['#ff4f86', '#ff9350', '#ffdc62', '#43eda0', '#4fa2ff', '#a865ff', '#eef0ff'], ekim29: ['#d8142a', '#e2702a', '#e2ac2a', '#148f78', '#1766b8', '#7a3f9e', '#e9e4d8'],
  nisan23: ['#ff5267', '#ff9838', '#ffd536', '#5fd05f', '#4aa8ff', '#b27bff', '#ffffff'], xmas: ['#d8202f', '#ee7d2a', '#f2bd34', '#1f9c50', '#2f7fd8', '#8a4bc4', '#f6f8ff'],
};
