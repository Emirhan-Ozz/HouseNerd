// Puanlı / Puansız düğmeleri ve "bu tarayıcıda oturum var mı". Hesap modülünü yüklemez: misafirin ana sayfası onu hiç indirmez.
import { T } from './dil.js?v=33';
export const kayitliUye = () => { try { const m = JSON.parse(localStorage.getItem('wn_me')); return localStorage.getItem('wn_auth') && typeof m?.username === 'string' && m.role !== 'guest' ? m : null; } catch { return null; } };
export const secimHtml = () => `<div class="puanli-kutu"><div class="puanli-sec" role="radiogroup" aria-label="${T('Oyun puanlı mı', 'Rated or casual')}">${[['0', T('Puansız', 'Casual')], ['1', T('Puanlı', 'Rated')]].map(([v, a]) => `<button type="button" role="radio" data-puanli="${v}" aria-checked="false">${a}</button>`).join('')}</div><p class="muted small puanli-neden" role="status"></p></div>`;
