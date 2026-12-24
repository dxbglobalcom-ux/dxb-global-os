import fcntl,os,subprocess,sys
p="/tmp/fh4w/lock.file"; fd=os.open(p,os.O_RDWR|os.O_CREAT); fcntl.flock(fd,fcntl.LOCK_EX|fcntl.LOCK_NB)
code="import fcntl,os,sys\nfd=int(sys.argv[1])\nif fd<0: fd=os.open('"+p+"',os.O_RDWR)\ntry:\n fcntl.flock(fd,fcntl.LOCK_EX|fcntl.LOCK_NB); print('has it')\nexcept BlockingIOError: print('taken')\nsys.stdout.flush(); sys.stdin.read()"
c=subprocess.Popen([sys.executable,"-c",code,str(fd)],pass_fds=(fd,),stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True); print("child with our descriptor:",c.stdout.readline().strip())
def stranger(): return subprocess.run([sys.executable,"-c",code,"-1"],input="",capture_output=True,text=True).stdout.strip()
print("stranger while both live:",stranger()); os.close(fd); print("stranger after the parent let go, the child lives:",stranger()); c.stdin.close(); c.wait(); print("stranger after both:",stranger())
