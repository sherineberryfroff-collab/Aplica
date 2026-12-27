# hacer_cube.py sin.mp4 con.mov tiempos.json salida.cube : LUT 3D de Sherine, sacado de comparar el mismo corte con y sin su color
import sys,json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
A,B,J,OUT=sys.argv[1:5];S=json.load(open(J));w,h=216,384;N=33
def fr(f,t):
    q=subprocess.run(["ffmpeg","-v","error","-ss",f"{t:.4f}","-i",f,"-map","0:v:0","-frames:v","1","-vf",f"scale={w}:{h}:flags=area:in_color_matrix=bt709","-f","rawvideo","-pix_fmt","rgb48le","-"],capture_output=True).stdout
    return np.frombuffer(q,np.uint16).reshape(-1,3).astype(np.float64)/65535
def par(a): t=round((a[0]["t"]+a[0]["d"]*a[1])*30)/30-.005;return fr(A,t),fr(B,t)
with ThreadPoolExecutor(4) as e:PR=list(e.map(par,[(s,k) for s in S for k in(.3,.7)]))
X=np.concatenate([a for a,b in PR]);Y=np.concatenate([b for a,b in PR])
E=[(i,j,k) for i in range(5) for j in range(5) for k in range(5) if i+j+k<=4]
F=lambda x:np.stack([x[:,0]**i*x[:,1]**j*x[:,2]**k for i,j,k in E],1)
def sol(f,x,y,l): q=f(x);return np.linalg.solve(q.T@q+l*np.eye(q.shape[1]),q.T@y)
# base prudente (grado 1) donde no hay datos; detalle (grado 4) + residuo por celdas donde sí
C4=sol(F,X,Y,1e-2);L=lambda x:np.c_[np.ones(len(x)),x];C1=sol(L,X,Y,1e-6)
g=np.linspace(0,1,N);G=np.stack(np.meshgrid(g,g,g,indexing="ij"),-1).reshape(-1,3)
def salpicar(x,v):
    p=x*(N-1);i=np.clip(np.floor(p).astype(int),0,N-2);f=p-i;o=np.zeros((N,N,N,v.shape[1]));c=np.zeros((N,N,N))
    for d in np.ndindex(2,2,2):
        m=np.prod(np.where(d,f,1-f),1);k=tuple((i+d).T);np.add.at(c,k,m);np.add.at(o,k,v*m[:,None])
    return o,c
def suave(z):
    for ax in(0,1,2):
        q=np.pad(z,[(1,1) if a==ax else (0,0) for a in range(z.ndim)],mode="edge");n=q.shape[ax]
        z=(q.take(range(0,n-2),ax)+2*q.take(range(1,n-1),ax)+q.take(range(2,n),ax))/4
    return z
o,c=salpicar(X,Y-F(X)@C4)
o,c=suave(o),suave(c);res=(o/(c[...,None]+30)).reshape(-1,3)
m=c.copy()
for _ in range(6):m=np.maximum(m*0,suave(m))
conf=np.clip(np.log10(m+1e-9)+1,0,1).reshape(-1,1)
P=np.clip(conf*(F(G)@C4+res)+(1-conf)*(L(G)@C1),0,1)
T=P.reshape(N,N,N,3)
open(OUT,"w").write(f"LUT_3D_SIZE {N}\n"+"".join("%.6f %.6f %.6f\n"%tuple(T[r,gg,b]) for b in range(N) for gg in range(N) for r in range(N)))
print("salto maximo entre celdas",[round(float(np.abs(np.diff(T,axis=a)).max()),3) for a in range(3)])
# ffmpeg suma ~2/255 al pasar a RGB planar antes de lut3d (medido con un LUT neutro): se resta aquí
T=np.clip(T-np.array([2.15,1.8,1.9])/255,0,1)
open(OUT,"w").write(f"LUT_3D_SIZE {N}\n"+"".join("%.6f %.6f %.6f\n"%tuple(T[r,gg,b]) for b in range(N) for gg in range(N) for r in range(N)))
