exec(open('integrity.py').read().split('with ThreadPoolExecutor')[0].replace('return np.asarray(im.resize((160,90)),np.float32)','return im.tobytes()'))
import threading
def data(a):
    x=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i','D.mp4','-vf','scale=320:180','-pix_fmt','yuv420p','-f','rawvideo','-'])
    return np.frombuffer(x,np.uint8).reshape((768,-1))
p=subprocess.Popen(['ffmpeg','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','24','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,scale=320:180','-pix_fmt','yuv420p','-f','rawvideo','-'],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
def push():
    with ThreadPoolExecutor(max_workers=5) as pool:
        for i in range(0,768,16):
            for b in pool.map(check,range(i,i+16)):p.stdin.write(b)
    p.stdin.close()
t=threading.Thread(target=push);t.start();yuv=np.frombuffer(p.stdout.read(),np.uint8).reshape((768,-1));t.join();assert p.wait()==0
actual=data(0)
err=np.abs(yuv.astype('int16')-actual).mean(axis=1)
print('Bt709 YUV reference vs encoded (mean and worst MAE)',err.mean(),err.max())
print('Preferred adjacent frame',[(i,round(float(err[i]),4)) for i in range(1,767) if err[i]>min(np.abs(actual[i].astype('int16')-yuv[i-1]).mean(),np.abs(actual[i].astype('int16')-yuv[i+1]).mean())+.01])
print('All source and decode frame counts',len(yuv),len(actual),'first-frame spread',np.std(actual[0,:320*180]))
