// Kimin hangi bölümde olduğu, bölüm bölüm sıra ve Sonsuz puanları. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=23';
import { evDunya } from './uygulama.js?v=23';
import { gosteri } from './gosteri.js?v=23';
import { D, SAYI, bitenSay, yildizTop } from './kayit.js?v=23';
import { BOLUMLER } from './bolumler.js?v=23';
import { bolumListesi } from './bolum-listesi.js?v=23';

const bolumAdi = n => T(`${n}. bölüm: ${BOLUMLER[n - 1].ad[0]}`, `Level ${n}: ${BOLUMLER[n - 1].ad[1]}`);
const hamleYazi = n => `${n} ${T('hamle', n === 1 ? 'move' : 'moves')}`;
/** "Bu tarayıcıda": eski kayıtlar da görünsün diye geçmişten değil, ilerlemeden okunur */
function bendeki(alt) {
  if (alt) {
    const q = D.bolum[alt];
    return q ? [{ mod: 'bolum', puan: q.h ?? +alt, ayrinti: { bolumde: true, yildiz: q.y, hamle: q.h }, baslik: bolumAdi(+alt) }] : [];
  }
  const son = Math.max(0, ...Object.keys(D.bolum).map(Number));
  return son ? [{ mod: 'bolum', puan: son, ayrinti: { toplam: yildizTop() }, baslik: T(`${bitenSay()} resim tamam`, `${bitenSay()} ${bitenSay() === 1 ? 'picture' : 'pictures'} done`) }] : [];
}
const modlar = [{
  id: 'bolum', ad: ['Bölümler', 'Levels'], donemsiz: true, yerel: bendeki,
  alt: { ad: ['Bölüm', 'Level'], secenekler: () => [['', T('Genel: kim kaçıncı bölümde', 'Overall: who is on which level')], ...Array.from({ length: SAYI }, (_, i) => [String(i + 1), bolumAdi(i + 1)])] },
}, { id: 'sonsuz', ad: ['Sonsuz', 'Endless'] }];
// Genel listede "toplam" (bütün yıldızlar), bölüm listesinde "bolumde" ile yıldız, hamle ve harcanan güç gelir.
const yaz = ({ mod, puan, ayrinti: a }, { sayi }) => {
  if (mod !== 'bolum') return { deger: sayi(puan), ek: [a.cizgi !== undefined && `${sayi(a.cizgi)} ${T('çizgi', a.cizgi === 1 ? 'line' : 'lines')}`] };
  if (a.bolumde) return { deger: a.hamle === undefined ? '–' : hamleYazi(a.hamle), ek: [a.yildiz !== undefined && `${sayi(a.yildiz)} ★`, a.guc > 0 && `${sayi(a.guc)} ${T('güç', a.guc === 1 ? 'power' : 'powers')}`] };
  return { deger: `${T('Bölüm', 'Level')} ${sayi(puan)}`, ek: a.toplam !== undefined ? [`${T('toplam', 'total')} ${sayi(a.toplam)} ★`]
    : [a.yildiz !== undefined && `${sayi(a.yildiz)} ★`, a.hamle !== undefined && hamleYazi(a.hamle)] };
};
// Bölümlerde satır başına tek sonuç yetmez (toplam yıldız, bölüm bölüm sıra): kendi okuması var.
const cagri = (s, sayfa, boyut) => s.mod === 'bolum'
  ? ['hn_blocknerd_siralama', { p_bolum: s.alt ? +s.alt : null, p_kapsam: s.kapsam, p_sayfa: sayfa, p_boyut: boyut }]
  : ['hn_siralama', { p_oyun: 'blocknerd', p_mod: s.mod, p_donem: s.donem, p_kapsam: s.kapsam, p_sayfa: sayfa, p_boyut: boyut }];

export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=34')
    : await import('../../../ortak/js/siralama.js?v=34');
  if (!ic.isConnected) return;
  const no = +k.soru?.get('bolum');
  const secim = no >= 1 && no <= SAYI ? { mod: 'bolum', alt: no } : {};
  let kapat = await ac(ic, { ...k, ...secim, oyun: 'blocknerd', T, modlar, yaz, cagri });
  if (k.sayfa === 'profil') kapat = await bolumleriGoster(ic, k.yol, kapat);
  // Arkadaki masa, Skorlar'daki gibi. Sahne açılamasa da liste okunur.
  let gitti = false, sahneKapat = null;
  gosteri(evDunya(), { ic, hiz: .7, kay: yat => yat ? [.02, -.06] : [0, .45] })
    .then(v => { if (gitti) v?.kapat?.(); else sahneKapat = v?.kapat; }).catch(e => console.warn('sıralama sahnesi', e));
  return () => { gitti = true; sahneKapat?.(); kapat?.(); };
};

// Kendi profilinde bu cihazdaki (üyede hesap kopyasındaki) kayıtlar; başkasınınkinde sunucunun doğruladıkları.
async function bolumleriGoster(ic, yol, kapat) {
  const { uyeMi, ben, rpc, degisince } = await import('../../../ortak/js/hesap.js?v=34');
  const profil = ic.querySelector('.hn-profil');
  if (!profil) return kapat;
  const alan = document.createElement('section');
  alan.dataset.bolumler = '';
  profil.querySelector('[data-ozet]').before(alan);
  let sira = 0;
  const goster = bolum => { alan.hidden = false; alan.innerHTML = `<h2>${T('Bölümler', 'Levels')}</h2>${bolumListesi(bolum)}`; };
  const ciz = async () => {
    const no = ++sira, kendi = !yol[0] || yol.length === 1 && uyeMi() && ben().username.toLowerCase() === yol[0].toLowerCase();
    alan.hidden = true;
    alan.replaceChildren();
    if (kendi) return goster(D.bolum);
    if (yol.length !== 1 || !/^[a-z0-9_]{3,20}$/i.test(yol[0])) return;
    const { veri } = await rpc('hn_blocknerd_bolumler', { p_ad: yol[0] });
    if (no !== sira || !veri?.ok) return;
    goster(Object.fromEntries(veri.satirlar.map(r => [Number(r.n), { y: Number(r.yildiz) || 0, h: Number(r.hamle) || 0 }])));
  };
  ciz();
  const birak = degisince(ciz);
  return () => { sira++; birak(); kapat?.(); };
}
