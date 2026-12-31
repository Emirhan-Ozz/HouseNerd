"""Göz yoran sahneleri yumuşatır: siyahı biraz açar, parlak yerleri kısar, doygunluğu düşürür.

sahneler.py her kayıtta bunu çağırır. Blender olmadan, elde duran webp'lere uygulamak için:
    python isik.py <kaynak klasör> <hedef klasör>
Kaynak yumuşatılmamış resimler olmalı; aynı resme iki kez uygulanırsa ikinci kez koyulaşır.
"""
import os
import sys

from PIL import Image, ImageEnhance, ImageFilter

# (en koyu renk, en parlak renk, eğri: 1'den büyükse orta tonlar da kısılır, doygunluk, bulanıklık)
YUMUSAK = {
    'classic': ((96, 112, 150), (226, 231, 240), 1.1, .78, 0),
    'classic-dark': ((30, 25, 23), (150, 118, 100), 1.15, .62, 1.6),
    'gold': ((31, 27, 20), (156, 138, 104), 1.15, .62, 1.6),
}


def yumusat(im, ad):
    tema = ad.removesuffix('-kucuk').removesuffix('-dar')
    if tema not in YUMUSAK:
        return im
    alt, ust, egri, doygun, bulanik = YUMUSAK[tema]
    im = ImageEnhance.Color(im.convert('RGB')).enhance(doygun)
    if bulanik and not ad.endswith('-kucuk'):
        im = im.filter(ImageFilter.GaussianBlur(bulanik))
    return im.point([round(a + (u - a) * (i / 255) ** egri) for a, u in zip(alt, ust) for i in range(256)])


if __name__ == '__main__':
    kaynak, hedef = sys.argv[1:]
    for tema in YUMUSAK:
        for ek in ('', '-dar', '-kucuk'):
            ad = f'{tema}{ek}'
            yumusat(Image.open(os.path.join(kaynak, ad + '.webp')), ad).save(os.path.join(hedef, ad + '.webp'), quality=88, method=6)
            print(ad)
