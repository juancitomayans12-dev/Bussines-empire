"""Música y efectos sintetizados desde cero + voz -> work/<id>.audio.wav"""
import json, subprocess, sys, wave, numpy as np
SR=44100
rd=lambda f:np.frombuffer(wave.open(f).readframes(10**9),np.int16)/32768
T=lambda d:np.arange(int(d*SR))/SR
def lp(x,k): # paso bajo por FFT
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F/(1+(f/k)**4),len(x))
rng=np.random.default_rng(7); N=lambda d:rng.standard_normal(int(d*SR))
def bell(f=392,d=2.6): t=T(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*k) for m,a,k in[(.5,.5,1.2),(1,.6,1.6),(1.19,.35,2.2),(2,.25,3),(2.74,.18,4.5)])*.5
def fx(n):
    if n=='bell':return bell()
    if n=='bell2':return np.concatenate([np.zeros(int(1.1*SR)),bell()])
    if n=='knock':
        o=np.zeros(int(1.3*SR))
        for i in range(3):
            t=T(.16);k=(np.sin(2*np.pi*150*t)+.6*np.sin(2*np.pi*310*t))*np.exp(-t*38);j=int((.1+i*.32)*SR);o[j:j+len(k)]+=k
        return o*.8
    if n=='hit':t=T(1.7);return (np.sin(2*np.pi*(48*t+18*(1-np.exp(-t*9))))*np.exp(-t*2.6)+.25*lp(N(1.7),900)*np.exp(-t*9))*.85
    if n=='whoosh':t=T(.55);return lp(N(.55),1800)*np.sin(np.pi*t/.55)**2*.45
    if n=='rain':t=T(5);return lp(N(5),5000)*.07*np.minimum(1,(5-t)*2)*np.minimum(1,t*3)
    if n=='door':t=T(.9);return np.sign(np.sin(2*np.pi*np.cumsum(55+45*np.sin(t*7))/SR))*lp(N(.9),1500)*.22*np.sin(np.pi*t/.9)
    if n=='rumble':t=T(2);return lp(N(2),75)*2.6*np.sin(np.pi*t/2)
    if n=='pop':t=T(.16);return np.sin(2*np.pi*(420*t+1700*t*t))*np.exp(-t*20)*.5
    if n=='bark':
        o=np.zeros(int(.7*SR))
        for i in(0,.28):
            t=T(.15);f=520-1400*t;k=np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/SR)+.7*N(.15)[:len(t)])*np.sin(np.pi*t/.15)*.28;j=int((.05+i)*SR);o[j:j+len(k)]+=lp(k,2400)
        return o
    if n=='camera':
        o=np.zeros(int(.4*SR))
        for i in(0,.13):t=T(.06);k=N(.06)[:len(t)]*np.exp(-t*90)*.5;j=int(i*SR);o[j:j+len(k)]+=k
        return o
    if n=='squeak':t=T(.42);f=900+500*np.sin(np.pi*t/.42)+60*np.sin(2*np.pi*30*t);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/.42)*.33
    if n=='heart':
        o=np.zeros(int(2.2*SR))
        for i in(0,.22,.95,1.17):t=T(.2);k=np.sin(2*np.pi*52*t)*np.exp(-t*17);j=int((.05+i)*SR);o[j:j+len(k)]+=k
        return o
    raise KeyError(n)
def music(d,seed,mood):
    g=np.random.default_rng(seed);out=np.zeros(int((d+4)*SR));root=220*2**(g.integers(-3,3)/12)
    sc,bpm=((0,2,4,7,9,12,14),112) if mood=='alegre' else ((0,2,3,7,8,12,14),76)
    b=60/bpm;ch=[(0,3,7),(-4,0,3),(-7,-4,0),(-5,-1,2)] if mood!='alegre' else [(0,4,7),(-3,0,4),(-7,-3,0),(-5,-1,2)]
    def add(s,t,v):
        j=int(t*SR);e=min(len(out),j+len(s));out[j:e]+=s[:e-j]*v
    bar=b*4;k=0;t0=0
    while t0<d:
        t=T(bar+.6);env=np.minimum(1,t/.8)*np.minimum(1,(bar+.6-t)/.6)
        for n in ch[k%4]:
            f=root/2*2**(n/12);add((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*1.004*t)+.18*np.sin(4*np.pi*f*t))*env,t0,.06)
        t=T(bar);add(np.sin(2*np.pi*root/4*2**(ch[k%4][0]/12)*t)*np.exp(-t*1.1),t0,.16)
        t0+=bar;k+=1
    mot=[int(g.integers(0,len(sc))) for _ in range(8)];i=0;t0=b
    while t0<d-1:
        if g.random()<(.85 if mood=='alegre' else .68):
            n=sc[mot[i%8]] if i%16<12 else sc[g.integers(0,len(sc))];t=T(1.5);f=root*2*2**(n/12)
            add((np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*f*3*t)*np.exp(-t*9))*np.exp(-t*(6 if mood=='alegre' else 3.2)),t0,.085)
        t0+=b/2 if mood=='alegre' else b;i+=1
    out=out[:int(d*SR)];dl=int(.29*SR);w=out.copy();w[dl:]+=.35*out[:-dl];w[2*dl:]+=.16*out[:-2*dl];return w
S=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./stories.js')))"]))
for st in S:
    if sys.argv[1:] and st['id'] not in sys.argv[1:]:continue
    tl=json.load(open(f"work/{st['id']}.json"));n=int(tl['total']*SR);v=np.zeros(n);e=np.zeros(n)
    def add(b,s,t,g=1):
        j=int(t*SR);z=min(n,j+len(s))
        if z>j:b[j:z]+=s[:z-j]*g
    for i,(c,m) in enumerate(zip(st['scenes'],tl['scenes'])):
        s=rd(f"work/{st['id']}_{i:02d}.wav");s=s/max(.05,np.sqrt(np.mean(s[abs(s)>.02]**2)))*.17
        if c['v']=='raro':
            w=np.concatenate([s,np.zeros(int(.5*SR))])
            for q,a in((.09,.4),(.2,.25),(.34,.13)):k=int(q*SR);w[k:k+len(s)]+=s*a
            s=w
        add(v,s,m['start']+m['lead'])
        for x in c.get('sfx',[]):add(e,fx(x),m['start'],.42)
    mu=music(tl['total'],int(st['id'])*31,'alegre' if st['id'] in('08','10') else 'misterio')
    k=int(.12*SR);en=np.convolve(abs(v),np.ones(k)/k,'same') if 0 else lp(abs(v),6)
    mix=v+e+mu*.8*(1-.5*np.clip(en/.08,0,1));mix[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR))
    mix=np.tanh(mix*1.15);o=(np.clip(mix,-1,1)*32000).astype(np.int16)
    w=wave.open(f"work/{st['id']}.audio.wav",'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(o.tobytes());w.close();print(st['id'],'audio ok',flush=True)
