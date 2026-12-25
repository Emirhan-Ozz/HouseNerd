// Arkadaşla canlı oyunun bağlantısı. WordNerd'in Supabase projesinin anlık yayın (Realtime Broadcast) kanalını kullanır:
// mesaj karşı tarafa uçar, hiçbir yere yazılmaz; veritabanına, hesaplara ve WordNerd'in tablolarına dokunulmaz.
// Anahtar herkese açık istemci anahtarıdır, WordNerd'in config.js dosyasındakiyle aynıdır.
const ADRES = 'wss://zxpyncdaylrmxkyutmkb.supabase.co/realtime/v1/websocket?vsn=1.0.0&apikey=sb_publishable_ltbejgx7aGrFfGVrD829uA_D5Kx_Pbr';
export const kodUret = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
export const kodGecerli = k => /^[a-z0-9]{8,16}$/.test(k || '');

export class Oda {
  /** @param {{ mesaj: (m) => void, durum: (d: 'baglaniyor'|'acik'|'koptu') => void }} o */
  constructor(kod, o) { this.konu = 'realtime:tennisnerd-' + kod; this.o = o; this.ref = 0; this.deneme = 0; this.bitti = false; this.kuyruk = []; this.baglan(); }
  yolla(event, payload, topic = this.konu) { this.w.send(JSON.stringify({ topic, event, payload, ref: String(++this.ref) })); }
  baglan() {
    if (this.bitti) return;
    this.o.durum('baglaniyor'); this.acik = false;
    const w = this.w = new WebSocket(ADRES);
    w.onopen = () => { this.yolla('phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } }); this.nabiz = setInterval(() => { if (w.readyState === 1) this.yolla('heartbeat', {}, 'phoenix'); }, 25000); };
    w.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.topic !== this.konu) return;
      if (m.event === 'phx_reply' && !this.acik) { if (m.payload.status !== 'ok') { w.close(); return; } this.acik = true; this.deneme = 0; this.o.durum('acik'); this.kuyruk.splice(0).forEach(x => this.gonder(x)); }
      else if (m.event === 'broadcast' && m.payload?.event === 'm' && m.payload.payload && typeof m.payload.payload === 'object') this.o.mesaj(m.payload.payload);
      else if (m.event === 'phx_error' || m.event === 'phx_close') w.close();
    };
    w.onclose = () => { clearInterval(this.nabiz); if (this.w !== w || this.bitti) return; this.acik = false; this.o.durum('koptu'); setTimeout(() => this.baglan(), Math.min(8000, 600 * 2 ** this.deneme++)); };
  }
  /** acil değilse (kuyrukla: false) bağlantı yokken atılır */
  gonder(m, kuyrukla = true) { if (this.acik && this.w.readyState === 1) this.yolla('broadcast', { type: 'broadcast', event: 'm', payload: m }); else if (kuyrukla && this.kuyruk.length < 20) this.kuyruk.push(m); }
  kapat() { this.bitti = true; clearInterval(this.nabiz); try { this.w.close(); } catch { /* zaten kapalı */ } }
}
