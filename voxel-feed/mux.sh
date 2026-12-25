#!/bin/sh
# frames + sound -> claude-vs-grok.mp4
cd "$(dirname "$0")" && node audio.mjs && ffmpeg -y -loglevel error -framerate 60 -i frames/%05d.jpg -i frames/sound.wav -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset medium -crf 18 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af "volume=2dB,loudnorm=I=-15:TP=-3,aresample=48000,alimiter=limit=0.6:level=disabled" -c:a aac -b:a 192k -t 18 -movflags +faststart claude-vs-grok.mp4
