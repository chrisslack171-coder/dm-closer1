# seam_check.py  usage: python seam_check.py frames_dir [--pattern "*.png"]
import argparse, glob, os, numpy as np
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--pattern', default='*.png')
a = ap.parse_args()
files = sorted(glob.glob(os.path.join(a.dir, a.pattern)))
load = lambda f: np.asarray(Image.open(f).convert('RGB').reduce(4)).astype(np.float32)
frames = [load(f) for f in files]
steps = np.array([np.abs(b - a).mean() for a, b in zip(frames, frames[1:])])
seam = np.abs(frames[0] - frames[-1]).mean()
p10, p90 = np.percentile(steps, [10, 90])
print(f'neighbour steps p10 {p10:.2f} p90 {p90:.2f}  seam {seam:.2f}')
print('OK' if seam <= p90 else 'CHECK: the seam jumps, compare the last and first frames')
