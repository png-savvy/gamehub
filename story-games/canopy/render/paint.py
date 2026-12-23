#!/usr/bin/env python3
"""Paint a Blender layout render into a finished picture in the style of the concept art, locally and for free.

  ~/claude/image_generator/.venv/bin/python render/paint.py render/out/airstrip_wide.png out.webp \
      --style public/art/c1_open_01.webp --prompt "..." [--strength 0.7] [--steps 8] [--seed 1]

Blender fixes the layout (where the plane, hangar and river are); the image model supplies the painting:
  1. a depth map of the render (Depth Anything V2) holds every object in place through a depth ControlNet;
  2. img2img starts from the render itself, so colours and light carry over;
  3. an IP-Adapter, applied only to the style layers, copies the look of a finished concept-art picture;
  4. 4x-UltraSharp upscales to 2560x1440 for projectors.
Runs on the CPU (RealVisXL V5 Lightning, a few steps): a few minutes a picture, no credits.
"""
import argparse
import time
from pathlib import Path

import torch
from PIL import Image

STYLE_WORDS = ('cinematic film still, highly detailed digital matte painting, painterly concept art, rich natural colour, '
               'soft atmospheric perspective, volumetric light, sharp focus, 8k')
NEGATIVE = 'cartoon, 3d render, cgi, plastic, toy, low poly, blurry, lowres, text, watermark, signature, deformed, people'


def depth_map(img):
    from transformers import pipeline
    est = pipeline('depth-estimation', model='depth-anything/Depth-Anything-V2-Small-hf', device='cpu')
    return est(img)['depth'].convert('RGB').resize(img.size, Image.BICUBIC)


def upscale(img, w, h):
    import numpy as np
    import spandrel
    from huggingface_hub import hf_hub_download
    model = spandrel.ModelLoader().load_from_file(hf_hub_download('lokCX/4x-Ultrasharp', '4x-UltraSharp.pth')).eval()
    x = torch.from_numpy(np.asarray(img.convert('RGB'))).permute(2, 0, 1).float().div(255).unsqueeze(0)
    tile, pad = 256, 16
    _, _, H, W = x.shape
    out = torch.zeros(1, 3, H * 4, W * 4)
    with torch.inference_mode():
        for y0 in range(0, H, tile):
            for x0 in range(0, W, tile):
                ys, xs = max(0, y0 - pad), max(0, x0 - pad)
                ye, xe = min(H, y0 + tile + pad), min(W, x0 + tile + pad)
                o = model(x[:, :, ys:ye, xs:xe])
                oy, ox = (y0 - ys) * 4, (x0 - xs) * 4
                th, tw = min(tile, H - y0) * 4, min(tile, W - x0) * 4
                out[:, :, y0 * 4:y0 * 4 + th, x0 * 4:x0 * 4 + tw] = o[:, :, oy:oy + th, ox:ox + tw]
    arr = out.clamp(0, 1).mul(255).byte().squeeze(0).permute(1, 2, 0).numpy()
    return Image.fromarray(arr).resize((w, h), Image.LANCZOS)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('render')
    ap.add_argument('out')
    ap.add_argument('--style', required=True, help='a finished concept-art picture to copy the look from')
    ap.add_argument('--prompt', required=True)
    ap.add_argument('--strength', type=float, default=0.7, help='how much to repaint the render (0..1)')
    ap.add_argument('--control', type=float, default=0.6, help='how strictly to keep the layout')
    ap.add_argument('--style-scale', type=float, default=0.8)
    ap.add_argument('--steps', type=int, default=8)
    ap.add_argument('--cfg', type=float, default=2.0)
    ap.add_argument('--seed', type=int, default=1)
    ap.add_argument('--size', default='1344x768')
    ap.add_argument('--final', default='2560x1440')
    a = ap.parse_args()
    torch.set_num_threads(max(1, torch.get_num_threads()))
    t0 = time.time()
    w, h = map(int, a.size.split('x'))
    src = Image.open(a.render).convert('RGB').resize((w, h), Image.LANCZOS)
    depth = depth_map(src)
    depth.save(Path(a.out).with_suffix('.depth.png'))

    from diffusers import ControlNetModel, DPMSolverMultistepScheduler, StableDiffusionXLControlNetImg2ImgPipeline
    cn = ControlNetModel.from_pretrained('diffusers/controlnet-depth-sdxl-1.0-small', variant='fp16', torch_dtype=torch.float32)
    pipe = StableDiffusionXLControlNetImg2ImgPipeline.from_pretrained('SG161222/RealVisXL_V5.0_Lightning', controlnet=cn,
                                                                     torch_dtype=torch.float32)
    pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, use_karras_sigmas=True, algorithm_type='sde-dpmsolver++')
    pipe.load_ip_adapter('h94/IP-Adapter', subfolder='sdxl_models', weight_name='ip-adapter_sdxl_vit-h.safetensors',
                         image_encoder_folder='models/image_encoder')
    # InstantStyle: feed the reference only into the style block, so it lends its look but not its layout or objects.
    pipe.set_ip_adapter_scale({'up': {'block_0': [0.0, a.style_scale, 0.0]}})
    style = Image.open(a.style).convert('RGB')
    print(f'loaded in {time.time() - t0:.0f}s', flush=True)
    img = pipe(prompt=f'{a.prompt}, {STYLE_WORDS}', negative_prompt=NEGATIVE, image=src, control_image=depth,
               ip_adapter_image=style, strength=a.strength, controlnet_conditioning_scale=a.control,
               num_inference_steps=a.steps, guidance_scale=a.cfg, width=w, height=h,
               generator=torch.Generator().manual_seed(a.seed)).images[0]
    img.save(Path(a.out).with_suffix('.base.png'))
    print(f'painted in {time.time() - t0:.0f}s', flush=True)
    fw, fh = map(int, a.final.split('x'))
    final = upscale(img, fw, fh) if (fw, fh) != (w, h) else img
    final.save(a.out, quality=90)
    print(f'done in {time.time() - t0:.0f}s -> {a.out}', flush=True)


if __name__ == '__main__':
    main()
