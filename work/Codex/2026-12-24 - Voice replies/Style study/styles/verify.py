from pathlib import Path
import numpy as np,json,hashlib,subprocess
from sys import argv
from independent.measure_voice import measure
stats={}
for f in sorted(Path('.').glob('*-tr.wav')):
 if not (f.stem.startswith("style-") or f.stem.startswith("second-")):continue
 mix=f.name.replace('-tr.wav','.wav')
 p=Path(mix)
 if not p.exists():continue
 result=measure(str(f))
 result['mix_s']=float(subprocess.check_output(['soxi','-D',mix]))
 result['mix_sha']=hashlib.sha256(p.read_bytes()).hexdigest()
 assert 14.99<=result['mix_s']<=20.01
 print(mix,result['mix_s'],result['pauses_s'],result['f0_range_p5_p95_st'],result['digital_zero_share'])
 stats[mix]=result
assert len({x['mix_sha'] for x in stats.values()})==len(stats)
Path('results.json').write_text(json.dumps(stats,indent=2))
