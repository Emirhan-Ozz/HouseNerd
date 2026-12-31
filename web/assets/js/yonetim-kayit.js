// Oyun kayıtlarının alanları ve izin verilen düzenlemeler. Kataloglar yalnız ilgili oyunda yüklenir.
export const DUZENLENEN_OYUNLAR = ['fightnerd', 'runnerd', 'fastnerd', 'blocknerd', 'candynerd', 'ballnerd', 'tennisnerd', 'chessnerd', 'noworrynerd'];

const nesne = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const al = (v, yol) => yol.reduce((d, k) => nesne(d) && Object.hasOwn(d, k) ? d[k] : undefined, v);
function koy(v, yol, deger) {
  const son = yol.at(-1);
  const yer = yol.slice(0, -1).reduce((d, k) => nesne(al(d, [k])) ? d[k] : (d[k] = {}), v);
  if (deger === undefined) delete yer[son];
  else yer[son] = deger;
}

export async function islemler(oyun, T) {
  const secenek = (id, ad) => ({ id, ad });
  const kayit = (id, ad, yol, tur, ek) => ({ id, ad, yol, tur, ...ek });
  const bakiye = (id, ad) => kayit(id, ad, [], 'miktar', { secenekler: [{ id, ad, ilk: 0 }] });
  const acKapat = (id, ad, yol, secenekler, ek) => kayit(id, ad, yol, 'kilit', { secenekler, ...ek });
  const katalog = o => Object.entries(o).map(([id, p]) => secenek(id, T(...p.ad)));
  const liste = l => l.map(({ id, ad }) => secenek(id, T(...ad)));
  const adet = (id, ad, ilk) => ({ id, ad, ilk });
  const basarim = (id, ad, l) => acKapat(id, ad, [id], l, { acikDeger: Date.now });
  const guc = T('Güçler', 'Powers'), bolum = T('Bölüm yıldızı', 'Level stars');
  const kiyafet = T('Kıyafet', 'Outfit'), acilan = T('Açılan eşyalar', 'Unlocked items');
  const madalya = T('Madalyalar', 'Medals');
  switch (oyun) {
    case 'runnerd': return [bakiye('simit', T('Simit', 'Simits'))];
    case 'fastnerd': return [bakiye('para', T('Para', 'Coins'))];
    case 'fightnerd': {
      const [{ SILAH }, { LUTUF }] = await Promise.all([
        import('../../../oyunlar/fightnerd/assets/js/silahlar.js?v=22'),
        import('../../../oyunlar/fightnerd/assets/js/konuklar.js?v=22'),
      ]);
      return [bakiye('murekkep', T('Mürekkep', 'Ink')),
        acKapat('silahlar', T('Silahlar', 'Weapons'), ['silahlar'], katalog(SILAH).filter(x => x.id !== 'kalem'), {
          sonra: (v, x, ac) => { if (!ac && v.silah === x.id) v.silah = 'kalem'; },
        }), acKapat('guc', T('Keşfedilen güçler', 'Discovered powers'), ['guc'], katalog(LUTUF))];
    }
    case 'blocknerd':
    case 'candynerd': {
      const candy = oyun === 'candynerd';
      const { BOLUMLER } = candy ? await import('../../../oyunlar/candynerd/assets/js/bolumler.js?v=25')
        : await import('../../../oyunlar/blocknerd/assets/js/bolumler.js?v=22');
      const alan = candy ? 'alet' : 'guc';
      const gucler = candy ? [adet('kasik', T('Kaşık', 'Spoon'), 3), adet('masa', T('Maşa', 'Tongs'), 3), adet('cirpici', T('Çırpıcı', 'Whisk'), 2)]
        : [adet('cekic', T('Çekiç', 'Hammer'), 3), adet('dondur', T('Döndür', 'Rotate'), 3), adet('yenile', T('Yenile', 'Refresh'), 3)];
      const op = [kayit(alan, guc, [alan], 'miktar', { secenekler: gucler }),
        kayit('bolum', bolum, ['bolum'], 'sayi', {
          secenekler: BOLUMLER.map((_, i) => secenek(String(i + 1), T(`Bölüm ${i + 1}`, `Level ${i + 1}`))),
          alt: 0, ust: 3, yardim: T('0 yıldız bölüm geçiş kaydını kaldırır.', 'Zero stars removes the level completion record.'),
          oku: (v, x) => v.bolum?.[x.id]?.y ?? 0,
          yaz: (v, x, y) => {
            const once = v.bolum?.[x.id];
            koy(v, ['bolum', x.id], y ? { p: 0, h: 0, ...(candy ? { k: 0 } : {}), ...once, y } : undefined);
            if (candy && y && +x.id >= (v.acik ?? 1)) v.acik = +x.id + 1;
          },
        })];
      if (candy) op.push(kayit('acik', T('Açık bölüm sınırı', 'Unlocked level limit'), [], 'sayi', {
        secenekler: [adet('acik', T('Açık bölüm sınırı', 'Unlocked level limit'), 1)], alt: 1, ust: BOLUMLER.length + 1,
      }));
      return op;
    }
    case 'tennisnerd': {
      const [{ RAKET, KILIK }, { RAKIP }] = await Promise.all([
        import('../../../oyunlar/tennisnerd/assets/js/esya.js?v=24'), import('../../../oyunlar/tennisnerd/assets/js/rakipler.js?v=24'),
      ]);
      const kilik = KILIK.map(k => ({ ...secenek(k.id, T(...k.ad)), kilit: k.sart ? 'k-' + k.id : k.id, alan: 'kilik', ilk: 'beyaz' }));
      const sapka = RAKIP.map(r => ({ ...secenek(r.dunya, T(`${r.ad} şapkası`, `${r.ad}’s hat`)), kilit: 'sapka-' + r.dunya, alan: 'sapka', ilk: '' }));
      const esyalar = [...liste(RAKET).map(x => ({ ...x, kilit: x.id, alan: 'raket', ilk: 'mahalle' })), ...kilik, ...sapka];
      return [kayit('secim', kiyafet, ['secim'], 'secim', {
        gruplar: [{ ad: kiyafet, alan: 'kilik', secenekler: kilik }, { ad: T('Şapka', 'Hat'), alan: 'sapka', secenekler: [{ ...adet('', T('Şapkasız', 'No hat'), ''), alan: 'sapka' }, ...sapka] }],
        oku: (v, x) => v.secim?.[x.alan] ?? x.ilk,
        yaz: (v, x) => {
          koy(v, ['secim', x.alan], x.id);
          if (x.kilit && x.id !== x.ilk && !v.acik?.[x.kilit]) koy(v, ['acik', x.kilit], 1);
        },
      }), acKapat('acik', acilan, ['acik'], esyalar.filter(x => x.id !== x.ilk).map(x => ({ ...x, secim: x.id, id: x.kilit })), {
        sonra: (v, x, ac) => { if (!ac && v.secim?.[x.alan] === x.secim) koy(v, ['secim', x.alan], x.ilk); },
      })];
    }
    case 'ballnerd': {
      const [{ BOLUM, ILK_KARAKTER }, { MEKAN, ISTAKA, TAKIM }, { KILIT, esyaAcik }] = await Promise.all([
        import('../../../oyunlar/ballnerd/assets/js/karakter.js?v=24'), import('../../../oyunlar/ballnerd/assets/js/mekan.js?v=24'),
        import('../../../oyunlar/ballnerd/assets/js/kilit.js?v=24'),
      ]);
      const ilk = ILK_KARAKTER();
      const gruplar = Object.entries(BOLUM).map(([alan, q]) => ({ ad: T(...q.ad), alan, secenekler: katalog(q.l).map(x => ({ ...x, alan })) }));
      const dolap = { masa: MEKAN, ista: ISTAKA, takim: TAKIM, ...Object.fromEntries(Object.entries(BOLUM).map(([k, q]) => [k, q.l])) };
      const acilabilir = Object.entries(KILIT).flatMap(([alan, l]) => Object.keys(l).filter(id => l[id]).map(id => ({
        id: alan + '/' + id, ad: T(...dolap[alan][id].ad) + ' · ' + (BOLUM[alan] ? T(...BOLUM[alan].ad) : T(...{ masa: ['Masa', 'Table'], ista: ['Istaka', 'Cue'], takim: ['Top takımı', 'Ball set'] }[alan])), alan, parca: id,
      })));
      return [kayit('karakter', kiyafet, ['karakter'], 'secim', {
        gruplar, oku: (v, x) => v.karakter?.[x.alan] ?? ilk[x.alan],
        yaz: (v, x) => {
          koy(v, ['karakter', x.alan], x.id);
          if (!esyaAcik(v, x.alan, x.id)) koy(v, ['acik', x.alan, x.id], true);
        },
      }), acKapat('acik', acilan, ['acik'], acilabilir, {
        oku: (v, x) => esyaAcik(v, x.alan, x.parca),
        yaz: (v, x, ac) => {
          koy(v, ['acik', x.alan, x.parca], ac);
          if (ac) return;
          const alan = BOLUM[x.alan] ? 'karakter' : 'secim';
          const varsayilan = ilk[x.alan] ?? { masa: 'kahve', ista: 'akca', takim: 'klasik' }[x.alan];
          if (v[alan]?.[x.alan] === x.parca) koy(v, [alan, x.alan], varsayilan);
        },
      })];
    }
    case 'chessnerd': {
      const [{ BASARIMLAR }, { TASLAR, GOREVLER, ALISTIRMA }, { RAKIPLER }] = await Promise.all([
        import('../../../oyunlar/chessnerd/assets/js/basarimlar.js?v=36'), import('../../../oyunlar/chessnerd/assets/js/dersler.js?v=36'),
        import('../../../oyunlar/chessnerd/assets/js/rakipler.js?v=36'),
      ]);
      const dersler = [...TASLAR.flatMap(d => d.b.map((_, i) => secenek(d.id + i, `${T(...d.ad)} ${i + 1}`))),
        ...GOREVLER.map(d => secenek('g-' + d.id, T(...d.ad))), ...ALISTIRMA.map(d => secenek('a-' + d.id, T(...d.ad)))];
      return [acKapat('ders', T('Dersler ve alıştırmalar', 'Lessons and exercises'), ['ders'], dersler, { acikDeger: () => 1 }),
        basarim('yenilen', T('Rakip rozetleri', 'Opponent badges'), RAKIPLER.map((r, i) => secenek(String(i + 1), T(...r.ad)))),
        basarim('basarim', madalya, BASARIMLAR.map(([id, , ad]) => secenek(id, T(...ad))))];
    }
    case 'noworrynerd': {
      const [{ OYUNLAR }, { cikartmalar }] = await Promise.all([
        import('../../../oyunlar/noworrynerd/assets/js/oyunlar.js?v=24'), import('../../../oyunlar/noworrynerd/assets/js/cikartmalar.js?v=24'),
      ]);
      return [acKapat('cikartma', T('Açılan çıkartmalar', 'Unlocked stickers'), ['cikartma'], cikartmalar().map(([id, , ad]) => secenek(id, T(...ad))), {
        yaz: (v, x, ac) => koy(v, ['cikartma', x.id], ac ? Date.now() : false),
      }),
        kayit('rekor', madalya, ['rekor'], 'sayi', { secenekler: liste(OYUNLAR), alt: 0, ust: 3,
          yardim: T('0 madalyasız, 1 bronz, 2 gümüş, 3 altın.', '0 no medal, 1 bronze, 2 silver, 3 gold.'),
          oku: (v, x) => v.rekor?.[x.id]?.m ?? 0,
          yaz: (v, x, m) => koy(v, ['rekor', x.id], { p: 0, n: 0, ...v.rekor?.[x.id], m }),
        })];
    }
  }
  return [];
}

