import sys,json
data=json.load(open('segments.json'))
seq=list(map(float,sys.argv[2:]))
assert len(seq)==16 and seq==sorted(seq)
data[sys.argv[1]]=[sys.argv[1]+'.wav',list(zip(seq[::2],seq[1::2]))]
json.dump(data,open('segments.json','w'))
