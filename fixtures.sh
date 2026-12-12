#!/bin/sh
set -eu
mkdir -p /tmp/iz-fixtures
cd /tmp/iz-fixtures
ffmpeg -v error -y -f lavfi -i 'testsrc2=s=320x180:r=12:d=25' -f lavfi -i 'sine=frequency=180:duration=25:sample_rate=48000' -af "volume=3:enable='between(t,10,15)'" -c:a aac -c:v libx264 -pix_fmt yuv420p sample.mp4
ffmpeg -v error -y -i sample.mp4 -c:v libvpx -deadline realtime -c:a libopus sample.webm
ffmpeg -v error -y -i sample.mp4 -c:v copy -an mute.mp4
ffmpeg -v error -y -i sample.mp4 -t 9 short.wav
ffmpeg -v error -y -f lavfi -i 'anullsrc=d=16' silence.wav
printf 'incorrect' > bad.mp4
ffmpeg -v error -y -f lavfi -i 'sine=frequency=160:sample_rate=8000:duration=260' long.wav
