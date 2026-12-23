# ดนตรีและเสียงประกอบสังเคราะห์เอง (ไม่มีลิขสิทธิ์) 120 BPM, 46 วินาที
import numpy as np, wave
SR=48000; DUR=46.0; N=int(SR*DUR); L=np.zeros(N); R=np.zeros(N); mL=np.zeros(N); mR=np.zeros(N)
rng=np.random.default_rng(7)
def add(sig,t,g=1,pan=0,bus='s'):
    i=int(t*SR); 
    if i<0 or i>=N: return
    s=sig[:N-i]*g; a,b=(L,R) if bus=='s' else (mL,mR); a[i:i+len(s)]+=s*np.sqrt((1-pan)/2)*1.414; b[i:i+len(s)]+=s*np.sqrt((1+pan)/2)*1.414
T=lambda d:np.arange(int(SR*d))/SR
def env(d,a=.004,k=6): t=T(d); return np.minimum(t/a,1)*np.exp(-k*t)
def lp(x,fc):  # one-pole ผ่าน FFT ให้เร็ว
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/np.sqrt(1+(f/fc)**4),len(x))
def hp(x,fc): X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*(f/fc)**2/np.sqrt(1+(f/fc)**4),len(x))
def kick(): t=T(.32); return np.sin(2*np.pi*(48*t+ (150-48)/38*(1-np.exp(-38*t))))*np.exp(-9*t)
def hat(d=.05): return hp(rng.normal(size=int(SR*d)),7000)*np.exp(-T(d)*70)*.5
def clap(): d=.18; x=hp(lp(rng.normal(size=int(SR*d)),5000),900); t=T(d); e=np.exp(-26*t)+.7*np.exp(-90*np.abs(t-.012)); return x*e*.55
def pluck(f,d=.5): t=T(d); return (np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)*np.exp(-9*t)+.2*np.sin(6*np.pi*f*t)*np.exp(-16*t))*np.exp(-6.5*t)*np.minimum(t/.003,1)
def bass(f,d=.42): t=T(d); return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t)))*np.exp(-3.2*t)*np.minimum(t/.006,1)
m=lambda n:440*2**((n-69)/12)
# คอร์ด: C - G - Am - F (2 วินาทีต่อคอร์ด)
CH=[(36,[60,64,67,72]),(43,[59,62,67,71]),(45,[60,64,69,72]),(41,[60,65,69,72])]
b=0
for bar in range(23):
    t0=bar*2.0; root,ch=CH[bar%4]; full=4<=t0<18.9 or 22.9<=t0+1<43.5; intro=t0<4
    for q in range(4):
        t=t0+q*.5
        if t>=43.9: continue
        if not (18.4<t<22.4) and t>=.5: add(kick(),t,.62,0,'m')
        if (full or t>=22.5) and q%2==1: add(clap(),t,.30,0,'m')
        for h in range(2):
            if t>=2: add(hat(),t+h*.25+(.25 if h==0 else 0)*0,.12 if h==0 else .2,.25,'m')
    pat=[0,2,1,3,2,1,3,2]
    for k in range(8):
        t=t0+k*.25
        if t>=44: continue
        n=ch[pat[(k+bar)%8]]+(12 if k%4==3 else 0); add(pluck(m(n)),t,.13 if not intro else .10,-.35+.7*(k%2),'m')
    for off,d in [(0,.42),(.75,.22),(1.0,.42),(1.5,.3)]:
        if t0+off<44 and t0>=4 and not (18.4<t0+off<22.4): add(bass(m(root)),t0+off,.30,0,'m')
for i,n in enumerate([60,64,67,72,76]): add(pluck(m(n),2.2)*1,44.0+i*.045,.22,-.4+.2*i,'m')
add(bass(m(36),1.4),44.0,.35,0,'m')
# ---- SFX ----
def whoosh(d=.6,lo=400,hi=5000,up=True):
    n=int(SR*d); x=rng.normal(size=n); out=np.zeros(n); K=8
    for k in range(K):
        f=lo*(hi/lo)**((k+.5)/K); c=(k+.5)/K if up else 1-(k+.5)/K; w=np.exp(-((np.linspace(0,1,n)-c)/.2)**2); out+=(lp(x,f*1.5)-lp(x,f*.7))*w
    return out/np.max(np.abs(out))
