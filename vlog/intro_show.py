# intro_show.py plato|trailer salida.mp3 : intro de espectáculo para « mission durian », hecha entera con ondas calculadas.
# El golpe principal cae a los PRE segundos: en capas.py se coloca PRE antes del corte.
import sys,subprocess,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
MODO,SAL=sys.argv[1:3];R=48000;PRE=1.0;DUR=2.7;N=int(R*(PRE+DUR));r=np.random.default_rng(11);o=np.zeros((N,2));sec=np.zeros((N,2))
T=lambda d:np.arange(int(d*R))/R
fil=lambda x,f,k="band":sosfilt(butter(2,f,k,fs=R,output="sos"),x,axis=0)
ruido=lambda d:r.standard_normal((int(d*R),2))
def pon(x,t,g=1.,pan=0.,sala=1.):
    if x.ndim==1:x=np.stack([x*(1-max(pan,0)),x*(1+min(pan,0))],1)
    i=int((PRE+t)*R);x=x[max(0,-i):N-i];i=max(i,0);o[i:i+len(x)]+=x*g;sec[i:i+len(x)]+=x*g*sala
nota=lambda n:440*2**((n-69)/12)
def metal(ns,d,brillo=1.,ataque=.03):   # sección de metales: armónicos que se abren con el ataque, tres músicos por nota
    t=T(d);x=np.zeros((len(t),2));env=np.minimum(1,t/ataque)*np.minimum(1,(d-t)/.05).clip(0)*(.72+.28*np.exp(-t*9));ab=(.35+.65*np.minimum(1,t/(ataque*2.2)))*brillo
    for n in ns:
        for v in range(3):
            f=nota(n)*(1+(v-1)*.0028+.0035*np.minimum(1,t/.35)*np.sin(2*np.pi*(5.3+.3*v)*t+v)-.02*np.exp(-t*55));p=2*np.pi*np.cumsum(f)/R+r.random()*6
            y=sum(np.sin(h*p)*np.exp(-(h-1)/(1.2+5.2*ab))/(1+.12*h) for h in range(1,15) if nota(n)*h<13000);q=.5+.36*(v-1)
            x[:,0]+=y*(1-q);x[:,1]+=y*q
    return np.tanh(x*env[:,None]/len(ns)**.75*.8)
def caja(d=.09): t=T(d);return (fil(ruido(d),[1400,9000])*np.exp(-t*42)[:,None]+.5*(np.sin(2*np.pi*205*t)*np.exp(-t*45))[:,None])
def redoble(t0,t1,g0,g1,paso=.031):
    t=t0
    while t<t1: q=(t-t0)/(t1-t0);pon(caja(),t,(g0+(g1-g0)*q**1.8)*(.85+.3*r.random()),.15*r.standard_normal(),.6);t+=paso*(1+.12*r.standard_normal())
def plato(d=2.2,g=1.):   # platillo: ruido agudo con parciales metálicos
    t=T(d);x=fil(ruido(d),3200,"high")*(np.exp(-t*2.3)+.8*np.exp(-t*16))[:,None]
    for f in 3150+r.random(34)*7600: x+=(.05*np.sin(2*np.pi*f*t+r.random()*6)*np.exp(-t*(2+3*r.random())))[:,None]*(.6+.8*r.random(2))
    return x*g*np.minimum(1,t/.002)[:,None]
