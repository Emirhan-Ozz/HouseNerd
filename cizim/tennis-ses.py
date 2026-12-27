"""TennisNerd'in hakem ve alkış kayıtlarını üretir: oyunlar/tennisnerd/assets/ses/*.mp3 ve assets/js/hakem-ses.js

    python cizim/tennis-ses.py <model klasörü> <alkış klasörü> [ses, ör. M2] [alkis | tribun | hakem]

Gerekenler (depoya konmaz): pip install supertonic lameenc
  model  huggingface.co/Supertone/supertonic-3 (onnx/, voice_styles/, config.json), OpenRAIL-M. Hakem sesi yapay zekâ ile üretilir.
  tribün "ooo" sesi burada kodla kurulur.
  alkış  bigsoundbank.com 3518, 3521, 3523 numaralı WAV kayıtları ("Applause from 40 people"), CC0.
"""
import pickle, re, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import lameenc
import numpy as np
import soundfile as sf

MODEL, ALKIS, SES = Path(sys.argv[1]), Path(sys.argv[2]), (sys.argv[3:] or ["M2"])[0]
KOK = Path(__file__).resolve().parent.parent / "oyunlar/tennisnerd/assets"
SR, KUYRUK, ARA, DENEME, HIZ = 44100, .3, .2, 5, .84  # HIZ: hakem ağır konuşur

SAYI = {
    "tr": "sıfır bir iki üç dört beş altı yedi sekiz dokuz on,on bir,on iki,on üç,on dört,on beş,on altı,on yedi,on sekiz,on dokuz,yirmi",
    "en": "zero one two three four five six seven eight nine ten,eleven,twelve,thirteen,fourteen,fifteen,sixteen,seventeen,eighteen,nineteen,twenty",
}
SAYI = {k: v.split(",")[0].split() + v.split(",")[1:] for k, v in SAYI.items()}
PUAN = {"tr": {0: "sıfır", 15: "on beş", 30: "otuz", 40: "kırk"}, "en": {0: "love", 15: "fifteen", 30: "thirty", 40: "forty"}}
SOZ = {
    "tr": {"15-15": "On beş eşit.", "30-30": "Otuz eşit.", "berabere": "Berabere.", "altin": "Altın sayı!", "avS": "Avantaj, servis atan.", "avK": "Avantaj, karşılayan.",
           "oyun": "Oyun!", "kirdi": "Oyun. Servis kırıldı!", "set": "Oyun ve set!", "mac": "Oyun, set ve maç!", "mset": "Set!", "mmac": "Set ve maç!",
           "disari": "Dışarı!", "as": "As!", "cift": "Çift hata.", "net": "Net!", "hata": "Hata!"},
    "en": {"15-15": "Fifteen all.", "30-30": "Thirty all.", "berabere": "Deuce.", "altin": "Deciding point!", "avS": "Advantage, server.", "avK": "Advantage, receiver.",
           "oyun": "Game!", "kirdi": "Game. Break of serve!", "set": "Game and set!", "mac": "Game, set and match!", "mset": "Game!", "mmac": "Game and match!",
           "disari": "Out!", "as": "Ace!", "cift": "Double fault.", "net": "Let!", "hata": "Fault!"},
}


def sozler(dil):
    """Parça adı → söylenecek yazı. i5: puanın ilk yarısı ("beş,"), s5: son yarısı ("beş."), e5: "beş eşit"."""
    b, p, s = lambda y: y[0].replace("i", "İ").upper() + y[1:], PUAN[dil], SAYI[dil]
    l = {f"{x}-{y}": f"{b(p[x])}, {p[y]}." for x in p for y in p if x != y}
    l |= SOZ[dil]
    l |= {f"i{n}": b(q) + "," for n, q in enumerate(s)} | {f"s{n}": b(q) + "." for n, q in enumerate(s)}
    return l | {f"e{n}": f"{b(q)} {'eşit' if dil == 'tr' else 'all'}." for n, q in enumerate(s) if n}


def kirp(x):
    """Baştaki ve sondaki sessizliği atar, sesi aynı yüksekliğe getirir."""
    w = int(.01 * SR); e = np.sqrt(np.convolve(x * x, np.ones(w) / w, "same")); l = np.flatnonzero(e > e.max() * .02)
    x = x[max(0, l[0] - int(.012 * SR)):l[-1] + int(.06 * SR)].copy(); n = int(.006 * SR); x[:n] *= np.linspace(0, 1, n); x[-n * 4:] *= np.linspace(1, 0, n * 4)
    e = np.abs(x); x *= .13 / np.sqrt((x[e > e.max() * .05] ** 2).mean()); return np.tanh(x * 1.15) / 1.15