def click(f=1800,d=.03): t=T(d); return (np.sin(2*np.pi*f*t)+.6*rng.normal(size=len(t)))*np.exp(-160*t)
def thud(): t=T(.35); return np.sin(2*np.pi*(62*t+2.2*(1-np.exp(-30*t))))*np.exp(-11*t)+.25*lp(rng.normal(size=len(t)),900)*np.exp(-30*t)
def pop(f=520): t=T(.13); return np.sin(2*np.pi*(f*t+f*1.2*t*t*3))*np.exp(-24*t)
def ding(f=1318): t=T(.9); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.5*t)+.25*np.sin(2*np.pi*f*2.01*t))*np.exp(-5*t)*np.minimum(t/.002,1)
def buzz(): t=T(.3); return np.tanh(3*np.sin(2*np.pi*118*t))*np.exp(-6*t)
add(thud(),.33,.8)
# เสียงป้ายพลิก
for j in range(3):
    a=.55+j*.28
    for i in range(5):
        for k in range(4+i): add(click(1500+rng.integers(900),.02),a+i*.03+k*.085,.045,rng.uniform(-.5,.2))
    for i in range(8):
        for k in range(5+i): add(click(1500+rng.integers(900),.02),a+.18+i*.05+k*.085,.045,rng.uniform(-.3,.3))
    for k in range(9): add(click(900,.04),1.75+j*.22+k*.15,.13,.45)
for t in (2.0,2.5): add(thud(),t,.45)
add(whoosh(.75,300,6000),4.35,.32)
for i in range(7): add(pop(420+i*45),5.05+i*.045,.12)
add(thud(),5.95,.5); add(pop(300),6.0,.2); add(buzz(),7.0,.26); add(thud(),7.05,.7)
for k in range(8): add(click(2200,.03),7.55+k*.075,.10,.5-k*.1)
add(thud(),8.3,.5); add(ding(1318),8.35,.2)
add(whoosh(.7),9.42,.36); add(thud(),10.45,.55); add(pop(480),10.8,.2)
for i in range(3): add(pop(520+i*90),11.7+i*.16,.18,.4)
for k in range(20): add(click(2600,.02),11.6+k*.043,.09,.2)
add(ding(1568),12.7,.14); add(whoosh(.45,500,4000,False),13.3,.22)
for i in range(7): add(click(1300,.05),14.3+i*.2,.36,-.3+i*.1); add(pop(330+i*38),14.3+i*.2,.17,-.3+i*.1)
add(pop(600),15.55,.18); add(click(1700,.04),16.4,.4); add(whoosh(.35),16.6,.2)
for i in range(3): add(thud(),16.98+i*.22,.32); add(ding([1047,1319,1568][i]),17.0+i*.22,.12)
add(click(1700,.04),18.35,.45); add(whoosh(.8,250,7000),18.38,.42)
# เส้นทางลาก
t=T(1.15); add(np.sin(2*np.pi*(300*t+260*t*t))*np.minimum(t/.05,1)*np.minimum((1.15-t)/.1,1)*.5,19.05,.12)
add(ding(1568),20.15,.18); add(whoosh(1.2,250,3000),20.8,.3)
add(whoosh(.9,300,8000),22.95,.42)
for k in range(12): add(pop(180+k*28),23.0+k*.07,.14,-.6+k*.1)
for t in (25.0,26.15,27.2,28.95): add(whoosh(.45),t,.30); add(click(1400,.04),t+.1,.3,-.6)
for t in np.arange(22.7,30.6,.285): add(lp(rng.normal(size=int(SR*.05)),1400)*np.exp(-T(.05)*80),t,.22,.1 if int(t/.285)%2 else -.1)
add(ding(1047),30.65,.2); add(thud(),30.95,.6)
for k in range(12): add(pop(300+k*42),31.25+k*.075,.15)
add(ding(1568),32.2,.24); add(whoosh(.7,300,4000,False),33.95,.3); add(thud(),34.6,.4)
add(click(1200,.05),35.2,.3); add(click(1000,.06),35.9,.5); add(whoosh(.5),36.4,.28); add(whoosh(.6),37.1,.34); add(thud(),37.75,.6)
for j in range(3):
    for k in range(3+j): add(click(900,.04),38.25+j*.25+k*.13,.16,.4)
    add(ding([1047,1319,1568][j]),38.25+j*.25+(3+j)*.13,.18)
add(whoosh(.6),40.3,.24); add(pop(420),40.65,.24); add(thud(),40.75,.4); add(pop(560),41.4,.2)
# ducking เบา ๆ และรวม
def fin(l,r,peak):
    x=np.stack([l,r],1); x=np.tanh(x*1.1)/1.1; fo=np.ones(N); k=int(SR*1.2); fo[-k:]=np.linspace(1,0,k)**1.5; x*=fo[:,None]; return x/np.max(np.abs(x))*peak
def save(fn,x):
    w=wave.open(fn,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
mu=np.stack([mL,mR],1); print('music rms',np.sqrt((mu**2).mean()),'sfx rms',np.sqrt((np.stack([L,R],1)**2).mean()))
save('mg2/full.wav',fin(mL*.8+L*.95,mR*.8+R*.95,.89))
save('mg2/bed.wav',fin(mL*.8+L*.95,mR*.8+R*.95,.89)*10**(-13/20))