def timbal(n,d=.9): t=T(d);f=nota(n)*(1+.5*np.exp(-t*38));p=2*np.pi*np.cumsum(f)/R;return np.tanh(1.6*(np.sin(p)*np.exp(-t*4)+.45*np.sin(1.5*p)*np.exp(-t*7)+.25*np.sin(1.99*p)*np.exp(-t*10)))*np.minimum(1,t/.002)
def bombo(d=1.2): t=T(d);return np.tanh(2.4*np.sin(2*np.pi*np.cumsum(43+130*np.exp(-t*24))/R)*np.exp(-t*3.6))*np.minimum(1,t*900)
def aplauso(t0,t1,g):   # palmas sueltas, muchas
    for _ in range(int((t1-t0)*330)):
        t=t0+(t1-t0)*r.random();q=min(1,(t-t0)/.35)
        d=.035;u=T(d);f=700+1500*r.random();pon(fil(r.standard_normal(len(u)),[f,f*2.4])*np.exp(-u*(110+90*r.random())),t,g*q*(.35+.65*r.random()),1.6*r.random()-.8,.9)
def brillitos(t0,t1,g,n=26):   # campanitas que suben
    esc=[0,2,4,7,9]
    for k in range(n): t=t0+(t1-t0)*k/n;f=nota(84+12*(k//5%3)+esc[k%5]);u=T(.5);pon((np.sin(2*np.pi*f*u)+.4*np.sin(2*np.pi*f*2.76*u)*np.exp(-u*20))*np.exp(-u*9),t,g*(.5+.5*k/n),.9*np.sin(k*1.7),1.3)
if MODO=="plato":   # presentación de plató: redoble, fanfarria « ta, ta-ta, taaa », platillos y aplausos
    redoble(-.95,-.02,.05,.62);pon(fil(ruido(.9),2500,"high")*(T(.9)/.9)[:,None]**3,-.9,.3)
    A,B,C=[48,60,64,67,72],[53,60,65,69,72],[48,55,60,67,72,76,79]
    for t,ac,d,b in((0,A,.24,1),(.32,A,.13,.85),(.48,B,.13,.9),(.64,C,1.35,1.15)): pon(metal(ac,d,b,.022 if d<.3 else .035),t,1.05 if d<1 else .85);pon(timbal(36 if t!=.48 else 41),t,.42 if d<1 else .7)
    pon(plato(1.2),0,.5);pon(bombo(.6),0,.6);pon(plato(2.3),.64,.5);pon(bombo(),.64,.75);redoble(.70,1.5,.16,.07);aplauso(.72,2.6,.5);brillitos(.66,1.35,.07)
else:   # gran gala: timbales, golpe enorme, fanfarria que sube y lluvia de brillos
    k=-.95
    while k<-.02: q=(k+.95)/.95;pon(timbal(38,.4),k,.10+.42*q**2,.2*np.sin(k*40),.8);k+=.062-.02*q
    pon(fil(ruido(.95),[600,7000])*((T(.95)/.95)[:,None]**3.2),-.95,.42);pon(bombo(1.5),0,1);pon(plato(2.4),0,.5)
    pon(metal([38,50,57,62],1.0,1.25,.05),0,.72);pon(metal([62,66,69],.2,1),.42,.55);pon(metal([64,67,71],.2,1),.63,.58);pon(metal([66,69,74],.2,1.05),.84,.6)
    pon(metal([38,50,57,62,66,69,74,78],1.15,1.25,.03),1.06,.78);pon(bombo(1.3),1.06,.95);pon(timbal(38),1.06,.6);pon(plato(1.7),1.06,.5);brillitos(.1,1.05,.075,24);brillitos(1.08,1.8,.09,22);aplauso(1.2,2.6,.32)
c=T(1.5);ir=fil(ruido(1.5),[220,7000])*np.exp(-c*4.2)[:,None];ir[:int(.012*R)]=0;ir/=np.sqrt((ir**2).sum(0))
o+=.26*np.stack([fftconvolve(sec[:,i],ir[:,i])[:N] for i in(0,1)],1)
o=np.tanh(o/np.percentile(abs(o),99.7)*.95);o*=np.clip((N-np.arange(N))/(.55*R),0,1)[:,None]**1.2;o*=.92/abs(o).max()
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(R),"-ac","2","-i","-","-b:a","256k",SAL],input=o.astype(np.float32).tobytes(),check=True)
