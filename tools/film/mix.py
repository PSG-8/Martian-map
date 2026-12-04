# python3 mix.py <lang> <outdir with scenes.json>  -> <outdir>/mix.wav
# original score: warm string pad (Dm - Bb - F - C, then lift to Gm - C - F at the end), soft plucks, reverb; voice ducking
import json, sys, numpy as np, soundfile as sf
L, out = sys.argv[1], sys.argv[2]
D = './'
sc = json.load(open(out + '/scenes.json')); total = sc['total']; SR = 48000; N = int((total + 1) * SR)
rng = np.random.default_rng(7)
voice = np.zeros(N)
for s in sc['scenes']:
    a, sr = sf.read(f"{D}vo_{L}/{s['id']}.wav")
    if a.ndim > 1: a = a.mean(1)
    a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a)
    a = a / (np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)) + 1e-9) * 0.14  # level-match lines
    st = int(s['vs'] * SR); voice[st:st + len(a)] += a[:N - st]
t = np.arange(N) / SR
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); z = 0.0
    # vectorised one-pole via lfilter-like recursion in chunks
    from scipy.signal import lfilter
    return lfilter([1 - a], [1, -a], x)
musL = np.zeros(N); musR = np.zeros(N)
def pad(f, st, ln, amp):
    s, e = int(st * SR), min(N, int((st + ln) * SR)); tt = t[s:e] - st
    env = np.minimum(1, tt / 1.6) * np.minimum(1, (ln - tt) / 1.8).clip(0)
    for det, pan in ((-0.11, 0.8), (0.0, 0.5), (0.13, 0.2)):
        ph = 2 * np.pi * f * (1 + det / 100) * tt + rng.uniform(0, 6)
        w = sum(np.sin(k * ph) / k for k in range(1, 7))  # soft saw
        w = lp(w, 1100)
        musL[s:e] += amp * env * w * (1 - pan); musR[s:e] += amp * env * w * pan
def pluck(f, st, amp, pan):
    s = int(st * SR); e = min(N, s + int(2.5 * SR)); tt = t[s:e] - st
    w = (np.sin(2 * np.pi * f * tt) + .4 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 6)) * np.exp(-tt * 2.2) * np.minimum(1, tt / .004)
    musL[s:e] += amp * w * (1 - pan); musR[s:e] += amp * w * pan
n = lambda m: 440 * 2 ** ((m - 69) / 12)
prog = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64]]
lift = [[43, 55, 58, 62], [48, 55, 60, 64], [41, 53, 57, 60]]
bar = 60 / 66 * 4; x = 0.0; k = 0; endA = sc['scenes'][-1]['vs'] - 3
while x < total:
    c = prog[k % 4] if x < endA else lift[min(2, int((x - endA) // bar))]
    for m in c: pad(n(m), x, bar * 1.12, 0.018 if m > 52 else 0.03)
    if x > 4:
        for j, m in enumerate([c[1] + 12, c[2] + 12, c[3] + 12, c[2] + 12]):
            pluck(n(m), x + j * bar / 4 + .02, 0.03 if x < endA else 0.04, 0.3 + 0.4 * (j % 2))
    x += bar; k += 1
# reverb: exponential noise IR
ir = rng.normal(size=int(2.8 * SR)) * np.exp(-np.arange(int(2.8 * SR)) / SR * 2.4); ir /= np.abs(ir).sum() / 6
from scipy.signal import fftconvolve
wetL = fftconvolve(musL, ir)[:N]; wetR = fftconvolve(musR, ir[::-1].copy() if False else np.roll(ir, 211))[:N]
mL = musL * .6 + wetL * .5; mR = musR * .6 + wetR * .5
fade = np.ones(N); fi = int(2.0 * SR); fo = int(3.2 * SR); E = int(total * SR)
fade[:fi] = np.linspace(0, 1, fi) ** 2; fade[E - fo:E] = np.linspace(1, 0, fo) ** 1.5; fade[E:] = 0
env = fftconvolve(np.abs(voice), np.ones(int(.3 * SR)) / int(.3 * SR), 'same'); duck = 1 - 0.6 * np.clip(env / .04, 0, 1)
vr = fftconvolve(voice, ir[: int(1.2 * SR)] * .25)[:N]  # a touch of room on the voice
L_ = (voice + vr * .3) + mL * fade * duck * 1.8; R_ = (voice + vr * .3) + mR * fade * duck * 1.8
mx = np.stack([L_, R_], 1)[:E + SR // 2]; mx /= np.abs(mx).max() / 0.89
sf.write(out + '/mix.wav', mx, SR); print('mix ok', round(total, 2))
