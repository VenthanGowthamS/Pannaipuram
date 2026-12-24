import os;os.makedirs('out',exist_ok=True)
import numpy as np, fluidsynth, soundfile as sf
from scipy.signal import lfilter, butter, fftconvolve
SR=44100; BAR=2.4; TK=BAR/12; TOTAL=66.0; N=int(SR*TOTAL); rg=np.random.default_rng(5)
D=dict(zip("D4 E4 F#4 G4 A4 B4 D5 E5 F#5 G5 A5 B5 D6 E6 F#6".split(),[62,64,66,67,69,71,74,76,78,79,81,83,86,88,90]))
A=[(0,2,'D5'),(2,1,'E5'),(3,3,'F#5'),(6,2,'A5'),(8,1,'F#5'),(9,3,'E5'),(12,2,'D5'),(14,1,'E5'),(15,2,'F#5'),(17,1,'E5'),(18,6,'D5')]
B=[(0,2,'A5'),(2,1,'B5'),(3,3,'A5'),(6,2,'F#5'),(8,1,'A5'),(9,3,'B5'),(12,3,'D6'),(15,2,'B5'),(17,1,'A5'),(18,2,'F#5'),(20,1,'E5'),(21,3,'D5')]
C=[(0,1,'F#5'),(1,1,'F#5'),(2,1,'F#5'),(3,3,'A5'),(6,1,'E5'),(7,1,'E5'),(8,1,'E5'),(9,3,'F#5'),(12,2,'D5'),(14,1,'E5'),(15,1,'F#5'),(16,1,'E5'),(17,1,'D5'),(18,2,'B4'),(20,1,'D5'),(21,3,'D5')]
ev=[] # t,kind,ch,a,b
CH=dict(sh=0,fl=1,st=2,gt=3,bs=4,pz=5,gl=6,mr=7,sit=8,ts=10,bell=11)
PR=dict(sh=111,fl=73,st=48,gt=24,bs=32,pz=45,gl=9,mr=12,sit=104,ts=49,bell=14)
def note(i,t,d,n,v,slide=0):
    c=CH[i];t=max(0,t+rg.uniform(-.006,.006))
    if slide:
        for k in range(7): ev.append((t+k*.012,'pb',c,int(-slide*4096*(1-k/6)),0))
    ev.append((t,'on',c,n,int(v)));ev.append((t+d,'off',c,n,0))
def mel(i,ph,bar,v,tr=0,leg=.95,orn=True):
    for k,(s,d,n) in enumerate(ph):
        t=bar*BAR+s*TK;m=D[n]+tr;dd=d*TK
        if orn and d>=3 and i in('sh','fl') and k%3==1:   # quick upper turn, folk style
            note(i,t,TK*.42,m+(2 if (m%12) in(2,4,7,9) else 3),v*.8);note(i,t+TK*.45,dd*leg-TK*.45,m,v,1)
        else: note(i,t,dd*leg,m,v,1 if i=='sh' and d>1 else 0)
CHD=dict(D=(38,[62,66,69]),G=(43,[62,67,71]),A=(45,[61,64,69]),Bm=(35,[62,66,71]),E=(40,[64,67,71]),Em=(40,[64,67,71]))
PRG={}
for b,c in enumerate("D D A  D A  D G A D  Bm G  D A  G D  G D  Bm A  D G  G A  D G A D".split()): PRG[b]=c
def band(b,lev=1.0,gt=True,bs=True):
    r,ch=CHD[PRG[b]];t0=b*BAR
    if bs:
        for s,o,v in[(0,0,96),(3,7,70),(5,0,74),(6,0,90),(9,7,76),(11,5 if PRG[b]!='D' else 9,66)]: note('bs',t0+s*TK,TK*1.6,r+o-(0 if r>36 else 0),v*lev)
    if gt:
        for s in range(12):
            if s%3!=1: note('gt',t0+s*TK,TK*1.2,ch[[0,0,1,2,0,1,0,0,2,1,0,2][s]]+(12 if s%6==5 else 0),(62 if s%3==0 else 48)*lev)
def pad(b0,b1,v,i='st'):
    for b in range(b0,b1):
        for n in CHD[PRG[b]][1]: note(i,b*BAR,BAR*1.02,n,v)
# 0-2 dawn
for b in range(3):
    for s,n in[(0,50),(2,57),(4,62),(6,62),(9,50)]: note('sit',b*BAR+s*TK,1.4,n,44)
