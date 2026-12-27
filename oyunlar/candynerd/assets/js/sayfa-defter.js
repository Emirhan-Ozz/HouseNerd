// Şeker Defteri: şekerlerin hikâyesi, sayılar ve çıkartmalar.
import { D, toplamYildiz, gunSeri } from './kayit.js?v=13';
import { T } from './dil.js?v=13';
import { nerdy, sayi } from './parca.js?v=13';
import { seker, adi, SEKERLER } from './sekerler.js?v=13';
import { BASARIM } from './basarim.js?v=13';
import { bolumListesi } from './bolum-listesi.js?v=13';
const HIKAYE = {
  lokum: ['Nişasta, şeker ve sabır. Üzerine pudra şekeri serpilmeden kutuya girmez.', 'Starch, sugar and patience. It never goes in the box without a dusting of sugar.'],
  akide: ['Şeker şerbeti mermerde çekilir, makasla kesilir. Adı sadakat sözünden gelir.', 'Boiled sugar pulled on marble and snipped with scissors. Its name comes from a word for loyalty.'],
  horoz: ['Kırmızı şurup horoz kalıbına dökülür, çubuğu dikilir. Bayram yerinin klasiği.', 'Red syrup poured into a rooster mould with a stick. A classic of Turkish fairs.'],
  nane: ['Yeşil beyaz sarmal, ferah tat. Kahvenin yanında ikram edilir.', 'A green and white swirl with a cool taste, served alongside coffee.'],
  macun: ['Tepsisinde renk renk durur; macuncu bir çubuğa sararak verir.', 'Soft toffee in many colours. The seller twists it around a stick for you.'],
  badem: ['İçinde kavrulmuş badem, dışında ince şeker. Düğünlerin ve nişanların şekeri.', 'A roasted almond in a thin sugar shell, handed out at weddings.'],
};
export default function (kok, { baslik }) {
  baslik(T('Şeker Defteri', 'Candy Notebook')); const i = D.ist, al = Object.keys(D.basarim).length, dk = Math.round(i.sure / 60), top = ad => i.topla[ad] || 0;
  kok.innerHTML = `<div class="defter"><header class="defter-bas"><div><h1>${T('Şeker Defteri', 'Candy Notebook')}</h1><p>${D.ad ? D.ad.replace(/[<&]/g, '') + ' · ' : ''}${T(`${al}/${BASARIM.length} çıkartma`, `${al}/${BASARIM.length} stickers`)}</p></div>${nerdy('read', 'defter-nerdy')}</header>
    <section><h2>${T('Şekerler', 'Candies')}</h2><div class="sekerlik">${SEKERLER.map(a => `<article><div>${seker(a)}</div><h3>${adi(a)}</h3><p>${T(...HIKAYE[a])}</p><small>${T(`${sayi(top(a))} tane patlattın`, `${sayi(top(a))} popped`)}</small></article>`).join('')}</div></section>
    <section><h2>${T('Rakamlar', 'Numbers')}</h2><dl class="rakam">${[[T('Biten bölüm', 'Levels finished'), Object.keys(D.bolum).length + '/200'], [T('Yıldız', 'Stars'), toplamYildiz() + '/600'], [T('Patlatılan şeker', 'Candies popped'), sayi(i.seker)], [T('En uzun zincir', 'Longest chain'), i.zincir], [T('Birleşim', 'Combos'), sayi(i.birlesim)], [T('Telaş rekoru', 'Rush best'), sayi(D.telas.en)], [T('Günlük seri', 'Daily streak'), gunSeri()], [T('Mutfakta geçen süre', 'Time in the kitchen'), dk < 60 ? T(`${dk} dk`, `${dk} min`) : T(`${(dk / 60).toFixed(1).replace('.', ',')} sa`, `${(dk / 60).toFixed(1)} h`)]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
    <section><h2>${T('Çıkartmalar', 'Stickers')}</h2><ul class="cikartmalar">${BASARIM.map(([id, c, a, k, , il], q) => { const v = D.basarim[id], n = il ? Math.min(il[1], il[0]()) : 0; return `<li class="${v ? 'var' : ''}" style="--d:${(q * 37 % 9) - 4}deg"><span class="cik-r">${seker(c)}</span><b>${T(...a)}</b><small>${T(...k)}</small>${v || !il ? '' : `<span class="cik-c" role="img" aria-label="${n}/${il[1]}"><i style="width:${n / il[1] * 100}%"></i></span>`}</li>`; }).join('')}</ul></section>
    <section><h2>${T('Bölümler', 'Levels')}</h2>${bolumListesi()}</section></div>`;
}
