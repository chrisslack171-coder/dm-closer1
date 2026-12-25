# Speaks both parts with Kokoro and writes build/voice.wav + timing.json, the one clock for picture, words and sound.
import json, numpy as np, soundfile as sf
from kokoro import KPipeline
A, B, SR = 'am_fenrir', 'am_puck', 24000
# shot id, voice, spoken line, quiet before, quiet after
SHOTS = [
 ('dog', B, 'Why is the dog bigger than the house?', .35, .15), ('loves', A, 'He really loves that dog.', .08, .12), ('lick', 0, '', .85, 0),
 ('floors', A, 'Two floors! No stairs.', .1, .15), ('getup', B, 'How do you get up?', .08, .12), ('dont', A, "You don't.", .22, .4),
 ('sun', B, 'Is the sun... watching us?', .55, .35), ('wave', A, "Don't wave.", .6, .35),
 ('hands', B, 'Where, are your hands?', .1, .15), ('stumps', 0, '', .75, 0), ('tired', A, 'He got tired.', .1, .45),
 ('safe', B, 'Is the neighborhood safe?', .1, .15), ('very', A, 'Very safe.', .15, .35),
 ('draw', 0, '', 3.5, 0), ('gasp', 0, '', .75, 0), ('roar', 0, '', 1.0, 0), ('was', A, 'It was.', .95, 1.5),
]
p = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M'); t = 0; out = []; shots = []
for i, v, text, pre, post in SHOTS:
    a = np.zeros(0)
    if v:
        a = np.concatenate([r.audio.numpy() for r in p(text, voice=v, speed=1.12 if v == A else .95 if i == 'hands' else 1.18)])
        k = np.where(np.abs(a) > .012)[0]; a = a[max(0, k[0] - 400):k[-1] + 1500]; a = a / np.abs(a).max() * .8
    d = np.ceil((pre + len(a) / SR + post) * 12) / 12; buf = np.zeros(round(d * SR)); s = int(pre * SR); buf[s:s + len(a)] = a[:len(buf) - s]; out.append(buf)
    env = [round(float(np.sqrt((buf[j * 2000:(j + 1) * 2000] ** 2).mean())), 3) for j in range(round(d * 12))]
    shots.append(dict(id=i, who='A' if v == A else 'B' if v else '', text=text.replace('Where,', 'Where'), s=round(t, 4), e=round(t + d, 4), vs=round(t + pre, 3), ve=round(t + pre + len(a) / SR, 3), env=env)); t += d
sf.write('build/voice.wav', np.concatenate(out), SR); json.dump(dict(duration=round(t, 4), shots=shots), open('timing.json', 'w'), indent=0)
for s in shots: print(s['id'], s['s'], s['e'], max(s['env']))
