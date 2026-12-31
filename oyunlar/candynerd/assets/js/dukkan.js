// On dört dükkân: temanın bu oyundaki yer adı, tepsinin çerçevesi ve yığına karışan tatlılar. Manzaranın kendisi css/dukkan.css ile img/dukkan içindedir.
// Tema yalnız görüntüdür: kural, puan ve tohum buradan hiçbir şey okumaz.
export const YER = {
  classic: ['Mahalle pastanesi', 'Corner patisserie'], 'classic-dark': ['Gece fırını', 'Night bakery'], aqua: ['Dondurma iskelesi', 'Ice cream pier'], neon: ['Patlayan şeker laboratuvarı', 'Popping candy lab'],
  granite: ['Çikolata ocağı', 'Chocolate quarry'], chill: ['Lokumcu', 'Turkish delight shop'], ruby: ['Elma şekeri panayırı', 'Candy apple fair'], forest: ['Bal evi', 'Honey house'],
  retro: ['Milkshake büfesi', 'Milkshake bar'], gold: ['Baklavacı', 'Baklava house'], stardust: ['Pamuk şekeri bulutları', 'Cotton candy clouds'], ekim29: ['Bayram pastası', 'Republic Day cake'],
  nisan23: ['Çocuk panayırı', "Children's fair"], xmas: ['Zencefilli kurabiye evi', 'Gingerbread house'],
};
/** Seçili dükkân; oyunun kendi görünümünde yok */
export const dukkan = () => { const t = document.documentElement.dataset.theme; return YER[t] ? t : null; };

/** Yığına karışan üç tatlı, yan yana tek tuvalde (boy x boy üç kare). Tema yoksa ya da resim gelmezse null */
let tatliSon = ['', null];
export async function tatlilar(boy) {
  const t = dukkan(), k = t + boy; if (!t) return null; if (tatliSon[0] === k) return tatliSon[1];
  try { const g = new Image(); g.src = new URL(`../img/dukkan/${t}-tatli.svg?v=24`, import.meta.url).href; await g.decode(); const c = document.createElement('canvas'); c.width = boy * 3; c.height = boy; c.getContext('2d').drawImage(g, 0, 0, boy * 3, boy); tatliSon = [k, c]; return dukkan() === t ? c : tatlilar(boy); } catch { return null; }
}

/* ---------- tepsinin çerçevesi ----------
   alt: en alttaki gölgeli yüz · dis: dış kenar · hat: ince çizgiler · bant: geniş kuşak · desen: kuşağın üstüne döşenen · ek: kuşak boyunca dizilen · ic: iç kenar · zemin: gözlerin arkası (altı şekerin en koyusuyla, horozla bile arası bakır tepsidekinden az olmaz) · goz: gözün rengi (r,g,b) */
