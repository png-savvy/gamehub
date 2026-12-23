#!/usr/bin/env python3
"""Paint every shot into public/art/<id>.webp, in the order players meet them.

  node tools/direction.js && node tools/shotlist.js > /tmp/shots.json
  python tools/art.py /tmp/shots.json                    # local SDXL Turbo on the CPU: free, quick, rough stand-ins
  python tools/art.py /tmp/shots.json --engine xl        # local RealVisXL in the concept art's style, 2560x1440: free, minutes a picture
  GEMINI_KEY_FILE=... python tools/art.py /tmp/shots.json --engine gemini   # Nano Banana with character references

xl mode copies the look of the finished (Gemini) concept art through an IP-Adapter on SDXL's style layers only
(InstantStyle), so it borrows the painting style without copying that picture's layout, then upscales 4x with UltraSharp.
Local modes need diffusers and torch (the ~/claude/image_generator venv has them) and the stabilityai/sdxl-turbo weights.
Gemini mode first paints one reference portrait per character (tools/refs/), then passes the references of everyone
in a shot along with its prompt, so faces and clothes stay the same from picture to picture. It needs a billed key.
A picture made by a better engine is never replaced by a worse one; --force repaints everything for the engine asked.
"""
import base64, hashlib, io, json, os, sys, time, urllib.request
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'art'
REFS = Path(__file__).resolve().parent / 'refs'
OUT.mkdir(parents=True, exist_ok=True)
RANK = {'local': 1, 'xl': 2, 'gemini': 3}


def save(img, path, size=(1600, 900)):
    img = img.convert('RGB')
    w, h = img.size
    target = size[0] / size[1]
    if abs(w / h - target) > 0.01:  # crop to 16:9 from the centre
        if w / h > target:
            nw = int(h * target)
            img = img.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
        else:
            nh = int(w / target)
            img = img.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    img = img.resize(size, Image.LANCZOS)
    if size[0] > w:
        img = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    img.save(path, 'WEBP', quality=84 if size[0] > 2000 else 86, method=5)


def local_painter():
    import torch
    from diffusers import AutoPipelineForText2Image
    torch.set_num_threads(os.cpu_count() or 8)
    pipe = AutoPipelineForText2Image.from_pretrained('stabilityai/sdxl-turbo', torch_dtype=torch.float16, variant='fp16').to(torch.float32)
    pipe.set_progress_bar_config(disable=True)

    def paint(shot):
        seed = int(hashlib.sha1(shot['id'].encode()).hexdigest()[:8], 16)
        img = pipe(shot['short'], num_inference_steps=4, guidance_scale=0.0, width=768, height=432,
                   generator=torch.Generator().manual_seed(seed)).images[0]
        return img
    return paint, (1280, 720)


def gemini_call(api_key, parts, aspect='16:9'):
    body = {'contents': [{'parts': parts}], 'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': aspect, 'imageSize': '2K'}}}
    last = None
    for model in ('gemini-3-pro-image-preview', 'gemini-3.1-flash-image-preview', 'gemini-2.5-flash-image'):
        req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
                                     data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': api_key})
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                data = json.loads(r.read())
            for p in data['candidates'][0]['content']['parts']:
                inline = p.get('inlineData') or p.get('inline_data')
                if inline:
                    return Image.open(io.BytesIO(base64.b64decode(inline['data'])))
            last = f'{model}: no image'
        except Exception as e:  # noqa: BLE001 - try the next model
            last = f'{model}: {e}'
    raise RuntimeError(last)


