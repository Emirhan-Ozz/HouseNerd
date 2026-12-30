// Kimin kaçıncı bölümde olduğu ve Telaş puanları. Sayfanın kendisi ortak/js/siralama.js'tedir.
import { T } from './dil.js?v=24';
import { bolumListesi } from './bolum-listesi.js?v=24';
import { D, toplamYildiz } from './kayit.js?v=24';
const sonBolum = () => Math.max(0, ...Object.keys(D.bolum).map(Number));
const modlar = [{ id: 'bolum', ad: ['Bölümler', 'Levels'], donemsiz: true, eski: () => sonBolum() && { puan: sonBolum(), ayrinti: { toplam: toplamYildiz() } } },
{ id: 'telas', ad: ['Telaş', 'Rush'], eski: () => D.telas.en && { puan: D.telas.en } }];
// Sıralama satırında "toplam" (bütün yıldızlar), tek bir geçişte "yildiz" ve "skor" gelir.
const yaz = ({ mod, puan, ayrinti: a }, { sayi }) => mod === 'bolum'
  ? { deger: `${T('Bölüm', 'Level')} ${sayi(puan)}`, ek: a.toplam !== undefined ? [`${T('toplam', 'total')} ${sayi(a.toplam)} ★`]
    : [a.yildiz !== undefined && `${sayi(a.yildiz)} ★`, a.skor !== undefined && `${sayi(a.skor)} ${T('puan', 'points')}`] }
  : { deger: sayi(puan) };
// Bölümlerde satır başına tek sonuç yetmez (toplam yıldız): kendi okuması var.
const cagri = (s, sayfa, boyut) => s.mod === 'bolum'
  ? ['hn_candy_siralama', { p_kapsam: s.kapsam, p_sayfa: sayfa, p_boyut: boyut }]
  : ['hn_siralama', { p_oyun: 'candynerd', p_mod: s.mod, p_donem: s.donem, p_kapsam: s.kapsam, p_sayfa: sayfa, p_boyut: boyut }];
export default async (ic, k) => {
  const { default: ac } = k.sayfa === 'profil' ? await import('../../../ortak/js/profil.js?v=33')
    : await import('../../../ortak/js/siralama.js?v=33');
  if (!ic.isConnected) return;
  const kapat = await ac(ic, { ...k, oyun: 'candynerd', T, modlar, yaz, cagri });
  return k.sayfa === 'profil' ? bolumleriGoster(ic, k.yol, kapat) : kapat;
};

// Kendi profilinde bu cihazdaki (üyede hesap kopyasındaki) kayıtlar; başkasınınkinde sunucunun doğruladıkları.
async function bolumleriGoster(ic, yol, kapat) {
  const { uyeMi, ben, rpc, degisince } = await import('../../../ortak/js/hesap.js?v=33');
  const profil = ic.querySelector('.hn-profil');
  if (!profil) return kapat;
  const alan = document.createElement('section');
  alan.dataset.bolumler = '';
  profil.querySelector('[data-ozet]').before(alan);
  let sira = 0;
  const yaz = bolum => { alan.hidden = false; alan.innerHTML = `<h2>${T('Bölümler', 'Levels')}</h2>${bolumListesi(bolum)}`; };
  const ciz = async () => {
    const no = ++sira, kendi = !yol[0] || yol.length === 1 && uyeMi() && ben().username.toLowerCase() === yol[0].toLowerCase();
    alan.hidden = true;
    alan.replaceChildren();
    if (kendi) return yaz();
    if (yol.length !== 1 || !/^[a-z0-9_]{3,20}$/i.test(yol[0])) return;
    const { veri } = await rpc('hn_candy_bolumler', { p_ad: yol[0] });
    if (no !== sira || !veri?.ok || !veri.satirlar?.length) return;
    yaz(Object.fromEntries(veri.satirlar.map(r => [Number(r.n), { y: Number(r.yildiz) || 0, p: Number(r.skor) || 0, h: Number(r.hamle) || 0, k: Number(r.kombo) || 0 }])));
  };
  ciz();
  const birak = degisince(ciz);
  return () => { sira++; birak(); kapat?.(); };
}
