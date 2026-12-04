# Aligns every script paragraph to the narration using the silences of the TTS audio (DP over pauses).
# usage: python3 tools/align_script.py   (needs build/rms.npy = 10ms RMS of narration.wav)
import re, json, numpy as np, sys
rms=np.load('build/rms.npy'); n=len(rms); thr=0.004
voiced=(rms>=thr).astype(np.float32)
cum=np.concatenate([[0],np.cumsum(voiced)])*0.01
t=open('data/script.txt',encoding='utf-8-sig').read().replace('\r','')
paras=[p.strip().replace('**','') for p in re.split(r'\n\s*\n',t) if p.strip()]
L=np.array([len(re.sub(r'[\s“”"।?,]','',p)) for p in paras],dtype=float)
# silences >=0.12
sils=[];i=0
while i<n:
    if rms[i]<thr:
        j=i
        while j<n and rms[j]<thr: j+=1
        if (j-i)>=12 and i>0 and j<n: sils.append((i*0.01,j*0.01))
        i=j
    else: i+=1
S=len(sils); print('cands',S)
first=next(i for i in range(n) if rms[i]>=thr)*0.01
last=(n-next(i for i in range(n) if rms[n-1-i]>=thr))*0.01
# boundaries: index -1 = start, S = end. boundary b time range: start at end of sil (b-1's end) etc.
def seg_speech(b0,b1): # from boundary b0 to b1
    t0 = first if b0<0 else sils[b0][1]
    t1 = last if b1>=S else sils[b1][0]
    return cum[int(t1*100)]-cum[int(t0*100)]
rate=cum[-1]/L.sum(); print('rate s/char',rate)
P=len(paras)
INF=1e18
lam=1.2
dp=np.full((P+1,S+2),INF); bk=np.zeros((P+1,S+2),dtype=int)
# dp[j][b+1]: first j paragraphs finished, last boundary at b (b=-1 start). 
dp[0][0]=0
silbonus=[min(s[1]-s[0],1.5) for s in sils]
for j in range(1,P+1):
    e=L[j-1]*rate
    for b in range(-1,S+1):
        if j<P and b>=S: continue
        if j==P and b!=S: continue
        if j<P and b<0: continue
        # previous boundary b0<b
        b0s=np.arange(-1,b)
        prev=dp[j-1][b0s+1]
        if prev.min()>=INF: continue
        sp=np.array([seg_speech(x,b) for x in b0s])
        c=(np.log((sp+0.12)/(e+0.12)))**2*3
        tot=prev+c
        k=int(np.argmin(tot)); dp[j][b+1]=tot[k]-(lam*silbonus[b] if 0<=b<S else 0); bk[j][b+1]=b0s[k]
# backtrack
b=S; bounds=[S]
for j in range(P,0,-1):
    b0=bk[j][b+1]; bounds.append(b0); b=b0
bounds=bounds[::-1]  # P+1 entries: bounds[0]=-1
out=[]
for j in range(P):
    b0,b1=bounds[j],bounds[j+1]
    t0=first if b0<0 else sils[b0][1]
    t1=last if b1>=S else sils[b1][0]
    sl=0 if b1>=S else sils[b1][1]-sils[b1][0]
    out.append(dict(i=j,start=round(float(t0),3),end=round(float(t1),3),text=paras[j],sp=round(float(seg_speech(b0,b1)),2),exp=round(float(L[j]*rate),2),sil=round(float(sl),2)))
json.dump(out,open('data/align.json','w'),ensure_ascii=False,indent=0)
bad=[o for o in out if abs(np.log((o['sp']+.12)/(o['exp']+.12)))>0.45]
print('bad',len(bad))
for o in bad: print(o['i'],o['start'],o['end'],o['sp'],o['exp'],o['text'][:20])
print('min boundary sil',min(o['sil'] for o in out[:-1]))
print([ (o['i'],o['sil']) for o in out if o['sil']<0.4][:40])
