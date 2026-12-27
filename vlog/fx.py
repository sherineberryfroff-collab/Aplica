# fx.py ANCHO FPS banco_entrada.mp4 tomas.json salida.mp4 [plano:seg,...] : lluvia con gotas (detrás y delante de ella) y fruta que se ilumina, sobre el banco con color
#   con el último argumento solo saca fotos de prueba en /tmp/fx.jpg
import sys,json,subprocess,os,random,math,numpy as np,cv2
W,FPS,IN,TOM,OUT=int(sys.argv[1]),int(sys.argv[2]),*sys.argv[3:6];H=W*16//9;E=W/1080;G=W>1080;FOTOS=sys.argv[6] if len(sys.argv)>6 else None
P=json.load(open("vlog.json"))["planos"];R=json.load(open(TOM));lim=lambda x,a,b:min(1,max(0,(x-a)/(b-a)));sm=lambda x:x*x*(3-2*x)
# máscara: plano, segundo del clip donde empieza
FX={"ella_fr":("lluvia","pluie",5.9,9.62,6.05),"ella_es":("lluvia","e_lluvia",6.8,9.05,6.9),"fruta_fr":("brillo","huele",12.95,15.55,12.95),"fruta_es1":("brillo","e_nose",25.9,26.95,25.9),"fruta_es2":("brillo","e_nose2",27.48,28.68,25.9)}
MA={k:np.load(f"masc/{k}.npy") for k in FX}
def masc(k,s):
    i=(s-FX[k][2])*30;M=MA[k];a=int(min(max(i,0),len(M)-1));b=min(a+1,len(M)-1);f=min(max(i-a,0),1)
    m=cv2.addWeighted(M[a],1-f,M[b],f,0) if f>.02 else M[a]
    return cv2.resize(m,(W,H),interpolation=cv2.INTER_CUBIC)