export function degerOku(v, op, x) {
  const deger = op.oku ? op.oku(v, x) : (al(v, [...op.yol, x.id]) ?? x.ilk);
  return op.tur === 'kilit' ? Boolean(deger) : deger;
}

export function kaydiDegistir(v, op, x, ham, yon) {
  const once = degerOku(v, op, x);
  let deger;
  if (op.tur === 'secim') deger = x.id;
  else if (op.tur === 'kilit') deger = yon === 'ac';
  else {
    if (!/^\d+$/.test(ham)) return null;
    const n = Number(ham);
    if (op.tur === 'miktar' && n === 0) return null;
    deger = op.tur === 'miktar' ? Number(once) + (yon === 'al' ? -n : n) : n;
    if (!Number.isSafeInteger(deger) || deger < (op.alt ?? 0) || deger > (op.ust ?? Number.MAX_SAFE_INTEGER)) return null;
  }
  if (once === deger) return { ayni: true };
  const veri = structuredClone(v);
  if (op.yaz) op.yaz(veri, x, deger);
  else koy(veri, [...op.yol, x.id], op.tur === 'kilit' ? (deger ? (op.acikDeger?.() ?? 1) : undefined) : deger);
  op.sonra?.(veri, x, deger);
  return { veri, once, deger };
}

// İki tam kayıt arasından yalnız değişen değerleri çıkar. Nesne anahtarlarının sırası önemli değil.
export function kayitFarki(once, yeni) {
  const fark = [];
  function gez(a, b, yol) {
    if (a === b) return;
    if (nesne(a) || nesne(b)) {
      const anahtarlar = new Set([...Object.keys(nesne(a) ? a : {}), ...Object.keys(nesne(b) ? b : {})]);
      for (const k of anahtarlar) gez(al(a, [k]), al(b, [k]), [...yol, k]);
    } else if (JSON.stringify(a) !== JSON.stringify(b)) fark.push({ yol: yol.join('.'), once: a, yeni: b });
  }
  gez(once ?? {}, yeni ?? {}, []);
  return fark;
}
