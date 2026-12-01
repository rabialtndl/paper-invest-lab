# Emulate the corrected Islemler row formulas (running cost basis) and V6.1 formulas, row by row
import math
exec(open('sim2.py').read().split("rows=[]")[0])  # reuse data/helpers
R=[]
for ts,c,g,side,t,amt,sl in orders:
    d=exec_date(ts); p=px(t,d)
    prev=[r for r in R if r['B']==c and r['E']==t and r['Q']=='E']
    K=sum(r['L'] for r in prev); Rb=sum(r['U'] for r in prev)
    cashb=100000+sum(r['O'] for r in R if r['B']==c and r['Q']=='E')
    if side=='Bedelsiz': L=K*1; M=0; N=0; O=0
    elif side=='Al': L=math.floor(amt/(p*1.002)); M=round(L*p,2); N=round(M*0.002,2); O=-(M+N)
    else: L=-(K if sl=='Hepsi' else min(sl,K)); M=round(abs(L)*p,2); N=round(M*0.002,2); O=M-N
    if side=='Al': Q='H' if (amt<5000 or -O>cashb) else 'E'
    elif side=='Sat': Q='H' if L==0 else 'E'
    else: Q='E'
    if Q!='E': U=0
    elif side=='Al': U=M+N
    elif side=='Sat': U=-Rb*(-L)/K
    else: U=0
    V=round(M-N+U,2) if (side=='Sat' and Q=='E') else ''
    R.append(dict(B=c,E=t,C=side,K=K,L=L,M=M,N=N,O=round(O,2),P=round(cashb,2),Q=Q,R=round(Rb,2),U=round(U,2),V=V))
for r in R: print(r)
for c in ['K01','K02','K03']:
    for t in ['FKANM','FKKRE','FKBGZ']:
        v=[r for r in R if r['B']==c and r['E']==t and r['Q']=='E']
        if v:
            lots=sum(r['L'] for r in v); cb=sum(r['U'] for r in v)
            print('POS',c,t,lots,round(cb,2), round(cb/lots,4) if lots else '-')
# V6.1 L formula on bonus row: treats as sell
print('V6.1 bonus row L would be', -min(0,614) if False else "-(MIN(G,K)) with G blank -> -MIN(0,614)=0 -> Q='H' (rejected)")
