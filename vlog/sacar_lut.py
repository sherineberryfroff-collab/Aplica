# sacar_lut.py : compara un corte con y sin color (mismos fotogramas) y mide si un único LUT 3D explica el color de todos los planos
import sys,json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
A,B,J=sys.argv[1:4];S=json.load(open(J));w,h=216,384;N=17
def fr(f,t):
    q=subprocess.run(["ffmpeg","-v","error","-ss",f"{t:.4f}","-i",f,"-map","0:v:0","-frames:v","1","-vf",f"scale={w}:{h}:flags=area:in_color_matrix=bt709","-f","rawvideo","-pix_fmt","rgb48le","-"],capture_output=True).stdout
    return np.frombuffer(q,np.uint16).reshape(-1,3).astype(np.float32)/65535
def par(s): t=s["t"]+s["d"]*.5;t=round(t*30)/30-.005;return fr(A,t),fr(B,t)
with ThreadPoolExecutor(4) as e:PR=list(e.map(par,S))
def feat(x):
    # base suave: polinomio de grado 3 con cruces
    r,g,b=x.T;return np.stack([np.ones_like(r)]+[r**i*g**j*b**k for i in range(5) for j in range(5) for k in range(5) if 0<i+j+k<=4],1)
def fit(x,y):
    F=feat(x);return np.linalg.solve(F.T@F+1e-3*np.eye(F.shape[1]),F.T@y)
X=np.concatenate([a[::4] for a,b in PR]);Y=np.concatenate([b[::4] for a,b in PR]);C=fit(X.astype(float),Y.astype(float))
print("id  sin_color  lut_unico  lut_propio (error medio sobre 255)")
for s,(a,b) in zip(S,PR):
    c=fit(a.astype(float),b.astype(float));m=lambda z:np.abs(z-b).mean()*255
    print(s["id"],round(m(a),1),round(m(feat(a)@C),1),round(m(feat(a)@c),1))
