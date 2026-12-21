import json, math, statistics as st, random
rows=[json.loads(l) for f in ['abc/a.jsonl','abc/b.jsonl'] for l in open(f)]
obs={'vida':600,'o2':2150,'mito':2650,'animal':3930}; sig={'vida':300,'o2':300,'mito':400,'animal':300}
def d(r):
    s=0
    for k in obs:
        t=r['t'].get(k)
        if t is None: return 1e9
        s+=((t-obs[k])/sig[k])**2
    return math.sqrt(s)
for r in rows: r['d']=d(r)
rows.sort(key=lambda r:r['d'])
N=len(rows); acc=rows[:max(1,N//10)]
def beta(k,n):
    a,b=k+0.5,n-k+0.5; G=4000; c=[0]*(G+1); s=0
    for i in range(1,G):
        p=i/G; s+=math.exp((a-1)*math.log(p)+(b-1)*math.log(1-p)); c[i]=s
    c[G]=s
    q=lambda f: next(i/G for i in range(G+1) if c[i]>=f*s)
    return q(.025),q(.5),q(.975)
def resumo(sub,nome):
    n=len(sub); out={}
    for k in ['vida','o2','mito','multi','animal','terraA','intel','tec']:
        v=[r['t'][k] for r in sub if k in r['t']]
        lo,me,hi=beta(len(v),n)
        out[k]=(len(v),n,round(me*100),round(lo*100),round(hi*100),round(st.median(v)) if v else None)
    print(nome, 'n=',n)
    for k,v in out.items(): print(f"  {k:7s} {v[0]}/{v[1]}  chance {v[2]}% ({v[3]}-{v[4]}%)  mediana {v[5]}")
resumo(rows,'PRIORI (todas)')
print('distancia max aceita', round(acc[-1]['d'],2))
resumo(acc,'POSTERIOR (10% mais parecidas com a Terra ate os animais)')
for p in ['lv','lf','lo','lm','multiK','sigK']:
    pr=[r['th'][p] for r in rows]; po=[r['th'][p] for r in acc]
    q=lambda v,f: sorted(v)[int(f*(len(v)-1))]
    print(f"{p:6s} priori mediana {q(pr,.5):.2f}  posterior mediana {q(po,.5):.2f} (50%: {q(po,.25):.2f}-{q(po,.75):.2f})")
# condicionando em tec tambem (vies de selecao)
acc2=[r for r in acc if 'tec' in r['t']]
print('aceitas com tec', len(acc2))
