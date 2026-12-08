# Flag PNGs -> app/assets/data/flag-palettes.json (Daily Challenge / Gem Hunt "Palette" question).
#   python scripts/build-flag-palettes.py <folder with XX.png from flagcdn.com/w2560/xx.png> [out.json] [svg folder]
# Every pixel is snapped to the nearest standard colour (CIE Lab). A colour counts if it has a solid area
# (pixels whose 4 neighbours share it), or thin detail that is not anti-aliasing (an edge pixel whose colour is a mix of
# the colours on either side). At 2560px even outlines and small emblem parts are solid, so little depends on the thin rule.
# With an svg folder (flagcdn.com/xx.svg) it also prints the colours each SVG declares that the palette lacks, for review.
import sys, os, json, re
import numpy as np
from PIL import Image
STD = {
  'white': (255, 255, 255), 'black': (20, 20, 20), 'red': (190, 32, 45), 'maroon': (115, 18, 45), 'orange': (245, 130, 32), 'yellow': (252, 209, 22),
  'green': (0, 154, 68), 'darkgreen': (0, 80, 40), 'lightblue': (79, 176, 229), 'blue': (25, 60, 160), 'darkblue': (0, 38, 84), 'purple': (125, 60, 160), 'brown': (139, 90, 43), 'grey': (140, 140, 140),
}
MIN_PCT = 0.3        # smallest colour shown (Gibraltar's key is 0.5%)
MIN_CORE = 0.0005    # solid-area test: share of the flag a colour's solid pixels must cover
BLEND_DIST = 40      # RGB distance from the two-colour mix below which an edge pixel is treated as anti-aliasing
KEYS = list(STD)
def lab(rgb):
  c = rgb / 255.0
  c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
  X = (c[..., 0] * 0.4124 + c[..., 1] * 0.3576 + c[..., 2] * 0.1805) / 0.95047
  Y = c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722
  Z = (c[..., 0] * 0.0193 + c[..., 1] * 0.1192 + c[..., 2] * 0.9505) / 1.08883
  h = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
  return np.stack([116 * h(Y) - 16, 500 * (h(X) - h(Y)), 200 * (h(Y) - h(Z))], -1)
STD_LAB = lab(np.array([STD[k] for k in KEYS], float))
def classify(rgb):
  # exact nearest standard colour for every distinct colour in the image (rounding the RGB first tipped borderline greens)
  flat = rgb.reshape(-1, 3).astype(np.int64)
  packed = (flat[:, 0] << 16) | (flat[:, 1] << 8) | flat[:, 2]
  u, inv = np.unique(packed, return_inverse=True)
  cols = np.stack([(u >> 16) & 255, (u >> 8) & 255, u & 255], -1).astype(float)
  best = ((lab(cols)[:, None, :] - STD_LAB[None]) ** 2).sum(-1).argmin(1).astype(np.int8)
  return best[inv].reshape(rgb.shape[:-1])
def palette(path):
  a = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32)
  rgb, opaque = a[..., :3], a[..., 3] >= 128
  cls = classify(rgb); cls[~opaque] = -1
  H, W = cls.shape
  core = np.zeros((H, W), bool)
  core[1:-1, 1:-1] = (cls[1:-1, 1:-1] == cls[1:-1, :-2]) & (cls[1:-1, 1:-1] == cls[1:-1, 2:]) & (cls[1:-1, 1:-1] == cls[:-2, 1:-1]) & (cls[1:-1, 1:-1] == cls[2:, 1:-1])
  blend = np.zeros((H, W), bool)
  P = rgb[2:-2, 2:-2]
  for A, C in ((rgb[2:-2, :-4], rgb[2:-2, 4:]), (rgb[:-4, 2:-2], rgb[4:, 2:-2]), (rgb[:-4, :-4], rgb[4:, 4:]), (rgb[4:, :-4], rgb[:-4, 4:])):
    v = C - A; vv = (v * v).sum(-1)
    t = np.clip(((P - A) * v).sum(-1) / np.maximum(vv, 1), 0, 1)
    d = ((P - (A + t[..., None] * v)) ** 2).sum(-1)
    blend[2:-2, 2:-2] |= (vv >= 900) & (d < BLEND_DIST ** 2)
  valid = opaque; n = valid.sum()
  total = np.bincount(cls[valid], minlength=len(KEYS))
  solid = np.bincount(cls[valid & core], minlength=len(KEYS))
  thin = np.bincount(cls[valid & ~core & ~blend], minlength=len(KEYS))
  # grey only via a solid area: thin grey is a black outline softened against white
  real = [i for i in range(len(KEYS)) if solid[i] >= MIN_CORE * n or (KEYS[i] != 'grey' and solid[i] + thin[i] >= MIN_PCT / 100 * n)]
  kept = sum(total[i] for i in real)
  parts = sorted(((KEYS[i], 100 * total[i] / kept) for i in real), key=lambda p: -p[1])
  parts = [p for p in parts if p[1] >= MIN_PCT]
  s = sum(p[1] for p in parts)
  return [[k, round(float(v) * 100 / s, 1)] for k, v in parts]
def svg_colours(path):
  txt = open(path, encoding='utf8', errors='ignore').read()
  found = set()
  for h in re.findall(r'(?:fill|stop-color|stroke)\s*[:=]\s*"?\s*#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b', txt):
    if len(h) == 3: h = ''.join(c * 2 for c in h)
    found.add(KEYS[int(classify(np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)]]))[0])])
  return found
if __name__ == '__main__':
  src = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else 'app/assets/data/flag-palettes.json'; svgs = sys.argv[3] if len(sys.argv) > 3 else None
  res = {os.path.splitext(f)[0].upper(): palette(os.path.join(src, f)) for f in sorted(os.listdir(src)) if f.endswith('.png')}
  json.dump(res, open(out, 'w'), separators=(',', ':'))
  print('palettes:', len(res), '->', out)
  if svgs:
    for c, parts in res.items():
      p = os.path.join(svgs, c + '.svg')
      if not os.path.exists(p): continue
      missing = sorted(svg_colours(p) - {k for k, _ in parts})
      if missing: print('svg-only', c, ' '.join(missing))