def xl_painter(made):
    import numpy as np
    import spandrel
    import torch
    from diffusers import DPMSolverMultistepScheduler, StableDiffusionXLPipeline
    from huggingface_hub import hf_hub_download
    torch.set_num_threads(os.cpu_count() or 8)
    pipe = StableDiffusionXLPipeline.from_pretrained('SG161222/RealVisXL_V5.0_Lightning', torch_dtype=torch.float32)
    pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, use_karras_sigmas=True, algorithm_type='sde-dpmsolver++')
    pipe.load_ip_adapter('h94/IP-Adapter', subfolder='sdxl_models', weight_name='ip-adapter_sdxl_vit-h.safetensors',
                         image_encoder_folder='models/image_encoder')
    pipe.set_ip_adapter_scale({'up': {'block_0': [0.0, float(os.environ.get('XL_STYLE', '0.9')), 0.0]}})
    pipe.set_progress_bar_config(disable=True)
    up = spandrel.ModelLoader().load_from_file(hf_hub_download('lokCX/4x-Ultrasharp', '4x-UltraSharp.pth')).eval()
    style_default = OUT / 'c1_open_01.webp'

    def style_for(shot):
        # A finished Gemini picture of the same scene if there is one, else the reference concept art.
        scene = shot['id'].rsplit('_', 1)[0]
        same = sorted(k for k, v in made.items() if v == 'gemini' and k.startswith(scene) and (OUT / f'{k}.webp').exists())
        return Image.open(OUT / f'{same[0]}.webp' if same else style_default).convert('RGB')

    def upscale(img):
        x = torch.from_numpy(np.asarray(img)).permute(2, 0, 1).float().div(255).unsqueeze(0)
        tile, pad = 256, 16
        _, _, H, W = x.shape
        out = torch.zeros(1, 3, H * 4, W * 4)
        with torch.inference_mode():
            for y0 in range(0, H, tile):
                for x0 in range(0, W, tile):
                    ys, xs, ye, xe = max(0, y0 - pad), max(0, x0 - pad), min(H, y0 + tile + pad), min(W, x0 + tile + pad)
                    o = up(x[:, :, ys:ye, xs:xe])
                    th, tw = min(tile, H - y0) * 4, min(tile, W - x0) * 4
                    out[:, :, y0 * 4:y0 * 4 + th, x0 * 4:x0 * 4 + tw] = o[:, :, (y0 - ys) * 4:(y0 - ys) * 4 + th, (x0 - xs) * 4:(x0 - xs) * 4 + tw]
        return Image.fromarray(out.clamp(0, 1).mul(255).byte().squeeze(0).permute(1, 2, 0).numpy())

    def paint(shot):
        seed = int(hashlib.sha1(shot['id'].encode()).hexdigest()[:8], 16)
        img = pipe(prompt=shot['short'] + ', highly detailed, sharp focus',
                   negative_prompt='photo, 3d render, cgi, plastic, blurry, lowres, text, watermark, signature, deformed hands, extra people, crowd',
                   ip_adapter_image=style_for(shot), num_inference_steps=int(os.environ.get('XL_STEPS', '7')), guidance_scale=2.0,
                   width=1344, height=768, generator=torch.Generator().manual_seed(seed)).images[0]
        return upscale(img)
    return paint, (2560, 1440)


def gemini_painter():
    api_key = Path(os.environ['GEMINI_KEY_FILE']).read_text().strip()
    # reference sheets from the bible (node tools/direction.js writes them): every character, the Gull, the cooler
    refs_file = ROOT / 'direction' / 'gemini' / 'references.jsonl'
    REFS.mkdir(exist_ok=True)
    for row in (json.loads(x) for x in refs_file.read_text().splitlines() if x.strip()):
        ref = REFS / f"{row['id']}.png"
        if not ref.exists():
            print('reference sheet', row['id'], flush=True)
            gemini_call(api_key, [{'text': row['prompt']}], '16:9').save(ref)

    def paint(shot):
        parts = []
        names = []
        for ref in shot.get('refs') or shot['cast']:
            f = REFS / f'{ref}.png'
            if f.exists():
                parts.append({'inlineData': {'mimeType': 'image/png', 'data': base64.b64encode(f.read_bytes()).decode()}})
                names.append(ref)
        lead = f"The attached images are reference sheets, in order: {', '.join(names)}. Draw every character and object exactly as on its sheet (face, hair, build, clothes, colours), changed only by the state described below.\n" if names else ''
        parts.append({'text': lead + shot['prompt']})
        return gemini_call(api_key, parts)
    return paint, (2560, 1440)


def main():
    shots = json.loads(Path(sys.argv[1]).read_text())
    engine = sys.argv[sys.argv.index('--engine') + 1] if '--engine' in sys.argv else 'local'
    force = '--force' in sys.argv
    only = set(sys.argv[sys.argv.index('--only') + 1].split(',')) if '--only' in sys.argv else None
    made_file = OUT / 'engines.json'
    made = json.loads(made_file.read_text()) if made_file.exists() else {}
    todo = [s for s in shots if (not only or s['id'] in only) and (force or RANK.get(made.get(s['id']), 0) < RANK[engine] or not (OUT / f"{s['id']}.webp").exists())]
    print(f'{len(todo)} of {len(shots)} shots to paint with {engine}', flush=True)
    if not todo:
        return
    paint, size = {'local': local_painter, 'xl': lambda: xl_painter(made), 'gemini': gemini_painter}[engine]()
    out_dir = Path(sys.argv[sys.argv.index('--out') + 1]) if '--out' in sys.argv else OUT  # --out: try an engine without touching the game
    for i, shot in enumerate(todo, 1):
        t = time.time()
        for attempt in range(3):
            try:
                out_dir.mkdir(parents=True, exist_ok=True)
                save(paint(shot), out_dir / f"{shot['id']}.webp", size)
                if out_dir == OUT:
                    made[shot['id']] = engine
                    made_file.write_text(json.dumps(made, sort_keys=True))
                break
            except Exception as e:  # noqa: BLE001 - retried, then skipped
                print('  retry', shot['id'], str(e)[:160], flush=True)
                time.sleep(5 * (attempt + 1))
        print(f"{i}/{len(todo)} {shot['id']} {time.time() - t:.0f}s", flush=True)


main()
