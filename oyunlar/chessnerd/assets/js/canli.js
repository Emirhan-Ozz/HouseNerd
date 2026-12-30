// Arkadaşla canlı oyunun bağlantısı. WordNerd'in Supabase projesinin anlık yayın (Realtime Broadcast) kanalını kullanır:
// Hamle ve oda mesajları karşı tarafa uçar. Hesaplı maçların sonuç bildirimi ayrı RPC'den gider.
// Anahtar herkese açık istemci anahtarıdır, WordNerd'in config.js dosyasındakiyle aynıdır.
import { D, sakla } from './kayit.js?v=34';
const ADRES = 'wss://zxpyncdaylrmxkyutmkb.supabase.co/realtime/v1/websocket?vsn=1.0.0&apikey=sb_publishable_ltbejgx7aGrFfGVrD829uA_D5Kx_Pbr';
export const kodUret = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
export const kodGecerli = k => /^[a-z0-9]{8,16}$/.test(k || '');

const yeniOda = (kod, kayit) => {
  D.canli[kod] = kayit;
  for (const [k] of Object.entries(D.canli).sort((a, b) => b[1].zaman - a[1].zaman).slice(20)) delete D.canli[k];
  sakla();
};
/** Odayı kuran tarafın kaydı. Verilmeyenler son seçilenlerdir; eslesme: lobide bulunan rakip */
export function odaKur(kod, { sure = D.son.sure, renk = D.son.renk, puanli = !!D.son.puanli, eslesme = false } = {}) {
  if (renk === 'r') renk = Math.random() < .5 ? 'w' : 'b';
  yeniOda(kod, { ev: true, eslesme, kimlik: kodUret(), zaman: Date.now(), oyun: { no: 1, sure, w: null, b: null, evRenk: renk, hamleler: [], kalan: null, sonuc: null, puanli: puanli && !!sure } });
}
export const odaKonuk = kod => yeniOda(kod, { ev: false, eslesme: true, kimlik: kodUret(), zaman: Date.now(), oyun: null });

export class Oda {
  /** @param {{ mesaj: (m) => void, durum: (d: 'baglaniyor'|'acik'|'koptu') => void }} o */
  constructor(kod, o) {
    this.konu = 'realtime:chessnerd-' + kod; this.o = o; this.ref = 0; this.deneme = 0; this.bitti = false; this.kuyruk = [];
    // Ağ değişince (Wi-Fi'den mobile) ya da telefon uykudan dönünce eski soket "açık" görünüp hiçbir şey taşımayabilir
    this.cevrimici = () => this.yenile();
    this.gorunur = () => { if (!document.hidden && this.acik) { this.yokla(); clearTimeout(this.sinama); this.sinama = setTimeout(() => { if (this.bekleyen) this.yenile(); }, 4000); } };
    addEventListener('online', this.cevrimici); document.addEventListener('visibilitychange', this.gorunur);
    this.baglan();
  }
  yolla(event, payload, topic = this.konu) { this.w.send(JSON.stringify({ topic, event, payload, ref: String(++this.ref) })); }
  /** Sunucu her kalp atışını yanıtlar; yanıtsız kalan bağlantı ölüdür */
  yokla() { if (this.w.readyState !== 1) return; this.bekleyen = true; this.yolla('heartbeat', {}, 'phoenix'); }
  baglan() {
    if (this.bitti) return;
    clearTimeout(this.tekrar);
    this.o.durum('baglaniyor'); this.acik = false; this.bekleyen = false;
    const w = this.w = new WebSocket(ADRES);
    w.onopen = () => { this.yolla('phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } }); this.nabiz = setInterval(() => { if (this.bekleyen) this.yenile(); else this.yokla(); }, 15000); };
    w.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      this.bekleyen = false; // ne gelirse gelsin hat canlı
      if (m.topic !== this.konu) return;
      if (m.event === 'phx_reply' && !this.acik) { if (m.payload.status !== 'ok') { w.close(); return; } this.acik = true; this.deneme = 0; this.o.durum('acik'); this.kuyruk.splice(0).forEach(x => this.gonder(x)); }
      else if (m.event === 'broadcast' && m.payload?.event === 'm' && m.payload.payload && typeof m.payload.payload === 'object') this.o.mesaj(m.payload.payload);
      else if (m.event === 'phx_error' || m.event === 'phx_close') w.close();
    };
    w.onclose = () => { clearInterval(this.nabiz); if (this.w !== w || this.bitti) return; this.acik = false; this.o.durum('koptu'); this.tekrar = setTimeout(() => this.baglan(), Math.min(8000, 600 * 2 ** this.deneme++)); };
  }
  /** Eski soketi bırakıp hemen yeniden bağlanır. Ölü sokette close() yanıtı dakikalarca gelmeyebilir, beklenmez. */
  yenile() {
    if (this.bitti) return;
    const w = this.w; clearInterval(this.nabiz); w.onopen = w.onmessage = w.onclose = null;
    try { w.close(); } catch { /* zaten kapalı */ }
    this.acik = false; this.o.durum('koptu'); this.baglan();
  }
  /** acil değilse (kuyrukla: false) bağlantı yokken atılır */
  gonder(m, kuyrukla = true) { if (this.acik && this.w.readyState === 1) this.yolla('broadcast', { type: 'broadcast', event: 'm', payload: m }); else if (kuyrukla && this.kuyruk.length < 20) this.kuyruk.push(m); }
  kapat() {
    this.bitti = true; clearInterval(this.nabiz); clearTimeout(this.tekrar); clearTimeout(this.sinama);
    removeEventListener('online', this.cevrimici); document.removeEventListener('visibilitychange', this.gorunur);
    try { this.w.close(); } catch { /* zaten kapalı */ }
  }
}
