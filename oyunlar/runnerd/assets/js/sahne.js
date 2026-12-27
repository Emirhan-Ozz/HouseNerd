// Tek 3B sahne: sokak, Nerdy, kitap ve kamera. Sayfalar değişse de tuval aynı kalır; koşuyu da burası oynatır.
import { M, V } from './gl.js?v=13'; import { Cizer, renk } from './cizer.js?v=13'; import { atlasCiz, ufukCiz } from './atlas.js?v=13'; import { hepsiniYukle, ORGULER } from './esyalar.js?v=13'; import { Kosan, BUYUK } from './kosan.js?v=13'; import { KIYAFET } from './kiyafet.js?v=13'; import { Dunya } from './dunya.js?v=13'; import { isik, semtNo, SEMT_BOY } from './mekan.js?v=13';
import { Kosu, ADIM, HARFLER, TOKEZ, UCUS } from './motor.js?v=13'; import { TUR, X, KAYMA, nesneYeri } from './parkur.js?v=13';
const { sin, cos, PI, abs, min, max } = Math, yum = t => t * t * (3 - 2 * t), AZ = (a, v, b) => min(b, max(a, v)), RNK = ['#e23b2e', '#ffcf3d', '#2f9ed8', '#5cb85c', '#ff8a3d', '#ffffff'].map(renk), SARI = renk('#ffd23f'), TOZ = renk('#d9c8ab'), BEYAZ = [1, 1, 1];

