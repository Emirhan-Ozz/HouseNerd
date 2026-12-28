// Bir koşunun build'i: sıralamaya giden ve skor listesinde saklanan küçük kayıt. Hiçbir şey import etmez.
// Alanlar sunucudaki denetimle (supabase/migrations/…_hn_fightnerd.sql) birlikte değişir.
export const yapi = o => ({
  silah: o.sid,
  tiras: [...o.tiras],
  guc: Object.entries(o.lut).map(([id, q]) => [id, q.s]),
  masa: Object.fromEntries(Object.entries(o.masaAl).filter(([, n]) => n > 0)),
  skor: Math.round(o.puan),
  sure: Math.floor(o.ist.sure),
  ...(o.kolay < 1 && { yardim: 1 }),
  ...(o.konuk && { konuk: o.konuk }),
  ...(o.gun && { gun: o.gun }),
});
