import json, math, statistics as st, sys
files=sys.argv[1:] or ['abc/v1.jsonl','abc/v2.jsonl']
rows=[json.loads(l) for f in files for l in open(f)]
n=len(rows)
def beta(k,n):
    a,b=k+0.5,n-k+0.5; G=4000; c=[0]*(G+1); s=0
    for i in range(1,G):
        p=i/G; s+=math.exp((a-1)*math.log(p)+(b-1)*math.log(1-p)); c[i]=s
    c[G]=s; q=lambda f: next(i/G for i in range(G+1) if c[i]>=f*s); return q(.025),q(.5),q(.975)
for k in ['vida','o2','mito','multi','animal','terraA','intel','tec']:
    v=[r['t'][k] for r in rows if k in r['t']]; lo,me,hi=beta(len(v),n)
    print(f"{k:7s} {len(v)}/{n} {round(me*100)}% ({round(lo*100)}-{round(hi*100)}%) mediana {round(st.median(v)) if v else '-'}")
S=[r['st'] for r in rows if r['st']]
med=lambda v: (sorted(v)[len(v)//2] if v else None)
print('dur', med([s['durMed'] for s in S if s['durMed']]), 'fracExt', med([s['fracExt'] for s in S if s['fracExt'] is not None]))
sk=[s['skew'] for s in S if s['skew'] is not None]; print('skew>0', sum(x>0 for x in sk), '/', len(sk))
rec=[x for s in S for x in s['rec']]; print('rec med', med(rec), len(rec))
ints=[x for s in S for x in s['ints'] if x>0]
E0=math.log10(0.02); nb=16; bins=[0]*nb
for x in ints:
    b=min(nb-1,int((math.log10(x)-E0)/(0-E0)*nb))
    if b>=0: bins[b]+=1
dens=[]
for b,c in enumerate(bins):
    lo=10**(E0+b*(-E0)/nb); hi=10**(E0+(b+1)*(-E0)/nb); dens.append((math.sqrt(lo*hi),c,c/(hi-lo)))
mode=max(range(nb),key=lambda b:dens[b][2])
pts=[(math.log10(d[0]),math.log10(d[2])) for d in dens[mode:] if d[1]>2]
k=len(pts); sx=sum(p[0] for p in pts); sy=sum(p[1] for p in pts); sxx=sum(p[0]**2 for p in pts); sxy=sum(p[0]*p[1] for p in pts)
print([d[1] for d in dens]); print('cauda expoente', round(-(k*sxy-sx*sy)/(k*sxx-sx*sx),2), 'frac>0.5', round(sum(x>0.5 for x in ints)/max(1,len(ints)),4))
print('bolas', sum(r.get('bolas',0)>0 for r in rows),'/',n)
