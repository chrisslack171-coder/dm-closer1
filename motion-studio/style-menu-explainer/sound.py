# Voice + a plucked beat + effects, all timed from timing.json -> build/mix.wav
import json, os, sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly
sys.path.insert(0, os.path.join(os.environ.get('LEMO_OPUSCAR_HOME', os.path.expanduser('~/lemo-opuscar')), 'core/audio')); import sfx as X
SR = 48000; T = json.load(open('timing.json')); S = {s['id']: s for s in T['shots']}; n = int(T['duration'] * SR); rng = np.random.default_rng(5)
v, _ = sf.read('build/voice.wav'); v = resample_poly(v, 2, 1)[:n]; v = np.pad(v, (0, n - len(v))); fx = np.zeros(n); mu = np.zeros(n)
def put(b, x, at, g=1.0): i = int(at * SR); x = x[:max(0, n - i)]; b[i:i + len(x)] += x * g
def pluck(f, d=.7, bright=.5):
    N = int(SR / f); b = rng.uniform(-1, 1, N); b = b * bright + np.roll(b, 1) * (1 - bright); y = np.zeros(int(d * SR)); y[:N] = b
    for i in range(N, len(y), N): m = min(N, len(y) - i); y[i:i + m] = .497 * (y[i - N:i - N + m] + np.roll(y[i - N:i], 1)[:m])
    return y * np.minimum(1, (len(y) - np.arange(len(y))) / 2000)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
CH = [(57, 64, 69, 72), (53, 65, 69, 72), (60, 64, 67, 72), (55, 62, 67, 71)]; BASS = [45, 41, 48, 43]; TUNE = [76, 0, 0, 81, 0, 79, 76, 0, 77, 0, 0, 81, 0, 79, 77, 0, 76, 0, 0, 79, 0, 84, 79, 0, 74, 0, 0, 79, 0, 78, 74, 0]
q = 60 / 116 / 2; end = T['duration'] - 1.1; t = S['code']['s']; k = 0
while t < end:   # the beat enters on the second shot
    c = CH[(k // 8) % 4]
    if k % 8 in (0, 3, 6): put(mu, pluck(hz(BASS[(k // 8) % 4]), .6, .3), t, .55)
    if k % 8 in (2, 5, 7): [put(mu, pluck(hz(m), .4), t + j * .008, .14) for j, m in enumerate(c)]
    if TUNE[k % 32]: put(mu, pluck(hz(TUNE[k % 32]), .6, .7), t, .24)
    if k % 4 == 0: put(mu, X.thump(), t, .22)
    if k % 4 == 2: put(mu, X.bp(X.noise(.08), 1500, 7000) * X.env_exp(.08, .025), t, .16)
    t += q; k += 1
for j, m in enumerate((57, 60, 64, 69, 76)): put(mu, pluck(hz(m), 1.05, .6), t + j * .03, .32)
def growl(d, f0, f1): tt = X.t_(d); p = 2 * np.pi * np.cumsum(np.linspace(f0, f1, len(tt))) / SR; return X.norm(X.bp(np.tanh(3 * (np.sin(p) + .6 * np.sin(p * 1.51)) * (1 + .5 * np.sin(2 * np.pi * 31 * tt))) + .5 * X.noise(d), 70, 2600)) * np.minimum(1, tt / .04) * np.minimum(1, (d - tt) / .25)
put(fx, X.thump(), 0, .6); put(fx, X.norm(X.bp(X.noise(1.3), 900, 5200)) * np.abs(np.sin(np.pi * 6 * X.t_(1.3))) ** .6, .15, .16); put(fx, growl(.8, 150, 65), 1.95, .28)
for i in range(14): put(fx, X.bp(X.noise(.03), 1500, 6000) * X.env_exp(.03, .008), S['code']['s'] + .08 + i * .11, .14)
put(fx, X.whoosh(.8), S['wall']['s'] + .1, .3); put(fx, X.pop(), S['wall']['s'] + .85, .4)
for i in ('s1', 's2', 's3', 's4'): put(fx, X.pop(), S[i]['s'] - .04, .1)
put(fx, X.whoosh(.4), S['page']['s'], .24)
for i in range(12): put(fx, X.bp(X.noise(.03), 1500, 6000) * X.env_exp(.03, .008), S['type']['s'] + .04 + i * .06, .2)
put(fx, X.pop(1), S['tap']['s'] + .46, .35); put(fx, X.pop(1), S['copy']['s'] + .46, .35); put(fx, X.ding(), S['copy']['s'] + .55, .12)
put(fx, X.whoosh(.3), S['paste']['s'] + 1.5, .2); put(fx, X.pop(), S['paste']['s'] + 1.62, .3)
put(fx, growl(.7, 160, 62), S['make']['s'] + 1.92, .45); put(fx, X.pop(), S['setup']['s'] + .38, .25); put(fx, X.whoosh(.3), S['tools']['s'] - .25, .1); put(fx, X.pop(), S['tools']['s'] + 1.05, .3); put(fx, X.pop(), S['end']['s'] + .55, .3)
env = np.convolve(np.abs(v), np.ones(4800) / 4800, 'same'); talk = np.clip(env / .03, 0, 1)
carve = lambda x: x - .75 * talk * X.bp(x, 900, 5000)   # make room for the words, where consonants live
mix = v * 1.15 + carve(fx) * .55 * (1 - .75 * talk) + carve(mu) * .45 * (1 - .72 * talk); mix = X.limit(mix / np.abs(mix).max() * 1.25, .89); sf.write('build/mix.wav', np.stack([mix, mix], 1), SR)