/** Kuşağın ortasından dolaşan şerit: aralik verilirse boncuk ya da kesik çizgi olur */
const serit = (x, s, k, en, renk, aralik, kay = 0, uc = 'butt') => { x.save(); x.lineWidth = en * k; x.strokeStyle = renk; x.lineCap = uc; if (aralik) x.setLineDash(aralik.map(a => a * k)); x.lineDashOffset = -kay * k; x.stroke(s.kenarYol(k * .57)); x.restore(); };
const boncuk = (x, s, k, en, l, ara) => l.forEach((r, i) => serit(x, s, k, en, r, [.001, ara * l.length - .001], i * ara, 'round'));
export const TEPSI = {
  classic: { alt: '#9a8a66', dis: ['#fff', '#efe6d2', '#d9cba8', '#fff8e8'], hat: '#b99a4e', bant: ['#fffdf6', '#ece4d2', '#fbf6ea'], desen: 'mermer', ic: ['#e6c676', '#b98f33', '#f3dc9a'], zemin: ['#302f26', '#27271f', '#21211b'], goz: '248,250,226' },
  'classic-dark': { alt: '#5b2c0c', dis: ['#ffe2a6', '#d99240', '#8f5019', '#e0a04f'], hat: '#6d3710', bant: ['#e2a558', '#c67f36', '#9c5a22'], desen: 'kabuk', ic: ['#ffe9c0', '#c98a45', '#f3c078'], zemin: ['#2a2f63', '#1d2250', '#151a40'], goz: '255,226,180' },
  aqua: { alt: '#8a4f16', dis: ['#ffe9bf', '#f0b765', '#c4812f', '#f6cd8c'], hat: '#a2672c', bant: ['#f4c47e', '#e3a552', '#efb96c'], desen: 'gofret', ic: ['#fff', '#ffc1d3', '#ff9dbb'], zemin: ['#0e3744', '#092a37', '#07212e'], goz: '205,246,255' },
  neon: { alt: '#0a0620', dis: ['#8d82d8', '#4b409a', '#2a2160', '#6a5cc0'], hat: '#120a30', bant: ['#2b1c63', '#1c1148', '#2b1c63'], ic: ['#ff9be8', '#ff3fd0', '#c21a9a'], zemin: ['#241a50', '#1a1240', '#130c30'], goz: '214,206,255', ek: (x, s, k) => { serit(x, s, k, .34, 'rgba(182,255,46,.22)'); serit(x, s, k, .2, 'rgba(182,255,46,.5)'); serit(x, s, k, .09, '#e9ffc0'); } },
  granite: { alt: '#1c0c07', dis: ['#c99570', '#8a5436', '#5a3220', '#a06a48'], hat: '#2a140d', bant: ['#7a4a30', '#5a3220', '#6b3d26'], ic: ['#c4f6e4', '#5fc4a4', '#a8f0d6'], zemin: ['#442e25', '#35221b', '#281812'], goz: '255,226,202', ek: (x, s, k) => { serit(x, s, k, .4, 'rgba(20,8,4,.6)', [.06, .52]); serit(x, s, k, .26, 'rgba(228,176,140,.34)', [.32, .26], -.13); } },
  chill: { alt: '#7a3414', dis: ['#ffe0bd', '#e8965a', '#a9511f', '#ffd2a3'], hat: '#94481c', bant: ['#d98a52', '#f7bd8b', '#c26a34', '#f0aa72'], ic: ['#fffaf6', '#fbdcd6', '#fff3ee'], zemin: ['#4b2935', '#3f202c', '#341924'], goz: '255,226,224', ek: (x, s, k) => { boncuk(x, s, k, .2, ['#8d4016'], .42); boncuk(x, s, k, .13, ['#ffe6c9'], .42); } },
  ruby: { alt: '#2a040c', dis: ['#ffb0a6', '#e0283f', '#8c0a22', '#f0485a'], hat: '#4f0310', bant: ['#c8142f', '#8c0a22', '#b01030'], ic: ['#ffe9b0', '#d9a441', '#ffd98a'], zemin: ['#4a1a2a', '#3a1220', '#2c0c18'], goz: '255,214,206', ek: (x, s, k) => { boncuk(x, s, k, .4, ['rgba(255,190,90,.32)'], .86); boncuk(x, s, k, .2, ['#fff0c0', '#ffb84a'], .86); } },
  forest: { alt: '#6b3a05', dis: ['#fff0b0', '#f2b63c', '#b5711a', '#ffd76a'], hat: '#8f5410', bant: ['#f7bf3c', '#e8a01c', '#f5b83a'], desen: 'petek', ic: ['#ffe9a0', '#d98a1c', '#ffd45a'], zemin: ['#27321e', '#1f2918', '#182112'], goz: '244,250,206' },
  retro: { alt: '#2a1a5a', dis: ['#fff', '#b9cbe4', '#6a7fb0', '#eef5ff'], hat: '#4a5a90', bant: ['#fff3f8', '#fff3f8'], desen: 'dama', ic: ['#ffb0d6', '#ff4f93', '#ff8fbc'], zemin: ['#39296e', '#2c1e5a', '#221748'], goz: '236,222,255' },
  gold: { alt: '#7a4508', dis: ['#fff6cf', '#f7c94a', '#b8741c', '#ffe08a'], hat: '#94560e', bant: ['#f5b93a', '#ffe08a', '#d9922a', '#f7c552'], ic: ['#e6f2a8', '#8fb040', '#c8e57e'], zemin: ['#3d2e16', '#32240f', '#271d0b'], goz: '255,242,206', ek: (x, s, k) => { serit(x, s, k, .34, 'rgba(148,86,14,.7)', [.05, .3]); boncuk(x, s, k, .13, ['#fffbe0'], .35); } },
  stardust: { alt: '#9a5aae', dis: ['#fff', '#ffd3ec', '#e79bd6', '#ffe6f5'], hat: '#d88acb', bant: ['#ffc9e8', '#ffb0dc', '#e6c4ff'], ic: ['#fff', '#e0ccff', '#ffd9ef'], zemin: ['#382a6a', '#2d2059', '#221848'], goz: '240,226,255', ek: (x, s, k) => { boncuk(x, s, k, .74, ['#ffd3ec', '#e6d0ff'], .56); boncuk(x, s, k, .46, ['#fff', '#fff3fb'], .56); boncuk(x, s, k, .24, ['#ffc4e6', '#d9c0ff'], .56); } },
  ekim29: { alt: '#a8302c', dis: ['#fff', '#f6e4e2', '#e0bfbc', '#fff'], hat: '#d9a441', bant: ['#e8222e', '#c20814', '#e01824'], ic: ['#fff3cf', '#d9a441', '#ffe08a'], zemin: ['#4c282c', '#3e1f22', '#311719'], goz: '255,236,232', ek: (x, s, k) => { boncuk(x, s, k, .27, ['#e8cfcb'], .4); boncuk(x, s, k, .21, ['#fff'], .4); } },
  nisan23: { alt: '#2a6a9a', dis: ['#fff', '#e4f5ff', '#a8d4ee', '#fff'], hat: '#7ab4d6', bant: ['#fff', '#eef8ff'], ic: ['#fff6b8', '#ffc22e', '#ffe14d'], zemin: ['#213447', '#1a2a3b', '#142231'], goz: '222,240,255', ek: (x, s, k) => ['#ff5a4e', '#ffa32e', '#ffe14d', '#5fca6a', '#3aa8f0', '#a66bf0'].forEach((r, i) => { serit(x, s, k, .4, r, [.62, 3.72], i * .72); }) },
  xmas: { alt: '#6b0f18', dis: ['#fff', '#fffaf2', '#dcd2cc', '#fff'], hat: '#c9a184', bant: ['#fffaf2', '#f1e6dc', '#fffaf2'], ic: ['#e2a052', '#a85a24', '#cf8440'], zemin: ['#28334a', '#1f293e', '#171f31'], goz: '226,236,255', ek: (x, s, k) => { serit(x, s, k, .5, '#d22532', [.4, .42]); serit(x, s, k, .1, 'rgba(255,255,255,.5)'); } },
};
/** Desenler: küçük bir tuvale çizilir, kuşağa döşenir. b: birim (kuşağın eni), dönen değer karenin kaç birim olduğu */
const DESEN = {
  mermer(x, b) { x.strokeStyle = 'rgba(150,140,120,.45)'; x.lineWidth = b * .05; for (const [a, c, d, e] of [[0, .3, 1.1, .9], [1.3, 0, 2.2, 1.2], [.4, 1.7, 1.6, 2.4], [2, 1.5, 3, 2.1]]) { x.beginPath(); x.moveTo(a * b, c * b); x.bezierCurveTo((a + .5) * b, (c - .3) * b, (d - .4) * b, (e + .4) * b, d * b, e * b); x.stroke(); } return 3; },
  kabuk(x, b) { x.fillStyle = 'rgba(255,236,196,.8)'; for (const [X, Y] of [[.5, .6], [2, 2.1]]) { x.beginPath(); x.moveTo((X - .4) * b, (Y + .35) * b); x.quadraticCurveTo((X - .1) * b, (Y - .3) * b, (X + .5) * b, (Y - .4) * b); x.quadraticCurveTo((X + .3) * b, (Y + .2) * b, (X - .4) * b, (Y + .35) * b); x.fill(); } x.fillStyle = 'rgba(255,248,230,.6)'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc((i * .77 % 3) * b, (i * 1.31 % 3) * b, b * .045, 0, 7); x.fill(); } return 3; },
  gofret(x, b) { for (const [r, w, k] of [['rgba(130,74,22,.55)', .13, 0], ['rgba(255,240,205,.6)', .05, .1]]) { x.strokeStyle = r; x.lineWidth = b * w; for (let i = -1; i < 4; i++) { x.beginPath(); x.moveTo((i + k) * .75 * b, 0); x.lineTo((i + k) * .75 * b + 2.25 * b, 2.25 * b); x.moveTo((i + k) * .75 * b, 2.25 * b); x.lineTo((i + k) * .75 * b + 2.25 * b, 0); x.stroke(); } } return 2.25; },
  dama(x, b) { x.fillStyle = '#2f1a66'; const q = b * .5; x.fillRect(0, 0, q, q); x.fillRect(q, q, q, q); return 1; },
  petek(x, b) { const r = b * .4, G = r * 3, Y = r * Math.sqrt(3); x.strokeStyle = 'rgba(130,72,10,.75)'; x.lineWidth = b * .07; for (const [a, c] of [[0, 0], [G, 0], [0, Y], [G, Y], [G / 2, Y / 2]]) { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(a + Math.cos(i * Math.PI / 3) * r, c + Math.sin(i * Math.PI / 3) * r); x.closePath(); x.stroke(); } return [G / b, Y / b]; },
};
export function desenKur(ad, b) {
  if (!DESEN[ad]) return null; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 1; const [X, Y] = [DESEN[ad](x, b)].flat(), w = Math.max(2, Math.round(X * b)), h = Math.max(2, Math.round((Y ?? X) * b));
  c.width = w; c.height = h; x.scale(w / (X * b), h / ((Y ?? X) * b)); DESEN[ad](x, b); return x.createPattern(c, 'repeat');
}
export const tepsi = () => TEPSI[dukkan()] || null;