pad(0,3,46,'ts')
fl=[(2,2,'A5'),(4,1,'B5'),(5,4,'A5'),(9,1,'F#5'),(10,1,'E5'),(11,4,'F#5'),(16,1,'E5'),(17,1,'D5'),(18,3,'E5'),(21,1,'F#5'),(22,1,'A5'),(23,1,'B5'),(24,6,'D6'),(30,2,'B5'),(32,1,'A5')]
for s,d,n in fl: note('fl',s*TK,d*TK*.97,D[n],84 if d>2 else 72,1 if d>2 else 0)
note('bell',.05,3,74,58);note('bell',2.4,3,69,48)
# 3-4 waiting: tip-toe
for b in(3,4):
    for s,n in[(0,62),(3,57),(6,66),(9,57)]: note('pz',b*BAR+s*TK,.2,n,86)
for s,d,n in[(1,1,'A5'),(2,1,'A5'),(4,1,'F#5'),(5,2,'E5'),(13,1,'A5'),(14,1,'A5'),(16,1,'B5'),(17,3,'E5')]: note('fl',3*BAR+s*TK,d*TK*.7,D[n],80)
# 5-8 bus arrives
mel('sh',A,5,104);mel('fl',A,5,70,12,orn=False);mel('sh',B,7,106);mel('fl',B,7,72,orn=False)
# 9-10 heavy bags
for b in(9,10):
    for s,n in[(0,47),(3,50),(6,45),(9,42)]: note('pz',b*BAR+s*TK,.3,n,100);note('mr',b*BAR+s*TK,.3,n+24,70)
for s,d,n in[(1,2,'F#5'),(4,2,'E5'),(7,2,'D5'),(13,1,'D5'),(14,1,'E5'),(16,1,'F#5'),(17,1,'A5'),(18,4,'B5')]: note('fl',9*BAR+s*TK,d*TK*.8,D[n],80)
# 11-12 auto
mel('sh',C,11,104);mel('mr',C,11,80,12,orn=False)
# 13-14 acting driver
mel('mr',B,13,86,orn=False);mel('fl',B,13,84,12,orn=False)
# 15-16 paatti
pad(15,17,58)
for s,d,n in[(0,3,'B4'),(3,3,'D5'),(6,5,'F#5'),(11,1,'E5'),(12,3,'D5'),(15,2,'E5'),(17,1,'F#5'),(18,5,'A5')]: note('fl',15*BAR+s*TK,d*TK,D[n],82,1 if d>2 else 0)
for b in(15,16):
    for s in(0,2,3,5,6,8,9,11): note('gt',b*BAR+s*TK,TK*2,CHD[PRG[b]][1][s%3],56)
# 17-18 doctor
mel('fl',B,17,92);mel('sh',[x for x in B if x[0]>=12],17,84,-12)
# 19-20 children
mel('fl',C,19,92,12);mel('gl',C,19,84,12,orn=False);mel('mr',C,19,70)
# 21-22 feedback
mel('fl',[x for x in A if x[0]<12],21,92);mel('sh',[x for x in B if x[0]>=12],21,96)
# 23-26 everyone
mel('sh',A,23,112);mel('fl',A,23,84,12);mel('sh',B,25,114);mel('fl',B,25,86);mel('gl',B,25,60,12,orn=False);pad(23,27,70);pad(23,27,50,'ts')
for n in(38,50,57,62,66,69,74): note('st' if n>50 else 'bs',27*BAR,1.4,n,84)
note('bell',27*BAR,2,86,80);note('sh',27*BAR,1.0,86,104,1)
for b in(5,6,7,8,11,12,13,14,17,18,19,20,21,22,23,24,25,26): band(b,1.0 if b>10 else .95)
for b in range(5,9): pad(b,b+1,44)
fs=fluidsynth.Synth(samplerate=float(SR),gain=.55);sid=fs.sfload('sf/gu.sf2')
for k,c in CH.items(): fs.program_select(c,sid,0,PR[k])
pan=dict(sh=60,fl=76,st=64,gt=40,bs=64,pz=54,gl=84,mr=48,sit=44,ts=64,bell=70);rev=dict(sh=46,fl=62,st=70,gt=40,bs=8,pz=50,gl=60,mr=45,sit=70,ts=80,bell=90);vol=dict(sh=78,fl=104,st=84,gt=96,bs=108,pz=112,gl=80,mr=92,sit=84,ts=74,bell=84)
for k,c in CH.items(): fs.cc(c,10,pan[k]);fs.cc(c,91,rev[k]);fs.cc(c,7,vol[k]);fs.cc(c,1,18 if k in('sh','fl') else 0)
ev.sort(key=lambda e:(e[0],e[1]=='on'));out=[];pos=0
for t,k,c,a,b in ev:
    n=int(t*SR)
    if n>pos and pos<N: out.append(fs.get_samples(min(n,N)-pos));pos=min(n,N)
    if k=='on': fs.noteon(c,a,b)
    elif k=='off': fs.noteoff(c,a)
    else: fs.pitch_bend(c,a)
