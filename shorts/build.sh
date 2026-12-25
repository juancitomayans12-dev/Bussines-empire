#!/bin/bash
# Genera todos los shorts en out/.  Requisitos: node, playwright, ffmpeg, python3 (numpy, edge-tts)
set -e; cd "$(dirname "$0")"
[ -d node_modules ] || npm i
python3 tts.py; python3 audio.py
seq -w 1 10 | xargs -P${JOBS:-4} -I{} bash one.sh {}
