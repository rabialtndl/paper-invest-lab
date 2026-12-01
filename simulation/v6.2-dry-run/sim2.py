import math, json, datetime as dt
FEE=0.002; START=100000; MINBUY=5000
days=[dt.date(2026,12,9),dt.date(2026,12,10),dt.date(2026,12,11),dt.date(2026,12,14),dt.date(2026,12,15)]
P={'FKANM':[120.00,121.50,120.80,122.40,123.10],
   'FKKRE':[45.00,44.10,40.20,39.50,41.30],
   'FKBGZ':[80.00,86.40,92.00,45.10,45.80],  # 1:1 bonus ex-date Dec14
   'XU':[10000,10080,9850,9900,10010]}
BASE_XU=9950.0  # fictional close on Dec 8
DEP=0.40
hol=[]
def exec_date(ts):
    d=ts.date()
    if ts.weekday()<5 and ts.hour<18 and d not in hol and d in days: return d
    n=d+dt.timedelta(days=1)
    while n.weekday()>=5 or n in hol: n+=dt.timedelta(days=1)
    return n
def px(t,d): return P[t][days.index(d)]
T=lambda s: dt.datetime.strptime(s,'%Y-%m-%d %H:%M')
orders=[ # ts, code, group, side, ticker, amountTL, sell_lots
 (T('2026-12-09 09:40'),'K01','A','Al','FKANM',30000,None),
 (T('2026-12-09 10:05'),'K01','A','Al','FKKRE',20000,None),
 (T('2026-12-09 12:00'),'K02','A','Al','FKBGZ',40000,None),
 (T('2026-12-09 13:00'),'K03','B','Al','FKANM',3000,None),
 (T('2026-12-09 13:05'),'K03','B','Sat','FKKRE',None,100),
 (T('2026-12-10 11:00'),'K03','B','Al','FKKRE',60000,None),
 (T('2026-12-10 15:30'),'K02','A','Al','FKBGZ',10000,None),
 (T('2026-12-11 18:40'),'K01','A','Sat','FKKRE',None,'Hepsi'),
 (T('2026-12-14 00:00'),'K02','A','Bedelsiz','FKBGZ',None,None),  # admin row ex-date
 (T('2026-12-14 11:00'),'K01','A','Al','FKBGZ',15000,None),
 (T('2026-12-15 16:00'),'K02','A','Sat','FKBGZ',None,600),
 (T('2026-12-15 17:50'),'K03','B','Sat','FKKRE',None,'Hepsi'),
]
rows=[]; hold={}; cost={}; cash={k:START for k in ['K01','K02','K03','K04']}; realized={k:0.0 for k in cash}
for ts,c,g,side,t,amt,sl in orders:
    d=exec_date(ts); p=px(t,d); key=(c,t); h=hold.get(key,0); cb=cost.get(key,0.0)
    r=dict(ts=str(ts),code=c,grp=g,side=side,tic=t,amt=amt,sl=sl,exec=str(d),price=p,held_before=h,cash_before=round(cash[c],2))
    if side=='Bedelsiz':
        lots=h; r.update(lots=lots,gross=0,fee=0,cash_eff=0,valid='E',note='1:1 bonus: lots doubled, cost unchanged')
        hold[key]=h+lots
    elif side=='Al':
        lots=math.floor(amt/(p*(1+FEE))); gross=round(lots*p,2); fee=round(gross*FEE,2); eff=-(gross+fee)
        valid='E' if (amt>=MINBUY and -eff<=cash[c]) else 'H'
        r.update(lots=lots,gross=gross,fee=fee,cash_eff=round(eff,2),valid=valid)
        if valid=='E': hold[key]=h+lots; cost[key]=cb+gross+fee; cash[c]+=eff
    else:
        want=h if sl=='Hepsi' else min(sl,h); gross=round(want*p,2); fee=round(gross*FEE,2); eff=gross-fee
        valid='E' if want>0 else 'H'
        r.update(lots=-want,gross=gross,fee=fee,cash_eff=round(eff,2),valid=valid)
        if valid=='E':
            avg=cb/h; rp=round(gross-fee-avg*want,2); r.update(avg_cost=round(avg,4),realized=rp)
            realized[c]+=rp; hold[key]=h-want; cost[key]=cb-avg*want; cash[c]+=eff
    r['cash_after']=round(cash[c],2); rows.append(r)
for r in rows: print(r)
print('cash',{k:round(v,2) for k,v in cash.items()}); print('realized',realized)
# daily values
def lots_on(c,t,d):
    s=0
    for r in rows:
        if r['code']==c and r['tic']==t and r['valid']=='E' and r['exec']<=str(d): s+=r['lots']
    return s
def cash_on(c,d):
    return START+sum(r['cash_eff'] for r in rows if r['code']==c and r['valid']=='E' and r['exec']<=str(d))
daily={}
for c in cash:
    daily[c]=[]
    for d in days:
        hv=sum(lots_on(c,t,d)*px(t,d) for t in ['FKANM','FKKRE','FKBGZ'])
        tot=cash_on(c,d)+hv; daily[c].append((str(d),round(cash_on(c,d),2),round(hv,2),round(tot,2),round((tot/START-1)*100,3)))
for c in daily: print(c,daily[c])
for i,d in enumerate(days):
    print(d,'XU',round((P['XU'][i]/BASE_XU-1)*100,3),'dep',round(((1+DEP)**(((d-dt.date(2026,12,8)).days)/365)-1)*100,3))
# positions end with avg & unrealized
for (c,t),h in hold.items():
    if h>0:
        avg=cost[(c,t)]/h; last=P[t][-1]; print('POS',c,t,h,round(avg,4),last,round(h*last,2),'unreal',round(h*last-cost[(c,t)],2),'chg%',round((last/avg-1)*100,2))
# V6.1 avg formula (denominator only 'Al') for K02 FKBGZ
buys=[r for r in rows if r['code']=='K02' and r['tic']=='FKBGZ' and r['side']=='Al']
num=sum(r['gross'] for r in buys); den=sum(r['lots'] for r in buys)
print('V6.1 avg K02',num/den,'correct',num/(den*2))
# triggers by day for A positions using correct avg
for c in ['K01','K02']:
    for t in ['FKANM','FKKRE','FKBGZ']:
        for i,d in enumerate(days):
            l=lots_on(c,t,d)
            if l>0:
                bl=[r for r in rows if r['code']==c and r['tic']==t and r['valid']=='E' and r['exec']<=str(d) and r['side']=='Al']
                g=sum(r['gross']+r['fee'] for r in bl); bonus=sum(r['lots'] for r in rows if r['code']==c and r['tic']==t and r['side']=='Bedelsiz' and r['exec']<=str(d))
                L=sum(r['lots'] for r in bl)+bonus
                avg=g/L; ch=(P[t][i]/avg-1)*100
                print('TRIG',c,t,d,l,round(avg,3),P[t][i],round(ch,2))
