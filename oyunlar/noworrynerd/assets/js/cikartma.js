// Çıkartmalar: [kimlik, eşya, ad, nasıl alınır, koşul]
import { D, sakla, madalya, toplamMadalya, gunSeri } from './kayit.js?v=13';
import { OYUNLAR } from './oyunlar.js?v=13';
const say = m => OYUNLAR.filter(o => madalya(o.id) >= m).length, grup = (g, m) => OYUNLAR.filter(o => o.grup === g).every(o => madalya(o.id) >= m);
export const CIKARTMA = [
  ['ilk', 'gunes', ['Günaydın ada', 'Good morning, island'], ['İlk madalyanı al', 'Win your first medal'], () => say(1) >= 1],
  ['bes', 'cicek', ['Beş renk', 'Five colours'], ['Beş yeri renklendir', 'Colour five places'], () => say(1) >= 5],
  ['hepsi', 'yelken', ['Gri mi, o ne?', 'Grey? What grey?'], ['On sekiz yerin hepsini renklendir', 'Colour all eighteen places'], () => say(1) >= 18],
  ['altin1', 'para', ['Altın kokusu', 'Smells like gold'], ['İlk altınını al', 'Win your first gold'], () => say(3) >= 1],
  ['altin6', 'sandik', ['Altın kasa', 'Gold stash'], ['Altı altın al', 'Win six golds'], () => say(3) >= 6],
  ['altin18', 'anahtar', ['Adanın anahtarı', 'Key to the island'], ['Her yerden altın al', 'Win gold everywhere'], () => say(3) >= 18],
  ['cabuk', 'yengec', ['Yerinde duramayan', 'Cannot sit still'], ['Çabuk oyunların hepsinden gümüş al', 'Silver in every quick game'], () => grup('cabuk', 2)],
  ['kafa', 'hesap', ['Kafası çalışan', 'Bright spark'], ['Kafa oyunlarının hepsinden gümüş al', 'Silver in every brainy game'], () => grup('kafa', 2)],
  ['sakin', 'cay', ['Sıkıntı yok', 'No worries'], ['Sakin oyunların hepsinden gümüş al', 'Silver in every calm game'], () => grup('sakin', 2)],
  ['gun1', 'semsiye', ['Üçü bir arada', 'Three in one'], ['Bir günün üçlüsünü bitir', 'Finish a daily trio'], () => Object.values(D.gun).some(g => Object.keys(g).length >= 3)],
  ['gun3', 'top', ['Üç gün üst üste', 'Three days running'], ['Günün Üçlüsü’nü üç gün üst üste bitir', 'Finish the daily trio three days in a row'], () => gunSeri() >= 3],
  ['gun7', 'dondurma', ['Bir haftalık tatil', 'A week off'], ['Yedi gün üst üste bitir', 'Finish it seven days in a row'], () => gunSeri() >= 7],
  ['cark', 'kabuk', ['Kararsız', 'Undecided'], ['Çarkı beş kez çevir', 'Spin the wheel five times'], () => D.ist.sec >= 5],
  ['dugme', 'dugme', ['Söz dinlemeyen', 'Does not listen'], ['Düğmeye kırk kez bas', 'Press the button forty times'], () => (D.kalici.dugme?.top || 0) >= 40],
  ['asci', 'kazan', ['Baş aşçı', 'Head chef'], ['Otuz tarif bul', 'Find thirty recipes'], () => (D.kalici.mutfak?.b?.length || 0) >= 30],
  ['ocak', 'hindistan', ['Çay adası', 'Tea island'], ['Demli’de Çay Adası’nı al', 'Buy the Tea Island in Strong Tea'], () => (D.kalici.cay?.u?.[7] || 0) >= 1],
  ['tekrar', 'papagan', ['Bir daha, bir daha', 'Again, again'], ['Elli oyun oyna', 'Play fifty games'], () => D.ist.oyun >= 50],
  ['saat', 'fener', ['Sıkıntı kalmadı', 'Boredom cured'], ['Adada iki saat geçir', 'Spend two hours on the island'], () => D.ist.sure >= 7200],
  ['kare', 'zar', ['Kaptanı devirdin', 'Captain overboard'], ['Kaptan Gaga’yı yen', 'Beat Captain Beak'], () => madalya('zar') >= 2],
  ['kirk', 'yildizi', ['Kırk madalya', 'Forty medals'], ['Toplam kırk madalya topla', 'Collect forty medals in total'], () => toplamMadalya() >= 40],
];
/** Yeni kazanılanları işaretler ve döndürür */
export function cikartmaBak() { const y = []; for (const c of CIKARTMA) if (!D.cikartma[c[0]] && c[4]()) { D.cikartma[c[0]] = Date.now(); y.push(c); } if (y.length) sakla(); return y; }
