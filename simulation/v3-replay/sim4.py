import numpy as np, json
np.random.seed(7)
names=['AG','BE','KT','ET','MB']
start={'AG':40,'BE':120,'KT':250,'ET':25,'MB':60}
ret={
'AG':[0.5,0.3,-0.2,0.5,0.2,0.3,-2.0,0.6,0.8,0.6],
'BE':[1.5,-1.0,2.0,-2.0,1.0,1.0,-6.0,2.0,1.5,2.0],
'KT':[2.0,3.0,-1.5,-6.0,1.0,9.0,-10.0,3.0,4.0,1.5],
'ET':[-0.5,0.2,0.4,-0.5,-1.5,-0.5,-7.0,0.5,1.0,0.5],
'MB':[0.5,0.3,0.5,5.0,1.5,-0.5,-6.0,2.5,2.0,0.5]}
CASH=0.10; FEE=0.001; D=10
R=np.array([ret[k] for k in names])/100  # 5x10
px={k:[float(start[k])] for k in names}
for k in names:
    for r in ret[k]: px[k].append(round(px[k][-1]*(1+r/100),2))
def W(**kw):
    w={k:0.0 for k in names}; w.update(kw); return w
eq=W(AG=.2,BE=.2,KT=.2,ET=.2,MB=.2)
S={}
S['Can']=[W(KT=.4,BE=.4,MB=.2)]*10
S['Elif']=[eq]*3+[W(AG=.2,BE=.2,KT=.1,ET=.2,MB=.2)]*4+[W(AG=.18,BE=.18,KT=.18,ET=.18,MB=.18)]*3
S['Mert']=[W(AG=.35,MB=.35)]*10
S['Zeynep']=[eq]*10
S['Ahmet']=[eq]*4+[W(MB=.4,AG=.2,BE=.2,KT=.2)]*2+[W(KT=.4,MB=.4,BE=.2)]*4
S['Deniz']=[eq]*7+[W()]*3
S['Selin']=[eq]*3+[W(AG=.2,BE=.2,KT=.1,ET=.2,MB=.3)]*7
S['Burak']=[W(AG=.4,MB=.4)]*5+[W(KT=.4,BE=.4,MB=.2)]+[W(AG=.4,MB=.4)]*4
S['Ayse']=[W(AG=.2,BE=.15,KT=.15,ET=.1,MB=.2)]*10
S['Emre']=[W(KT=.4,BE=.3,MB=.3),W(AG=.4,ET=.3,MB=.3),W(KT=.4,BE=.3,ET=.3),W(AG=.4,BE=.3,KT=.3),W(MB=.4,KT=.3,ET=.3),W(BE=.4,AG=.3,ET=.3),W(KT=.4,MB=.3,AG=.3),W(ET=.4,BE=.3,KT=.3),W(MB=.4,AG=.3,KT=.3),W(BE=.4,ET=.3,MB=.3)]
def run(ws):
    v=100000.0; vals=[v]; prev=np.zeros(5); turn=0; dr=[]
    for d in range(D):
        w=np.array([ws[d][k] for k in names]); tr=np.abs(w-prev).sum(); turn+=tr
        va=v*(1-FEE*tr); r=(w*R[:,d]).sum()+(1-w.sum())*CASH/100
        v2=va*(1+r); dr.append(v2/v-1)
        prev=w*(1+R[:,d])/(1+r); v=v2; vals.append(v)
    vals=np.array(vals); pk=np.maximum.accumulate(vals); mdd=((pk-vals)/pk).max()
    vol=np.std(dr,ddof=1)*np.sqrt(252)
    return dict(final=v,ret=v/1e5-1,vol=vol,mdd=mdd,turn=turn,vals=vals.tolist(),dr=dr)
