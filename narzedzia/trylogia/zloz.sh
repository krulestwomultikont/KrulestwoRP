#!/bin/bash
# Składa film: bash zloz.sh <katalog roboczy> <plik wynikowy.mp4>. Łączy gotowe części obrazu i dodaje dźwięk.
cd "$1" || exit 1
I=$(ffmpeg -nostats -i calosc.wav -af ebur128 -f null - 2>&1 | grep -oE 'I: +-?[0-9.]+ LUFS' | tail -1 | grep -oE '\-?[0-9.]+' | head -1); G=$(python -c "print(round(-16-($I),2))")
ffmpeg -y -v error -f concat -safe 0 -i lista.txt -i calosc.wav -map 0:v -map 1:a -c:v copy -af "volume=${G}dB,alimiter=limit=0.87:level=false" -c:a aac -b:a 192k -ar 44100 -map_metadata -1 -movflags +faststart -shortest "$2"
