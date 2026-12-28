#!/usr/bin/env python3
"""brush.py OUT.png PROMPT.md REF.png [REF.png ...] : one picture from the image tool. The words are the director's; the relay passes them on unchanged and decides nothing."""
import subprocess, sys, tempfile, shutil
from pathlib import Path
out, prompt, *refs = [Path(a).resolve() for a in sys.argv[1:]]
d = Path(tempfile.mkdtemp(prefix='brush-')); names = []
for i, r in enumerate(refs, 1): shutil.copy(r, d/f'ref{i}{r.suffix}'); names.append(f'ref{i}{r.suffix}')
ask = f'''Call your built-in image tool exactly once. Give it the {len(names)} images attached to this message as its reference images, in their order. Prompt: the text between the lines, word for word, nothing added, nothing left out. Landscape 16:9. Copy the resulting file here as out.png. Do not judge it, do not draw again, write nothing else.
-----
{prompt.read_text()}
-----'''
r = subprocess.run(['codex', 'exec', '-m', 'gpt-6-luna', '--effort', 'low', '-s', 'workspace-write', '--skip-git-repo-check', '--ephemeral', '--ignore-user-config', '--no-read-memories', '--no-subagents', '-C', str(d), *[x for n in names for x in ('-i', str(d/n))], '-'], input=ask, text=True, capture_output=True, timeout=600)
if not (d/'out.png').exists(): sys.exit('NO PICTURE\n'+(r.stdout+r.stderr)[-1500:])
shutil.copy(d/'out.png', out); print('drawn', out)