export class Sahne {
  constructor(tuval) {
    this.tuval = tuval; const mobil = matchMedia('(pointer: coarse)').matches; this.c = new Cizer(tuval, { golge: mobil ? 1024 : 2048 }); this.oranSinir = mobil ? 1.75 : 2; this.n = new Kosan(this.c, KIYAFET.kosucu); this.atlasT = atlasCiz(); this.atlas = this.c.doku(this.atlasT); this.ufuk = this.c.doku(ufukCiz(), {}); this.ucgen = hepsiniYukle(this.c); for (const a of ['yol', 'kaldirim', 'yan', 'yanSahil', 'deniz', 'isikTop', 'halka']) this.c.o[a].golgesiz = true;
    document.fonts?.load("60px 'Bungee'", 'ĞÜŞİÖÇ').then(l => { if (l.length) this.atlas = this.c.doku(atlasCiz(this.atlasT), { eski: this.atlas }); }).catch(() => { /* yazı tipi gelmezse yedeğiyle kalır */ });
    this.z = 0; this.p = []; this.cekilen = []; this.az = false; this.mod = 'vitrin'; this.kam = { goz: [0, 2, 5], hedef: [0, 1, 0], fov: .9, kay: [0, 0] }; this.sars = 0; this.vz = 6; this.dinle = null; this.dur = false; this.kitapY = { x: 2.2, y: 1.7, z: -3.2, yon: 0, b: 1 }; this.dunyaKur(1, 0); this.once = performance.now(); this.sure = []; const kare = t => { this.istek = requestAnimationFrame(kare); this.kare(t); }; this.istek = requestAnimationFrame(kare);
    tuval.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(this.istek); this.dinle?.({ t: 'koptu' }); dispatchEvent(new Event('rn:koptu')); });
  }
  dunyaKur(tohum, ilk) { this.d = new Dunya(this.c, tohum, ilk); this.ilk = ilk; }
  giy(ad) { if (this.giyili === ad) return; this.giyili = ad; this.n.giy(KIYAFET[ad] || KIYAFET.kosucu); }
  /** Menülerin arkasındaki duruş. yer: ekranda Nerdy'nin duracağı yer (-1..1), yakin: kamera yakınlığı */
  vitrin({ poz = 'selam', yer = [0, 0], yakin = 1, kitap = true } = {}) { if (this.mod !== 'vitrin' && this.mod !== 'dolap') { this.k = null; this.p = []; this.cekilen = []; this.vz = 6; this.dunyaKur(1, 0); this.kitapY.z = -3.2; } this.mod = 'vitrin'; this.poz = poz; this.yer = yer; this.yakin = yakin; this.kitapVar = kitap; this.dur = false; }
  /** Koşuyu başlatır; olaylar dinle(e) ile gelir */
  basla(ayar, dinle) { const devam = this.mod === 'vitrin'; this.k = new Kosu(ayar); this.dunyaKur(ayar.tohum, ayar.ilk || 0); this.mod = 'kosu'; this.dinle = dinle; this.giris = devam && !this.az ? 0 : 1; this.eski = { s: 0, x: 0, y: 0 }; this.bir = 0; this.p = []; this.cekilen = []; this.sersem = 0; this.dur = false; this.bitisT = 0; this.kamX = 0; this.kamY = 0; this.nefes = 0; this.semt = -1; this.kapanis = null; this.surucu = null; return this.k; }
  girdi(is) { if (this.k && !this.dur && !this.k.bitti) this.k.girdi(is); }
  canlan() { this.k.canlan(); this.bitisT = 0; this.sersem = 0; this.kapanis = null; this.eski = { s: this.k.s, x: this.k.x, y: this.k.y }; this.patlat(this.k.x, 1, this.k.s + 1, 18, 'konfeti'); }

  kare(t) {
    const ham = (t - this.once) / 1000; this.once = t; const dt = min(.05, max(0, ham)); if (document.hidden) return; this.kalite(ham); const k = this.tuval.getBoundingClientRect(); if (k.width < 2) return; this.c.boyut(k.width, k.height, min(this.oranSinir, devicePixelRatio || 1)); this.oran = k.width / k.height; if (!this.dur) this.z += dt; this.mod === 'kosu' ? this.kosuKare(this.dur ? 0 : dt) : this.vitrinKare(dt); this.her?.(this.dur ? 0 : dt);
  }
  /** Kare hızı düşerse çözünürlüğü, sonra gölgeyi kısar. Kısmak bir şey kazandırmadıysa (ekranın kendisi yavaşsa) eski hâline döner ve bir daha denemez */
  kalite(s) {
    if (s > .25 || this.dur || this.kaliteTamam) return; this.sure.push(s); if (this.sure.length < 90) return; const l = this.sure.sort((a, b) => a - b), o = l[60]; this.sure = []; this.kareSn = 1 / l[45];
    if (this.denenen && l[45] > this.denenen.o * .93) { this.c.olcek = this.denenen.b; this.denenen = null; this.kaliteTamam = true; return; } this.denenen = null;
    if (o > .0225 && this.c.olcek > .55) { this.denenen = { o: l[45], b: this.c.olcek }; this.c.olcek = max(.55, this.c.olcek - .15); } else if (o > .026 && this.c.golgeB > 1024) this.c.golgeKur(1024);
  }

  /* ---------- menü arkası ---------- */
  vitrinKare(dt) {
    const s = this.vz, dik = this.oran < .85, y = this.yer; this.d.ciz(s, this.z); const f = this.fare || [0, 0]; this.n.guncelle(dt, { hal: this.poz, x: 0, y: .0, z: 0, yon: y[0] * -.45, egim: 0, hiz: 9, yuz: this.poz === 'sevin' ? 'gulus' : 'mutlu', bak: [f[0] * .8 - y[0] * .3, f[1] * .7] });
    if (this.kitapVar) { const b = this.kitapY, h = [1.75 + sin(this.z * .7) * .25, 1.95 + sin(this.z * 1.9) * .14, -2.7]; b.x += (h[0] - b.x) * min(1, dt * 2); b.y += (h[1] - b.y) * min(1, dt * 3); b.z += (h[2] - b.z) * min(1, dt * 2); b.yon = -.5 + sin(this.z * .9) * .2; this.kitapCiz(b.x, b.y, b.z, b.yon, .3 + .16 * sin(this.z * 5), .95); }
    this.martilar(s); const u = (dik ? 5.4 : 4.7) / this.yakin, sal = this.az ? 0 : sin(this.z * .4) * .12; this.kam.goz = V.ara(this.kam.goz, [sal, 1.75, u], min(1, dt * 4)); this.kam.hedef = V.ara(this.kam.hedef, [sal * .3, 1.12, 0], min(1, dt * 4)); this.kam.fov += ((dik ? .95 : .82) - this.kam.fov) * min(1, dt * 4); this.kam.kay = this.kam.kay.map((v, i) => v + (y[i] - v) * min(1, dt * 5)); this.parca(dt, s); this.bitir(s, isik(s, 0), 0);
  }

  /* ---------- koşu ---------- */
  kosuKare(dt) {
    const k = this.k; if (this.giris < 1) this.giris = min(1, this.giris + dt / 1.15);
    if (dt && !k.bitti) { this.bir += dt; while (this.bir >= ADIM) { this.eski = { s: k.s, x: k.x, y: k.y }; this.surucu?.adim(); for (const e of k.adim(ADIM)) this.olay(e); this.bir -= ADIM; if (k.bitti) break; } }
    const a = k.bitti ? 1 : this.bir / ADIM, e = this.eski, s = e.s + (k.s - e.s) * a, x = e.x + (k.x - e.x) * a, y = e.y + (k.y - e.y) * a; if (k.bitti) { this.bitisT += dt; }
    const bitik = k.bitti, uc = k.g.marti > 0, sm = semtNo(s, this.ilk); if (sm !== this.semt) { if (this.semt >= 0 || s < 50) this.dinle?.({ t: 'semt', no: sm }); this.semt = sm; } this.d.ciz(s, this.z); this.nesneler(k, s);
    // Nerdy
    const zz = this.kapanis ? this.kapanis.geri * yum(min(1, this.bitisT * 3)) : 0, hal = bitik ? 'carpti' : uc ? 'uc' : !k.yerde ? 'hava' : k.kay > 0 ? 'kay' : 'kos', gir = yum(this.giris), dondu = PI * min(1, gir * 1.6); this.sersem = max(0, this.sersem - dt);
    this.n.guncelle(dt, { hal, x, y, z: zz, vy: k.vy, hiz: k.v, kay: 1 - k.kay / KAYMA, yon: bitik ? PI - 2.65 * yum(min(1, this.bitisT * 1.8)) : dondu + (this.sersem > 0 ? sin(this.sersem * 9) * .5 : 0), don: this.giris < 1 ? 14 : 10, egim: bitik ? 0 : AZ(-1, (X(k.serit) - k.x) / 1.6, 1), yuz: bitik ? 'sersem' : this.sersem > 0 ? 'sas' : k.tokez > 0 ? 'kork' : 'mutlu', sure: this.bitisT, baret: k.g.baret > 0, zipzip: k.g.zipzip > 0 });
    this.gucler(k, s, x, y, dt); this.kitapKos(k, x, y, zz, dt); if (dt && hal === 'kos') { this.adimT = (this.adimT || 0) + dt; if (this.adimT > .11) { this.adimT = 0; if (y < 3) this.p.push({ m: 'toz', x: x + (Math.random() - .5) * .4, y: y + .06, s: s - .2, vx: (Math.random() - .5) * .6, vy: .5 + Math.random() * .5, vs: k.v * .72, b: .03 + Math.random() * .035, o: .34, g: -.4, r: TOZ, buyu: 1.4 }); } }
    for (const c of this.cekilen) c.t += dt * 6; this.cekilen = this.cekilen.filter(c => c.t < 1); for (const c of this.cekilen) { const u = c.t * c.t, z0 = -(c.s - s); this.c.koy('simit', M.zincir(M.tasi(c.x + (x - c.x) * u, c.y + .72 + (y + .9 - c.y - .72) * u + sin(u * PI) * .5, z0 * (1 - u)), M.dy(this.z * 9), M.olc(1.15 - u * .6))); }
    this.parca(dt, s); this.martilar(s);
    // kamera
    const dik = this.oran < .85, hizK = AZ(0, (k.v - 11.5) / 13.5, 1), hy = uc ? y * .93 : y > 2 ? y * .82 : max(0, y) * .32; this.kamX += (x * .74 - this.kamX) * min(1, dt * 10); this.kamY += (hy - this.kamY) * min(1, dt * (uc ? 4 : 6)); this.sars = max(0, this.sars - dt * 2.2); const q = this.az ? 0 : this.sars * this.sars * .22, sx = sin(this.z * 71) * q, sy = cos(this.z * 83) * q, yk = bitik ? yum(min(1, this.bitisT * 1.4)) : 0;
    const son = { goz: [this.kamX + sx, (dik ? 4.35 : 3.55) + this.kamY + sy - yk * .9, (dik ? 6.6 : 5.6) + hizK * .5 - yk * 1.5], hedef: [this.kamX * 1.02 + sx, 1.2 + this.kamY * .97 - yk * .45, -5.2 + yk * 4.4], fov: (dik ? 1.2 : .98) + (this.az ? 0 : hizK * .13 + (uc ? .06 : 0)), kay: [yk * (dik ? 0 : -.36), dik ? .08 + yk * .68 : 0] };
    if (this.giris < 1) { const g = gir, b = this.kam0 ||= { ...this.kam }; this.kam = { goz: V.ara(b.goz, son.goz, g), hedef: V.ara(b.hedef, son.hedef, g), fov: b.fov + (son.fov - b.fov) * g, kay: V.ara(b.kay, son.kay, g) }; } else { this.kam0 = null; this.kam = son; } this.kam.yat = this.az ? 0 : AZ(-1, (X(k.serit) - k.x) / 2.3, 1) * -.022; this.bitir(s, isik(s, this.ilk), this.az ? 0 : 1);
  }
  bitir(s, I, sal) { const v = sal * sin(s * .0042) * .00062; this.c.ciz({ ...this.kam, isik: I, buk: [v, .00098], z: this.z, s, atlas: this.atlas, yuz: this.n.doku, ufuk: this.ufuk, ufukT: s * .00004 + v * 40 }); }

  nesneler(k, s) {
    const c = this.c; for (const o of k.p.nesne) { if (o.yok) continue; const z = s - nesneYeri(o, s); if (z < -148 || z > 14 + o.boy) continue; const x = TUR[o.t].genis ? 0 : X(o.serit), h = o.karsi && z < 0 && !this.az ? sin(this.z * 31) * .012 : 0; c.koy(o.karsi ? 'dolmusOn' : o.t, M.tasi(x, h, z)); }
    for (const p of k.p.simit) { if (p.al) continue; const z = s - p.s; if (z < -120) break; if (z < 7 && !(k.bitti && z > -7)) c.koy('simit', M.zincir(M.tasi(p.x, p.y + .72 + sin(this.z * 3 + p.s * .5) * .05, z), M.dy(this.z * 3.4 + p.s * .28), M.olc(1.15))); }
    for (const g of k.p.guc) { if (g.al) continue; const z = s - g.s; if (z < -130 || z > 7) continue; const m = M.zincir(M.tasi(g.x, g.y + .95 + sin(this.z * 2.6) * .1, z), M.dy(sin(this.z * 1.5) * .7)); if (g.t === 'marti') this.martiCiz(M.carp(m, M.olc(1.1)), this.z * 9); else c.koy(g.t === 'harf' ? 'harf' + HARFLER[k.harf % HARFLER.length] : g.t, M.carp(m, M.olc(g.t === 'harf' ? 1.35 : 1.45))); for (let i = 0; i < 2; i++) { const u = (this.z * .8 + i * .5) % 1; c.koy('halka', M.zincir(M.tasi(g.x, g.y + .08 + u * 1.7, z), M.dx(PI / 2), M.olc(.72 * sin(u * PI) + .05))); } }
  }
  gucler(k, s, x, y, dt) {
    if (k.g.miknatis > 0 && !k.bitti) { this.c.koy('miknatis', M.zincir(this.n.elM[1], M.tasi(0, -.24, 0), M.dz(PI), M.olc(.8))); for (let i = 0; i < 2; i++) { const u = (this.z * 1.5 + i * .5) % 1; this.c.koy('halka', M.zincir(M.tasi(x, y + .15, 0), M.dx(PI / 2), M.olc(.5 + u * 1.9, .5 + u * 1.9, .5 * (1 - u) + .05))); } }
    if (k.g.marti > 0) { this.martiCiz(M.zincir(M.tasi(x, y + 2.52 + sin(this.z * 6) * .05, .02), M.dy(PI), M.dz(sin(this.z * 1.3) * .08), M.olc(1.7)), this.z * 11); } else if (this.martiGit !== undefined) { this.martiGit += dt; if (this.martiGit < 2) this.martiCiz(M.zincir(M.tasi(x * .5 - this.martiGit * 4, UCUS + this.martiGit * 5, -this.martiGit * 9), M.dy(PI), M.olc(1.7)), this.z * 12); else this.martiGit = undefined; }
    if (k.g.cift > 0 && dt && !k.bitti && Math.random() < dt * 24) this.p.push({ m: 'yildiz', x: x + (Math.random() - .5) * .9, y: y + .4 + Math.random() * 1.2, s: s - .3, vx: 0, vy: .6, vs: k.v * .1, b: .07, o: .5, g: 0, r: SARI, d: 5 });
    if (this.sersem > 0 || k.bitti) for (let i = 0; i < 4; i++) { const a = this.z * 4 + i * PI / 2, b = this.n.nokta([0, .52, 0]); this.c.koy('yildiz', M.zincir(M.tasi(b[0] + cos(a) * .58, b[1] + sin(this.z * 3 + i) * .05 + .1, b[2] + sin(a) * .58), M.dy(-a), M.olc(.1)), SARI); }
  }
  martiCiz(m, f) { const a = sin(f) * .55; this.c.koy('martiGovde', m); this.c.koy('kanat', M.zincir(m, M.tasi(.14, .08, .05), M.dz(a + .12))); this.c.koy('kanat', M.zincir(m, M.olc(-1, 1, 1), M.tasi(.14, .08, .05), M.dz(a + .12))); }
  martilar(s) { for (let i = 0; i < 5; i++) { const t = this.z * .16 + i * 1.9, z = -34 - i * 13 + sin(t * 1.3) * 9; this.martiCiz(M.zincir(M.tasi(sin(t) * 17, 13.5 + i * .9 + sin(t * 2.1), z), M.dy(cos(t) > 0 ? PI / 2 : -PI / 2), M.dz(cos(t) * .2), M.olc(1.5)), this.z * (3 + i * .4) + i); } }
  /** Geciken kitap: ac = kapakların açıklığı */
  kitapCiz(x, y, z, yon, ac, b = 1, egim = 0) { const m = M.zincir(M.tasi(x, y, z), M.dy(yon), M.dx(egim), M.olc(b)); this.c.koy('kitapSol', M.carp(m, M.dy(ac))); this.c.koy('kitapSag', M.carp(m, M.dy(-ac))); this.c.koy('kitapYuz', m); }
  kitapKos(k, x, y, zz, dt) {
    const b = this.kitapY; let h, hizi = 5, yon = PI, ac = .17 + .25 * sin(this.z * 17), egim = -.18; const t = this.bitisT;
    if (k.bitti === 'yakalandi') { h = [x + .05, y + 2.1 - .42 * min(1, t * 2) + abs(sin(t * 7)) * .13, zz - .12]; hizi = 11; yon = .3 + sin(t * 3.5) * .15; ac = .2 + .2 * sin(t * 16); egim = .12; } else if (k.bitti) { const sol = this.oran >= .85 || x > 1; /* yatayda sonuç levhası sağda, kitap solda dursun */ h = [x + (sol ? -1.5 : 1.5), y + 1.55 + sin(this.z * 3) * .1, zz - .5]; hizi = 4; yon = sol ? .75 : -.75; ac = .22 + .16 * sin(this.z * 6); egim = .12; }
    else if (this.giris < 1) h = [1.5, 1.8, -1.6 + this.giris * 4.4]; else if (k.tokez > 0) { const u = k.tokez / TOKEZ; h = [x * .8 + (x > .5 ? -1.05 : 1.05), 1.25 + max(0, y) * .7 + sin(this.z * 5) * .16, 2.75 - u * 1.1]; } else h = [x * .6 + 1.3, 1.6, 9]; if (!dt) hizi = 0;
    b.x += (h[0] - b.x) * min(1, dt * hizi); b.y += (h[1] - b.y) * min(1, dt * hizi); b.z += (h[2] - b.z) * min(1, dt * (hizi - 1.5)); let f = yon - b.yon; f = Math.atan2(sin(f), cos(f)); b.yon += f * min(1, dt * 7); if (b.z < 7.5 || k.bitti) this.kitapCiz(b.x, b.y, b.z, b.yon, ac, .92, egim);
  }
  /* ---------- parçacıklar ---------- */
  patlat(x, y, s, n, m, r) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, h = 1.2 + Math.random() * 3.6; this.p.push({ m, x, y, s, vx: cos(a) * h, vy: 2 + Math.random() * 4.5, vs: sin(a) * h + (this.k?.v || 0) * .35, b: m === 'konfeti' ? .09 + Math.random() * .08 : .08 + Math.random() * .07, o: .7 + Math.random() * .5, g: 9, r: r || RNK[i % RNK.length], d: Math.random() * 12 - 6 }); } }
  parca(dt, s) { for (const p of this.p) { p.t = (p.t || 0) + dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.s += p.vs * dt; } this.p = this.p.filter(p => p.t < p.o && p.s > s - 7).slice(-240); for (const p of this.p) { const u = p.t / p.o, b = p.b * (p.buyu ? 1 + u * p.buyu : 1) * (u > .6 ? (1 - u) / .4 : 1); this.c.koy(p.m, M.zincir(M.tasi(p.x, max(.03, p.y), s - p.s), p.d ? M.dz(p.t * p.d) : M.bir(), p.m === 'konfeti' ? M.dx(p.t * p.d * 1.3) : M.bir(), M.olc(max(.001, b))), p.r || BEYAZ); } }

  olay(e) {
    const k = this.k; if (e.t === 'simit') { this.cekilen.push({ x: e.c.x, y: e.c.y, s: e.c.s, t: e.m ? 0 : .55 }); if (!e.m || Math.random() < .4) for (let i = 0; i < 3; i++) this.p.push({ m: 'yildiz', x: e.c.x, y: e.c.y + .8, s: e.c.s, vx: (Math.random() - .5) * 3, vy: 1.5 + Math.random() * 2, vs: k.v * .75, b: .06, o: .35, g: 5, r: SARI, d: 6 }); }
    else if (e.t === 'guc' || e.t === 'harf') this.patlat(k.x, k.y + 1, k.s + .5, 16, 'yildiz', e.t === 'harf' ? renk('#7cd66a') : SARI); else if (e.t === 'indi') { if (e.y < 3) for (let i = 0; i < 6; i++) this.p.push({ m: 'toz', x: k.x + (Math.random() - .5) * .6, y: e.y + .07, s: k.s, vx: (Math.random() - .5) * 3, vy: .7, vs: k.v * .5, b: .08, o: .4, g: 0, r: TOZ, buyu: 1.5 }); } else if (e.t === 'kirdi') { this.patlat(k.x, 1, k.s + 1, 34, 'konfeti'); this.sars = 1; } else if (e.t === 'sendele') { this.sars = .75; this.sersem = 1; this.patlat(k.x, 1.2, k.s, 6, 'yildiz', SARI); } else if (e.t === 'carpti') { this.sars = 1.25; this.kapanis = { geri: .95 }; this.patlat(k.x, k.y + 1.1, k.s + .3, 14, 'yildiz', SARI); } else if (e.t === 'yakalandi') { this.sars = 1; this.kapanis = { geri: .2 }; } else if (e.t === 'gucBitti' && e.g === 'marti') this.martiGit = 0; this.dinle?.(e);
  }
  temizle() { this.dinle = null; }
}
export { ORGULER, BUYUK };
