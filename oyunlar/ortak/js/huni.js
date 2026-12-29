// Adsız huni sayacı: oyun başına günlük üç sayı (açıldı, ilk tur bitti, ertesi gün dönüldü).
// Sunucuya yalnız oyunun adı ve olayın adı gider; kimlik, oturum ya da tarih gönderilmez.
// Günler tarayıcıda karşılaştırılır. Aynı tarayıcı her olayı oyun başına günde en çok bir kez sayar.
// Oyunlar biten turu dispatchEvent(new Event('nerd:tur')) ile bildirir. Hiçbir hata oyuna ulaşmaz.

// hesap.js'teki adres ve açık anahtarın aynısı (test/huni.mjs denetler). Oturum başlığı bilerek yoktur.
export const ADRES = 'https://zxpyncdaylrmxkyutmkb.supabase.co';
export const ACIK_ANAHTAR = 'sb_publishable_ltbejgx7aGrFfGVrD829uA_D5Kx_Pbr';

const gunu = t => new Date(t + 3 * 3600e3).toISOString().slice(0, 10); // Türkiye günü

export function gonder(oyun, olay) {
  try {
    fetch(`${ADRES}/rest/v1/rpc/hn_huni`, {
      method: 'POST', keepalive: true, credentials: 'omit',
      headers: { apikey: ACIK_ANAHTAR, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_oyun: oyun, p_olay: olay }),
    }).catch(() => { });
  } catch { /* sunucu yok: sayılmadan geçilir */ }
}

export function huniKur(oyun, { depo, yolla = gonder, simdi = Date.now } = {}) {
  const anahtar = 'nerd-huni:' + oyun;
  function say(tur) {
    try {
      const d = depo || localStorage, t = simdi(), gun = gunu(t);
      let k = null;
      try { k = JSON.parse(d.getItem(anahtar)); } catch { /* bozuk kayıt */ }
      k = k && typeof k === 'object' ? k : {};
      const olaylar = [];
      if (k.a !== gun) {
        olaylar.push('acildi');
        if (k.a === gunu(t - 864e5)) olaylar.push('dondu');
        k.a = gun;
      }
      if (tur && k.b !== gun) { olaylar.push('bitti'); k.b = gun; }
      if (!olaylar.length) return;
      d.setItem(anahtar, JSON.stringify(k)); // yazılamazsa gönderilmez: her açılışta yeniden sayılmasın
      for (const olay of olaylar) yolla(oyun, olay);
    } catch { /* depo kapalı */ }
  }
  return { ac: () => say(false), tur: () => say(true) };
}

const oyun = globalThis.location?.pathname.match(/\/oyunlar\/([a-z]+)\//)?.[1];
if (oyun && !['localhost', '127.0.0.1'].includes(location.hostname)) { // testler ve geliştirme sayıya karışmasın
  const huni = huniKur(oyun);
  huni.ac();
  addEventListener('nerd:tur', huni.tur);
  // Açık bırakılan sekmeye ertesi gün dönmek de açılıştır.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) huni.ac(); });
}
