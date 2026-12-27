// Açılış adları. Konuma göre aranır; hamle sırası farklı olsa da aynı konuma gelen oyun aynı adı alır.
// Satır: Türkçe ad | İngilizce ad | hamleler. * ile başlayanlar rakibin açılış kitabıdır (yalnızca sağlam ana yollar).
import { Konum } from './satranc.js?v=28';

const METIN = `
Şah Piyonu Açılışı|King's Pawn Opening|e4
Vezir Piyonu Açılışı|Queen's Pawn Opening|d4
İngiliz Açılışı|English Opening|c4
Réti Açılışı|Réti Opening|Nf3
Bird Açılışı|Bird Opening|f4
Larsen Açılışı|Nimzo-Larsen Attack|b3
Grob Açılışı|Grob Opening|g4
Polonya Açılışı|Polish Opening|b4
Van Geet Açılışı|Van Geet Opening|Nc3
Benko Açılışı|Hungarian Opening|g3
Açık Oyun|Open Game|e4 e5
Şah Atı Açılışı|King's Knight Opening|e4 e5 Nf3
Şah Atı: Normal Savunma|King's Knight: Normal Variation|e4 e5 Nf3 Nc6
İtalyan Açılışı|Italian Game|e4 e5 Nf3 Nc6 Bc4
*Giuoco Piano|Giuoco Piano|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O
Giuoco Piano|Giuoco Piano|e4 e5 Nf3 Nc6 Bc4 Bc5
Evans Gambiti|Evans Gambit|e4 e5 Nf3 Nc6 Bc4 Bc5 b4
*İki At Savunması|Two Knights Defense|e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O
İki At Savunması|Two Knights Defense|e4 e5 Nf3 Nc6 Bc4 Nf6
Kızarmış Ciğer Saldırısı|Fried Liver Attack|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7
Macar Savunması|Hungarian Defense|e4 e5 Nf3 Nc6 Bc4 Be7
İspanyol Açılışı|Ruy Lopez|e4 e5 Nf3 Nc6 Bb5
*İspanyol: Kapalı Savunma|Ruy Lopez: Closed|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O
İspanyol: Morphy Savunması|Ruy Lopez: Morphy Defense|e4 e5 Nf3 Nc6 Bb5 a6
İspanyol: Değişim|Ruy Lopez: Exchange|e4 e5 Nf3 Nc6 Bb5 a6 Bxc6
*İspanyol: Berlin Savunması|Ruy Lopez: Berlin Defense|e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6
İspanyol: Berlin Savunması|Ruy Lopez: Berlin Defense|e4 e5 Nf3 Nc6 Bb5 Nf6
İspanyol: Steinitz Savunması|Ruy Lopez: Steinitz Defense|e4 e5 Nf3 Nc6 Bb5 d6
İspanyol: Açık Savunma|Ruy Lopez: Open|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4
İspanyol: Marshall Saldırısı|Ruy Lopez: Marshall Attack|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5
İskoç Açılışı|Scotch Game|e4 e5 Nf3 Nc6 d4
*İskoç Açılışı|Scotch Game|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6
İskoç Gambiti|Scotch Gambit|e4 e5 Nf3 Nc6 d4 exd4 Bc4
Üç At Açılışı|Three Knights Opening|e4 e5 Nf3 Nc6 Nc3
*Dört At Açılışı|Four Knights Game|e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O
Dört At Açılışı|Four Knights Game|e4 e5 Nf3 Nc6 Nc3 Nf6
Ponziani Açılışı|Ponziani Opening|e4 e5 Nf3 Nc6 c3
Philidor Savunması|Philidor Defense|e4 e5 Nf3 d6
Petrov Savunması|Petrov's Defense|e4 e5 Nf3 Nf6
*Petrov: Klasik|Petrov's Defense: Classical|e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3
Damiano Savunması|Damiano Defense|e4 e5 Nf3 f6
Letonya Gambiti|Latvian Gambit|e4 e5 Nf3 f5
Fil Gambiti|Elephant Gambit|e4 e5 Nf3 d5
Fil Açılışı|Bishop's Opening|e4 e5 Bc4
Viyana Açılışı|Vienna Game|e4 e5 Nc3
Viyana Gambiti|Vienna Gambit|e4 e5 Nc3 Nf6 f4
Merkez Oyunu|Center Game|e4 e5 d4 exd4 Qxd4
Danimarka Gambiti|Danish Gambit|e4 e5 d4 exd4 c3
Şah Gambiti|King's Gambit|e4 e5 f4
Kabul Edilen Şah Gambiti|King's Gambit Accepted|e4 e5 f4 exf4
Reddedilen Şah Gambiti|King's Gambit Declined|e4 e5 f4 Bc5
Falkbeer Karşı Gambiti|Falkbeer Countergambit|e4 e5 f4 d5
Vezir Akını|Wayward Queen Attack|e4 e5 Qh5
Napolyon Açılışı|Napoleon Attack|e4 e5 Qf3
Sicilya Savunması|Sicilian Defense|e4 c5
Sicilya: Açık|Sicilian Defense: Open|e4 c5 Nf3 d6 d4 cxd4 Nxd4
*Sicilya: Najdorf|Sicilian Defense: Najdorf|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7
Sicilya: Najdorf|Sicilian Defense: Najdorf|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6
*Sicilya: Ejderha|Sicilian Defense: Dragon|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O
Sicilya: Ejderha|Sicilian Defense: Dragon|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6
Sicilya: Klasik|Sicilian Defense: Classical|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6
Sicilya: Scheveningen|Sicilian Defense: Scheveningen|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6
Sicilya: Sveşnikov|Sicilian Defense: Sveshnikov|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5
Sicilya: Hızlandırılmış Ejderha|Sicilian Defense: Accelerated Dragon|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6
Sicilya: Taymanov|Sicilian Defense: Taimanov|e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6
Sicilya: Kan|Sicilian Defense: Kan|e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6
Sicilya: Rossolimo|Sicilian Defense: Rossolimo|e4 c5 Nf3 Nc6 Bb5
Sicilya: Moskova|Sicilian Defense: Moscow|e4 c5 Nf3 d6 Bb5+
Sicilya: Alapin|Sicilian Defense: Alapin|e4 c5 c3
Sicilya: Kapalı|Sicilian Defense: Closed|e4 c5 Nc3
Sicilya: Smith-Morra Gambiti|Sicilian Defense: Smith-Morra Gambit|e4 c5 d4 cxd4 c3
Sicilya: McDonnell Saldırısı|Sicilian Defense: McDonnell Attack|e4 c5 f4
Fransız Savunması|French Defense|e4 e6
*Fransız: Klasik|French Defense: Classical|e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7
Fransız: Winawer|French Defense: Winawer|e4 e6 d4 d5 Nc3 Bb4
Fransız: İlerleme|French Defense: Advance|e4 e6 d4 d5 e5
*Fransız: Tarrasch|French Defense: Tarrasch|e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6
Fransız: Tarrasch|French Defense: Tarrasch|e4 e6 d4 d5 Nd2
Fransız: Değişim|French Defense: Exchange|e4 e6 d4 d5 exd5
Caro-Kann Savunması|Caro-Kann Defense|e4 c6
*Caro-Kann: Klasik|Caro-Kann Defense: Classical|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6
Caro-Kann: Klasik|Caro-Kann Defense: Classical|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5
Caro-Kann: İlerleme|Caro-Kann Defense: Advance|e4 c6 d4 d5 e5
Caro-Kann: Değişim|Caro-Kann Defense: Exchange|e4 c6 d4 d5 exd5
Caro-Kann: Panov Saldırısı|Caro-Kann Defense: Panov Attack|e4 c6 d4 d5 exd5 cxd5 c4
İskandinav Savunması|Scandinavian Defense|e4 d5
*İskandinav: Ana Yol|Scandinavian Defense: Main Line|e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6
Alehin Savunması|Alekhine Defense|e4 Nf6
Pirc Savunması|Pirc Defense|e4 d6 d4 Nf6 Nc3 g6
Modern Savunma|Modern Defense|e4 g6
Nimzoviç Savunması|Nimzowitsch Defense|e4 Nc6
Owen Savunması|Owen Defense|e4 b6
St. George Savunması|St. George Defense|e4 a6
Kapalı Oyun|Closed Game|d4 d5
Vezir Gambiti|Queen's Gambit|d4 d5 c4
*Reddedilen Vezir Gambiti|Queen's Gambit Declined|d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6
Reddedilen Vezir Gambiti|Queen's Gambit Declined|d4 d5 c4 e6
Vezir Gambiti: Değişim|Queen's Gambit Declined: Exchange|d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5
Vezir Gambiti: Tarrasch|Queen's Gambit: Tarrasch Defense|d4 d5 c4 e6 Nc3 c5
*Kabul Edilen Vezir Gambiti|Queen's Gambit Accepted|d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6
Kabul Edilen Vezir Gambiti|Queen's Gambit Accepted|d4 d5 c4 dxc4
Slav Savunması|Slav Defense|d4 d5 c4 c6
*Slav: Ana Yol|Slav Defense: Main Line|d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6
Yarı Slav Savunması|Semi-Slav Defense|d4 d5 c4 c6 Nf3 Nf6 Nc3 e6
Albin Karşı Gambiti|Albin Countergambit|d4 d5 c4 e5
Çigorin Savunması|Chigorin Defense|d4 d5 c4 Nc6
Londra Sistemi|London System|d4 d5 Bf4
Londra Sistemi|London System|d4 Nf6 Bf4
*Londra Sistemi|London System|d4 d5 Nf3 Nf6 Bf4 e6 e3 Bd6 Bg3 O-O
Colle Sistemi|Colle System|d4 d5 Nf3 Nf6 e3
Veresov Saldırısı|Veresov Attack|d4 d5 Nc3 Nf6 Bg5
Blackmar-Diemer Gambiti|Blackmar-Diemer Gambit|d4 d5 e4
Hint Savunması|Indian Defense|d4 Nf6
Trompowsky Saldırısı|Trompowsky Attack|d4 Nf6 Bg5
Nimzo-Hint Savunması|Nimzo-Indian Defense|d4 Nf6 c4 e6 Nc3 Bb4
*Nimzo-Hint: Rubinstein|Nimzo-Indian Defense: Rubinstein|d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5
Vezir-Hint Savunması|Queen's Indian Defense|d4 Nf6 c4 e6 Nf3 b6
*Vezir-Hint Savunması|Queen's Indian Defense|d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O
Bogo-Hint Savunması|Bogo-Indian Defense|d4 Nf6 c4 e6 Nf3 Bb4+
Katalan Açılışı|Catalan Opening|d4 Nf6 c4 e6 g3
*Katalan Açılışı|Catalan Opening|d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O
Şah-Hint Savunması|King's Indian Defense|d4 Nf6 c4 g6 Nc3 Bg7
*Şah-Hint: Klasik|King's Indian Defense: Classical|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6
Grünfeld Savunması|Grünfeld Defense|d4 Nf6 c4 g6 Nc3 d5
*Grünfeld: Değişim|Grünfeld Defense: Exchange|d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7
Benoni Savunması|Benoni Defense|d4 c5
Modern Benoni|Modern Benoni|d4 Nf6 c4 c5 d5 e6
Benko Gambiti|Benko Gambit|d4 Nf6 c4 c5 d5 b5
Budapeşte Gambiti|Budapest Gambit|d4 Nf6 c4 e5
Eski Hint Savunması|Old Indian Defense|d4 Nf6 c4 d6
Hollanda Savunması|Dutch Defense|d4 f5
Hollanda: Taş Duvar|Dutch Defense: Stonewall|d4 f5 c4 Nf6 g3 e6 Bg2 d5
Englund Gambiti|Englund Gambit|d4 e5
İngiliz: Simetrik|English Opening: Symmetrical|c4 c5
İngiliz: Ters Sicilya|English Opening: Reversed Sicilian|c4 e5
*İngiliz: Dört At|English Opening: Four Knights|c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6
Réti: Şah-Hint Saldırısı|King's Indian Attack|Nf3 d5 g3
Bird: From Gambiti|Bird Opening: From's Gambit|f4 e5
Budala Matı|Fool's Mate|f3 e5 g4 Qh4#
Çoban Matı|Scholar's Mate|e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#
`;

