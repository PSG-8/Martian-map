import json, torch, torchaudio as ta, time
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
D = './'
m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
S = json.load(open(D + 'film4/script.json'))['scenes']
MALE_REF = D + 'hadith/piper.wav'
meta = {}
for s in S:
    t0 = time.time(); torch.manual_seed(23)
    kw = dict(language_id='ar', exaggeration=0.4, cfg_weight=0.5, temperature=0.65)
    if s['g'] == 'm': kw['audio_prompt_path'] = MALE_REF
    w = m.generate(s['ar'].replace('آي لاب@هوم', 'آي لاب آت هوم'), **kw)
    ta.save(D + f"film4/vo_ar/{s['id']}.wav", w, m.sr); meta[s['id']] = round(w.shape[-1] / m.sr, 2)
    print(s['id'], meta[s['id']], 's in', round(time.time() - t0), 's', flush=True)
json.dump(meta, open(D + 'film4/vo_ar/dur.json', 'w'))
