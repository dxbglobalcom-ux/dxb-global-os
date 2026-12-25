import os,json,sys,base64,time,subprocess
from pathlib import Path
from say import server_identity,asked
u='http://127.0.0.1:18796'
for k in range(60):
 try:print(server_identity(u,False),flush=True);break
 except Exception:time.sleep(1)
else:raise SystemExit('no server')
t=json.load(open('../independent/treatment.json'))['body']['transcript']
ref=Path('anchor.wav')
if not ref.exists(): subprocess.run(['ffmpeg','-n','-loglevel','error','-i','../opus.wav','-t','7.38','-c:a','pcm_s16le',ref],check=True)
style={
'firm':('confident, measured, lower register, proud and determined, crisp short emphatic accents, premium Turkish industrial television commercial',93),
'story':('warm, subtle smile, natural spontaneous storytelling to a single listener, intimate, relaxed, engaging, smooth and conversational Turkish',192),
'bright':('upbeat, energetic, inviting and smiling, bright Turkish commercial with lively, quick, rhythmic emphases, a punchy ending',43),
'soft':('quiet and intimate, warm and thoughtful, airy, deliberate with soft landings, rich Turkish cinematic commercial narration',78)}
for key in sys.argv[1:]:
 if Path(key+'.wav').exists():continue
 cue,seed=style[key]
 body={'model':'fish_drama3','input':'['+cue+'] '+t,'seed':seed,'options':{'temperature':.85,'top_p':.88,'max_tokens':620,'text_chunk_size':400},'voice_ref':{'type':'base64','data':base64.b64encode(ref.read_bytes()).decode()},'reference_text':t.split(' Şimdi')[0]}
 print(key,time.ctime(),flush=True)
 a,h=asked(u,'/v1/audio/speech',body)
 del body['voice_ref'];Path(key+'.json').write_text(json.dumps(body,ensure_ascii=False))
 Path(key+'.wav').write_bytes(a);print(key,len(a),time.ctime(),flush=True)
