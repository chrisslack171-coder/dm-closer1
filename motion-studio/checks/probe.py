# probe.py  usage: python probe.py still.png --target D97757 [--box x0 y0 x1 y1]
import argparse, numpy as np
from PIL import Image

def rgb(h): h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], np.float32) / 255
def hexs(p): return '#%02X%02X%02X' % tuple(int(round(float(v) * 255)) for v in np.clip(p, 0, 1))
def hsv(im):
    mx, mn = im.max(-1), im.min(-1); d = np.maximum(mx - mn, 1e-6)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    h = np.where(mx == r, (60 * (g - b) / d) % 360, np.where(mx == g, 60 * (b - r) / d + 120, 60 * (r - g) / d + 240))
    return h, np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0), mx

ap = argparse.ArgumentParser()
ap.add_argument('image'); ap.add_argument('--target', required=True)
ap.add_argument('--box', nargs=4, type=int); ap.add_argument('--hue-tol', type=float, default=14)
a = ap.parse_args()
im = np.asarray(Image.open(a.image).convert('RGB')).astype(np.float32) / 255
if a.box: x0, y0, x1, y1 = a.box; im = im[y0:y1, x0:x1]
t = rgb(a.target); th, ts, _ = (float(x[0, 0]) for x in hsv(t[None, None]))
h, s, v = hsv(im)
mask = (np.abs((h - th + 180) % 360 - 180) < a.hue_tol) & (s > ts * 0.45) & (v > 0.25)
if mask.sum() < 50: raise SystemExit('too few matching pixels: pass --box around the hero')
px = im[mask]; lit = px[px.max(-1) >= np.percentile(px.max(-1), 40)]
med = np.median(lit, 0)
print(f'target #{a.target.upper()}  lit median {hexs(med)}')
print('albedo scale: ' + ' '.join(f'{c} x{k:.3f}' for c, k in zip('RGB', t / np.maximum(med, 1e-4))))
