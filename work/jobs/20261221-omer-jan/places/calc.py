V=.19;R=.05;C=.35
def left(g,goods,ship,fee,card=C,ad=0): 
    return g/(1+V)-goods-ship-card-fee*g-R*g-ad
F='left = G/1.19 - goods - delivery - card - fee%*G - 5%*G - ad'
print(F)
print('CHECK old table: one',round(left(59.95,15,3.95,.03),2),'two',round(left(89.90,30,3.95,.03),2),'| ad 24:',round(left(59.95,15,3.95,.03,ad=24),2),round(left(89.90,30,3.95,.03,ad=24),2))
cases={'steel, front only':11,'plated, front only':12,'steel + back engraving':14.5,'plated + back engraving':15.5}
fees=[('own shop, 3% pay',.03,0),('own shop, ad 24',.03,24)]+[(f'marketplace {int(x*100)}%',x,0) for x in(.10,.13,.15,.20)]
for card in(.35,0):
  print('\ncard',card); print('| row |',' | '.join(f'{k} one / two' for k in cases),'|')
  for n,f,ad in fees: print('|',n,'|',' | '.join(f'{left(59.95,c,6.95,f,card,ad):.2f} / {left(89.90,2*c,9.95,f,card,ad):.2f}' for c in cases.values()),'|')
print('\nworked, plated: one 59.95/1.19 =%.2f; pay %.2f; returns %.2f | two net %.2f pay %.2f returns %.2f'%(59.95/1.19,.03*59.95,.05*59.95,89.9/1.19,.03*89.9,.05*89.9))
print('no VAT number (19% added to goods+delivery+card), plated: ',round(59.95/1.19-(12+6.95+.35)*1.19-.08*59.95,2),round(89.9/1.19-(24+9.95+.35)*1.19-.08*89.9,2))
g=121907/3548; print('Andrea average order',round(g,2),'left on steel one piece, German VAT, 3% fee',round(left(g,11,6.95,.03),2),' plated',round(left(g,12,6.95,.03),2))
for p in(39.95,44.95,49.95): print('sale',p,'plated one',round(left(p,12,6.95,.03),2))
print('break-even ad cost, plated one/two',round(left(59.95,12,6.95,.03),2),round(left(89.9,24,9.95,.03),2))
print('\nOTHER SUPPLIERS: left = G/1.19 - goods - delivery - 3%G - 5%G')
def o(n,g,cost,note=''): print(f'{n}: sale {g} net {g/1.19:.2f} goods+delivery {cost:.2f} left {g/1.19-cost-.08*g:.2f} {note}')
for n,w,m in(('dropXL cat crate',65.70,65.99),('dropXL pet barrier',50.71,51.99)):
  for d in(.12,.20,.23): o(f'{n} discount {d:.0%}',m,w/1.19*(1-d),f'(Amazon price {m}, vidaxl.de {w})')
for n,s,m in(('SONGMICS KKS013 kitchen rack',46.99,46.99),('SONGMICS BSC365 crate rack',64.99,59.99)):
  for d in(.12,.20): o(f'{n} discount {d:.0%}',s,s/1.19*(1-d),f'(floor price {s}; Amazon {m})')
for n,r,mg,m in(('BigBuy Dolver airer',54.90,.19,38.14),('BigBuy Glarisse mirror',59.90,.15,41.23)):
  dp=r/1.19*(1-mg); o(n+' at RRP before delivery',r,dp); o(n+' at market before delivery',m,dp,f'(market {m}, implied DP {dp:.2f} INFERRED)')
  print('   max goods+delivery for zero at market:',round(m/1.19-.08*m,2),' for 15 left:',round(m/1.19-.08*m-15,2))
import re,statistics as s
t=open('/tmp/yerler/D/bb-inno.txt').read(); x=[int(a) for a in re.findall(r'^\s*(\d+)%\s*$',t,re.M)]
print('BigBuy InnovaGoods published margins n',len(x),'min',min(x),'median',s.median(x),'max',max(x))
g=59.95; mg=s.median(x)/100; print('at RRP 59.95, median margin, before delivery:',round(g/1.19*mg-.08*g,2))
