#!/usr/bin/env bash
# studio-voice.sh voicebox|voicestudio : give a running studio the bench's reference voice, once; its id goes to voices/STUDIO.id
set -euo pipefail
voices=$HOME/.local/share/dxb/voice-bench-20261224/voices
base=http://127.0.0.1:8791
said="Merhaba, hoş geldiniz. Bugün size nasıl yardımcı olabilirim? İsterseniz önce kısa bir özet geçeyim, sonra sorularınıza bakalım."
id_of() { python3 -c 'import json,sys; print(json.load(sys.stdin)["id"], end="")'; }
case $1 in
  voicebox)
    curl -sf "$base/profiles" -H 'Content-Type: application/json' \
      -d '{"name":"bench","language":"tr","voice_type":"cloned"}' | id_of > "$voices/voicebox.id"
    curl -sf "$base/profiles/$(cat "$voices/voicebox.id")/samples" \
      -F "file=@$voices/trendyol.wav" -F "reference_text=$said" ;;
  voicestudio)
    curl -sf "$base/profiles" -F name=bench -F language=tr -F "ref_text=$said" \
      -F "ref_audio=@$voices/trendyol.wav" | id_of > "$voices/voicestudio.id" ;;
esac
echo; cat "$voices/$1.id"
