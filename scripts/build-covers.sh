#!/bin/sh
# Encodes the HyperFrames renders in media/covers/*/renders into the web clips and posters the site serves.
# Usage: scripts/build-covers.sh rokufocus:2.5 panel-sdk:4.5 cmp:4.9 billing:6.0 live:1.2 media:3.7 adb:5.6   (name:poster-second, after rendering each media/covers/<name>)
set -e
cd "$(dirname "$0")/.."
mkdir -p public/video public/img

for entry in "$@"; do
  name=${entry%%:*}
  at=${entry##*:}
  src=media/covers/$name/renders/$name.mp4
  ffmpeg -v error -y -i "$src" -an -vf scale=1280:720 -c:v libx264 -preset slow -crf 27 \
    -pix_fmt yuv420p -movflags +faststart "public/video/cover-$name.mp4"
  ffmpeg -v error -y -ss "$at" -i "$src" -frames:v 1 -vf scale=960:540 -q:v 4 "public/img/cover-$name.jpg"
done
ls -l public/video public/img/cover-*.jpg
