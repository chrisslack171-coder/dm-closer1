// Sound made with Tone.js, rendered offline from the same times as the picture. Returns a base64 WAV.
import * as Tone from 'tone';
import { T, KEYS, DUR } from './timeline.js';
export async function renderSound() {
  const buf = await Tone.Offline(() => {
    const out = new Tone.Limiter(-3).toDestination(), room = new Tone.Freeverb({ roomSize: 0.6, dampening: 3500, wet: 0.22 }).connect(out);
    const key = new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.001, decay: 0.025, sustain: 0 }, volume: -13 }).connect(new Tone.Filter(2600, 'bandpass').connect(out));
    KEYS.forEach(k => key.triggerAttackRelease(0.02, k.t, 0.6 + 0.4 * Math.abs(Math.sin(k.i * 7))));
    const pop = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: 0.003, decay: 0.16, sustain: 0, release: 0.1 }, volume: -9 }).connect(room);
    const say = (n, t, v = 0.8) => pop.triggerAttackRelease(n, 0.12, t, v);
    say('D4', 0.03); say('A3', 0.1, 0.5); say('A3', 2.5, 0.35); say('F3', 3.78, 0.35);
    const swish = (t, d, lo, hi, v) => { const f = new Tone.Filter(lo, 'bandpass').connect(room), n = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: d * 0.6, decay: d * 0.5, sustain: 0 }, volume: v }).connect(f); f.frequency.setValueAtTime(lo, t); f.frequency.exponentialRampToValueAtTime(hi, t + d); n.triggerAttackRelease(d, t); };
    swish(T.launch, 0.5, 300, 2600, -19); swish(T.pick, 0.36, 400, 3200, -21); swish(T.send, 0.45, 2400, 500, -21); swish(T.collapse, 0.45, 500, 3000, -19);
    const low = new Tone.MembraneSynth({ pitchDecay: 0.04, octaves: 4, envelope: { attack: 0.002, decay: 0.5, sustain: 0 }, volume: -7 }).connect(out);
    [T.read, T.split + 0.42, T.pick + 0.34, T.name + 0.55].forEach(t => low.triggerAttackRelease('D1', 0.3, t));
    [['D4', 0.36], ['F4', 0.46], ['A4', 0.52]].forEach(([n, d]) => say(n, T.split + d)); say('D5', T.pick + 0.34); say('A4', T.send + 0.45, 0.6);
    [0, 0.17, 0.34].forEach(d => say('G4', T.dots + 0.1 + d, 0.3)); say('F4', T.reply, 0.9); say('D4', T.reply + 0.08, 0.6);
    const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'sine' }, envelope: { attack: 0.7, decay: 0.3, sustain: 0.8, release: 1.3 }, volume: -19 }).connect(room);
    [[['D3', 'A3'], 0, 4.2], [['D3', 'F3', 'A3', 'E4'], T.read, 2.2], [['Bb2', 'F3', 'A3', 'D4'], T.split, 2.6], [['G2', 'D3', 'Bb3', 'F4'], T.send, 2.9], [['D3', 'A3', 'F#4', 'E4'], T.name, 1.7]].forEach(([n, t, d]) => pad.triggerAttackRelease(n, d, t));
    const pulse = new Tone.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: 0.004, decay: 0.12, sustain: 0 }, volume: -20 }).connect(room);
    const seq = ['D4', 'A4', 'F4', 'A4']; for (let i = 0, t = T.read; t < T.collapse; i++, t += 0.25) pulse.triggerAttackRelease(seq[i % 4], 0.08, t);
  }, DUR, 2, 48000);
  const n = buf.length, L = buf.getChannelData(0), R = buf.getChannelData(1), d = new DataView(new ArrayBuffer(44 + n * 4)), w = (o, s) => [...s].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, 48000, true); d.setUint32(28, 192000, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) [L, R].forEach((c, j) => d.setInt16(44 + i * 4 + j * 2, Math.max(-1, Math.min(1, c[i])) * 32767, true));
  const u = new Uint8Array(d.buffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s);
}
