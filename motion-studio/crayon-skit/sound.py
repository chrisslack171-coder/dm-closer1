# Voices + a plucked toy tune + effects, all timed from timing.json -> build/mix.wav
import json, os, sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly
sys.path.insert(0, os.path.join(os.environ.get('LEMO_OPUSCAR_HOME', os.path.expanduser('~/lemo-opuscar')), 'core/audio')); import sfx as X
SR = 48000; T = json.load(open('timing.json')); S = {s['id']: s for s in T['shots']}; n = int(T['duration'] * SR); rng = np.random.default_rng(3)
v, _ = sf.read('build/voice.wav'); v = resample_poly(v, 2, 1)[:n]; v = np.pad(v, (0, n - len(v)))
fx = np.zeros(n); mu = np.zeros(n)
def put(b, x, at, g=1.0):
    i = int(at * SR); x = x[:max(0, n - i)]; b[i:i + len(x)] += x * g
def pluck(f, d=.9, bright=.5):   # one toy-ukulele string
    N = int(SR / f); b = rng.uniform(-1, 1, N); b = b * bright + np.roll(b, 1) * (1 - bright); y = np.zeros(int(d * SR)); y[:N] = b
    for i in range(N, len(y), N): m = min(N, len(y) - i); y[i:i + m] = .4975 * (y[i - N:i - N + m] + np.roll(y[i - N:i], 1)[:m])
    return y * np.minimum(1, (len(y) - np.arange(len(y))) / 2000)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
CH = [(60, 64, 67, 72), (57, 64, 69, 72), (53, 65, 69, 72), (55, 62, 67, 71)]; TUNE = [79, 76, 0, 76, 77, 74, 0, 72, 72, 76, 0, 79, 81, 0, 79, 0, 77, 0, 77, 81, 79, 0, 76, 0, 74, 0, 74, 77, 76, 0, 74, 0]
q = .25; stop = S['draw']['s']; t = 0; k = 0
while t < stop - .05:
    c = CH[(k // 8) % 4]
    if k % 8 in (0, 3, 4, 6, 7): [put(mu, pluck(hz(m), .6), t + j * .012, .16) for j, m in enumerate(c)]
    if k % 4 == 0: put(mu, pluck(hz(c[0] - 12), .7, .2), t, .4)
    m = TUNE[k % 32]
    if m: put(mu, pluck(hz(m), .8, .7), t, .3)
    t += q; k += 1
cutoff = int(stop * SR); mu[cutoff:] = 0; mu[cutoff - 1500:cutoff] *= np.linspace(1, 0, 1500)
end = S['was']['ve'] + .28   # the last little "da-dum"
for m, at in [(67, 0), (64, .13), (60, .26)]: put(mu, pluck(hz(m), 1.1, .6), end + at, .5)
put(mu, pluck(hz(48), 1.1, .3), end + .26, .6)
def tone(f0, f1, d, shape=1): tt = X.t_(d); return np.sin(2 * np.pi * (f0 * tt + (f1 - f0) * tt ** 2 / 2 / d)) * np.sin(np.pi * tt / d) ** shape
def growl(d, f0, f1, rough): tt = X.t_(d); f = np.linspace(f0, f1, len(tt)); p = 2 * np.pi * np.cumsum(f) / SR; s = np.tanh(3 * (np.sin(p) + .6 * np.sin(p * 1.51) + .5 * np.sin(p * 2.02)) * (1 + rough * np.sin(2 * np.pi * 31 * tt))); return X.norm(X.bp(s + .5 * X.noise(d), 70, 2600)) * np.minimum(1, tt / .04) * np.minimum(1, (d - tt) / .25)
def bark(): return X.norm(growl(.16, 330, 190, .2))
put(fx, bark(), S['lick']['s'] + .06, .34); put(fx, bark(), S['lick']['s'] + .3, .38)
for i in range(4): put(fx, X.bp(X.noise(.09), 500, 2200) * X.env_exp(.09, .03), S['lick']['s'] + .5 + i * .1, .12)
put(fx, X.pop(), S['floors']['s'] + .04, .3); put(fx, X.pop(1), S['dont']['s'] + .02, .22)
put(fx, tone(500, 1150, .5), S['sun']['s'] + .02, .13); put(fx, X.ding(), S['sun']['s'] + .5, .16)
put(fx, tone(400, 900, .25), S['wave']['s'] + .1, .16); put(fx, tone(900, 300, .28), S['wave']['s'] + .95, .16)
for i in range(5): put(fx, tone(700, 480, .07), S['stumps']['s'] + .08 + i * .13, .2)
put(fx, X.whoosh(.35), S['tired']['s'], .12); put(fx, X.ding(), S['very']['vs'] - .12, .18)
def scribble(d, rate):   # wax on paper: rough noise, back and forth
    tt = X.t_(d); return X.norm(X.bp(X.noise(d), 900, 5200)) * np.abs(np.sin(np.pi * rate * tt)) ** .6 * (.7 + .3 * np.sin(2 * np.pi * 3 * tt))
D, L = S['draw']['s'], S['draw']['e'] - S['draw']['s']
put(fx, X.whoosh(.4), D, .3); put(fx, X.thump(), D + .12 * L, .7); put(fx, scribble(.36 * L, 5), D + .12 * L, .5); put(fx, scribble(.30 * L, 9), D + .48 * L, .6)
for i in range(5): put(fx, scribble(.09, 11), D + (.78 + .2 * (i + 1) / 8) * L, .5)
put(fx, X.thump(), D + .925 * L, .5); put(fx, X.whoosh(.3), S['draw']['e'] - .12, .22)
put(fx, tone(350, 1300, .32, .5), S['gasp']['s'] + .02, .2); put(fx, X.pop(), S['gasp']['s'] + .4, .25)
R = growl(1.15, 175, 62, .5); put(fx, R, S['roar']['s'] + .08, .8); put(fx, X.rumble(1.2), S['roar']['s'] + .05, .5)
W = S['was']['s']; put(fx, growl(.7, 75, 60, .7), W + .1, .16); put(fx, X.thump(), W + .3, .3); put(fx, X.thump(), W + .68, .35)
env = np.convolve(np.abs(v), np.ones(4800) / 4800, 'same'); duck = 1 - .6 * np.clip(env / .05, 0, 1)
mix = v * 1.0 + fx * .8 + mu * .55 * duck; mix = X.limit(mix / np.abs(mix).max() * 1.5, .89)
sf.write('build/mix.wav', np.stack([mix, mix], 1), SR)
def db(x): return round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1)
for s in T['shots']: a, b = int(s['s'] * SR), int(s['e'] * SR); print(s['id'], 'voice', db(v[a:b]), 'fx', db(fx[a:b] * .8), 'music', db((mu * .55 * duck)[a:b]), 'mix', db(mix[a:b]))
