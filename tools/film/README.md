# Film: "One sample, many hands" (عيّنة واحدة، وأيادٍ كثيرة)

Short first-person film: each person in the journey speaks one line (father, nurse, courier, logistics partner, lab scientist, doctor, employer HR, sponsor, grandfather). For the owner's review only, not in the app.

- `script.json`: the scenes, lines in Arabic and English, who speaks.
- `film.html`: the compositor. `?lang=ar` = Arabic voice + English subtitles, `?lang=en` = English voice + Arabic subtitles. Camera moves, letterbox, light leaks, grain, cross-dissolves, name chips.
- `tts_en.py` (Kokoro, local), `tts_ar.py` / `tts_ar2.py` (Chatterbox, local) make the voices; `pick_ar.py` keeps the clearest Arabic take using Whisper.
- `rend.js` renders frames (serve the folder on port 5077 first), `mix.py` writes the original music and mixes it under the voice.
- Art (`img/`, `f/`, `fonts/`) is not in this folder because of its size. Encode: `ffmpeg -framerate 24 -i out/f%05d.jpg -i out/mix.wav -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac -af loudnorm=I=-16:TP=-1.5 -shortest film.mp4`.
