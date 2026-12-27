// Her oyunun <head>'inde, sayfa çizilmeden önce çalışır: tema, dil, özel gün ve az hareket. Böylece sayfa yanlış renkle açılıp sonra değişmez.
//   <script src="../ortak/js/basla.js?v=1" data-kayit="candynerd-1" data-kendi="seker"></script>
//   data-kayit: oyunun localStorage adı     data-kendi: oyunun kendi görünümünün adı (isteğe bağlı)
window.WN = {};
(function (d, s) {
  var yazi = function (a) { try { return localStorage.getItem(a); } catch (e) { return null; } };
  var k = {}; try { k = JSON.parse(yazi(s.getAttribute('data-kayit'))) || {}; } catch (e) { /* bozuk kayıt: varsayılanlar */ }
  var kendi = s.getAttribute('data-kendi') || '', wn = yazi('wn_theme'), b = '';
  // Özel günler Türkiye saatine göre; WordNerd'dekiyle aynı günler
  var G = { ekim29: ['10-29', '10-29'], nisan23: ['04-23', '04-23'], xmas: ['12-24', '12-31'] }, gun = new Date(Date.now() + 108e5).toISOString().slice(0, 10);
  for (var a in G) if (gun.slice(5) >= G[a][0] && gun.slice(5) <= G[a][1]) b = a;
  window.BAYRAM = { ad: b, atla: b + '-' + gun.slice(0, 4), gunler: G };
  window.KENDI = kendi;
  var bilinen = ['classic', 'classic-dark', 'aqua', 'neon', 'granite', 'chill', 'ruby', 'forest', 'retro', 'gold', 'stardust', 'ekim29', 'nisan23', 'xmas'];
  var acik = function (t) { return t && (t === kendi || (bilinen.indexOf(t) >= 0 && (!(t in G) || t === b || (k.ayar && k.ayar.bayram)))); };
  var t = b && k.bayramAtla !== window.BAYRAM.atla ? b : acik(k.tema) ? k.tema : kendi || (acik(wn) ? wn : matchMedia('(prefers-color-scheme: dark)').matches ? 'classic-dark' : 'classic');
  d.dataset.theme = t; d.classList.toggle('kendi', t === kendi);
  var l = yazi('wn_ui_lang') || k.dil || navigator.language; d.lang = /^tr/i.test(l) ? 'tr' : 'en'; // elle seçilen dil, yoksa tarayıcının dili
  if (k.ayar && k.ayar.sakin) d.classList.add('sakin');
})(document.documentElement, document.currentScript);