const HARITA = new Map(), KITAP = new Map();
const anahtar = k => k.fen().split(' ').slice(0, 4).join(' ');
let hazir = false;
function kur() {
  hazir = true;
  for (const satir of METIN.trim().split('\n')) {
    const [ad, en, hamleler] = satir.split('|'), kitap = ad[0] === '*', k = new Konum();
    for (const s of hamleler.split(' ')) {
      const m = k.sanOku(s); if (!m) throw new Error('açılış satırı: ' + satir);
      if (kitap) { const a = anahtar(k), l = KITAP.get(a) || []; if (!l.includes(m)) l.push(m); KITAP.set(a, l); }
      k.yap(m);
    }
    if (!HARITA.has(anahtar(k)) || !kitap) HARITA.set(anahtar(k), [ad.replace('*', ''), en]);
  }
}
/** Konumun açılış adı: [Türkçe, İngilizce] ya da null */
export function acilisAdi(fen) { if (!hazir) kur(); return HARITA.get(fen.split(' ').slice(0, 4).join(' ')) || null; }
/** Kitaptaki hamlelerden biri ya da 0 */
export function kitapHamlesi(k, r = Math.random) { if (!hazir) kur(); const l = KITAP.get(anahtar(k)); return l ? l[Math.floor(r() * l.length)] : 0; }
export const acilisSayisi = () => { if (!hazir) kur(); return HARITA.size; };
/** Satırların tamamı: testte ve öğrenme sayfasında kullanılır */
export const acilisListesi = () => METIN.trim().split('\n').map(s => { const [ad, en, h] = s.split('|'); return { ad: ad.replace('*', ''), en, hamleler: h.split(' '), kitap: s[0] === '*' }; });
