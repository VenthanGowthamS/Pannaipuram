#!/usr/bin/env bash
# Usage: ./build.sh [scene numbers]   (no numbers = all 12 scenes)
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out sf
[ -d node_modules/three ] || npm install --no-audit --no-fund
F=https://raw.githubusercontent.com/google/fonts/main/ofl
[ -f BalooThambi2.ttf ] || curl -fsSL -o BalooThambi2.ttf "$F/baloothambi2/BalooThambi2%5Bwght%5D.ttf"
[ -f NotoSansTamil.ttf ] || curl -fsSL -o NotoSansTamil.ttf "$F/notosanstamil/NotoSansTamil%5Bwdth,wght%5D.ttf"
[ -f Roboto.ttf ] || curl -fsSL -o Roboto.ttf "$F/roboto/Roboto%5Bwdth,wght%5D.ttf"
[ -f sf/gu.sf2 ] || curl -fsSL -o sf/gu.sf2 https://huggingface.co/datasets/projectlosangeles/soundfonts4u/resolve/main/GeneralUser_GS_v1_471.sf2
[ -f out/music.wav ] || python3 music.py
python3 -m http.server 8123 --bind 127.0.0.1 >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV' EXIT
sleep 1
if [ $# -gt 0 ]; then python3 render.py "$(IFS=,; echo "$*")"; else python3 render.py; fi
for i in $(seq 0 11); do echo "file s$i.mp4"; done > out/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -c copy out/video.mp4
ffmpeg -v error -y -i out/video.mp4 -an -c:v libx264 -preset medium -b:v 1660k -pass 1 -passlogfile out/pass -f null -
ffmpeg -v error -y -i out/video.mp4 -i out/music.wav -map 0:v -map 1:a -c:v libx264 -preset medium -b:v 1660k -maxrate 3500k -bufsize 7000k \
  -pass 2 -passlogfile out/pass -pix_fmt yuv420p -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 128k -movflags +faststart ../pannaipuram-3d-promo.mp4
echo "Done: ../pannaipuram-3d-promo.mp4"
