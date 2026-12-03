import json, sys, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
K = '/tmp/claude-0/-home-user-Martian-map/cdb8f5a6-8e4b-573f-89dc-8a039a56103c/scratchpad/kokoro/'
script = json.load(open(sys.argv[1])); out = sys.argv[2]
k = Kokoro(K + 'kokoro-v1.0.onnx', K + 'voices-v1.0.bin')
meta = []
for i, l in enumerate(script['lines']):
    txt = l['en'].replace('labathome-oman dot vercel dot app', 'lab at home, oh-mahn, dot vercel dot app').replace('Oman', 'Oh-mahn')
    a, sr = k.create(txt, voice=script.get('voice', 'af_heart'), speed=0.95, lang='en-us')
    sf.write(f'{out}/l{i:02d}.wav', a, sr); meta.append({'i': i, 'dur': len(a) / sr, 'sr': sr})
    print(i, round(len(a) / sr, 2))
json.dump(meta, open(f'{out}/durations.json', 'w'))
