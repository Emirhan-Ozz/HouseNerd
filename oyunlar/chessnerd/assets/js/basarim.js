// Başarımlar: yalnızca bu tarayıcıda tutulur.
import { D, sakla } from './kayit.js?v=32';
import { T } from './dil.js?v=32';
import { simge, sakin } from './parca.js?v=32';
import { cal } from './ses.js?v=32';
import { BASARIMLAR } from './basarimlar.js?v=32';
export { BASARIMLAR };
const kuyruk = []; let suruyor = false;
function goster() {
  const b = kuyruk.shift(); if (!b) { suruyor = false; return; } suruyor = true;
  const el = document.createElement('div'); el.className = 'basarim-haber'; el.setAttribute('role', 'status'); if (el.showPopover) el.popover = 'manual';
  el.innerHTML = `<span class="madalya">${simge(b[1], 26)}</span><span><small>${T('Başarım kazandın', 'Achievement unlocked')}</small><b>${T(...b[2])}</b></span>`;
  document.body.append(el); el.showPopover?.(); void el.offsetWidth; el.classList.add('acik'); cal('kombo');
  setTimeout(() => { el.classList.remove('acik'); setTimeout(() => { el.remove(); goster(); }, sakin.matches ? 0 : 350); }, 3400);
}
export function basar(id) { if (D.basarim[id]) return; D.basarim[id] = Date.now(); sakla(); kuyruk.push(BASARIMLAR.find(b => b[0] === id)); if (!suruyor) { suruyor = true; setTimeout(goster, 700); } }
