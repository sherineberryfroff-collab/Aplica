# dentro.py VIDEO [fotograma,fotograma...] : mete los memes DENTRO de la escena, detras de las personas, y los pega al fondo aunque la camara se mueva
# K4=1 en el entorno: version 4K 60 (nat60 -> pub60)
# lee props/VIDEO.dentro.json (lo escribe capas.py): [{plano,t,h,img,x,y,alto,giro}] con x,y = centro de la base en 1080x1920. nat/VIDEO.mp4 -> pub/VIDEO.mp4
import sys,json,subprocess,numpy as np,cv2,os,mediapipe as mp
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
N=sys.argv[1];K4=os.environ.get("K4");Q="_4k" if K4 else "";NAT,PUB=("nat60","pub60") if K4 else ("nat","pub")
FOT=[int(x) for x in sys.argv[2].split(",")] if len(sys.argv)>2 else None
M=json.load(open(f"props/{N}{Q}.dentro.json"));T={s["id"]:s for s in json.load(open(f"{NAT}/{N}.mp4.json"))}
c=cv2.VideoCapture(f"{NAT}/{N}.mp4");W,H,F,NF=[int(round(c.get(k))) for k in(3,4,5,7)];K=W/1080
s=V.ImageSegmenter.create_from_options(V.ImageSegmenterOptions(base_options=P.BaseOptions(model_asset_path="/mnt/project-files/editor/berry/selfie.tflite"),output_confidence_masks=True))
def persona(f):   # 0..1, borde afinado con filtro guiado (pelo)
    m=1-s.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(cv2.resize(f,(540,960),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB))).confidence_masks[0].numpy_view().squeeze().astype(np.float32)
    g=cv2.resize(f,(540,960),interpolation=cv2.INTER_AREA).astype(np.float32)/255;m=cv2.resize(m,(540,960));r=(19,19);b=lambda x:cv2.blur(x,r);I=g.mean(2)
    mi,mp_=b(I),b(m);a=(b(I*m)-mi*mp_)/(b(I*I)-mi*mi+4e-4);q=b(a)*I+b(mp_-a*mi);return np.clip((cv2.resize(q,(W,H),interpolation=cv2.INTER_CUBIC)-.2)/.6,0,1)
def muelle(q): return 1-np.exp(-7.5*q)*np.cos(11*q) if q>0 else 0
for m in M:
    m["a"],m["b"]=round(m["t"]*F),round(m["h"]*F);m["p"]=cv2.imread(f"rec/piezas/{m['img']}.png",-1);k=m["alto"]*K/m["p"].shape[0];m["p"]=cv2.resize(m["p"],None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);m["A"]=np.eye(3)
    p=m["p"][...,:3].astype(np.float32);gr=p.mean(2,keepdims=True);m["p"][...,:3]=np.clip((gr+(p-gr)*.92)*np.float32([.9,.95,.97]),0,255).astype(np.uint8)   # luz del sitio
def pon(f,m,n,mat):
    p=m["p"];h,w=p.shape[:2];q=(n-m["a"])/F;e=muelle(q+1/F)*min(1,(m["b"]-n)/(.1*F));g=np.deg2rad(m.get("giro",0)+1.6*np.sin(q*4));C,S_=np.cos(g)*e,np.sin(g)*e;x,y=m["x"]*K,m["y"]*K
    B=np.float64([[C,-S_,x-C*w/2+S_*h],[S_,C,y-S_*w/2-C*h],[0,0,1]]);R=(m["A"]@B)[:2]
    o=cv2.warpAffine(p,R,(W,H),flags=cv2.INTER_LINEAR);al=o[...,3].astype(np.float32)/255
    so=np.zeros((H//4,W//4),np.float32);z=(m["A"]@np.float64([x,y,1]))[:2]/4;cv2.ellipse(so,(int(z[0]),int(z[1])),(int(w*e*.42/4)+1,max(2,int(9*K/4*2))),0,0,360,.55,-1);so=cv2.resize(cv2.GaussianBlur(so,(0,0),4*K),(W,H))
    v=1-mat;f=f*(1-(so*v*(1-al))[...,None]);a=(al*v)[...,None];return f*(1-a)+o[...,:3]*a
if not FOT:
    if os.path.exists(f"{PUB}/{N}.mp4"): os.remove(f"{PUB}/{N}.mp4")
    e=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r",str(F),"-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv","-c:v","libx264","-preset","veryfast","-crf","14","-pix_fmt","yuv420p","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",f"{PUB}/{N}.mp4"],stdin=subprocess.PIPE)
d=subprocess.Popen(["ffmpeg","-v","error","-i",f"{NAT}/{N}.mp4","-map","0:v:0","-vf","scale=in_color_matrix=bt709","-f","rawvideo","-pix_fmt","bgr24","-"],stdout=subprocess.PIPE)
ant=None
for n in range(NF):
    b=d.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    f=np.frombuffer(b,np.uint8).reshape(H,W,3);L=[m for m in M if m["a"]<=n<m["b"]]
    if L and (not FOT or n<=max(FOT)):
        mat=persona(f) if any(m.get("detras",1) for m in L) else np.zeros((H,W),np.float32);g=cv2.cvtColor(cv2.resize(f,(540,960)),cv2.COLOR_BGR2GRAY)
        if any(m.get("sigue") for m in L):
            if ant is not None and ant[0]==n-1:
                for m in L:
                    if not m.get("sigue") or n<=m["a"]: continue
                    z=(m["A"]@np.float64([m["x"]*K,m["y"]*K-m["p"].shape[0]/2,1]))[:2]*540/W;k=(cv2.resize(ant[2],(540,960))<.05).astype(np.uint8)*255
                    cerca=np.zeros_like(k);cv2.circle(cerca,(int(z[0]),int(z[1])),210,255,-1);q=cv2.goodFeaturesToTrack(ant[1],200,.008,7,mask=k&cerca)   # solo lo que hay alrededor del meme
                    if q is None or len(q)<8: q=cv2.goodFeaturesToTrack(ant[1],300,.01,9,mask=k)
                    if q is None or len(q)<6: continue
                    r,st,_=cv2.calcOpticalFlowPyrLK(ant[1],g,q,None,winSize=(25,25));ok=st.ravel()==1;A,_=cv2.estimateAffinePartial2D(q[ok],r[ok],ransacReprojThreshold=1.5)
                    if A is not None:
                        E=np.eye(3);E[:2]=A;Z=np.diag([W/540,W/540,1]);m["A"]=Z@E@np.linalg.inv(Z)@m["A"]
            ant=(n,g,mat)
        o=f.astype(np.float32)
        for m in L:o=pon(o,m,n,mat if m.get("detras",1) else mat*0)
        f=np.clip(o,0,255).astype(np.uint8)
    if FOT:
        if n in FOT: cv2.imwrite(f"/tmp/dentro_{n:04d}.jpg",f)
        if n>max(FOT): break
    else: e.stdin.write(f.tobytes())
if not FOT: e.stdin.close();e.wait()
d.kill();print("dentro",N,len(M),"memes",flush=True)
