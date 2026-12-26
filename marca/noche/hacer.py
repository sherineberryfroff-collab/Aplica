# luna (textura de la NASA vía three.js) y nubes de ruido que se repiten sin costura
import numpy as np,cv2,sys
m=cv2.imread('moon.jpg').astype(np.float32); H,W=m.shape[:2]; N=560; R=N/2-6
y,x=np.mgrid[0:N,0:N]; u=(x-N/2)/R; v=(y-N/2)/R; r2=u*u+v*v; z=np.sqrt(np.clip(1-r2,0,1))
lat=np.arcsin(np.clip(-v,-1,1)); lon=np.arctan2(u,z)
s=cv2.remap(m,((lon/(2*np.pi)+.5)*W%W).astype(np.float32),((.5-lat/np.pi)*H).astype(np.float32),cv2.INTER_CUBIC)
g=s.mean(2); g=np.clip((g-g[r2<.9].mean())*1.25+196,60,255)*(.72+.28*z**.5)
a=np.clip((1-np.sqrt(r2))*R/1.6,0,1)
cv2.imwrite('luna.png',np.dstack([g*.94,g*.985,g,a*255]).clip(0,255).astype(np.uint8))
def nube(sem,w,h,umbral,f):
    r=np.random.default_rng(sem); t=np.zeros((h,w),np.float32); amp=1
    for o in range(7):
        gx,gy=f*2**o,max(2,int(f*2**o*h/w*1.9)); n=r.random((gy+1,gx)).astype(np.float32); n=np.hstack([n[:,-2:],n,n[:,:3]])
        X=np.linspace(2,gx+2,w,endpoint=False,dtype=np.float32); Y=np.linspace(0,gy,h,dtype=np.float32)
        t+=amp*cv2.remap(n,np.tile(X,(h,1)),np.tile(Y[:,None],(1,w)),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); amp*=.52
    t=(t-t.min())/(t.max()-t.min()); a=np.clip((t-umbral)/.3,0,1); a=a*a*(3-2*a)
    yy=np.linspace(0,1,h)[:,None]; a*=np.clip(yy/.12,0,1)*np.clip((1-yy)/.35,0,1)
    dy=np.gradient(cv2.GaussianBlur(t,(0,0),9),axis=0); luz=np.clip(.5+dy*95+(t-.5)*.5,.12,1)   # luz desde arriba
    return np.dstack([luz*186+30,luz*170+24,luz*152+20,a*235]).clip(0,255).astype(np.uint8)
cv2.imwrite('nubes_a.png',nube(5,2160,1000,.44,4)); cv2.imwrite('nubes_b.png',nube(11,2160,1000,.5,3))
