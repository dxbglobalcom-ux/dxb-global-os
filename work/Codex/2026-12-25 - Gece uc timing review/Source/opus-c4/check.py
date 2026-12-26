"""Technical QA of C4-EN-Breeze.mp4: format, every packet a key frame, full decode, preserved ending, stale or jumping frames, voice positions."""
import json, subprocess
from pathlib import Path
import numpy as np
import dsp
import soundfile as sf
R = Path(__file__).resolve().parent; F = str(R / 'C4-EN-Breeze.mp4'); C2 = str(R.parent / 'astra-c2-en/C2-EN-Breeze.mp4'); run = lambda *a: subprocess.check_output(a, text=True)
i = json.loads(run('ffprobe', '-v', 'error', '-show_format', '-show_streams', '-of', 'json', F)); bad = []
def need(c, m): print(('ok   ' if c else 'FAIL ') + m); bad.append(m) if not c else None
v, a = (next(s for s in i['streams'] if s['codec_type'] == k) for k in ('video', 'audio'))
need((v['codec_name'], v['width'], v['height'], v['avg_frame_rate'], v['nb_frames'], v['pix_fmt'], v.get('color_space')) == ('h264', 1280, 720, '24/1', '1080', 'yuv420p', 'bt709'), f"video {v['codec_name']} {v['width']}x{v['height']} {v['avg_frame_rate']} fps {v['nb_frames']} frames {v.get('color_space')}")
need((a['codec_name'], a['channels'], a['sample_rate']) == ('aac', 2, '48000'), f"audio {a['codec_name']} {a['channels']} ch {a['sample_rate']} Hz"); need(abs(float(i['format']['duration']) - 45) < .001 and abs(float(v['duration']) - 45) < .001 and abs(float(a['duration']) - 45) < .03, f"duration file {i['format']['duration']} video {v['duration']} audio {a['duration']}")
fl = run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=flags,pts_time', '-of', 'csv=p=0', F).split(); need(len(fl) == 1080 and all('K' in x for x in fl), 'every packet is a key frame'); need(all(abs(float(x.split(',')[0]) * 24 - n) < .01 for n, x in enumerate(fl)), 'timestamps on the 24 fps grid')
b = open(F, 'rb').read(4_000_000); need(0 < b.find(b'moov') < (b.find(b'mdat') if b.find(b'mdat') > 0 else 1 << 60), 'faststart')
md = lambda f: [x.split(',')[-1].strip() for x in run('ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', f, '-map', '0:v:0', '-pix_fmt', 'yuv420p', '-f', 'framemd5', '-').splitlines() if not x.startswith('#')]
m, o = md(F), md(C2); need(len(m) == 1080, 'full CPU decode, 1080 frames'); need(m[808:] == o[568:], 'last 272 frames identical to C2 568-839'); st = [n for n in range(1, 808) if m[n] == m[n - 1]]; need(not st, f'no repeated frames in the new picture {st[:8]}')
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', F, '-map', '0:a:0', '-f', 'null', '-'], check=True); print('ok   full audio decode')
raw = subprocess.check_output(['ffmpeg', '-nostdin', '-v', 'error', '-i', F, '-map', '0:v:0', '-vf', 'scale=320:180:flags=area,format=gray', '-f', 'rawvideo', '-']); g = np.frombuffer(raw, np.uint8).reshape(-1, 180, 320).astype(float); d = np.abs(np.diff(g, axis=0)).mean((1, 2))
print('motion min/median', round(d[:807].min(), 3), round(float(np.median(d[:807])), 3)); s = [(n + 1, round(float(d[n]), 1)) for n in range(2, 806) if d[n] > 2.2 * max(np.median(d[max(0, n - 4):n + 5]), .5)]; print('sudden changes (cuts expected 504, 672):', s)
j = [(n, round(float(d[n - 1] / np.median(d[n - 4:n + 3])), 2)) for n in (100, 200, 352)]; print('render segment joins, change against neighbours:', j); print('mean brightness by beat', [round(float(g[x:y].mean()), 1) for x, y in ((0, 180), (180, 336), (336, 504), (504, 672), (672, 808), (808, 1080))])
n, _ = sf.read(R / 'voice.wav'); q, _ = sf.read(R.parent / 'astra-c2-en/voice-Breeze.wav'); n, q = n.reshape(-1), q.reshape(-1); x, y = n[1982400:2140800], q[1502400:1660800]; need(np.corrcoef(x, y)[0, 1] > .98, f'closing words at exactly +10.000 s, correlation {np.corrcoef(x, y)[0, 1]:.4f}'); x, y = n[:int(7.7 * 48000)], q[:int(7.7 * 48000)]; need(np.corrcoef(x, y)[0, 1] > .98, f'opening words unchanged, correlation {np.corrcoef(x, y)[0, 1]:.4f}')
print(run('sha256sum', F).strip()); print('PASS' if not bad else 'FAILED: ' + '; '.join(bad))