res={p:run(S[p]) for p in S}
B=res['Zeynep']  # equal weight = index benchmark (with fees)
# pure index (no fees)
idx=[100.0]
for d in range(D): idx.append(idx[-1]*(1+R[:,d].mean()))
Rb=idx[-1]/100-1
# index mdd
iv=np.array(idx); bmdd=((np.maximum.accumulate(iv)-iv)/np.maximum.accumulate(iv)).max()
def rar(r): return (r['ret']-Rb)/max(r['vol'],0.10)
def neff(ws):
    out=[]
    for w in ws:
        a=np.array([w[k] for k in names]); s=a.sum()
        out.append(0 if s==0 else 1/((a/s)**2).sum())
    return np.mean(out)
def avgcash(ws): return np.mean([1-sum(w.values()) for w in ws])
# random portfolios: matched holdings count and cash share, constant random weights, cap 40%
def rand_rar(nh,cash,n=1000):
    out=[]
    for _ in range(n):
        ks=np.random.choice(5,max(1,int(round(nh))),replace=False)
        for _t in range(100):
            w=np.random.dirichlet(np.ones(len(ks)))*(1-(np.random.uniform(0,0.3) if cash is None else cash))
            if w.max()<=0.4+1e-9: break
        ww=[W(**{names[k]:float(w[i]) for i,k in enumerate(ks)})]*10
        out.append(rar(run(ww)))
    return np.array(out)
plan={'Can':None,'Elif':0.06,'Mert':0.03,'Zeynep':0.06,'Ahmet':0.08,'Deniz':0.05,'Selin':0.06,'Burak':None,'Ayse':0.04,'Emre':None}
mkt=[R[:,d].mean() for d in range(D)]
rows=[]
for p,ws in S.items():
    r=res[p]; x=rar(r)
    nh=np.mean([sum(1 for k in names if w[k]>0) for w in ws]); c=avgcash(ws)
    dist=rand_rar(nh,None); pct=100*(dist<x).mean()
    C1=pct
    e=max(0.7,1-c); C2=float(np.clip(104-36*(r['mdd']/(e*bmdd)),0,100))
    N=neff(ws); C3=100*min(1,(N-1)/3)
    if c>0.5: C3=min(C3,30)
    act=[r['dr'][d]-mkt[d] for d in range(D)]
    C4=100*np.mean([a>=-0.01 for a in act])
    # process
    pts=0
    if plan[p] is not None: pts+=20
    if plan[p] is not None and r['mdd']<=plan[p]: pts+=25
    maxw=max(max(w.values()) for w in ws)
    if maxw<=0.30: pts+=20
    # chase/panic: day d weight increase >=0.15 in stock that rose >=4% previous day; or sell >50% risky after market day <=-3%
    bad=False
    for d in range(1,D):
        for k in names:
            if ret[k][d-1]>=4 and ws[d][k]-ws[d-1][k]>=0.15: bad=True
        if mkt[d-1]<=-0.03 and sum(ws[d].values())<0.5*sum(ws[d-1].values()): bad=True
    if not bad: pts+=15
    if r['turn']<=2.0: pts+=20
    C5=pts
    score=.35*C1+.15*C2+.15*C3+.10*C4+.25*C5
    rows.append(dict(e=round(1-c,2),p=p,final=round(r['final']),ret=round(r['ret']*100,2),vol=round(r['vol']*100,1),mdd=round(r['mdd']*100,2),turn=round(r['turn'],2),rar=round(x,3),C1=round(C1),C2=round(C2),N=round(N,2),cash=round(c*100),C3=round(C3),C4=round(C4),C5=C5,maxw=maxw,bad=bad,score=round(score,1)))
rows.sort(key=lambda z:-z['score'])
for z in rows: print(z)
print('index',[round(x,2) for x in idx],'Rb',round(Rb*100,2),'bmdd',round(bmdd*100,2))
for k in names: print(k,px[k])
json.dump(dict(px=px,idx=idx,rows=rows,vals={p:res[p]['vals'] for p in res}),open('out4.json','w'))
