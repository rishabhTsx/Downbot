# Downbot film

The 28-second animation uses scripted demo messages and a fictional profile. The Windows 11 taskbar and Chrome tab actions are animated in code. The wallpaper, File Explorer, Chrome, VS Code, Edge and Notion icons are local Windows and app assets, kept in their original colors. The website uses Downbot's Inter and Plus Jakarta Sans fonts.

## Rebuild on Windows

Run these commands in the film folder with Node.js, Python 3 and NumPy installed. The renderer also uses Segoe UI and Arial from Windows.

```sh
npm ci
node render.mjs video
python mix.py
node export.mjs
```

The export creates `Downbot.ready.mp4` in this folder for review before replacing `../Downbot.mp4`. To check individual frames, run `node render.mjs still 2.22 3.24 5.43`. To review multiple frames in one contact sheet, use `node render.mjs sheet 1 2.3 4 5.5 8 11 15 19 22.6 24.5 26.8 27.8`.

The original music, click samples, window sweep and launch sound came from Sound. The stereo mix in `mix.py` sets individual cue timings, pitch, panning, gain, fades and music ducking. Keep the original audio and private continuation files in `assets` for local use.
