# Character Swap Preprocessor Map Fro 0.99

This **125.7 MB** LoRA uses a color-marked guide to select which characters to replace. Use a tinted surface-normal map or a colored DWPose skeleton to mark the subjects. The character references supply the new appearance while the guide supplies pose and scene composition.

- [Download the LoRA](https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI/resolve/main/loras/minimax_h3_character_swap_v1.0_preprocessor_map_fro099.safetensors)
- [Video workflow](../workflows/minimax_h3_character_swap_preprocessor_map_workflow_v1.0.json)
- [Experimental H3 Image workflow](../workflows/minimax_h3_image_character_swap_preprocessor_map_workflow_v1.0.json)

## Video on MiniMax H3 Ref2VA

1. Place the LoRA in `ComfyUI/models/loras/` and open the video workflow. The supplied loader uses strength **1.0**.
2. Load your source clip and character references. Red, blue and green correspond to Picture 1, Picture 2 and Picture 3.
3. Segment and select each subject in BFS Video Segment Picker, then use **Apply fix**. Review the hybrid preview before sampling.
4. Match the Picker style and conditioning mode. Use **normal map inside mask** with **normal map guide**, or **openpose + face** with **DWPose guide**. The conditioning node writes the `character_swap:` prompt.

The supplied workflow uses Ref2VA, the video VAE, the H3 text encoder, the DMAD speed LoRA and eight sampling steps. The model links are in the workflow. Install **BFSNodes 1.120.0+**, VideoHelperSuite, ComfyUI ControlNet Aux and ComfyUI RMBG for the nodes in the graph. [BFSNodes](https://github.com/alisson-anjos/ComfyUI-BFSNodes)

## Experimental use on MiniMax H3 Image

This LoRA also works **partially** with the newly released H3 Image model. Its training used the H3 video base. Identity, pose, clothing or background preservation can vary on H3 Image.

Open the image workflow with **ComfyUI 0.45.0+**, **BFSNodes 1.120.0+**, the H3 Image diffusion model and image VAE. Use ComfyUI ControlNet Aux for DWPose and KJNodes for the comparison preview. Load your own guide and reference images. The marked guide is **Picture 1** and the red character reference is **Picture 2**. The image conditioning node generates the still-image prompt and native reference latents. [H3 Image model files](https://huggingface.co/Comfy-Org/MiniMax-H3-Image)

## Examples

> **Note:** these examples were rendered at **low resolution** to produce quick previews. They do not show the best quality the LoRA can reach. Fine detail, faces, hands and small objects get softer, and some artifacts come from the low resolution rather than from the LoRA. Render at a higher resolution for final results. Results also vary with the clip, the references, the marks and the generation settings.

Each video shows the marked **guide** on the left, the **result** on the right and the character references below them (Picture 1, Picture 2).

### Example 01: DWPose guide, two subjects
Red marks Picture 1 and blue marks Picture 2.

<video controls width="480" src="https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI/resolve/main/examples/character_swap_preprocessor_map_1.mp4"></video>

### Example 02: Normal map guide, two subjects
The same clip as Example 01 with the normal map guide.

<video controls width="480" src="https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI/resolve/main/examples/character_swap_preprocessor_map_2.mp4"></video>

### Example 03: Normal map guide, other references
The same clip with different character references.

<video controls width="480" src="https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI/resolve/main/examples/character_swap_preprocessor_map_3.mp4"></video>

### Example 04: Normal map guide, full body
One subject replaced by a non-human character.

<video controls width="480" src="https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI/resolve/main/examples/character_swap_preprocessor_map_4.mp4"></video>

### Example 05: DWPose guide, full body
The same clip as Example 04 with the DWPose guide.

<video controls width="480" src="https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI/resolve/main/examples/character_swap_preprocessor_map_5.mp4"></video>

### Example 06: Normal map guide, close-up
A head-and-shoulders shot.

<video controls width="480" src="https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI/resolve/main/examples/character_swap_preprocessor_map_6.mp4"></video>

### Example 07: Normal map guide, several shots
Shots without the marked subject stay as they are.

<video controls width="480" src="https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI/resolve/main/examples/character_swap_preprocessor_map_7.mp4"></video>

### Example 08: Normal map guide, one subject
A DJ replaced by a robot.

<video controls width="480" src="https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI/resolve/main/examples/character_swap_preprocessor_map_8.mp4"></video>

### Example 09: Normal map guide, two subjects
Two cyclists: red becomes Picture 1, blue becomes Picture 2.

<video controls width="480" src="https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI/resolve/main/examples/character_swap_preprocessor_map_9.mp4"></video>

The distributed weights use per-layer SVD with a **99% Frobenius energy** target. See the [MiniMax H3 license](../LICENSE_MINIMAX_H3.txt).
