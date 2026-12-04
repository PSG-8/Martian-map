import json, torch, torchaudio as ta, sys
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
D = './'
m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
S = {s['id']: s for s in json.load(open(D + 'film4/script.json'))['scenes']}
# spoken forms: light diacritics on words the model slurs
SAY = {'open': 'عَيِّنَةُ دَمٍ واحدة، وأيادٍ كثيرة تحرسها، من بيتك، لين نتيجتك.',
       'nurse': 'أنا نور، ممرّضة مرخّصة. أتأكد من الرقم المدني، وأسحب العيّنة بلطف، في البيت.',
       'logistics': 'وإحْنا شركة النقل. نتابع كل مركبة، وكل صندوق، على الخريطة، لحظة بلحظة.',
       'doctor': 'أنا الدكتورةُ عائشة. إذا النتيجة تحتاج انتباه، أتواصل مع العائلة، في نفس اليوم.',
       'employer': 'وأنا مدير موارد بشرية. بدال ما يتوقف الشُّغُل، الفحوصات توصل لموقع عُمّالنا.',
       'sponsor': 'وإحنا الشركة الراعِيَة. نرعى فحوصات كبار السن في القُرى، لأن صحتهم أمانة.',
       'end': 'آي لاب آت هوم. مشروع طلابي من شمال الشرقية. صحتك، عند باب بيتك.'}
MALE = D + 'hadith/piper.wav'
for sid in sys.argv[1:]:
    s = S[sid]
    for seed in (5, 61, 101):
        torch.manual_seed(seed)
        kw = dict(language_id='ar', exaggeration=0.35, cfg_weight=0.5, temperature=0.6)
        if s['g'] == 'm': kw['audio_prompt_path'] = MALE
        w = m.generate(SAY.get(sid, s['ar']), **kw)
        ta.save(D + f'film4/cand/{sid}_{seed}.wav', w, m.sr); print(sid, seed, round(w.shape[-1] / m.sr, 2), flush=True)
