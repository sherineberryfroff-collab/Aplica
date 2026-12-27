# cabezas.py VIDEO : coronilla de cada persona en los planos de cocina, fotograma a fotograma -> props/VIDEO.cabezas.json {plano:[[[x,y]|null,...] por persona]}
# la pared de detras es lisa: se saca la silueta (mediapipe selfie multiclass) y se buscan los picos de su contorno superior
import sys,subprocess,numpy as np,json,mediapipe as mp,cv2
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
from scipy.signal import find_peaks
from scipy.ndimage import median_filter,gaussian_filter1d
N=sys.argv[1];COC={"casa","dura","culo","pue","verdad","malade","textura","bocado","mange","comer","viens","mira","beurk","traga","voila","adios"}
J=json.load(open("vlog.json"))["planos"];COC|={i for i,p in J.items() if p.get("src") in("0026","0027")}
s=V.ImageSegmenter.create_from_options(V.ImageSegmenterOptions(base_options=P.BaseOptions(model_asset_path="/mnt/project-files/editor/berry/selfie.tflite"),output_category_mask=True,output_confidence_masks=False))
W,H=360,640;K=1080/W;R={}
for q in json.load(open(f"nat/{N}.mp4.json")):
    if q["id"] not in COC: continue
    n=round(q["d"]*30);p=subprocess.run(["ffmpeg","-v","error","-ss",f"{q['t']+.004:.4f}","-i",f"nat/{N}.mp4","-map","0:v:0","-frames:v",str(n),"-vf",f"fps=30,scale={W}:{H}","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    pistas=[]   # cada una: {fotograma:(x,y)}
    for i,f in enumerate(np.frombuffer(p,np.uint8).reshape(-1,H,W,3)):
        m=(s.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=f.copy())).category_mask.numpy_view().squeeze()>0).astype(np.uint8)
        m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9),np.uint8));k,l,st,_=cv2.connectedComponentsWithStats(m);m=np.isin(l,[j for j in range(1,k) if st[j,4]>2500 and st[j,1]<H*.6])
        top=np.where(m.any(0),m.argmax(0),H).astype(float);top=np.pad(gaussian_filter1d(top,3),20,constant_values=H)
        pk,_=find_peaks(-top,prominence=26,distance=45);C=[]
        for x in pk-20:
            y=top[x+20]
            if y>H*.5: continue
            b=np.where(m[min(H-1,int(y)+16)])[0];b=b[np.abs(b-x)<70];C.append((float(b.mean()) if len(b) else float(x),float(y)))
        for c in C:
            z=[t for t in pistas if i-max(t)<9 and np.hypot(t[max(t)][0]-c[0],t[max(t)][1]-c[1])<45 and i not in t]
            if z: min(z,key=lambda t:np.hypot(t[max(t)][0]-c[0],t[max(t)][1]-c[1]))[i]=c
            else: pistas.append({i:c})
    out=[]
    for t in pistas:
        if len(t)<10: continue
        ks=sorted(t);r=np.arange(ks[0],ks[-1]+1);o=[None]*n;v=[]
        for j in(0,1): v.append(gaussian_filter1d(median_filter(np.interp(r,ks,[t[k][j] for k in ks]),9,mode="nearest"),3.5,mode="nearest")*K)
        for a,x,y in zip(r,*v):o[a]=[round(x),round(y)]
        out.append(o)
    R[q["id"]]=out;print(q["id"],n,[(sum(x is not None for x in o),next(x for x in o if x),[x for x in o if x][-1]) for o in out],flush=True)
json.dump(R,open(f"props/{N}.cabezas.json","w"))
