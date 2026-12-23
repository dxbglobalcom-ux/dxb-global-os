import copy,time,random
from booking import available
rng=random.Random(243)
def row(s,e,r='a',i='one',st='confirmed'):return dict(start=s,end=e,room=r,id=i,status=st)
passed=failed=0
def check(args,want):
 global passed,failed
 old=copy.deepcopy(args)
 try:got=available(*args)
 except Exception as e:got=type(e)
 if got==want and args==old:passed+=1
 else:
  failed+=1
  if failed<4: print('mismatch',str(args)[:180],str(got)[:45],want)
for v in [True,False,1.0,1.5,None,'1',-1,1441]:
 check(([],[],v,1440),ValueError)
 check((['b'],[],0,v),ValueError)
 check((['a'],[row(0,1440),row(v,5)],1,2),ValueError)
 check((['a'],[row(0,1440),row(0,v)],1,2),ValueError)
for v in [row(3,3),row(9,8)]:
 check((['a'],[],v['start'],v['end']),ValueError)
 check((['a'],[v],1,2),ValueError)
for v in [row(None,0,'b'),row(None,0,st='canceled'),row(None,0,i='skip')]:
 check((['a'],[v],1,2,'skip'),['a'])
for j in range(500):
 rooms=rng.choices(['A','a','b','c','z'],k=rng.randrange(9));s,e=sorted(rng.sample(range(0,1441,120),2))
 ex=rng.choice([None,'skip','SKIP'])
 bs=[row(*sorted(rng.sample(range(0,1441,120),2)),rng.choice(['A','a','b','c','z','x']),str(k) if k else 'skip',rng.choice(['hold','confirmed','expired','Hold'])) for k in range(rng.randrange(12))]
 expect=[r for r in dict.fromkeys(rooms) if not any(b['id']!=ex and b['status'] in ['hold','confirmed'] and b['room']==r and max(s,b['start'])<min(e,b['end']) for b in bs)]
 check((rooms,bs,s,e,ex),expect)
rooms=list(map(str,range(50000)));bs=[row(10,20,str(k%50000),str(k)) for k in range(100000)]
t=time.monotonic();assert available(rooms,bs,20,30)==rooms and available(rooms,bs,19,21)==[]
print('passed',passed,'failed',failed,'large 2/2',round(time.monotonic()-t,3))
