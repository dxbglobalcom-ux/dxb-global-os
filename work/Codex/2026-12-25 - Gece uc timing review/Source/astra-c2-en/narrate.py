from pathlib import Path
import base64,json,sys,time
D=Path(__file__).parent
P=D.parent/'dxb-gece-uc-20s/voice'
sys.path.insert(0,'/home/dxb/.local/share/dxb/voice-bench-20261224/round4')
from say import asked,server_identity,new_file
u='http://127.0.0.1:18856'
print(server_identity(u,True),flush=True)
voice='[American English voiceover, rich deep male voice, warm and confident, American pronunciation, spoken naturally] '
lines={'spot': '''[quietly, conversational] As we head home for the night, we always say the same thing. [short pause] "Tomorrow, we'll pick up where we left off." [pause] But have you ever wondered how far an idea can go once that door closes? [pause] [warm, quietly confident] At DXB Global, our AI teams work through the night.''', 'tag':'[warm, quietly confident] At DeeExBee Global, our AI teams work through the night.'}
for item in sys.argv[1:]:
    k,seed=item.split('-'); f=D/'voice'/f'{item}.wav'
    if f.exists(): continue
    body=dict(model='fish_drama3',input=voice+lines[k],seed=int(seed),options=dict(temperature=.85,top_p=.9,max_tokens=1100,text_chunk_size=1200),reference_text='Good morning. This is DXB Global. Your promise is safe with DXB Global.')
    f.with_suffix('.json').write_text(json.dumps(body,ensure_ascii=False));body['voice_ref']=dict(type='base64',data=base64.b64encode((D/'voice/house-en.wav').read_bytes()).decode())
    t=time.time();new_file(f,asked(u,'/v1/audio/speech',body)[0]);print(f,round(time.time()-t),flush=True)
