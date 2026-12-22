# left on one order of EUR 60 paid by the customer all-in, sent singly from China, no ad cost.
# freight: youmanman.net reseller table of YunExpress THPHR general goods, version 2026-12-21, 0.3 kg (Japan billed at 0.5 kg minimum)
# ECB 2026-12-22
R=dict(CNY=7.1692,CHF=.9247,GBP=.83609,AUD=1.6458,CAD=1.5345,NZD=1.9870,USD=1.0690)
SAR=1.0690*3.75; AED=1.0690*3.6725
P=60; G=12; PAY=.03; RET=.05
rmb=dict(DE=39.3,CH=52.5,NO=47.9,GB=34.0,AU=31.8,NZ=43.4,JP=33*.5+6,KR=23.8,SG=26.5,MY=20.5,AE=43.0,SA=63.1,KW=96.6,QA=68.1,BH=82.9,US=57.7,CA=41.7)
f={k:v/R['CNY'] for k,v in rmb.items()}
base={ # value to us after taxes/duty/border fees, before freight; None filled below
'DE':P/1.19-5, 'CH':P,'CH reg.':P/1.081,'NO':P/1.25,'GB':P/1.2,'AU':P,'AU reg.':P/1.1,'NZ':P,'NZ reg.':P/1.15,'JP':P,'KR':P,'SG':P,'MY':P,
'AE':P/1.05,'KW':P,'QA':P-41/R['CNY'],'BH':P}
fee=34/R['CNY']; base['SA']=P/1.15-fee  # carrier note: RMB 34 a parcel + 15% VAT
def us(d): V=(P-f['US'])/(1+d); return P-V*d
base['US 23%']=us(.234); base['US 37.5%']=us(.375)
V=(P-f['CA'])/1.18; base['CA']=P-.18*V; # carrier DDP: 18% of declared value 
rows=[]
for k,b in base.items():
    fr=f[k.split()[0]]; left=b-fr-G-PAY*P-RET*P
    rows.append((left,k,P-b,fr))
print('country | tax+duty+border | freight | left on 60 | left %')
for l,k,t,fr in sorted(rows,reverse=True): print(f'{k:10}| {t:5.2f} | {fr:5.2f} | {l:5.2f}')
print('\nprice-level adjusted: same good sold at P x local price index')
print('\nCASH ON DELIVERY, share refused r: delivered = left + card fee saved - COD fee; refused = goods+freight+COD/return fee lost')
for k,codfee,retfee in(('AE',5/AED,15/AED),('SA',8/SAR,10/SAR)):
    b=base[k]; fr=f[k]; d=b-fr-G-RET*P-codfee; lost=fr+G+retfee
    be=d/(d+lost)
    print(k,'delivered',round(d,2),'refused costs',round(lost,2),{r:round((1-r)*d-r*lost,2) for r in(.10,.20,.25,.35)},'zero at refusal',round(be,2), '| if an order costs 15 of ads',{r:round((1-r)*d-r*lost-15,2) for r in(.2,.35)})
    mix=.7*(b-fr-G-PAY*P-RET*P)+.3*(.8*d-.2*lost); print('   mix 70% card, 30% COD with 20% refused:',round(mix,2))
print('\nGULF STOCK SUPPLIER (KSA Drop published example): sale 180, goods 100, delivery 30, left 50 SAR; refused 10 SAR +15%')
for r in(.25,.35): print(' refused',r,'left per order placed SAR',round((1-r)*50-r*11.5,1),'EUR',round(((1-r)*50-r*11.5)/SAR,2))
s=60*SAR; w=s*100/180; print(' scaled to EUR 60: sale SAR',round(s),'goods',round(w),'left delivered',round(s-w-30,1),'at 25% refused EUR',round((.75*(s-w-30)-.25*11.5)/SAR,2))
print('\nthresholds in EUR: AU 75000',round(75000/R['AUD']),'orders of 60:',round(75000/R['AUD']/60),'| CH 100000',round(100000/R['CHF']),round(100000/R['CHF']/60),'| NZ 60000',round(60000/R['NZD']),round(60000/R['NZD']/60),'| CHF 62 =',round(62/R['CHF'],2),'| EUR60=CHF',round(60*R['CHF'],2),'| yen',round(60*172.84),'x0.6',round(60*172.84*.6))
print('orders a day for 10,000 a month:',{k:round(10000/30/l,1) for l,k,*_ in sorted(rows,reverse=True)})
# price index vs Germany, same product, Amazon first listed plain model (tax incl. except US/CA)
C=dict(ae=AED,sa=SAR,au=1.6458,sg=1.3909,tr=55.0132,ca=1.5345,uk=.83609,ch=.9247)
D=dict(jbl=39.99,stanley=27.50,bialetti=25.55,philips=10.99,casio=19.99)
X=dict(ae=dict(jbl=143.98,stanley=168.79,bialetti=149,philips=53,casio=77),sa=dict(jbl=185,stanley=178.86,bialetti=128.29,philips=59,casio=67.85),
au=dict(jbl=84.57,stanley=91.20,bialetti=56.92),sg=dict(jbl=66.08,stanley=56.53,bialetti=40.71,philips=25.25,casio=36.39),
tr=dict(jbl=2417,stanley=1582.19,bialetti=1906.99,philips=829,casio=920),ca=dict(jbl=49.98,philips=40.18,casio=30.77))
X['uk']=dict(jbl=51.63*.83609,stanley=48.04*.83609,bialetti=31.02*.83609,casio=20.41*.83609)
E=dict(jp=dict(jbl=37.35,bialetti=29.38,casio=13.26),us=dict(stanley=76.59,bialetti=46.06,philips=23.08,casio=20.55))
import statistics as st
def show(n,d,base=D):
    r={k:round(v/base[k],2) for k,v in d.items()}; print(n,{k:round(v,2) for k,v in d.items()},'ratio',r,'median',round(st.median(r.values()),2))
print('\nPRICES EUR; Germany',D)
for n,d in X.items(): show(n,{k:v/C[n] for k,v in d.items()})
for n,d in E.items(): show(n,d)
show('ch vs idealo.de (lowest offers)',{k:v/.9247 for k,v in dict(jbl=38.04,stanley=39.40,bialetti=21.66,philips=8.44).items()},dict(jbl=38.68,stanley=30.00,bialetti=18.99,philips=10.92))
