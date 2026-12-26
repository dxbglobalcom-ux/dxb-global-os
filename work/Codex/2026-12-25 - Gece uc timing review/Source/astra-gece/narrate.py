from pathlib import Path
import base64,json,sys,time
D=Path(__file__).parent
P=D.parent/'dxb-gece-uc-20s/voice'
sys.path.insert(0,'/home/dxb/.local/share/dxb/voice-bench-20261224/round4')
from say import asked,server_identity,new_file
u='http://127.0.0.1:18856'
print(server_identity(u,True),flush=True)
voice='[warm deep Turkish male storyteller, intimate close microphone, natural musical intonation, talking to a friend at night, never announcing] '
lines={
'a':'[quiet, unfinished thought] Yarın ilk iş… [pause] Günün son cümlesi, çoğu zaman böyle başlar. [pause] Işığı söndürürsünüz. [soft, thoughtful] Ama o cümle, bir süre daha odada kalır. [long pause] Bu gece… [warm, quietly confident] O cümlenin gerisini bize bırakın. [pause] İşiniz yol alsın. [smiling gently] Aklınız onda kalmasın.',
'b':'[gentle, familiar] Akşam çıkarken hep aynı şeyi söyleriz. [small smile] Yarın kaldığımız yerden devam ederiz. [pause] [curious, one flowing question] Peki, biz o kapıyı kapattıktan sonra bir fikrin ne kadar yol alabileceğini hiç düşündünüz mü? [long pause] [calm and confident] Di Eks Bi Global’de yapay zekâ ekiplerimiz gece boyunca çalışır.',
'brand':'[warm confidence, brand name in a quick single breath] Diyeksbi Global’de yapay zekâ ekiplerimiz gece boyunca çalışır.'}
for item in sys.argv[1:]:
    k,seed=item.split('-'); f=D/'voice'/f'{item}.wav'
    if f.exists(): continue
    body=dict(model='fish_drama3',input=voice+lines[k],seed=int(seed),options=dict(temperature=.85,top_p=.9,max_tokens=1100,text_chunk_size=1200),reference_text=(P/'ref-deep.txt').read_text().strip())
    f.with_suffix('.json').write_text(json.dumps(body,ensure_ascii=False));body['voice_ref']=dict(type='base64',data=base64.b64encode((P/'ref-deep-fast.wav').read_bytes()).decode())
    t=time.time();new_file(f,asked(u,'/v1/audio/speech',body)[0]);print(f,round(time.time()-t),flush=True)
