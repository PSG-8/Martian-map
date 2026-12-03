# builds the timed 3D-scenes HTML from a script + narration durations (all line fields go into the timeline)
import json, sys
V = '/home/user/Martian-map/project-knowledge/videos/v2/'; S = '/tmp/claude-0/-home-user-Martian-map/cdb8f5a6-8e4b-573f-89dc-8a039a56103c/scratchpad/'
script = json.load(open(V + sys.argv[1])); d = sys.argv[2]; dur = json.load(open(d + '/durations.json')); out = sys.argv[3]
GAP, LEAD, TAIL = 0.8, 1.2, 3.0
t = LEAD; tl = []; starts = []
for l, x in zip(script['lines'], dur):
    e = dict(l); starts.append(round(t, 3)); e['start'] = round(t - (0.5 if tl else 0), 3); e['dur'] = x['dur']; tl.append(e); t += x['dur'] + GAP
for i, s in enumerate(tl): s['end'] = round(tl[i + 1]['start'] if i + 1 < len(tl) else t + TAIL, 3)
tl[0]['start'] = 0
icons = json.load(open(S + 'icons.json'))
noor = open('/home/user/Martian-map/project-knowledge/instagram/source/noor.svg.txt', encoding='utf-8').read().replace('`', '')
logo = open(S + 'logo.svg').read().replace('`', '').replace('class="mark holo-mark"', 'class="mark"')
html = open(V + 'scenes3d.html', encoding='utf-8').read().replace('__TIMELINE__', json.dumps(tl, ensure_ascii=False)).replace('__ICONS__', json.dumps(icons)) \
  .replace('`__NOOR__`', '`' + noor + '`').replace('`__LOGO__`', '`' + logo + '`').replace('__CLIPS__', 'file://' + S + 'vid/clips').replace('__SHOTS__', 'file://' + S + 'vid/shots')
open(S + 'vid/' + out, 'w', encoding='utf-8').write(html)
json.dump({'total': tl[-1]['end'], 'starts': starts}, open(d + '/timing.json', 'w'))
print('total', round(tl[-1]['end'], 2))
