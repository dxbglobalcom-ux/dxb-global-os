# memory eater: 20 MB touched chunks up to 400 MB; prints progress (outer bounds: this cap + ulimit -v + timeout)
import sys
chunks=[]
for i in range(20):
    chunks.append(bytearray(20*1024*1024)); print(f"held {(i+1)*20} MB", flush=True)
print("EATER FINISHED 400 MB", flush=True)
