# Speaks the script with Kokoro and writes build/voice.wav + timing.json (the one clock for picture, captions and sound).
import json, numpy as np, soundfile as sf
from kokoro import KPipeline
LINES = [
 ("ashtray", "Smoking on planes has been banned for decades. So why do brand new jets still have ashtrays?", 0.12),
 ("sneak",   "Because someone always breaks the rule.", 0.12),
 ("smoke",   "He sneaks a cigarette in the bathroom, hears a knock, and panics.", 0.12),
 ("bin",     "And the closest hiding spot is a bin full of paper towels.", 0.3),
 ("fire",    "In 1973, a fire that started in a plane bathroom killed 123 people. A cigarette in the bin was a possible cause.", 0.35),
 ("law",     "So US law still requires an ashtray by the bathroom door.", 0.25),
 ("end",     "It's not permission. It's plan B.", 1.1),
]
p = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M'); SR = 24000
t = 0.12; out = [np.zeros(int(t * SR))]; words = []; shots = []
for name, text, gap in LINES:
    start = t
    for r in p(text, voice='am_michael', speed=1.3):
        a = r.audio.numpy()
        for k in r.tokens:
            if k.start_ts is None: continue
            if words and not k.text[0].isalnum(): words[-1]['w'] += k.text; continue
            words.append(dict(w=k.text, s=round(t + k.start_ts, 3), e=round(t + k.end_ts, 3), shot=name))
        out.append(a); t += len(a) / SR
    shots.append(dict(name=name, start=round(start if shots else 0, 3)))
    out.append(np.zeros(int(gap * SR))); t += gap
for a, b in zip(shots, shots[1:] + [dict(start=round(t, 3))]): a['end'] = b['start']
sf.write('build/voice.wav', np.concatenate(out), SR)
json.dump(dict(fps=24, duration=round(t, 3), shots=shots, words=words), open('timing.json', 'w'), indent=1)
print(round(t, 2), *[(s['name'], s['start'], s['end']) for s in shots], sep='\n'); print(' '.join(f"{w['w']}@{w['s']}" for w in words))
