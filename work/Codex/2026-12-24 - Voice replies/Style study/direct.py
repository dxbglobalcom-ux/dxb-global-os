from pathlib import Path
import sys,time,json,base64,os
from say import server_identity,asked
u='http://127.0.0.1:18795'
print(server_identity(u,False),flush=True)
tr=json.load(open('independent/treatment.json'))['body']['transcript']
promptA='[Male Turkish commercial announcer, 50 years old, low resonant bass-baritone, full open rounded vowels and crisp diction, direct, powerful, calm authority, warm chest resonance. Native Istanbul Turkish, close broadcast microphone, isolated studio voice.] '
promptB='[A rich deep male voice, Turkish television advertising. Seasoned Istanbul voice actor, full bodied, impeccable unforced clarity, confident, short beats, dry studio, spoken.] '
for name in sys.argv[1:]:
 f=Path(name+'.wav')
 if f.exists():continue
 body={'model':'fish_drama3','options':{'temperature':.84,'top_p':.89,'text_chunk_size':400,'max_tokens':620},'seed':317}
 if name=='deep':body['input']=promptA+tr+' [in English] D X B Global.'
 elif name=='full':
  body['input']=promptB+'[in American English] D X B Global. [in Turkish] '+tr
  body['seed']=163
 else:
  stem=name.split('-')[0]
  ref=Path(stem+'.wav')
  body['voice_ref']={'type':'base64','data':base64.b64encode(ref.read_bytes()).decode()}
  body['reference_text']=json.load(open(stem+'.json'))['input'].split('] ',1)[1]
  body['input']='[in American English] Technology by D X B Global. [confident and warm] D X B Global.'
  body['seed']=77;body['options']['max_tokens']=230
 print(name,time.ctime(),flush=True)
 a,h=asked(u,'/v1/audio/speech',body)
 f.write_bytes(a);body.pop('voice_ref',None);f.with_suffix('.json').write_text(json.dumps(body,ensure_ascii=False));print(name,len(a),time.ctime(),flush=True)
