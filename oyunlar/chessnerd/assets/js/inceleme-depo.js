// Ham puanlar dile ve bakılan renge bağlı değil. Aynı maçı farklı kartlardan
// açınca paylaş, farklı bir ana yol veya başlangıçta eski sonucu kullanma.
// Büyük dizileri 200 oyunluk çalışma listesine ve hesap eşitlemesine ekleme.
const bellek = new Map();
const tablo = 'puanlar';
let baglanti;
function ac() {
  return baglanti ??= new Promise(resolve => {
    const istek = indexedDB.open('chessnerd-inceleme', 1);
    istek.onupgradeneeded = () => istek.result.createObjectStore(tablo);
    istek.onerror = istek.onblocked = () => resolve(null);
    istek.onsuccess = () => {
      const db = istek.result;
      db.onversionchange = () => { db.close(); baglanti = null; };
      resolve(db);
    };
  }).catch(() => null);
}
async function islem(mod, yap) {
  try {
    const db = await ac();
    if (!db) return;
    return await new Promise(resolve => {
      const tx = db.transaction(tablo, mod);
      const i = yap(tx.objectStore(tablo));
      tx.oncomplete = () => resolve(i.result);
      tx.onabort = () => resolve();
    });
  } catch { /* Depo kapalı veya doluysa son incelemeler bellekte kalır. */ }
}

export const anahtar = (sahip, bas, hamleler) => [sahip || 'misafir', bas, hamleler.join(' ')];
export async function incelemeOku(k) {
  return bellek.get(JSON.stringify(k)) || await islem('readonly', t => t.get(k));
}
export function incelemeYaz(k, veri) {
  if (bellek.size >= 20) bellek.delete(bellek.keys().next().value);
  bellek.set(JSON.stringify(k), veri);
  return islem('readwrite', t => t.put(veri, k));
}
export function incelemeSil(k) {
  bellek.delete(JSON.stringify(k));
  return islem('readwrite', t => t.delete(k));
}
export function incelemeleriSil(sahip) {
  const ad = sahip || 'misafir';
  for (const k of bellek.keys()) if (JSON.parse(k)[0] === ad) bellek.delete(k);
  return islem('readwrite', t => t.delete(IDBKeyRange.bound([ad], [ad, []])));
}
