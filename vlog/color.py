# color.py : color de Sherine (lut/sherine.cube) + ajuste natural por lugar, todo dentro de un LUT por clip.
#   python3 tools/color.py cubos   -> lut/natural_NNNN.cube       python3 tools/color.py fotos -> /tmp/nat.jpg
import sys,json,subprocess,os,numpy as np
from concurrent.futures import ThreadPoolExecutor
N=33
# luces: cuánto se bajan las zonas claras · expo: luz general · sat: color general · piel: naranja de la piel
AJ=json.load(open("color.json"))
Y=np.array([.2126,.7152,.0722]);sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def lee(f): return np.array([l.split() for l in open(f) if l[0] in "01"],float).reshape(N,N,N,3).transpose(2,1,0,3) # [r,g,b]
S=lee("lut/sherine.cube")
def aplica(T,x):
    s=x.shape;x=x.reshape(-1,3);p=np.clip(x,0,1)*(N-1);i=np.minimum(p.astype(int),N-2);f=p-i;o=0
    for d in np.ndindex(2,2,2): o=o+T[tuple((i+d).T)]*np.prod(np.where(d,f,1-f),1)[:,None]
    return o.reshape(s)
def natural(x,a):
    l=(x@Y)[...,None]; x=x*(1-a["luces"]*sm(l,.5,1.))*a["expo"]            # antes de su LUT: recupera las luces
    y=aplica(S,x);l=(y@Y)[...,None]
    mx,mn=y.max(-1),y.min(-1);c=mx-mn+1e-6;h=np.where(mx==y[...,0],((y[...,1]-y[...,2])/c)*60,999)   # tono, solo rojos y amarillos
    piel=(sm(h,2,12)*(1-sm(h,34,46)))[...,None]
    return np.clip(l+(y-l)*a["sat"]*(1-a["piel"]*piel),0,1)
def cubo(src):
    g=np.linspace(0,1,N);G=np.stack(np.meshgrid(g,g,g,indexing="ij"),-1);T=natural(G,{**AJ["todos"],**AJ.get(src,{})})
    open(f"lut/natural_{src}.cube","w").write(f"LUT_3D_SIZE {N}\n"+"".join("%.6f %.6f %.6f\n"%tuple(T[r,q,b]) for b in range(N) for q in range(N) for r in range(N)))
R=json.load(open("banco_2160_60/tomas.json"));C=sorted({r["src"] for r in R})
with ThreadPoolExecutor(4) as e:list(e.map(cubo,C))
if sys.argv[1]=="fotos":
    import cv2
    def g(src,t,l):
        q=subprocess.run(["ffmpeg","-v","error","-ss",f"{t:.3f}","-i","banco60.mp4","-map","0:v:0","-frames:v","1","-vf",f"scale=360:640:flags=area:in_color_matrix=bt709,format=gbrp16le,lut3d=lut/{l}.cube:interp=tetrahedral","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
        return np.frombuffer(q,np.uint8).reshape(640,360,3)
    def col(s):
        r=max((r for r in R if r["src"]==s),key=lambda r:r["n"]);t=r["t"]+r["n"]/120;a,b=g(s,t,"sherine"),g(s,t,"natural_"+s)
        q=lambda z:round(100*float((z.min(-1)>=250).mean()),1)
        print(s,"quemado % antes/después",q(a),q(b),"luz media",round(a.mean()),round(b.mean()));return np.vstack([a,b])
    with ThreadPoolExecutor(3) as e:M=list(e.map(col,C))
    cv2.imwrite("/tmp/nat.jpg",np.hstack(M)[:,:,::-1])