if pos<N: out.append(fs.get_samples(N-pos))
mus=np.concatenate(out).reshape(-1,2)[:N].astype(np.float32)/32768
# ---- hand-made village percussion
def tt(d): return np.arange(int(d*SR))/SR
def bp(x,lo,hi): b,a=butter(2,[lo/SR*2,hi/SR*2],'band');return lfilter(b,a,x)
def nz(d): return rg.standard_normal(int(d*SR))
def thom(a=1): t=tt(.42);f=74+62*np.exp(-t*26);return a*(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8)+.25*bp(nz(.42),300,1200)*np.exp(-t*60))      # thavil bass side
def tha(a=1,p=1): t=tt(.16);return a*(sum(w*np.sin(2*np.pi*f*p*t) for f,w in((310,.5),(498,.42),(742,.3),(1015,.2)))*np.exp(-t*30)+.55*bp(nz(.16),1800,6500)*np.exp(-t*75)) # hard finger-cap stroke
def parai(a=1): t=tt(.2);return a*(.7*np.sin(2*np.pi*(188+90*np.exp(-t*45))*t)*np.exp(-t*19)+.9*bp(nz(.2),900,4200)*np.exp(-t*38))
def jal(a=1): t=tt(.22);return a*sum(np.sin(2*np.pi*f*t+f) for f in(5230,6710,8120,9640))*np.exp(-t*20)*.16   # jaalra cymbals
def clap(a=1):
    x=np.zeros(int(.16*SR));
    for o in(0,.011,.021): n=nz(.12)*np.exp(-tt(.12)*42);i=int(o*SR);x[i:i+len(n)]+=n[:len(x)-i]
    return a*bp(x,900,3600)
dr=np.zeros((N,2),np.float32)
def put(x,t,p=.5,g=1.):
    i=int(max(0,t+rg.uniform(-.004,.004))*SR);x=x[:max(0,N-i)];dr[i:i+len(x),0]+=x*g*np.sqrt(1-p)*1.2;dr[i:i+len(x),1]+=x*g*np.sqrt(p)*1.2
def groove(b,l=1.,cl=False,ja=True):
    t0=b*BAR;P=lambda f,s,p=.5,g=1.:put(f,t0+s*TK,p,g*l*rg.uniform(.88,1.06))
    for s,g in((0,1),(5,.6),(6,.9),(9,.55)): P(thom(),s,.5,.62*g)
    for s,g in((2,.7),(3,1),(5,.55),(8,.7),(9,1),(10,.5),(11,.65)): P(tha(1,1 if s%2 else 1.12),s,.36,.26*g)
    for s,g in((0,.6),(3,1),(6,.6),(8,.5),(9,1)): P(parai(),s,.66,.3*g)
    if ja:
        for s in range(0,12,3): P(jal(),s,.7,.34 if s%6 else .22);P(jal(),s+2,.7,.14)
    if cl:
        for s in(3,9): P(clap(),s,.45,.55)
def roll(b,s0=6,l=1.):
    q=np.arange(s0,12,.5)
    for i,s in enumerate(q): put(tha(1,1.0+.02*i),b*BAR+s*TK,.36+.02*i,l*(.1+.2*i/len(q)))
    for s in(9,10,11): put(thom(),b*BAR+s*TK,.5,.4*l)
roll(2,4,1.1)
for b in(3,4):
    for s in(0,3,6,9): put(tha(.6,1.5),b*BAR+s*TK,.6,.12)
roll(4,9,.9)
for b in(5,6,7,8): groove(b)
for b in(9,10):
    for s in(0,6): put(thom(),b*BAR+s*TK,.5,.5)
    for s in(3,9): put(parai(),b*BAR+s*TK,.6,.2)
roll(10,7,1)
for b in(11,12): groove(b,1.05)
for b in(13,14): groove(b,.85)
for b in(15,16):
    for s in(0,6): put(thom(),b*BAR+s*TK,.5,.28)
    for s in(3,9): put(jal(),b*BAR+s*TK,.7,.16)
