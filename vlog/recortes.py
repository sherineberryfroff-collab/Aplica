# recortes.py : separa las hojas de Pinterest de Sherine en piezas sueltas con transparencia (SAM 2.1) -> rec/piezas/<grupo>_NN.png
import cv2,numpy as np,onnxruntime as ort,os,sys,json
o=ort.SessionOptions();o.intra_op_num_threads=4
E,D=[ort.InferenceSession(f"sam/{f}.onnx",o) for f in("vision_encoder","prompt_encoder_mask_decoder")];os.makedirs("rec/piezas",exist_ok=True)
def pieza(im,b,nom,lleno=True):
    H,W=im.shape[:2];x0,y0,x1,y1=b;m=int(max(x1-x0,y1-y0)*.07)+6;X0,Y0,X1,Y1=max(0,x0-m),max(0,y0-m),min(W,x1+m),min(H,y1+m);c=im[Y0:Y1,X0:X1];h,w=c.shape[:2]
    x=cv2.resize(c[...,::-1],(1024,1024),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255;x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    em=E.run(None,{"pixel_values":x});q=np.float32([(x0-X0)/w,(y0-Y0)/h,(x1-X0)/w,(y1-Y0)/h])*1024
    s,k,_=D.run(None,{"input_points":np.zeros((1,1,0,2),np.float32),"input_labels":np.zeros((1,1,0),np.int64),"input_boxes":q.reshape(1,1,4),"image_embeddings.0":em[0],"image_embeddings.1":em[1],"image_embeddings.2":em[2]})
    k=cv2.resize(k[0,0,s[0,0].argmax()],(w*2,h*2),interpolation=cv2.INTER_CUBIC);g=cv2.resize(c,(w*2,h*2),interpolation=cv2.INTER_LANCZOS4);a=(k>0).astype(np.uint8)
    if lleno:
        n,l,st,_=cv2.connectedComponentsWithStats(a);a=np.isin(l,[i for i in range(1,n) if st[i,4]>st[1:,4].max()*.02]).astype(np.uint8)
    a=cv2.erode(a,np.ones((3,3),np.uint8));al=cv2.GaussianBlur(a.astype(np.float32),(0,0),1.2);r=np.dstack([g,(al*255).astype(np.uint8)]);yy,xx=np.where(a);r=r[max(0,yy.min()-3):yy.max()+4,max(0,xx.min()-3):xx.max()+4];cv2.imwrite(f"rec/piezas/{nom}.png",r);return r
def cajas(im,tol,minimo=900,cierre=3):
    f=im[4,4].astype(int);d=(np.abs(im.astype(int)-f).max(2)>tol).astype(np.uint8);d=cv2.morphologyEx(d,cv2.MORPH_CLOSE,np.ones((cierre,cierre),np.uint8))
    n,l,s,_=cv2.connectedComponentsWithStats(d);B=[tuple(s[i,:4]) for i in range(1,n) if s[i,4]>minimo];B=[(x,y,x+w,y+h) for x,y,w,h in B]
    B=[b for b in B if not any(o is not b and o[0]<=b[0] and o[1]<=b[1] and o[2]>=b[2] and o[3]>=b[3] for o in B)]
    B.sort(key=lambda b:(b[1]+b[3])/2);F=[]
    for b in B:
        if F and (b[1]+b[3])/2<F[-1][-1][3]-.25*(F[-1][-1][3]-F[-1][-1][1]): F[-1].append(b)
        else:F.append([b])
    return [b for f in F for b in sorted(f)]
def hoja(noms):
    import glob
    for n in noms:
        L=[cv2.imread(p,-1) for p in sorted(glob.glob(f"rec/piezas/{n}_*.png"))];T=[]
        for i,r in enumerate(L):
            z=np.full((190,190,3),(120,150,90),np.uint8);k=165/max(r.shape[:2]);q=cv2.resize(r,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);a=q[...,3:]/255.;z[20:20+q.shape[0],5:5+q.shape[1]]=(z[20:20+q.shape[0],5:5+q.shape[1]]*(1-a)+q[...,:3]*a);cv2.putText(z,str(i),(4,16),0,.5,(255,255,255),1);T.append(z)
        while len(T)%10:T.append(np.zeros_like(T[0]))
        cv2.imwrite(f"/tmp/hoja_{n}.jpg",np.vstack([np.hstack(T[i:i+10]) for i in range(0,len(T),10)]))
if __name__=="__main__":
    U="/mnt/project-files/editor/vlog/recursos/originales/"
    for n,f,t,c in [("letra",U+"IMG_1041.jpeg",14,3),("gato","rec/h8.png",9,5),("cafe","rec/h6.png",8,5),("cafefrio","rec/h5.png",8,5),("camara","rec/h9.png",9,5),("corazon","rec/h4.png",9,5),("matcha","rec/h2.png",9,5),("tosta","rec/h3.png",9,3),("pinza","rec/h1.png",9,5),("cuenta","rec/h7.png",9,3)]:
        if len(sys.argv)>1 and n not in sys.argv[1:]: continue
        im=cv2.imread(f);B=cajas(im,t,cierre=c);print(n,len(B),flush=True)
        for i,b in enumerate(B): pieza(im,b,f"{n}_{i:02d}")
        hoja([n])
    if len(sys.argv)<2 or "sims" in sys.argv:
        im=cv2.imread(U+"IMG_1048.jpeg")
        S={"rombo":[(x-56,236,x+56,492) for x in(157,310,463,616,769,923)],"globo":[(88,596,336,836),(428,586,654,836),(757,596,980,828),(102,864,322,1114),(426,866,654,1112),(757,868,980,1112)],
        "menu":[(36,1272,330,1352),(372,1268,670,1356),(740,1266,1047,1356),(32,1418,332,1494),(372,1410,670,1500),(738,1402,1047,1508),(22,1556,340,1650),(368,1566,676,1640),(742,1556,1055,1650)]}
        for n,B in S.items():
            for i,b in enumerate(B): pieza(im,b,f"{n}_{i:02d}")
            hoja([n])
    if len(sys.argv)<2 or "suero" in sys.argv:
        for i,(f,b) in enumerate([("IMG_1044.jpeg",(170,20,470,1124)),("IMG_1047.jpeg",(170,20,470,1124)),("IMG_1043.jpeg",(170,20,470,1124))]): print(f,cv2.imread(U+f).shape)
