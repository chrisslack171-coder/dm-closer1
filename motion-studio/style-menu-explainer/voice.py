# Speaks the script with Kokoro -> build/voice.wav + timing.json (the one clock for picture, captions and sound).
import json, numpy as np, soundfile as sf
from kokoro import KPipeline
SR = 24000
LINES = [  # shot, words, quiet after
 ('hook', 'This cartoon used zero AI video credits.', .25), ('code', 'Claude drew every frame with code.', .2),
 ('wall', "And it's just one of ninety nine free styles.", .25),
 ('s1', 'Pop-up paper.', .06), ('s2', 'Neon signs.', .06), ('s3', 'Toy bricks.', .06), ('s4', 'Even an old silent movie.', .25),
 ('page', 'I put them all on one page for you.', .2), ('type', 'Type your topic.', .12), ('tap', 'Tap a style you like.', .12), ('copy', 'And copy the request.', .2),
 ('paste', 'Paste it into Claude Code, and you get a test picture first.', .2), ('make', 'If you like it, Claude makes the whole video.', .55),
 ('setup', "You'll need a paid Claude plan. The setup steps are on the page.", .2), ('tools', 'So are twenty five free tools for editing, 3D and sound.', .25),
 ('end', 'Pick one style, and show us your test picture.', 1.5)]
p = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M'); t = .1; out = [np.zeros(int(t * SR))]; shots = []
for i, text, gap in LINES:
    a = np.concatenate([r.audio.numpy() for r in p(text, voice='am_michael', speed=1.17)]); k = np.where(np.abs(a) > .01)[0]; a = a[max(0, k[0] - 300):k[-1] + 1200]; d = len(a) / SR
    shots.append(dict(id=i, text=text, vs=round(t, 3), ve=round(t + d, 3))); out += [a, np.zeros(int(gap * SR))]; t += d + int(gap * SR) / SR
for n, s in enumerate(shots): s['s'] = 0 if n == 0 else round((s['vs'] - .05) * 24) / 24
for a, b in zip(shots, shots[1:]): a['e'] = b['s']
dur = np.ceil(t * 24) / 24; shots[-1]['e'] = dur; v = np.concatenate(out); sf.write('build/voice.wav', np.pad(v, (0, max(0, int(dur * SR) - len(v)))), SR); json.dump(dict(duration=dur, shots=shots), open('timing.json', 'w'), indent=0)
print(dur, [(s['id'], round(s['s'], 2)) for s in shots])
