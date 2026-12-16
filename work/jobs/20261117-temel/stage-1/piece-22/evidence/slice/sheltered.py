# Decision 11 as corrected: sheltered rows = spec, brief, decision, plan, handover, the 25 newest of check_note (the last 25 rows of it);
# an unsheltered row is handed only where the sheltered ones behind it still fit.
# The lead's own walk, written from the new words and not from slice.py.
import random
SH=('spec','brief','decision','plan','handover')
def walk(rows,budget):
    A=budget-600; used=0; out=[]; seen=0; sh=[]; notes=sum(1 for r in rows if r[0]=='check_note')
    for s,h,b in rows:
        if s=='check_note': seen+=1
        sh.append(s in SH or (s=='check_note' and seen>notes-25))
    M=sum(r[1] for r,x in zip(rows,sh) if x); H=sum(r[1] for r in rows); lost=set()
    for (s,h,b),x in zip(rows,sh):
        H-=h; M-=h if x else 0
        if b and used+h+b+max(M,min(H,A//2))<=A: used+=h+b; out.append((s,'body',x))
        elif x or used+h+M<=A: used+=h; out.append((s,'head',x))
        else: out.append((s,'left',x)); lost.add(s)
    return A,used,used+80*len(lost),out
def desk(R,worst=False):
    hl=(lambda:280) if worst else (lambda:80+R.randint(1,200))
    n=lambda k:k if worst else R.randint(0,k)
    rows=[('spec',hl(),R.choice([1,500,3000,8000])),('brief',hl(),R.choice([1,3140,8000,64000,200000]))]
    rows+=[('decision',hl(),R.choice([0,500,1000])) for _ in range(n(40))]
    rows+=[('plan',hl(),R.choice([1,9000,16000])),('handover',hl(),R.choice([0,3000,8000]))]
    rows+=[('check_note',hl(),R.choice([0,1500,4000])) for _ in range(R.choice([0,1,3,20,25,26,60]))]
    rows+=[('input',hl()+R.randint(0,500),R.choice([0,2000,8000])) for _ in range(n(20))]
    rows+=[('note',hl(),4000) for _ in range(R.choice([0,50]))]+[('result',R.choice([80,280]),2000) for _ in range(R.choice([0,5,500]))]
    return rows
R=random.Random(22); bad=0; low=0
for i in range(6000):
    rows=desk(R,i%3==0)
    for B in (20000,20001,24000,60000,400000):
        A,u,t,o=walk(rows,B)
        low=max(low,u/A)
        if u>A or t>B or any(x and st=='left' for _,st,x in o): bad+=1
print('desks 6000 x 5 budgets, broken promises:',bad,'fullest',round(low,4),'bound',69*280,'<=',19400)
def show(name,rows,B):
    o=walk(rows,B); from collections import Counter
    print(name,B,'used',o[1],{k:v for k,v in Counter((s,st) for s,st,_ in o[3]).items()})
for B in (20000,24000):
    show('ordinary',[('spec',170,6000),('brief',170,5000)]+[('decision',170,400)]*15+[('plan',170,9000),('handover',170,2500)]+[('check_note',170,1200)]*3+[('input',330,1800)]*4+[('result',170,900)]*5,B)
    show('largest of S',[('spec',280,8000),('brief',280,64000)]+[('decision',280,1000)]*40+[('plan',280,16000),('handover',280,8000)]+[('check_note',280,4000)]*20+[('input',780,8000)]*20+[('note',280,4000)]*50+[('result',280,2000),('result',80,0)]*250,B)
