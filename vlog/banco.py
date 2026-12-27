# banco.py ANCHO FPS salida.mp4 [10] : todos los planos una sola vez, abiertos (9:16 a toda la altura), siguiendo la cara. Es lo que Sherine colorea.
import sys,json,os,subprocess,numpy as np,cv2
from concurrent.futures import ThreadPoolExecutor
W=int(sys.argv[1]);H=W*16//9;FPS=int(sys.argv[2]);OUT=sys.argv[3];D=len(sys.argv)>4;V=json.load(open("vlog.json"));P=V["planos"];DIR=f"banco_{W}_{FPS}";os.makedirs(DIR,exist_ok=True)
PAD=.1; R=[]
for i,p in sorted(P.items(),key=lambda x:(x[1]["src"],x[1]["in"])):
    a,b=max(0,p["in"]-PAD),p["out"]+PAD; u=R[-1] if R else None
    if u and u["src"]==p["src"] and a-u["b"]<.25 and abs(P[u["ids"][-1]].get("cx2",0)-p.get("cx",0))<.03: u["b"]=max(b,u["b"]);u["ids"].append(i)
    else: R.append(dict(src=p["src"],a=a,b=b,ids=[i]))
def dur(f): return float(subprocess.run(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout.split()[0].strip(","))
L={s:dur(f"raw/{s}.mp4") for s in {r["src"] for r in R}}
t=0
for r in R:
    r["b"]=min(r["b"],L[r["src"]]-.03); r["n"]=round((r["b"]-r["a"])*FPS); r["t"]=t/FPS; t+=r["n"]
json.dump(R,open(f"{DIR}/tomas.json","w"))
def hacer10(r,o,cx,clave):
    # 10 bits: se amplía cada plano YUV por separado, sin pasar por RGB (mismo color exacto que el original y menos trabajo)
    a,b=r["a"],r["b"];x=np.clip(cx*3840-607.5,0,3840-1215);x0=int(x.min())//4*4;cw=min(3840-x0,(int(x.max())+1215+8-x0+3)//4*4);z=W/1215
    p=subprocess.Popen(["ffmpeg","-v","error","-threads","2","-ss",str(a),"-t",str(b-a+.3),"-i",f"raw/{r['src']}.mp4","-map","0:v:0","-vf",f"fps={FPS},crop={cw}:2160:{x0}:0","-f","rawvideo","-pix_fmt","yuv420p10le","-"],stdout=subprocess.PIPE)
    e=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","yuv420p10le","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx265","-preset","ultrafast","-crf",os.environ.get("CRF","12"),"-tag:v","hvc1","-x265-params","log-level=error:pools=4:frame-threads=2:rc-lookahead=8","-color_range","tv","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",o],stdin=subprocess.PIPE)
    n=cw*2160*3;q0=None
    for i in range(r["n"]):
        q=p.stdout.read(n)
        if len(q)==n: q0=np.frombuffer(q,np.uint16)
        k=cw*2160;c=k//4;dx=x[i]-x0
        for pl,sw,sh,w,h,d in((q0[:k],cw,2160,W,H,dx),(q0[k:k+c],cw//2,1080,W//2,H//2,dx/2),(q0[k+c:],cw//2,1080,W//2,H//2,dx/2)):
            e.stdin.write(np.minimum(cv2.warpAffine(pl.reshape(sh,sw),np.float32([[z,0,-d*z],[0,z,0]]),(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),1023))
    e.stdin.close();e.wait();p.kill();open(o+".j","w").write(clave)
def hacer(r):
    o=f"{DIR}/{r['src']}_{r['a']:.2f}.mp4"; r["f"]=o
    a,b=r["a"],r["b"]; ts=a+np.arange(r["n"])/FPS
    if P[r["ids"][0]].get("cara"):
        d=np.array(json.load(open(f"face_{r['src']}.json")),float);tt=np.arange(0,d[-1,0]+.01,1/30);k=np.hanning(41);k/=k.sum()
        cx=np.interp(ts,tt,np.convolve(np.pad(np.interp(tt,d[:,0],d[:,1]),20,mode="edge"),k,"valid"))
    else:
        kt=[];kc=[]
        for i in r["ids"]: kt+=[P[i]["in"],P[i]["out"]-.01];kc+=[P[i]["cx"],P[i]["cx2"]]
        cx=np.interp(ts,kt,kc)
    clave=json.dumps([r["src"],a,b,W,FPS,D,round(float(cx.sum()),3)])
    if os.path.exists(o+".j") and open(o+".j").read()==clave: return
    if D: return hacer10(r,o,cx,clave)
    B=2 if D else 1;pix="rgb48le" if D else "rgb24"; w=1215; hq=D
    vf=f"fps={FPS}" if hq else f"fps={FPS},scale=1920:1080:flags=area"; sw,sh=(3840,2160) if hq else (1920,1080)
    p=subprocess.Popen(["ffmpeg","-v","error","-threads","2","-ss",str(a),"-t",str(b-a+.3),"-i",f"raw/{r['src']}.mp4","-map","0:v:0","-vf",vf,"-f","rawvideo","-pix_fmt",pix,"-"],stdout=subprocess.PIPE)
    enc=["-c:v","libx265","-preset","ultrafast","-crf","12","-pix_fmt","yuv420p10le","-tag:v","hvc1","-x265-params","log-level=error"] if D else ["-c:v","libx264","-preset","veryfast","-crf","13","-g","15","-pix_fmt","yuv420p"]
    e=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt",pix,"-s",f"{W}x{H}","-r",str(FPS),"-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv",*enc,"-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",o],stdin=subprocess.PIPE)
    fr=None;c=sh*9/16;z=W/c
    for i in range(r["n"]):
        q=p.stdout.read(sw*sh*3*B)
        if len(q)==sw*sh*3*B: fr=np.frombuffer(q,np.uint16 if D else np.uint8).reshape(sh,sw,3)
        x=min(max(cx[i]*sw-c/2,0),sw-c)
        e.stdin.write(cv2.warpAffine(fr,np.float32([[z,0,-x*z],[0,z,0]]),(W,H),flags=cv2.INTER_CUBIC if D else cv2.INTER_LINEAR).tobytes())
    e.stdin.close();e.wait();p.kill();open(o+".j","w").write(clave)
cv2.setNumThreads(1)
with ThreadPoolExecutor(3 if D else 4) as ex:list(ex.map(hacer,R))
open(f"{DIR}/l.txt","w").write("".join(f"file '{os.path.abspath(r['f'])}'\n" for r in R))
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",f"{DIR}/l.txt","-c","copy",*(["-tag:v","hvc1"] if D else []),OUT],check=True)
print("tomas",len(R),"dur",t/FPS)
