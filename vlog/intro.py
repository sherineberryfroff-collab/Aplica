# intro.py salida.mp3 : golpe de intro para « mission durian », hecho con ondas calculadas (no es música ni un sonido de nadie).
# subida de 0,55 s -> golpe grande en el corte -> tres toques -> golpe final con cola. En capas.py se coloca 0,55 s antes del corte.
import sys,subprocess,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
R=48000;PRE=.55;N=int(R*(PRE+2.35));r=np.random.default_rng(7);o=np.zeros((N,2));seco=np.zeros((N,2))
T=lambda d:np.arange(int(d*R))/R
fil=lambda x,f,k:sosfilt(butter(2,f,k,fs=R,output="sos"),x,axis=0)
def pon(x,t,g=1,pan=0,dst=o):
    if x.ndim==1:x=np.stack([x*(1-max(pan,0)),x*(1+min(pan,0))],1)
    i=int((PRE+t)*R);x=x[:N-i];dst[i:i+len(x)]+=x*g
def bum(f0,f1,d):   # tambor grave que cae de tono
    t=T(d);f=f1+(f0-f1)*np.exp(-t*22);return np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*4.2/d))*np.minimum(1,t*900)
def acorde(fs,d,corte):   # metal grave y ancho
    t=T(d);x=np.zeros((len(t),2))
    for f in fs:
        for c,de in((0,1.004),(1,.996),(0,1),(1,1)): x[:,c]+=2*((t*f*de+r.random())%1)-1
    return fil(x/len(fs),corte,"low")*(np.exp(-t*3.4/d)*np.minimum(1,t*160))[:,None]
def toque(f,d=.16): t=T(d);return np.sin(2*np.pi*(f+f*.7*np.exp(-t*60))*t)*np.exp(-t*26)+.35*fil(r.standard_normal(len(t)),[1800,6500],"band")*np.exp(-t*70)
# subida
t=T(PRE);q=t/PRE;ru=r.standard_normal((len(t),2));s=sum(fil(ru,[a,b],"band")*np.clip(1-abs(q*3-i),0,1)[:,None] for i,(a,b) in enumerate(((250,700),(700,1800),(1800,4500),(4000,9000))))
pon(s*(q**2.2)[:,None]*np.minimum(1,(PRE-t)/.02)[:,None],-PRE,.55)
f=140*2**(q*2);pon(np.sin(2*np.pi*np.cumsum(f)/R)*q**3*.25*np.minimum(1,(PRE-t)/.02),-PRE)
# golpes
D,A,F=73.42,110,174.6
pon(bum(170,46,1.1),0,.85);pon(acorde((D,A,2*D,F,2*A),1.15,1500),0,.62);n=T(.25);pon(fil(r.standard_normal((len(n),2)),2500,"high")*np.exp(-n*26)[:,None],0,.3)
for k,(tt,ff) in enumerate(((.60,150),(.78,150),(.96,190))): pon(toque(ff),tt,.55+.06*k,(-.3,.3,0)[k])
pon(bum(190,49,.95),1.2,.95);pon(acorde((D,A,2*D,2*A,2*F),.9,2300),1.2,.75);pon(fil(r.standard_normal((len(n),2)),3000,"high")*np.exp(-n*20)[:,None],1.2,.32)
# sala
c=T(1.1);ir=fil(r.standard_normal((len(c),2)),[250,6000],"band")*np.exp(-c*5.5)[:,None];ir/=np.sqrt((ir**2).sum(0));hu=np.stack([fftconvolve(o[:,i],ir[:,i])[:N] for i in(0,1)],1)
o=np.tanh((o+.22*hu)*1.15);o*=np.minimum(1,(N-np.arange(N))/(.35*R))[:,None]**1.3;o*=.92/abs(o).max()
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(R),"-ac","2","-i","-","-b:a","256k",sys.argv[1]],input=o.astype(np.float32).tobytes(),check=True)
