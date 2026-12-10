# Setup guide: MiniMax H3 Cinematic vs Base

## What's inside
Two ComfyUI workflows, identical except for the checkpoint and one LoRA:

| | CINEMATIC | BASE |
|---|---|---|
| Diffusion model | `Cobijada_H3_Hybrid全量BF16.safetensors` (Cobijada H3 Hybrid by Winnougan) | `minimax_h3_ref2va_pruned_bf16.safetensors` (official) |
| Turbo LoRA | `minimax_h3_ref2v_turbo_8step_v1.0_768p_comfyui_bf16.safetensors` @ 0.75 | same @ 0.75 |
| Cinematic LoRA | `H3电影感V2.safetensors` @ 0.8 | off (bypassed) |
| Sampler | er_sde, 12 manual sigmas, sol-attn sparse attention | same |
| Shared | Qwen3-VL text encoder, fp16 video VAE, 1280x736, 15 s (362 frames), fixed seed | same |

## Run it on RunningHub (how the video was made)
1. Sign up with the invite link in the video description (free RH coins).
2. Workspace → import the workflow JSON. The models and custom nodes are already on RunningHub; pick them from the model list if a name differs.
3. Load the test images from `test_assets/`, paste the prompt from `test_prompts/`, keep the seed fixed.
4. Run on Lite/Plus. About 11 minutes per 15 s clip; you can run two tasks at once (base in one tab, cinematic in the other).

## Run it locally (16 GB GPU)
- The full bf16 checkpoints don't fit comfortably in 16 GB. Use the int8 versions (`minimax_h3_ref2va_pruned_int8_convrot`, Cobijada int8) and start ComfyUI with `--disable-mmap`.
- Expect about 25 minutes per 15 s 720p clip.
- Official MiniMax H3 ComfyUI files: https://huggingface.co/Comfy-Org/MiniMax-H3

## Re-running a test
- Each `test_prompts/*.txt` lists the images in slot order. Turn reference slots 1..N on (mode Always), leave the rest bypassed.
- Size: Output Size node at 0.9 MP gives 1280x736. Crop 8 px top and bottom for exact 1280x720.
- Test 6 (Neon Getaway) uses its first and last frame as the two references.

## Note
These are the graphs as run on RunningHub on 2026-11-06, rebuilt from the exported workflow. Check node names against your install; ComfyUI shows missing nodes in red.
