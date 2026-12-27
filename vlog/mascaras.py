# mascaras.py : máscaras (SAM 2.1, onnx) de la fruta y de ella, fotograma a fotograma a 30 fps, sobre el banco. -> masc/<nombre>.npy (n,960,540) uint8 y tiempos del clip original
import json,subprocess,sys,os,numpy as np,cv2,onnxruntime as ort
R=json.load(open("banco_1080_30/tomas.json"));P=json.load(open("vlog.json"))["planos"];os.makedirs("masc",exist_ok=True)
# nombre: (plano, desde, hasta, puntos iniciales)
T={"fruta_fr":("huele",12.95,15.55,[(.45,.5)]),"fruta_es1":("e_nose",25.9,26.95,[(.44,.53)]),"fruta_es2":("e_nose2",27.48,28.68,[(.42,.55)]),
"ella_fr":("pluie",5.9,9.62,[(.5,.4),(.5,.85),(.5,.55)]),"ella_es":("e_lluvia",6.8,9.05,[(.5,.4),(.5,.85),(.5,.55)])}
o=ort.SessionOptions();o.intra_op_num_threads=2
E,D=[ort.InferenceSession(f"sam/{f}.onnx",o) for f in("vision_encoder","prompt_encoder_mask_decoder")]
def guia(I,p,r,e):
    b=lambda x:cv2.blur(x,(r,r));mi,mp=b(I),b(p);a=(b(I*p)-mi*mp)/(b(I*I)-mi*mi+e);return b(a)*I+b(mp-a*mi)
for n in sys.argv[1:]:
    pl,a,b,pts=T[n];r=[r for r in R if pl in r["ids"]][0];N=round((b-a)*30);t=r["t"]+a-r["a"]
    v=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",f"{t-.004:.4f}","-i","banco30_nat.mp4","-frames:v",str(N),"-vf","scale=540:960:flags=area","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout,np.uint8).reshape(-1,960,540,3)
    M=[];caja=None
    for f in v:
        x=cv2.resize(f,(1024,1024)).astype(np.float32)/255;x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
        em=E.run(None,{"pixel_values":x});q=np.float32(pts)*1024
        bx=np.zeros((1,0,4),np.float32) if caja is None or n[0]=="e" else np.float32(caja).reshape(1,1,4)
        s,m,_=D.run(None,{"input_points":q[None,None].astype(np.float32),"input_labels":np.ones((1,1,len(q)),np.int64),"input_boxes":bx,"image_embeddings.0":em[0],"image_embeddings.1":em[1],"image_embeddings.2":em[2]})
        k=int((s[0,0]+(np.array([0,.0,.1]) if n[0]=="e" else 0)).argmax()) ;m=cv2.resize(m[0,0,k],(540,960),interpolation=cv2.INTER_CUBIC);h=(m>0).astype(np.uint8)
        c,l,st,ce=cv2.connectedComponentsWithStats(h)
        if c>1:
            j=1+st[1:,4].argmax();h=(l==j).astype(np.uint8);x0,y0,w,hh=st[j,:4]
            if n[0]=="f": caja=[(x0-w*.06)/540*1024,(y0-hh*.06)/960*1024,(x0+w*1.06)/540*1024,(y0+hh*1.06)/960*1024];pts=[(ce[j][0]/540,ce[j][1]/960)]
        g=cv2.cvtColor(f,cv2.COLOR_RGB2GRAY).astype(np.float32)/255
        M.append((np.clip((guia(g,h.astype(np.float32),13,1e-3)-.15)/.7,0,1)*255).astype(np.uint8))
    M=np.stack(M);np.save(f"masc/{n}.npy",M);A=(M>127).mean((1,2));print(n,len(M),"área",A.min().round(3),A.max().round(3),"salto",np.abs(np.diff(A)).max().round(4),flush=True)
    ii=np.linspace(0,len(M)-1,6).astype(int);cv2.imwrite(f"/tmp/m_{n}.jpg",np.hstack([(v[i]*(.25+.75*M[i][...,None]/255.)).astype(np.uint8)[::2,::2,::-1] for i in ii]))
