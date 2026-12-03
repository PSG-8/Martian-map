# narration placed at its start times + a soft original pad/arpeggio bed (C–Am–F–G), ducked under the voice
import json, sys, numpy as np, soundfile as sf
d = sys.argv[1]; tm = json.load(open(f'{d}/timing.json')); dur = json.load(open(f'{d}/durations.json'))
SR = 48000; total = tm['total']; N = int(total * SR) + SR
voice = np.zeros(N)
for i, st in enumerate(tm['starts']):
    a, sr = sf.read(f'{d}/l{i:02d}.wav')
    if a.ndim > 1: a = a.mean(1)
    a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a)
    s = int(st * SR); voice[s:s + len(a)] += a[:N - s]
t = np.arange(N) / SR
def note(f, start, length, amp, kind='pad'):
    s, e = int(start * SR), min(N, int((start + length) * SR)); tt = t[s:e] - start
    env = np.minimum(1, tt / (0.6 if kind == 'pad' else 0.01)) * np.exp(-tt / (length * 0.9 if kind == 'pad' else 0.9))
    w = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 2 * f * tt) + 0.15 * np.sin(2 * np.pi * 3 * f * tt)) if kind == 'pad' else np.sin(2 * np.pi * f * tt) * (1 + 0.3 * np.sin(2 * np.pi * 4 * f * tt))
    music[s:e] += amp * env * w
music = np.zeros(N)
chords = [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]]
bar = 60 / 84 * 4; k = 0; x = 0.0
while x < total + 1:
    c = chords[k % 4]
    for f in c: note(f / 2, x, bar * 1.05, 0.05)
    for j in range(8): note(c[j % 3] * (2 if j % 4 < 2 else 4) / 2, x + j * bar / 8, bar / 4, 0.022, 'arp')
    x += bar; k += 1
# fade in/out, duck under voice
fade = np.ones(N); fi = int(1.5 * SR); fo = int(3 * SR); fade[:fi] = np.linspace(0, 1, fi); end = int(total * SR); fade[end - fo:end] = np.linspace(1, 0, fo); fade[end:] = 0
env = np.convolve(np.abs(voice), np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same'); duck = 1 - 0.55 * np.clip(env / (env.max() * 0.25 + 1e-9), 0, 1)
mix = voice * 0.95 + music * fade * duck
mix /= max(1e-9, np.abs(mix).max()) / 0.9
sf.write(f'{d}/mix.wav', np.stack([mix, mix], 1)[:end + SR // 2], SR)
print('ok', round(total, 2))
