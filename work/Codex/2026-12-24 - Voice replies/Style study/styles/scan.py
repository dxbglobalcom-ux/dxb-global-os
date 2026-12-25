import sys,numpy as np,subprocess
for f in sys.argv[1:]:
 a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-']),'<f4')
 x=10*np.log10(1e-11+np.mean(a[:len(a)//160*160].reshape(-1,160)**2,1))
 print(f,len(a)/16000)
 for db in [25,32]:
  q=np.diff((x<np.percentile(x,95)-db).astype(int),prepend=0,append=0)
  print(db,' '.join('%.2f:%.2f'%(i/100,j/100) for i,j in zip(np.where(q==1)[0],np.where(q==-1)[0]) if j-i>=8))
