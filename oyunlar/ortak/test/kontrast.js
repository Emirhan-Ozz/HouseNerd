// Tarayıcıda çalışır: açık sayfayı bütün temalarda gezer, zemine yakın renkte kalan yazıları listeler.
// Konsoldan:  (await import('/oyunlar/ortak/test/kontrast.js')).tara()        sonuç: { tema: ['oran  seçici  "yazı"', …] }
// tara({ sayfalar: ['', 'defter'] }) sayfaları da gezer. Zemini resim olan yazılar (sahnenin üstünde) temanın --bg rengiyle ölçülür ve başına ~ konur.
const x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }), bellek = new Map(), kok = document.documentElement;
const renk = c => { if (!bellek.has(c)) { x.clearRect(0, 0, 1, 1); x.fillStyle = '#000'; x.fillStyle = c; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; bellek.set(c, [d[0], d[1], d[2], d[3] / 255]); } return bellek.get(c); };
const ust = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])), isik = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, oran = (a, b) => { const [p, q] = [isik(a), isik(b)].sort((m, n) => n - m); return (p + .05) / (q + .05); };
const bekle = ms => new Promise(r => setTimeout(r, ms)), ad = e => (e.id ? '#' + e.id : e.localName + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : ''));
let olculen = 0;
export function bak(esik = 3) {
  olculen = 0; const cikan = new Map(), g = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = g.nextNode());) {
    const e = n.parentElement, yazi = n.data.trim(); if (!yazi || !e || e.closest('script, style, noscript, svg, .atla, .say, [hidden], [disabled], .oy-sahne')) continue; const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (!r.width || s.visibility !== 'visible') continue; olculen++;
    let zemin = [], op = 1, resim = false; for (let a = e; a && a !== document.body; a = a.parentElement) { const t = getComputedStyle(a); op *= +t.opacity; if (t.backgroundImage !== 'none' && t.backgroundImage.includes('gradient(') && renk(t.backgroundColor)[3] < 1) resim = true; const b = renk(t.backgroundColor); if (b[3]) zemin.push(b); if (b[3] === 1) break; } if (op < .35 || resim) continue;
    const sahne = !zemin.some(b => b[3] > .7), alt = renk(getComputedStyle(kok).getPropertyValue('--bg').trim() || '#888').slice(0, 3), z = zemin.reverse().reduce((a, b) => ust(b, a), alt), c = renk(s.color), k = oran(ust([c[0], c[1], c[2], c[3] * op], z), z); if (k >= (sahne ? Math.min(esik, 2.4) : esik)) continue;
    const y = `${sahne ? '~' : ''}${k.toFixed(1)}  ${e.parentElement ? ad(e.parentElement) + ' > ' : ''}${ad(e)}`; if (!cikan.has(y)) cikan.set(y, yazi.slice(0, 28));
  } return [...cikan].map(([k, v]) => `${k}  "${v}"`);
}
export async function tara({ temalar, sayfalar, esik = 3, ms = 900 } = {}) {
  const eski = kok.dataset.theme, kendi = window.KENDI, hepsi = temalar || [...(kendi ? [kendi] : []), ...(await import('../js/tema.js')).TEMALAR.map(t => t[0]).filter(t => !window.TEMASIZ?.includes(t))], st = document.createElement('style'), son = {}; st.textContent = '*, ::before, ::after { transition: none !important; }'; document.head.append(st);
  const giy = t => { kok.dataset.theme = t; kok.classList.toggle('kendi', t === kendi); };
  for (const y of sayfalar || [null]) { if (y !== null) { location.hash = '#/' + y; await bekle(ms); } for (const t of hepsi) { giy(t); await new Promise(requestAnimationFrame); const l = bak(esik); (son['ölçülen yazı'] ||= {})[y ?? ''] = olculen; for (const q of l) ((son[(y === null ? '' : '/' + y + ' ')] ||= {})[q.replace(/^~?[\d.]+\s+/, '')] ||= []).push(t + ' ' + q.match(/^~?[\d.]+/)[0]); } }
  giy(eski); st.remove(); return son;
}