roll(16,8,.8)
for b in(17,18): groove(b,.95)
for b in(19,20): groove(b,.95,True)
for b in(21,22): groove(b,.9)
roll(22,8,.9)
for b in range(23,27): groove(b,1.15,True)
roll(26,6,1.2);put(thom(1.3),27*BAR,.5,.8);put(clap(1.2),27*BAR,.5,.6);put(jal(1.5),27*BAR,.6,.5)
# small room for drums
ir=nz(.5)*np.exp(-tt(.5)*11);ir2=nz(.5)*np.exp(-tt(.5)*11);ir/=np.sqrt((ir**2).sum());ir2/=np.sqrt((ir2**2).sum())
wet=np.stack([fftconvolve(dr[:,0],ir)[:N],fftconvolve(dr[:,1],ir2)[:N]],1);dr=dr+.13*wet
# ---- place sounds
fx=np.zeros((N,2),np.float32)
def fput(x,t,p=.5,g=1.):
    i=int(t*SR);x=x[:max(0,N-i)];fx[i:i+len(x),0]+=x*g*np.sqrt(1-p);fx[i:i+len(x),1]+=x*g*np.sqrt(p)
def bird(f,n,a=.05):
    o=[]
    for k in range(n): t=tt(.09);o.append(np.sin(2*np.pi*(f*t+900*np.sin(2*np.pi*9*t)/57))*np.sin(np.pi*t/.09)**2);o.append(np.zeros(int(rg.uniform(.04,.1)*SR)))
    return a*np.concatenate(o)
for t in(.3,1.1,1.9,2.6,3.5,4.4,5.4,7.6,9.2,36.1,37.8): fput(bird(rg.uniform(2600,4300),rg.integers(2,6)),t,rg.uniform(.1,.9),.8)
def horn(fs_,d,a=.2):
    t=tt(d);e=np.minimum(1,t/.02)*np.minimum(1,(d-t)/.05);x=sum(np.tanh(1.6*np.sin(2*np.pi*f*t)) for f in fs_);b,a_=butter(2,2600/SR*2);return a*lfilter(b,a_,x)*e
fput(horn((370,466),.22),12.35,.7,.45);fput(horn((370,466),.42),12.65,.7,.45)       # bus
fput(horn((520,),.13),26.8,.35,.35);fput(horn((520,),.13),27.02,.35,.35)            # auto
def whoosh(d=.5,a=.16): t=tt(d);return a*bp(nz(d),400,3000)*np.sin(np.pi*t/d)**2
for t in(7.2,12,14.7,17.2,21.6,26.4,31.2,36,40.8,45.6,50.4,55.2,60): fput(whoosh(),t-.28,.5,.8)
def tap(a=.35): t=tt(.12);return a*(np.sin(2*np.pi*1250*t)+.5*np.sin(2*np.pi*2500*t))*np.exp(-t*55)
for t in(29.1,33.7): fput(tap(),t,.5)
def ding(a=.16): t=tt(.9);return a*(np.sin(2*np.pi*1174.7*t)+.6*np.sin(2*np.pi*1760*t))*np.exp(-t*6)
for t in(19.4,42.1,47.9,53.3): fput(ding(),t,.6,.7)
def ambul(d=2.6):
    t=tt(d);f=np.where((t*1.6)%1<.5,650,870);x=np.sin(2*np.pi*np.cumsum(f)/SR);return .035*x*np.sin(np.pi*np.minimum(1,t/d))

def eng(d):
    t=tt(d);f=62+18*np.minimum(1,t/2)-14*np.clip((t-3.6)/1.4,0,1);x=np.sin(2*np.pi*np.cumsum(f)/SR)+.6*np.sin(4*np.pi*np.cumsum(f)/SR+.4)+.5*bp(nz(d),90,700);return .05*x*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.6)
fput(eng(5.4),12.0,.45,1.)
mix=mus*1.12+dr*.72+fx
b,a=butter(2,32/SR*2,'high');mix=lfilter(b,a,mix,axis=0)
mix/=np.abs(mix).max();mix=np.tanh(mix*1.7)/np.tanh(1.7)
e=np.ones(N);k=int(.9*SR);e[-k:]=np.linspace(1,0,k)**1.5;mix*=e[:,None]
sf.write('out/music.wav',mix*.9,SR)
for q,x in(('mus',mus),('drums',dr),('fx',fx)): print(q,round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1))
