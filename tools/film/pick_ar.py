# score Arabic candidates with whisper against the script line; copy the best into vo_ar/ and update dur.json
import json, glob, re, shutil, difflib, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
D = './'
S = {s['id']: s for s in json.load(open(D + 'script.json'))['scenes']}
S['end']['ar'] = S['end']['ar'].replace('آي لاب@هوم', 'آي لاب آت هوم')
m = WhisperModel('small', device='cpu', compute_type='int8')
def norm(t):
    t = re.sub(r'[ً-ْـ]', '', t); t = re.sub('[إأآا]', 'ا', t).replace('ة', 'ه').replace('ى', 'ي')
    return re.sub(r'[^ء-ي ]', ' ', t).split()
def score(f, ref):
    a, sr = sf.read(f); a = a.mean(1) if a.ndim > 1 else a
    dur = len(a) / sr; x = np.interp(np.arange(0, len(a), sr / 16000), np.arange(len(a)), a).astype(np.float32)
    txt = ' '.join(s.text for s in m.transcribe(x, language='ar', beam_size=5)[0])
    r = difflib.SequenceMatcher(None, norm(ref), norm(txt)).ratio()
    words = len(norm(ref)); too_long = dur > words * 0.75 + 2.5  # catches repeated / babbling takes
    return (r - (0.5 if too_long else 0)), dur, txt
dur = json.load(open(D + 'vo_ar/dur.json'))
for sid in sorted({f.split('/')[-1].rsplit('_', 1)[0] for f in glob.glob(D + 'cand/*.wav')}):
    cands = glob.glob(D + f'cand/{sid}_*.wav') + [D + f'vo_ar/{sid}.wav']
    res = sorted(((*score(f, S[sid]['ar']), f) for f in cands), reverse=True)
    for r in res: print(sid, round(r[0], 2), round(r[1], 2), r[3].split('/')[-1], '|', r[2])
    best = res[0]
    if best[3] != D + f'vo_ar/{sid}.wav': shutil.copy(best[3], D + f'vo_ar/{sid}.wav')
    dur[sid] = round(best[1], 2); print('=> picked', best[3].split('/')[-1], flush=True)
json.dump(dur, open(D + 'vo_ar/dur.json', 'w')); print(dur)
