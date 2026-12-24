# 3D promo video

Builds `../pannaipuram-3d-promo.mp4`: a 3D model of the village plus AI-generated photos of people, with real app screens.

| File | What it is |
|---|---|
| `world.js` | The 3D village: roads, canal, bus stop, temples, school, hospital, hills, bus, autos. Positions are read off Google Maps, in metres from the bus stop (x east, z south) |
| `film.html` | The film: 12 scenes, camera moves, Tamil captions, phone and cover frame |
| `ph_*.jpg`, `dp_*.png` | AI photos and their depth maps. Prompts are in `photo_prompts.json` |
| `bus.png`, `auto.png`, ... | App screens. Drivers and the news post are sample data |
| `bus_front.png`, `bus_side.png` | Textures for the 3D bus |
| `music.py` | Original music, written for this film |
| `capture_app.py` | Takes the app screens again |
| `preview.py`, `render.py`, `build.sh` | Check single frames, render scenes, build the video |
| `blender/shot.py` | A Blender test shot of the bus, for a more realistic look (not used in the film) |

## Rebuild

Needs Node, Python 3, ffmpeg and about 25 minutes.

    pip install playwright numpy scipy soundfile pyfluidsynth && playwright install chromium
    ./build.sh          # everything
    ./build.sh 0 5      # only scenes 0 and 5, then joins

Check frames before a full render (photo names, seconds, 1 = load the village), with `python3 -m http.server 8123` running:

    python3 preview.py thatha,bus 0,9,18 1

## Things to know

- WhatsApp uses the first frame as the preview, so scene 0 opens on a bright cover. Do not fade in from black.
- The buildings are our own designs, not copies of the real ones. The Karuppasamy Kovil is placed from local knowledge; Maps does not mark it at the bus stop.
- The hospital screen shows a real doctor's name and timing. Capture it again if that changes.
- `api/` holds live data with real phone numbers. It is git-ignored: never commit it.

## Making the next video

The full workflow (checks, YouTube, LinkedIn, WhatsApp, Blender) is in the skill `.claude/skills/pannaipuram-promo-video/SKILL.md`.
