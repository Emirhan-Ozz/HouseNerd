// Arkadaşların anlık hattı. WordNerd'in Supabase projesinin Realtime servisini kullanır (ChessNerd ve 8BallNerd'in canlı maçlarıyla aynı yol):
// tek bağlantı üstünde her arkadaşlık için ayrı bir kanal. "Kim açık" bilgisi (presence) ve kısa mesajlar uçar, hiçbir yere yazılmaz;
// veritabanına, hesaplara ve WordNerd'in tablolarına dokunulmaz. Anahtar herkese açık istemci anahtarıdır.
const ADRES = 'wss://zxpyncdaylrmxkyutmkb.supabase.co/realtime/v1/websocket?vsn=1.0.0&apikey=sb_publishable_ltbejgx7aGrFfGVrD829uA_D5Kx_Pbr';
const HARF = 'abcdefghjkmnpqrstuvwxyz23456789';
export const rastKod = (n = 20) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => HARF[b % 31]).join('');
export const kodMu = (k, az = 16) => typeof k === 'string' && k.length >= az && k.length <= 40 && /^[a-z0-9]+$/.test(k);

export class Hat {
  /** @param o { anahtar: presence adım, mesaj(kod, m), kimler(kod, [bilgi...]), durum(acikMi) } */
  constructor(o) { this.o = o; this.ref = 0; this.kanal = new Map(); this.deneme = 0; this.istenen = false; this.canli = false; }
  yolla(topic, event, payload) { if (this.w?.readyState === 1) this.w.send(JSON.stringify({ topic, event, payload, ref: String(++this.ref) })); }
  konu(kod) { return 'realtime:nerd-' + kod; }
  ac() { if (this.istenen) return; this.istenen = true; this.baglan(); }
  baglan() {
    if (!this.istenen) return; const w = this.w = new WebSocket(ADRES);
    const bitti = () => { if (this.w !== w) return; this.w = null; clearInterval(this.nabiz); for (const [kod, k] of this.kanal) { k.acik = false; if (k.kim.size) { k.kim.clear(); this.o.kimler(kod, []); } } this.o.durum?.(false); if (this.istenen) this.bekS = setTimeout(() => this.baglan(), Math.min(30000, 800 * 2 ** this.deneme++)); };
    // Bağlantı sessizce ölünce (ağ değişir, bilgisayar uyur) kapandı haberi dakikalarca gelmez: son nabızdan beri hiçbir şey gelmediyse yenisi kurulur
    w.onopen = () => { this.deneme = 0; this.canli = true; this.nabiz = setInterval(() => { if (!this.canli) { bitti(); try { w.close(); } catch { /* zaten kapalı */ } return; } this.canli = false; this.yolla('phoenix', 'heartbeat', {}); }, 25000); for (const [kod, k] of this.kanal) { k.acik = false; this.katil(kod); } this.o.durum?.(true); };
    w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (this.w !== w) return; this.canli = true; this.gelen(m); };
    w.onclose = bitti;
  }
  /** Ağ geri geldi: sıradaki deneme beklenmez */
  simdi() { if (!this.istenen || this.w) return; clearTimeout(this.bekS); this.deneme = 0; this.baglan(); }
  /** Kanala giriş reddedildi ya da kanal düştü: aralığı açarak yeniden denenir */
  yeniden(kod, k) { k.acik = false; clearTimeout(k.yenS); k.yenS = setTimeout(() => { if (this.kanal.get(kod) === k && !k.acik) this.katil(kod); }, Math.min(60000, 4000 * 2 ** k.ret++)); }
  katil(kod) { this.yolla(this.konu(kod), 'phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: this.o.anahtar, enabled: true }, private: false } }); }
  gelen(m) {
    const kod = String(m.topic || '').replace('realtime:nerd-', ''), k = this.kanal.get(kod); if (!k) return; const p = m.payload || {};
    if (m.event === 'phx_reply') { if (k.acik) return; if (p.status !== 'ok') return this.yeniden(kod, k); k.acik = true; k.ret = 0; k.izSon = 'null'; if (k.bilgi) this.iz(kod, k.bilgi); k.kuyruk.splice(0).forEach(x => this.gonder(kod, x)); this.o.girdi?.(kod); }
    else if (m.event === 'broadcast' && p.event === 'm' && p.payload && typeof p.payload === 'object') this.o.mesaj(kod, p.payload);
    else if (m.event === 'presence_state') { k.kim = new Map(Object.entries(p).map(([a, v]) => [a, v?.metas || []])); this.kimYaz(kod, k); }
    else if (m.event === 'presence_diff') {
      for (const [a, v] of Object.entries(p.leaves || {})) { const g = new Set((v?.metas || []).map(q => q.phx_ref)), kal = (k.kim.get(a) || []).filter(q => !g.has(q.phx_ref)); if (kal.length) k.kim.set(a, kal); else k.kim.delete(a); }
      for (const [a, v] of Object.entries(p.joins || {})) { const y = v?.metas || [], e = new Set(y.map(q => q.phx_ref)); k.kim.set(a, [...(k.kim.get(a) || []).filter(q => !e.has(q.phx_ref)), ...y]); }
      this.kimYaz(kod, k);
    } else if (m.event === 'phx_error' || m.event === 'phx_close') this.yeniden(kod, k);
  }
  /** Kanalda kendimden başka kimler var (her biri için en son bilgi) */
  kimYaz(kod, k) { this.o.kimler(kod, [...k.kim].filter(([a]) => a !== this.o.anahtar).map(([, v]) => v[v.length - 1])); }
  gir(kod, bilgi) { if (this.kanal.has(kod)) return this.iz(kod, bilgi); this.kanal.set(kod, { acik: false, kim: new Map(), kuyruk: [], bilgi, ret: 0 }); if (this.w?.readyState === 1) this.katil(kod); }
  cik(kod) { const k = this.kanal.get(kod); if (!k) return; this.kanal.delete(kod); this.yolla(this.konu(kod), 'phx_leave', {}); }
  /** Kendi durumumu bu kanala yazar; bilgi null ise görünmez olurum */
  iz(kod, bilgi) { const k = this.kanal.get(kod); if (!k) return; k.bilgi = bilgi; if (!k.acik) return; const y = JSON.stringify(bilgi ?? null); if (y === k.izSon) return; k.izSon = y; if (bilgi) this.yolla(this.konu(kod), 'presence', { type: 'presence', event: 'track', payload: bilgi }); else this.yolla(this.konu(kod), 'presence', { type: 'presence', event: 'untrack' }); }
  gonder(kod, m) { const k = this.kanal.get(kod); if (!k) return; if (k.acik && this.w?.readyState === 1) this.yolla(this.konu(kod), 'broadcast', { type: 'broadcast', event: 'm', payload: m }); else if (k.kuyruk.length < 8) k.kuyruk.push(m); }
  kapat() { this.istenen = false; clearTimeout(this.bekS); clearInterval(this.nabiz); const w = this.w; this.w = null; for (const [kod, k] of this.kanal) { k.acik = false; if (k.kim.size) { k.kim.clear(); this.o.kimler(kod, []); } } try { w?.close(); } catch { /* zaten kapalı */ } }
}
