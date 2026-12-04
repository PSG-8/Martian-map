import json, sys, soundfile as sf
from kokoro_onnx import Kokoro
D = './'
k = Kokoro(D + 'kokoro/kokoro-v1.0.onnx', D + 'kokoro/voices-v1.0.bin')
print('voices', [v for v in k.get_voices()][:60])
S = json.load(open(D + 'film4/script.json'))['scenes']
VOICE = {'open': 'af_heart', 'pov': 'am_michael', 'nurse': 'af_bella', 'courier': 'am_adam', 'logistics': 'am_eric', 'lab': 'af_sarah',
         'doctor': 'af_nicole', 'employer': 'am_liam', 'sponsor': 'af_aoede', 'elder': 'am_onyx', 'end': 'af_heart'}
FIX = [('Noor', 'Noo-r'), ('Yousef', 'Yoo-sef'), ('Rahma', 'Rahh-ma'), ('Saeed', 'Sa-eed'), ('Hamad', 'Ha-mad'), ('Aisha', 'Eye-sha'),
       ('Ahmed', 'Ah-med'), ('Sharqiyah', 'Shar-kee-yah'), ('iLab at home', 'eye lab at home')]
meta = {}
for s in S:
    t = s['en']
    for a, b in FIX: t = t.replace(a, b)
    v = VOICE[s['id']]
    if v not in k.get_voices(): v = 'am_michael' if s['g'] == 'm' else 'af_heart'
    a, sr = k.create(t, voice=v, speed=0.93, lang='en-us')
    sf.write(D + f"film4/vo_en/{s['id']}.wav", a, sr); meta[s['id']] = round(len(a) / sr, 2); print(s['id'], v, meta[s['id']])
json.dump(meta, open(D + 'film4/vo_en/dur.json', 'w'))
