// Portal kartlarındaki "çevrimiçi" sayısı. Oyun sayfası ortak bir Realtime kanalında "buradayım" der, portal sayar.
// Yalnız rastgele bir tarayıcı kimliği ve oyunun adı uçar; hiçbir yere yazılmaz.
import { Hat, rastKod } from './hat.js?v=34';

const yer = location.pathname;
const oyun = yer.match(/\/oyunlar\/([a-z]+)\//)?.[1] || (yer.startsWith('/WordNerdRevolution/') ? 'wordnerd' : null);
const portal = yer.includes('/web/');
const yerelde = ['localhost', '127.0.0.1'].includes(location.hostname); // testler ve geliştirme sayıya karışmasın

const cihaz = () => {
  try {
    let k = localStorage.getItem('nerd-cihaz');
    if (!k) localStorage.setItem('nerd-cihaz', k = rastKod(16));
    return k;
  } catch { return rastKod(16); }
};

// Aynı tarayıcının iki sekmesi bir kişi sayılır.
function yaz(herkes) {
  const say = new Map();
  for (const m of herkes) if (typeof m?.o === 'string') (say.get(m.o) || say.set(m.o, new Set()).get(m.o)).add(m.k);
  const en = document.documentElement.lang === 'en';
  for (const kat of document.querySelectorAll('.kat')) {
    let e = kat.querySelector('.cevrimici');
    if (!e) {
      e = document.createElement('span');
      e.className = 'cevrimici';
      e.setAttribute('role', 'img');
      kat.querySelector('.sahanlik')?.prepend(e);
    }
    const n = say.get(kat.id)?.size || 0;
    const ad = en ? `${n} online` : `${n} çevrimiçi`;
    e.innerHTML = `<i></i>${n}`;
    e.title = ad;
    e.setAttribute('aria-label', ad);
  }
}

if ((oyun || portal) && !yerelde) {
  const hat = new Hat({ anahtar: rastKod(), mesaj() {}, durum() {}, kimler: (_, herkes) => portal && yaz(herkes) });
  hat.gir('cevrimici', oyun ? { o: oyun, k: cihaz() } : null);
  if (portal) yaz([]); // kimse yokken sunucu liste yollamayabilir: sıfırlar hemen yazılır
  hat.ac();
}
