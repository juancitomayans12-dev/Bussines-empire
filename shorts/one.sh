#!/bin/bash
# Renderiza un short y lo une con su audio: bash one.sh 01
set -e; cd "$(dirname "$0")"; mkdir -p out
slug=$(node -p "require('./stories.js').find(s=>s.id==='$1').slug")
node render.js $1
ffmpeg -v error -y -i work/$1.mp4 -i work/$1.audio.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -ac 2 -c:a aac -b:a 160k -movflags +faststart out/$1-$slug.mp4
