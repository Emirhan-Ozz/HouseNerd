// Oynama yolları: lobi, arkadaş, bilgisayar, aynı ekran ve konum kurma sayfalarının üstündeki ortak sekmeler.
import { T } from './dil.js?v=36';
import { simge } from './parca.js?v=36';
const YOL = [['', 'globe', 'Çevrimiçi', 'Online'], ['oyna', 'laptop', 'Bilgisayar', 'Computer'], ['canli', 'swords', 'Arkadaş', 'Friend'], ['oyna/ikili', 'users', 'Aynı ekran', 'Same screen'], ['kur', 'pen', 'Konum', 'Position']];
export const oynaSekme = simdi => `<nav class="oyna-sekme" aria-label="${T('Nasıl oynayacaksın', 'How to play')}">${YOL.map(([y, i, tr, en]) => `<a href="#/${y}"${y === simdi ? ' class="active" aria-current="page"' : ''}>${simge(i, 20)}<span>${T(tr, en)}</span></a>`).join('')}</nav>`;