HIL={"fondo":(340,80,160,3,2100,2700,.62,.1,0),"medio":(130,150,260,4.2,3000,3700,.5,.12,0),"cerca":(24,360,560,9,4600,5600,.3,.14,3)}
def rnd(*k): return random.Random("|".join(map(str,k))).random()
AZ={c:[[rnd(c,i,z) for z in "lvywo"] for i in range(h[0])] for c,h in HIL.items()}
def hilos(c,T):   # misma lluvia que el reel de Bali en enero
    n,l0,l1,an,v0,v1,op,inc,bo=HIL[c];k=np.zeros((H,W),np.uint8);S=16
    for i in range(n):
        al,av,ay,aw,ao=AZ[c][i];l=l0+al*(l1-l0);rec=1920+l*2;d=ay*rec+T*(v0+av*(v1-v0));vu=int(d//rec);y=d%rec-l;x=-40+rnd(c,i,"x",vu)*1360-y*inc;w=an*(.6+.6*aw)
        p=np.array([[x+l*inc,y-l],[x+w,y],[x+w*.55,y+w*.9],[x-w*.2,y+w]])*E*S
        cv2.fillConvexPoly(k,p.astype(np.int32),int(255*op*(.55+.7*ao)) if op*(.55+.7*ao)<1 else 255,cv2.LINE_AA,4)
    return cv2.GaussianBlur(k,(0,0),bo*E) if bo else k
def mez(f,col,k):   # mezcla con color según k (uint8)
    q=cv2.merge([k]*3).astype(np.uint16);return ((f.astype(np.uint16)*(255-q)+np.uint16(col)*q+127)//255).astype(np.uint8)
grad=np.repeat(np.linspace(.5,.3,H,dtype=np.float32)[:,None],W,1)
def lluvia(f,k,s):
    ini,fin=FX[k][4],FX[k][3];q=min(lim(s,ini,ini+.3),1);T=s-ini
    if q<=0:return f
    m=masc(k,s);fo=mez(f,(18,32,44),(grad*255*q).astype(np.uint8));fo=mez(fo,(230,241,246),cv2.convertScaleAbs(hilos("fondo",T),alpha=q))
    o=mez(fo,(0,0,0),np.zeros((1,1),np.uint8)) if 0 else fo;a=cv2.merge([m]*3).astype(np.uint16);o=((fo.astype(np.uint16)*(255-a)+f.astype(np.uint16)*a+127)//255).astype(np.uint8)
    o=mez(o,(24,42,56),np.full((H,W),int(34*q),np.uint8))
    for c in("medio","cerca"): o=mez(o,(230,241,246),cv2.convertScaleAbs(hilos(c,T),alpha=q*(.8 if c=="medio" else 1)))
    return o
h,w=H//(4 if G else 2)//1,W//(4 if G else 2)//1;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);e=w/1080
def brillo(f,k,s):
    ini=FX[k][4];fin=15.55 if k=="fruta_fr" else 28.68;T=s-ini;q=sm(lim(T,.12,.5))*(1-sm(lim(s,fin-.45,fin-.05)))
    if q<=0:return f
    m=masc(k,s);mp=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255;a=mp.sum();cx,cy=(xx*mp).sum()/a,(yy*mp).sum()/a;r=math.sqrt(a/math.pi)
    golpe=math.exp(-((T-.5)/.16)**2);lat=1+.12*math.sin(T*7)
    # el resto baja un poco
    o=cv2.convertScaleAbs(f,alpha=1-.34*q)
    # fruta: color vivo
    v=cv2.cvtColor(f,cv2.COLOR_RGB2HSV);c=np.arange(256)/255
    sa=np.clip(c**.72*(1+.35*q),0,1)*255;va=np.clip(c**.72*1.12,0,1)*255;hu=np.arange(256,dtype=np.float32);u=(hu>18)&(hu<60);hu[u]=30+(hu[u]-30)*.7
    v=cv2.merge([cv2.LUT(v[...,0],hu.astype(np.uint8)),cv2.LUT(v[...,1],sa.astype(np.uint8)),cv2.LUT(v[...,2],va.astype(np.uint8))]);v=cv2.cvtColor(v,cv2.COLOR_HSV2RGB)
    al=cv2.merge([cv2.convertScaleAbs(m,alpha=q)]*3).astype(np.uint16);o=((o.astype(np.uint16)*(255-al)+v.astype(np.uint16)*al+127)//255).astype(np.uint8)
    # luz: halo, rayos que giran, reflejo que recorre la cáscara
    d=np.hypot(xx-cx,yy-cy);an=np.arctan2(yy-cy,xx-cx)
    hb=cv2.GaussianBlur(mp,(0,0),26*e)*.75+cv2.GaussianBlur(mp,(0,0),75*e)*.75
    ra=np.clip(np.sin(an*7+T*.9)*.6+np.sin(an*12-T*.6)*.5,0,1)*np.exp(-np.clip(d-r,0,None)/(210*e))*np.clip((d-r*.6)/(r*.5),0,1)
    b=((xx-cx)*.8+(yy-cy)*.6)/r;re=np.exp(-((b-(-2.2+4.6*lim(T,.45,1.15)))/.22)**2)+.8*np.exp(-((b-(-2.2+4.6*lim(T,1.45,2.2)))/.22)**2)
    L=q*(hb*(1-mp*.8)*(.8*lat+.7*golpe)+ra*(1-mp)*(.42+.3*golpe)+re*mp*.6)
    # destellos de cuatro puntas
    for i in range(9):
        ph=(T*1.15+rnd("d",i))%1;ci=int(T*1.15+rnd("d",i));g=math.sin(math.pi*ph)**2*q;t=rnd("a",i,ci)*6.283;rr=r*(.55+.75*rnd("r",i,ci));x,y=cx+math.cos(t)*rr,cy+math.sin(t)*rr*1.15;z=(26+46*rnd("z",i,ci))*e*g+.1
        dx,dy=np.abs(xx-x),np.abs(yy-y);L=L+g*1.5*(np.exp(-dx/(z*.55)-dy/(z*.07+.35))+np.exp(-dy/(z*.55)-dx/(z*.07+.35))+.8*np.exp(-(dx*dx+dy*dy)/(z*z*.05+.4)))
    L=cv2.resize(np.clip(L,0,1),(W,H),interpolation=cv2.INTER_CUBIC);return mez(o,(255,243,196),(np.clip(L,0,1)*235).astype(np.uint8))
def hacer(f,src,s):
    for k,(t,pl,a,b,ini) in FX.items():
        if P[pl]["src"]==src and a<=s<=b+.12: return (lluvia if t=="lluvia" else brillo)(f,k,s)
    return f
def lee(t,n): return subprocess.Popen(["ffmpeg","-v","error","-threads","2","-ss",f"{t:.4f}","-i",IN,"-map","0:v:0","-frames:v",str(n),"-vf",f"scale={W}:{H}:in_color_matrix=bt709","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
toma=lambda pl:next(r for r in R if pl in r["ids"])
cuadro=lambda p:(lambda b:np.frombuffer(b,np.uint8).reshape(H,W,3) if len(b)==W*H*3 else None)(p.stdout.read(W*H*3))
if FOTOS:
    I=[]
    for x in FOTOS.split(","):
        pl,s=x.split(":");s=float(s);r=toma(pl);I.append(hacer(cuadro(lee(r["t"]+s-r["a"]-.004,1)),r["src"],s))
    cv2.imwrite("/tmp/fx.jpg",cv2.resize(np.hstack(I),None,fx=.5/E,fy=.5/E,interpolation=cv2.INTER_AREA)[:,:,::-1]);sys.exit()
# cada toma con efecto, a un archivo; montar.py la usa en lugar de la del banco
os.makedirs(OUT,exist_ok=True)
from concurrent.futures import ThreadPoolExecutor
def una(r):
    enc=["-c:v","libx264","-preset","medium" if G else "veryfast","-crf","13","-g","15","-pix_fmt","yuv420p"]
    o=f"{OUT}/{r['ids'][0]}.mp4";p=lee(r["t"]+.25/FPS,r["n"]);e=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv",*enc,"-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",o],stdin=subprocess.PIPE);f=None
    for i in range(r["n"]):
        q=cuadro(p);f=q if q is not None else f;e.stdin.write(hacer(f,r["src"],r["a"]+i/FPS).tobytes())
    e.stdin.close();e.wait();print(o,flush=True)
if __name__=="__main__":
    cv2.setNumThreads(1);TT={r["t"]:r for r in (toma(v[1]) for v in FX.values())}.values()
    with ThreadPoolExecutor(3) as x:list(x.map(una,TT))
