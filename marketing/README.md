# Marketing assets

Scripts and the install QR are tracked. The **generated binaries are not** (they are
git-ignored): the promo videos (`*.mp4`), music (`*.m4a`), `frames/` screenshots and
`../pamphlet.pdf`. Keep those in Google Drive → `Pannaipuram/Marketing`.

| File | What it does |
|---|---|
| `pannaipuram-install-qr.png` | QR for `https://app.pannaipuram.com/?install=1` |
| `capture3.js`, `capture4.js`, `frames.js`, `mask.js` | Capture app screens into `frames/` |
| `music2.py`, `music3.py` | Generate the two music tracks |
| `render2.sh` | Assemble frames + music into the promo videos (needs `ffmpeg`) |

To rebuild the videos: run the capture scripts, then `./render2.sh`.

## 3D promo (December 2026)

`pannaipuram-3d-promo.mp4` (66 s, 1080x1920, Tamil, music only) is the final video. It is the one MP4 kept in git.
Everything that makes it is in [`promo-3d/`](promo-3d/README.md).
