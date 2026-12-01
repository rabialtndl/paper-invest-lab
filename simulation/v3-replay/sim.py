import numpy as np, json
names=['AG','BE','KT','ET','MB']
start={'AG':40,'BE':120,'KT':250,'ET':25,'MB':60}
ret={ # daily % change
'AG':[0.5,0.3,-0.2,0.4,0.2,0.3,-2.0,0.5,0.8,0.6],
'BE':[1.0,-0.5,1.2,-1.0,0.8,0.5,-4.0,1.5,1.0,1.2],
'KT':[2.0,1.5,-1.0,-5.0,1.0,8.0,-7.0,2.0,3.0,1.0],
'ET':[-0.5,0.2,0.4,-0.3,-1.0,-0.5,-6.0,0.5,1.0,0.5],
'MB':[0.3,0.2,0.5,4.0,1.0,-0.5,-5.0,2.0,1.5,0.5]}
CASH=0.10 # % per day deposit
FEE=0.001
D=10
px={k:[start[k]] for k in names}
for k in names:
    for r in ret[k]: px[k].append(round(px[k][-1]*(1+r/100),2))
idx=[100]
for d in range(D): idx.append(idx[-1]*(1+np.mean([ret[k][d] for k in names])/100))
# strategies: target weights per day (decided before day d, d=0..9), weights sum<=1 rest cash
def W(**kw): 
    w={k:0 for k in names}; w.update(kw); return w
eq=W(AG=.2,BE=.2,KT=.2,ET=.2,MB=.2)
strat={}
strat['Can']=[W(KT=1.0)]*10                      # all-in tech (no cap, practice to illustrate) -> in rated: cap 40%
strat['Elif']=[W(AG=.25,BE=.2,KT=.15,ET=.1,MB=.2)]*3+[W(AG=.25,BE=.2,KT=.1,ET=.1,MB=.25)]*7
strat['Mert']=[W(AG=.1,MB=.1)]*10                # 80% cash
strat['Zeynep']=[eq]*10                          # index-like
strat['Ahmet']=[eq]*3+[W(MB=.4,KT=.2,AG=.2,BE=.2)]*2+[W(MB=.4,KT=.4,BE=.2)]+[W(KT=.4,MB=.4,BE=.2)]+[W(KT=.4,MB=.4,BE=.2)]*3 # momentum chaser
strat['Deniz']=[eq]*7+[W()]*3                    # panic sells after day 7 crash
strat['Selin']=[W(AG=.2,BE=.2,KT=.2,ET=.2,MB=.2)]*3+[W(AG=.25,BE=.2,KT=.1,ET=.15,MB=.3)]*7 # tilts to bank after rate news (day4 news shown morning)
strat['Burak']=[W(AG=.5,MB=.5)]*5+[W(KT=1.0)]+[W(AG=.5,MB=.5)]*4  # lucky all-in day 6 then out
strat['Ayse']=[W(AG=.15,BE=.15,KT=.1,ET=.1,MB=.1)]*10  # 40% cash
strat['Emre']=[W(KT=.4,BE=.3,MB=.3),W(AG=.4,ET=.3,MB=.3),W(KT=.4,BE=.3,ET=.3),W(AG=.4,BE=.3,KT=.3),W(MB=.4,KT=.3,ET=.3),W(BE=.4,AG=.3,ET=.3),W(KT=.4,MB=.3,AG=.3),W(ET=.4,BE=.3,KT=.3),W(MB=.4,AG=.3,KT=.3),W(BE=.4,ET=.3,MB=.3)] # churner
def run(ws):
    v=100000.0; vals=[v]; prev={k:0 for k in names}; turnover=0; drets=[]
    for d in range(D):
        w=ws[d]
        tr=sum(abs(w[k]-prev[k]) for k in names)
        turnover+=tr
        v_after=v*(1-FEE*tr)
        cashw=1-sum(w.values())
        r=sum(w[k]*ret[k][d]/100 for k in names)+cashw*CASH/100
        v2=v_after*(1+r)
        drets.append(v2/v-1)
        # drift weights
        prev={k:(w[k]*(1+ret[k][d]/100))/(1+r) for k in names}
        v=v2; vals.append(v)
    vals=np.array(vals); peak=np.maximum.accumulate(vals); mdd=((peak-vals)/peak).max()
    return dict(final=v,ret=v/100000-1,vol=np.std(drets,ddof=1)*np.sqrt(252),mdd=mdd,turn=turnover,vals=list(vals),drets=drets)
bench=run([eq]*10)
res={p:run(strat[p]) for p in strat}
for p,r in res.items(): print(p, round(r['final']), f"{r['ret']*100:.2f}% vol {r['vol']*100:.1f}% mdd {r['mdd']*100:.2f}% turn {r['turn']:.2f}")
print('idx',[round(x,2) for x in idx])
for k in names: print(k,px[k])
json.dump({'px':px,'idx':idx,'res':{p:{k:v for k,v in r.items()} for p,r in res.items()},'strat':{p:strat[p] for p in strat}},open('/home/claude/v3/out.json','w'),default=float)