def iz(x):
    """Kaba ses izi (24 bantlı güç), denemeleri karşılaştırmak için."""
    n, h = 1024, 882; k = np.arange(0, max(1, len(x) - n), h)[:, None] + np.arange(n); g = np.abs(np.fft.rfft(np.pad(x, (0, n))[k] * np.hanning(n))) ** 2
    f = np.fft.rfftfreq(n, 1 / SR); s = np.geomspace(120, 8000, 25); m = np.stack([g[:, (f >= a) & (f < c)].sum(1) if ((f >= a) & (f < c)).any() else g[:, np.argmin(abs(f - a))] for a, c in zip(s, s[1:])], 1)
    m = np.log(m + 1e-5); return m - m.mean()


def uzak(a, b):
    """İki izin zamana göre esnetilmiş uzaklığı."""
    c = np.sqrt(((a[:, None] - b[None]) ** 2).mean(2)).tolist(); inf = float("inf"); u = [0.] + [inf] * len(b)
    for q in c:
        v = [inf]
        for j, w in enumerate(q): v.append(w + min(u[j], u[j + 1], v[j]))
        u = v
    return u[-1] / (len(a) + len(b))


def sec(l):
    """En tipik deneme: ötekilere toplam uzaklığı en az olan. Bozuk çıkanlar böyle elenir."""
    m = [iz(x) for x in l]; u = np.zeros((len(l), len(l)))
    for i in range(len(l)):
        for j in range(i): u[i, j] = u[j, i] = uzak(m[i], m[j])
    k = int(np.median(u, 1).argmin()); return l[k], float(np.median(np.delete(u[k], k)))


def salon(x):
    """Hafif salon yankısı: hakem mikrofondan konuşuyormuş gibi."""
    r = np.random.default_rng(7); n = int(KUYRUK * SR); t = np.arange(n) / SR; y = r.standard_normal(n) * np.exp(-t * 17); y[:int(.018 * SR)] = 0; y = np.convolve(y, np.ones(9) / 9, "same"); y /= np.sqrt((y ** 2).sum())
    x = np.concatenate([x, np.zeros(n)]); m = 2 ** 18; return x + .2 * np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(y, m), m)[:len(x)]


