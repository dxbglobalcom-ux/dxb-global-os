import duckdb,json,sys,time
t=time.time(); c=duckdb.connect()
c.execute("INSTALL httpfs;LOAD httpfs;SET s3_region='us-west-2';")
import urllib.request,re
x=urllib.request.urlopen("https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/?list-type=2&prefix=release/&delimiter=/",timeout=15).read().decode()
rel=sorted(re.findall(r'release/(20[^/<]+)/',x))[-1]; print('release',rel)
r=c.execute(f"""select names.primary, taxonomy.primary, confidence, websites, emails, phones, addresses[1].freeform, addresses[1].locality
from read_parquet('s3://overturemaps-us-west-2/release/{rel}/theme=places/type=place/*',hive_partitioning=1)
where bbox.xmin between -2.30 and -2.18 and bbox.ymin between 53.45 and 53.51 and (taxonomy.primary like '%dent%' or taxonomy.primary like '%orthodon%')""").fetchall()
k=['name','cat','conf','web','email','phone','addr','city']; R=[dict(zip(k,x)) for x in r]
json.dump(R,open(sys.argv[1],'w')); print(len(R),'web',sum(bool(x['web']) for x in R),'mail',sum(bool(x['email']) for x in R),round(time.time()-t,1),'s')
