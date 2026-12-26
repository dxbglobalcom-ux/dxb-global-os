"""Conform: 808 new frames, then C2 frames 568-839 as untouched packets, then the 45 s mix."""
import json, math, re, subprocess
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
ROOT = Path(__file__).resolve().parent; SRC = ROOT.parent / 'astra-c2-en/C2-EN-Breeze.mp4'; CUT = 808
ff = ['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-y']
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
exec('def bloom(' + (ROOT.parent / 'astra-c2-en/edit.py').read_text().split('def bloom(')[1].split('def read(')[0])
def frame(i):
    im = bloom(Image.open(ROOT / f'frames/{i:04d}.png').convert('RGB'))
    if i < 12: im = im.point(lambda v: round(v * (.16 + .84 * math.sin(math.pi * i / 24))))
    ImageDraw.Draw(im, 'RGBA').text((24, 23), 'P R E V I S', font=font, fill=(245, 244, 241, 165), stroke_width=1, stroke_fill=(0, 0, 0, 72)); return im.tobytes()
p = subprocess.Popen(ff + ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1280x720', '-r', '24', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-threads', '6', '-crf', '15', '-g', '1', '-bf', '0', '-refs', '1', '-preset', 'fast', str(ROOT / 'qa/new.mp4')], stdin=subprocess.PIPE)
for i in range(CUT): p.stdin.write(frame(i))
p.stdin.close(); assert p.wait() == 0
subprocess.run(ff + ['-ss', f'{568 / 24:.9f}', '-i', str(SRC), '-map', '0:v:0', '-c', 'copy', str(ROOT / 'qa/dawn.mp4')], check=True)
(ROOT / 'qa/sequence.txt').write_text(f"file 'new.mp4'\nduration {CUT / 24:.9f}\nfile 'dawn.mp4'\n")
T = 'loudnorm=I=-15.5:TP=-1.7:LRA=10'
e = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', str(ROOT / 'mix.wav'), '-af', T + ':print_format=json', '-f', 'null', '-'], capture_output=True, text=True, check=True).stderr
m = json.loads(re.findall(r'\{[^{}]+\}', e)[-1]); T += ':linear=true:' + ':'.join(f'{a}={m[b]}' for a, b in (('measured_I', 'input_i'), ('measured_TP', 'input_tp'), ('measured_LRA', 'input_lra'), ('measured_thresh', 'input_thresh'), ('offset', 'target_offset')))
subprocess.run(ff + ['-f', 'concat', '-safe', '1', '-i', str(ROOT / 'qa/sequence.txt'), '-i', str(ROOT / 'mix.wav'), '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-af', T, '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '256k', '-t', '45', '-movflags', '+faststart', str(ROOT / 'C4-EN-Breeze.mp4')], check=True)
print('done', {k: m[k] for k in ('input_i', 'input_tp', 'input_lra')})
