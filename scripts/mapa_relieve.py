import math,os,io,json,urllib.request,concurrent.futures as cf
import numpy as np,cv2
from scipy import ndimage as nd
os.makedirs('t',exist_ok=True)
def xy(lon,lat,z): n=2**z; return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def tesela(a):
    z,x,y=a; f=f't/{z}_{x}_{y}.png'
    if not os.path.exists(f):
        d=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=60).read(); open(f,'wb').write(d)
    im=cv2.imread(f)[:,:,::-1].astype(np.float32); return im[...,0]*256+im[...,1]+im[...,2]/256-32768
def zona(l0,l1,b0,b1,z):
    x0,y0=map(int,xy(l0,b1,z)); x1,y1=map(int,xy(l1,b0,z)); L=[(z,x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)]
    with cf.ThreadPoolExecutor(16) as ex: T=list(ex.map(tesela,L))
    w=x1-x0+1; H=np.vstack([np.hstack(T[i:i+w]) for i in range(0,len(T),w)]); return H,(x0,y0)
def pinta(H,z,km):
    mpp=156543*math.cos(math.radians(8.5))/2**z
    land=H>0.5; lab,n=nd.label(land); t=nd.sum(land,lab,range(n+1)); land=t[lab]*mpp*mpp>1.5e5; land=nd.binary_fill_holes(land)
    h=np.where(land,np.maximum(H,1),0); g=cv2.GaussianBlur(h,(0,0),0.8)
    gy,gx=np.gradient(g,mpp); k=3.2; nx,ny,nz=-gx*k,-gy*k,1; m=np.sqrt(nx**2+ny**2+1)
    s=((-0.55*nx-0.55*ny+0.63*nz)/m); s=np.clip(s,0,1)
    alt=np.clip(h/2600,0,1)
    C=lambda *a:np.array(a,np.float32)
    pts=[0,.04,.2,.45,.75,1]; cols=[C(150,170,96),C(96,140,70),C(58,108,56),C(52,88,54),C(104,104,78),C(150,138,118)]
    tierra=np.stack([np.interp(alt,pts,[c[i] for c in cols]) for i in range(3)],-1)
    r=np.random.default_rng(3); ruido=cv2.GaussianBlur(r.normal(0,1,h.shape).astype(np.float32),(0,0),2.2)*3
    tierra=tierra*(0.42+0.95*s)[...,None]*(1+0.05*ruido)[...,None]
    d=nd.distance_transform_edt(~land)*mpp/1000   # km a la costa
    b=np.clip(1-d/2.2,0,1)**2; prof=np.clip(d/28,0,1)
    mar=C(24,112,128)*(1-prof)[...,None]+C(10,58,84)*prof[...,None]; mar=mar*(1-b)[...,None]+C(84,190,184)*b[...,None]
    a=cv2.GaussianBlur(land.astype(np.float32),(0,0),0.7)[...,None]
    arena=np.clip(1-nd.distance_transform_edt(land)*mpp/160,0,1)[...,None]*0.6
    tierra=tierra*(1-arena)+C(226,208,160)*arena
    return np.clip(tierra*a+mar*(1-a),0,255).astype(np.uint8),land
H,o=zona(113.95,117.15,-9.55,-7.35,11); im,l=pinta(H,11,0); print(im.shape,o)
# el borde se funde con el mar profundo
h,w=im.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; q=np.clip(np.minimum.reduce([xx,yy,w-1-xx,h-1-yy])/420,0,1)[...,None]; im=(im*q+np.array([10,58,84])*(1-q)).astype(np.uint8)
cv2.imwrite('bali.jpg',im[:,:,::-1],[1,90])
H2,o2=zona(115.93,116.2,-8.46,-8.26,13); i2,_=pinta(H2,13,0); print(i2.shape,o2)
h,w=i2.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; q=np.clip(np.minimum.reduce([xx,yy,w-1-xx,h-1-yy])/130,0,1); cv2.imwrite('gili.png',np.dstack([i2[:,:,::-1],(q*255).astype(np.uint8)]))
S=lambda lon,lat:[round((xy(lon,lat,11)[0]-o[0])*256,1),round((xy(lon,lat,11)[1]-o[1])*256,1)]
P=dict(sanur=S(115.263,-8.674),penida=S(115.485,-8.679),penida_c=S(115.54,-8.735),padang=S(115.509,-8.532),gili=S(116.043,-8.353),gili_c=S(116.058,-8.352),bali=S(115.13,-8.40),lombok=S(116.33,-8.60))
G=dict(x=(o2[0]/4-o[0])*256,y=(o2[1]/4-o[1])*256,w=i2.shape[1]/4,h=i2.shape[0]/4)
json.dump(dict(w=im.shape[1],h=im.shape[0],puntos=P,gili=G),open('mapa.json','w')); print(P,G)
