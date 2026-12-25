from pathlib import Path
import base64,json,time,subprocess
from say import asked,server_identity
ref=Path('deep-own-8.wav').read_bytes()
u='http://127.0.0.1:18795'
body={'model':'fish_drama3','input':'[American English, low warm voice, international brand commercial] We bring it all together. D X B Global.','seed':42,'voice_ref':{'type':'base64','data':base64.b64encode(ref).decode()},'reference_text':'Şirketlere özel yazılım ve otomasyon geliştiriyoruz. Web sitenizi tasarlıyor, reklam filminizi hazırlıyoruz.','options':{'temperature':.84,'top_p':.89,'text_chunk_size':400,'max_tokens':174}}
for i in range(90):
 if Path('astra-us.wav').exists():break
 time.sleep(2)
else: raise SystemExit('still running')
a,h=asked(u,'/v1/audio/speech',body)
Path('deep-en.wav').write_bytes(a)
