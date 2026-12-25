import os,json,base64,time,sys,subprocess
from pathlib import Path
from say import server_identity,asked
u='http://127.0.0.1:18795'
for _ in range(50):
 try: print(server_identity(u,False),flush=True);break
 except Exception:time.sleep(1)
else:raise SystemExit('server not ready')
tr=json.load(open('independent/treatment.json'))['body']['transcript']
for name in sys.argv[1:]:
 f=Path(name+'.wav')
 if f.exists():continue
 body={'model':'fish_drama3','options':{'temperature':.84,'top_p':.89,'text_chunk_size':400,'max_tokens':635},'seed':237}
 if name=='opus':body['input']='[native Istanbul Turkish, mature male, deep warm resonant, confident intimate national TV commercial voice actor, expressive connected phrasing, clean dry studio] '+tr
 elif name=='astra':
  body['input']='[native Turkish, warm and grounded adult male voice, candid and quietly proud, an intimate cinematic Turkish commercial voiceover, clean recording] Şirketinize özel yazılımı da, dünyaya açılan mağazanızı da biz tasarlıyoruz. Şimdi, yapay zekâ çalışanlarınızla birlikte tüm işlerinizi tek yerden yöneteceğiniz bir sistem geliştiriyoruz.'
  body['seed']=812
 else:
  stem=name.split('-')[0]
  ref=Path(stem+'.wav')
  body['voice_ref']={'type':'base64','data':base64.b64encode(ref.read_bytes()).decode()}
  body['reference_text']=json.load(open(stem+'.json'))['input'].split('] ')[1]
  body['input']='[native American English, smooth confident international brand signature] Dee Ex Bee Global.'
  body['seed']=89;body['options']['max_tokens']=128
 print(name,time.ctime(),flush=True)
 a,h=asked(u,'/v1/audio/speech',body)
 f.write_bytes(a);body.pop('voice_ref',None);f.with_suffix('.json').write_text(json.dumps(body,ensure_ascii=False));print(name,len(a),time.ctime(),flush=True)
