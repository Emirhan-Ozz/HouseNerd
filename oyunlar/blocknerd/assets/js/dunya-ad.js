// Dünyaların adı, ortak tema adı (bütün oyunlarda aynı: ortak/js/tema.js), tek cümlelik tanıtımı, vurgu rengi ve yedi blok rengi. 3D kodunu yüklemeden bütün sayfalar kullanır; simgeleri assets/img/tema/<kimlik>.svg.
export const TEMALAR = ['classic', 'classic-dark', 'aqua', 'neon', 'granite', 'chill', 'ruby', 'forest', 'retro', 'gold', 'stardust', 'ekim29', 'nisan23', 'xmas'];
export const DUNYA = {
  classic: { ad: ['Talaş Tezgâhı', 'Sawdust Bench'], tema: ['Klasik', 'Classic'], soz: ['Boyalı tahta küpler, kıvır kıvır talaş.', 'Painted wooden cubes and curls of sawdust.'], vurgu: '#c8742a' },
  'classic-dark': { ad: ['Gece Matbaası', 'Night Press'], tema: ['Klasik Koyu', 'Classic Dark'], soz: ['Kurşun harfler, taze mürekkep, ipte kuruyan sayfalar.', 'Lead type, wet ink and pages drying on a line.'], vurgu: '#4aa88a' },
  aqua: { ad: ['Deniz Camı Kıyısı', 'Sea Glass Shore'], tema: ['Okyanus', 'Ocean'], soz: ['Dalgaların yuvarladığı camlardan bir mozaik.', 'A mosaic of glass the waves made round.'], vurgu: '#16a4b8' },
  neon: { ad: ['Tuş Laboratuvarı', 'Key Lab'], tema: ['Neon', 'Neon'], soz: ['Işıklı tuşlar, tıkır tıkır yaylar.', 'Glowing keys on clicky switches.'], vurgu: '#ff2bd6' },
  granite: { ad: ['Yontu Avlusu', 'Carving Yard'], tema: ['Granit', 'Granite'], soz: ['Tokmak, keski ve yosun tutmuş taş.', 'Mallet, chisel and mossy stone.'], vurgu: '#8fb8d8' },
  chill: { ad: ['Kilim Odası', 'Kilim Room'], tema: ['Toprak', 'Earth'], soz: ['Her blok bir yumak yün, yer boydan boya kilim.', 'Every block is a ball of wool on a floor of kilims.'], vurgu: '#c9552e' },
  ruby: { ad: ['Vitray Kulesi', 'Stained Glass Tower'], tema: ['Yakut', 'Ruby'], soz: ['Kurşunlu camlardan yere renk düşer.', 'Leaded glass spills colour on the floor.'], vurgu: '#ff3d64' },
  forest: { ad: ['Kavanoz Ormanı', 'Jar Forest'], tema: ['Orman', 'Forest'], soz: ['Her küp bir avuç toprak, yosun ve minik mantar.', 'Each cube is a handful of soil, moss and tiny mushrooms.'], vurgu: '#6fc46a' },
  retro: { ad: ['Kartuş Odası', 'Cartridge Room'], tema: ['Retro Dalga', 'Retro Wave'], soz: ['Üfle, tak, oyna: kartuşlar ve kasetler.', 'Blow, plug, play: cartridges and tapes.'], vurgu: '#ff4fa3' },
  gold: { ad: ['Altın Damar', 'Golden Seam'], tema: ['Altın', 'Gold'], soz: ['Kırığı altınla onaran kuyumcunun masası.', 'The bench of a jeweller who mends cracks with gold.'], vurgu: '#f2b705' },
  stardust: { ad: ['Göktaşı Atölyesi', 'Meteor Workshop'], tema: ['Yıldız Tozu', 'Stardust'], soz: ['Taşın içinden küçük bir gökada çıktı.', 'There was a small galaxy inside the rock.'], vurgu: '#b48aff' },
  ekim29: { ad: ['Çini Atölyesi', 'Tile Workshop'], tema: ['29 Ekim', 'Republic Day'], soz: ['Lale, karanfil ve 29 Ekim 1923.', 'Tulips, carnations and 29 October 1923.'], vurgu: '#e30a17' },
  nisan23: { ad: ['Turna Kâğıdı', 'Paper Cranes'], tema: ['23 Nisan', "Children's Day"], soz: ['Kâğıt katlanır, turna olur, 23 Nisan bayramına uçar.', 'Paper folds into cranes that fly to the 23 April festival.'], vurgu: '#2f8df0' },
  xmas: { ad: ['Kurabiye Tepsisi', 'Cookie Tray'], tema: ['X-mas', 'X-mas'], soz: ['Zencefilli hamur, renkli şeker, kar gibi un.', 'Ginger dough, bright icing and flour like snow.'], vurgu: '#d8202f' },
};
// kırmızı, turuncu, sarı, yeşil, mavi, mor, açık
export const RENK = {
  classic: ['#dc3d2e', '#f07f1c', '#f4bd18', '#4c9f49', '#2f79d3', '#8a4fc8', '#f2ecdc'], 'classic-dark': ['#e8412f', '#f58a22', '#f7c93a', '#3fae62', '#3a8ae8', '#9a5fe0', '#f3e8d0'], aqua: ['#ff5d6e', '#ff9d42', '#ffd84a', '#2fd19a', '#23a9f0', '#8f7bf5', '#e6fbff'], neon: ['#ff2a55', '#ff7a18', '#fff02a', '#2bff7a', '#19d7ff', '#c04dff', '#f2f2ff'],
  granite: ['#d3553f', '#d98a45', '#dcbb50', '#6da468', '#5c96cf', '#8f79c4', '#d9e0e4'], chill: ['#cf3f2c', '#e2782a', '#eeb02f', '#4e9a5b', '#2489a6', '#8d4f9e', '#f3e3c3'], ruby: ['#ff2247', '#ff7a1c', '#ffc72b', '#22cf6e', '#2f82ff', '#a33cff', '#e9efff'], forest: ['#d8473a', '#e2812f', '#e8bd3c', '#5fae45', '#3f8fc4', '#9460b8', '#efe3c8'],
  retro: ['#ff3b6b', '#ff8a2a', '#ffe23a', '#2df08c', '#24c8ff', '#b24dff', '#f4ecff'], gold: ['#e02442', '#f5851f', '#ffd23c', '#13a868', '#1f66e0', '#8f35c9', '#fff4dc'], stardust: ['#ff4f86', '#ff9350', '#ffdc62', '#43eda0', '#4fa2ff', '#a865ff', '#eef0ff'], ekim29: ['#d8142a', '#e2702a', '#e2ac2a', '#148f78', '#1766b8', '#7a3f9e', '#e9e4d8'],
  nisan23: ['#ff5267', '#ff9838', '#ffd536', '#5fd05f', '#4aa8ff', '#b27bff', '#ffffff'], xmas: ['#d8202f', '#ee7d2a', '#f2bd34', '#1f9c50', '#2f7fd8', '#8a4bc4', '#f6f8ff'],
};