def mp3(ad, x, hiz):
    k = 1 if x.ndim == 1 else x.shape[1]; e = lameenc.Encoder(); e.set_bit_rate(hiz); e.set_in_sample_rate(SR); e.set_channels(k); e.set_quality(2)
    if k == 1: e.set_out_sample_rate(24000)
    v = bytes(e.encode((np.clip(x, -.98, .98) * 32767).astype("<i2").tobytes())) + bytes(e.flush()); (KOK / "ses").mkdir(exist_ok=True); (KOK / "ses" / ad).write_bytes(v); print(ad, len(v) // 1024, "KB", round(len(x) / SR, 1), "sn")


def uret(is_):
    """Bir avuç sözü DENEME kez okutur (ayrı süreçte çalışır)."""
    from supertonic import TTS
    dil, l, no = is_; np.random.seed(100 + no); t = TTS(model="supertonic-3", model_dir=MODEL, auto_download=False, intra_op_num_threads=3); st = t.get_voice_style(voice_name=SES)
    return {(dil, ad): [kirp(np.asarray(t.synthesize(y, voice_style=st, lang=dil, total_steps=12, speed=HIZ)[0], dtype=np.float32).squeeze()) for _ in range(DENEME)] for ad, y in l}


def hakem():
    depo = MODEL.parent / f"ham-{SES}-{HIZ}.pkl"; ham = pickle.loads(depo.read_bytes()) if depo.exists() else {}  # kendi ürettiğimiz ara dosya
    eksik = {dil: [q for q in sozler(dil).items() if (dil, q[0]) not in ham] for dil in SOZ}; isler = [(dil, l[i:i + 8], k * 100 + i) for k, (dil, l) in enumerate(eksik.items()) for i in range(0, len(l), 8)]
    if isler:
        with ProcessPoolExecutor(4) as h:
            for n, q in enumerate(h.map(uret, isler), 1): ham |= q; depo.write_bytes(pickle.dumps(ham)); print(f"{n}/{len(isler)}", flush=True)
    harita = {}
    for dil in SOZ:
        parca, yer, harita[dil], supheli = [], 0, {}, []
        for ad in sozler(dil):
            x, u = sec(ham[dil, ad]); supheli.append((round(u, 2), ad, round(len(x) / SR, 2))); y = salon(x)  # MP3 yaklaşık 50 ms geciktirir
            harita[dil][ad] = [round(yer / SR + .04, 3), round(len(x) / SR, 3)]; y = np.concatenate([y, np.zeros(int(ARA * SR))]); parca.append(y); yer += len(y)
        print(dil, len(parca), "söz; en kararsızlar:", sorted(supheli)[-8:]); mp3(f"hakem-{dil}.mp3", np.concatenate(parca), 32)
    y = lambda m: "{ " + ", ".join(f"{k if re.fullmatch(r'[A-Za-z][A-Za-z0-9]*', k) else repr(k)}: [{a:g}, {b:g}]" for k, (a, b) in m.items()) + " }"
    (KOK / "js/hakem-ses.js").write_text("// cizim/tennis-ses.py üretir, elle düzenlenmez. assets/ses/hakem-<dil>.mp3 içinde her sözün başı ve süresi (saniye).\n" f"export const KUYRUK = {KUYRUK}, SOZ = {{\n  tr: {y(harita['tr'])},\n  en: {y(harita['en'])},\n}};\n", encoding="utf8", newline="\n")


def alkis():
    for i, (no, a, b) in enumerate([(3518, 1.95, 7.2), (3521, 1.45, 7.0), (3523, .45, 9.0)], 1):
        x, sr = sf.read(ALKIS / f"{no}.wav", dtype="float32"); x = x[int(a * sr):int(b * sr)]; n = int(len(x) * SR / sr); e = np.arange(n) * sr / SR; x = np.stack([np.interp(e, np.arange(len(x)), x[:, k]) for k in (0, 1)], 1)
        g = int(.05 * SR); x[:g] *= np.linspace(0, 1, g)[:, None]; g = int(.9 * SR); x[-g:] *= (np.linspace(1, 0, g) ** 2)[:, None]; m = x[int(.5 * SR):int(3.5 * SR)]; x *= .11 / np.sqrt((m ** 2).mean()); mp3(f"alkis-{i}.mp3", np.tanh(x * 1.1) / 1.1, 96)


def tribun():
    """Seyircinin "ooo" sesi: kırk sekiz kişi, her birinin kendi perdesi, gırtlağı ve zamanı. 1 sevinç (yükselir), 2 üzüntü (düşer)."""
    r = np.random.default_rng(5); sn, n = 2.6, int(2.6 * SR); t = np.arange(n) / SR
    for no, (egri, sure) in enumerate([(([0, .3, .7, 1], [-1, 3.5, 3, .5]), 1.35), (([0, .15, .6, 1], [2, 2.5, -2, -5]), 1.15)], 1):
        y = np.zeros((n, 2))
        for _ in range(48):
            kadin = r.random() < .45; f0 = r.uniform(200, 275) if kadin else r.uniform(112, 168); boy = r.uniform(1.1, 1.2) if kadin else r.uniform(.94, 1.04); a = np.clip(r.normal(.14, .07), .02, .32); s = sure * r.uniform(.75, 1.15)
            u = np.clip((t - a) / s, 0, 1); sal = np.interp(t, np.linspace(0, sn, 14), r.normal(0, .22, 14)); f = f0 * 2 ** ((np.interp(u, *egri) * r.uniform(.7, 1.3) + sal + .15 * np.sin(2 * np.pi * r.uniform(4.5, 6) * t + r.uniform(0, 6))) / 12); faz = 2 * np.pi * np.cumsum(f) / SR
            z = np.clip((t - a) / r.uniform(.05, .13), 0, 1) ** 1.5 * np.clip((a + s - t) / r.uniform(.3, .5), 0, 1) ** 1.4; F = np.array([r.normal(530, 45), r.normal(960, 80), r.normal(2550, 140), r.normal(3500, 160)]) * boy; B = [95, 120, 180, 230]
            def agiz(q): return np.prod([d * d / np.sqrt((d * d - q * q) ** 2 + (b * q) ** 2) for d, b in zip(F, B)], 0) * (1 + (q / 1500) ** 2) ** .75  # bağıran ses parlaktır
            x = sum(np.sin(k * faz + r.uniform(0, 6)) * agiz(k * f) / k ** .8 for k in range(1, int(4800 / f0)))
            h = np.fft.rfft(r.standard_normal(n)); g = np.fft.rfftfreq(n, 1 / SR); h = np.fft.irfft(h * agiz(g) / (1 + (g / 3500) ** 2), n); x = (x / x.std() + .22 * h / h.std()) * z * r.uniform(.4, 1); p = r.uniform(.15, .85); y += np.stack([x * np.sqrt(1 - p), x * np.sqrt(p)], 1)
        k = int(.7 * SR); e = r.standard_normal((k, 2)) * np.exp(-np.arange(k) / SR * 8)[:, None]; e[:int(.012 * SR)] = 0; e = np.stack([np.convolve(e[:, q], np.ones(7) / 7, "same") for q in (0, 1)], 1); e /= np.sqrt((e ** 2).sum(0)); m = 2 ** 18; w = np.fft.irfft(np.fft.rfft(y, m, 0) * np.fft.rfft(e, m, 0), m, 0)[:n]
        y = y + .7 * w; g = int(.4 * SR); y[-g:] *= (np.linspace(1, 0, g) ** 2)[:, None]; y *= .8 / np.abs(y).max(); mp3(f"tribun-{no}.mp3", y, 64)


if __name__ == "__main__":
    for ad in sys.argv[4:] or ["alkis", "tribun", "hakem"]: {"alkis": alkis, "tribun": tribun, "hakem": hakem}[ad]()
