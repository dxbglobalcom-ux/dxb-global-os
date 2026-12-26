set -eu
cd /home/dxb/Videos/dxb-motion/astra-gece
B=$HOME/.local/share/dxb/voice-bench-20261224
if curl -sf 127.0.0.1:18856/health >/dev/null; then exit 1; fi
"$B/round2/src/audio.cpp/build/cuda/bin/audiocpp_server" --no-ui --host 127.0.0.1 --port 18856 --backend cuda --threads 10 --task tts --family fish_drama3 --model "$B/weights/round2/drama-3-gguf/drama-3-backbone-8bit-experts-Q3_K_S.gguf" --session-option moe_cpu_expert_layers=34 --session-option moe_cpu_expert_mmap=true --session-option fish_drama3.context_length=2048 --session-option fish_drama3.codec_window_frames=32 --session-option fish_drama3.codec_encoder_chunk_samples=65536 >voice/engine.log 2>&1 &
mine=$!
trap 'kill -KILL "$mine" 2>/dev/null || true' EXIT
for i in {1..120}; do kill -0 "$mine"; if curl -sf 127.0.0.1:18856/health >/dev/null; then break; fi; sleep 1; done
python3 -Bu narrate.py "$@"
kill -KILL "$mine"; wait "$mine" || true
trap - EXIT
echo TAKES-DONE
a=(); for item in "$@"; do a+=("voice/$item.wav"); done
"$B"/venv/asr/bin/python -Bu ../dxb-gece-uc-20s/voice/words.py voice "${a[@]}"
