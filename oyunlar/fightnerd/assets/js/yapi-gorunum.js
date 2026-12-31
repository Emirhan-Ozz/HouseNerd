// Build'in simgeleri ve adlarıyla yazılışı: sıralama, profil ve skor listesi aynısını kullanır.
import { T } from './dil.js?v=22';
import { simge } from './simge.js?v=22';
import { SILAH, TIRAS } from './silahlar.js?v=22';
import { KONUK, LUTUF } from './konuklar.js?v=22';
import { MASA } from './masa.js?v=22';

const YUVA_SIMGE = { vur: 'kilic', ozel: 'yildiz', fikir: 'fikir', atil: 'atil' };
const oge = (si, ad, kademe, renk) => `<li${renk ? ` style="--r:${renk}"` : ''}>${simge(si)}<span>${ad}${kademe ? ` <em>${kademe}</em>` : ''}</span></li>`;
const obek = (baslik, l) => (l.length ? `<div><h4>${baslik}</h4><ul>${l.join('')}</ul></div>` : '');
const dizi = v => (Array.isArray(v) ? v : []);

/** Güvenilir HTML. Kayıt başkasından geldiği için yalnız oyunun tanıdığı kimlikler yazılır; build yoksa '' */
export function yapiHTML(a) {
  if (!a || !Object.hasOwn(SILAH, a.silah)) return '';
  const silah = oge('kilic', T(...SILAH[a.silah].ad), '', SILAH[a.silah].renk);
  const tiras = dizi(a.tiras).map(id => TIRAS[a.silah].find(q => q[0] === id)).filter(Boolean).map(q => oge('tiras', T(...q[1]), '', '#ff8a3d'));
  const guc = dizi(a.guc).filter(q => Object.hasOwn(LUTUF, q?.[0])).map(([id, s]) => {
    const L = LUTUF[id], K = KONUK[L.k];
    return oge(YUVA_SIMGE[L.yuva] || K.simge, T(...L.ad), `${K.ad} · ${T('seviye', 'level')} ${Number(s) || 1}`, K.renk);
  });
  const masa = Object.entries(a.masa || {}).filter(([k]) => Object.hasOwn(MASA, k)).map(([k, n]) => oge(MASA[k].simge, T(...MASA[k].ad), Number(n) || 0));
  return `<div class="yapi">${obek(T('Silah', 'Weapon'), [silah])}${obek(T('Kalemtıraş', 'Sharpeners'), tiras)}${obek(T('Konuk güçleri', 'Guest powers'), guc)}${obek(T('Kalıcı geliştirmeler', 'Desk upgrades'), masa)}</div>`;
}
