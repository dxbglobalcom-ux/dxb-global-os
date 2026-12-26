set -eu
S="$HOME/Desktop/DXB Global - Autonomous YouTube Revenue Engine/raw/consolidation-1212/retired-secondary"; V="$S/raw/runtime/voicestudio"; B="$V/desktop-data/backend/engines/audio-cpp/0.9.7/linux-x64";
M=$(echo "$V"/desktop-cache/models--audio-cpp*/snapshots/*/Breeze*/breeze-tts-2-q8_0.gguf)
text="As we head home for the night, we always say the same thing. Tomorrow, we'll pick up where we left off. But have you ever wondered how far an idea can go once that door closes? At D X B Global, our A I teams work through the night. D X B Global. Technology Holding."
"$B/audiocpp_cli" --family breeze_tts --task clon --model "$M" --backend vulkan --threads 8 --seed "${1:-42}" --voice-ref breeze/ref.wav --reference-text "At first light, the valley appears almost motionless. Yet beneath its quiet surface, an extraordinary world is already awake." --text "${2:-$text}" --out "breeze/${3:-take}.wav"
