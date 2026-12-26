# base.py montaje.json salida.mp4 ANCHO [ids] : corta, sigue la cara, reencuadra a 9:16 y une. fuente=raw o graded (LUT) sin tocar nada mas
import os,sys,json,subprocess,numpy as np,cv2,os
from concurrent.futures import ThreadPoolExecutor
M=json.load(open(sys.argv[1]));W=int(sys.argv[3]);H=W*16//9;FPS=int(os.environ.get("FPS",M["fps"]));SRC=M["fuente"];D10=bool(os.environ.get("DIEZ"));PIX="rgb48le" if D10 else "rgb24";B=2 if D10 else 1;DIR="seg10" if D10 else "seg";os.makedirs(DIR,exist_ok=True);ext=lambda n:f"{SRC}/{n}.mp4"
def n_de(s): return round((s["dur"] if "foto" in s else (s["out"]-s["in"])/s.get("vel",1))*FPS)
def hacer(s):
    out=f"{DIR}/{s['id']}.mp4"; N=n_de(s)
    clave=json.dumps([{k:x for k,x in s.items() if k not in("pal","aud","db")},W,FPS,SRC]+([10] if D10 else [])); cf=out+".json"
    if os.path.exists(cf) and open(cf).read()==clave: return out
    if "foto" in s: s=dict(s,**{"in":s["foto"],"out":s["foto"]+.05,"w":[1215,1215],"cara":1})
    v=s.get("vel",1); u=[None]
    cara=None
    if s.get("cara"):
        d=np.array(json.load(open(f"face_{s['src']}.json")),float); tt=np.arange(0,d[-1,0]+.01,1/30)
        k=np.hanning(31);k/=k.sum(); sm=lambda c:np.convolve(np.pad(np.interp(tt,d[:,0],d[:,c]),15,mode="edge"),k,"valid")
        cara=(tt,sm(1),sm(2))
    dur=s["out"]-s["in"]
    p=subprocess.Popen(["ffmpeg","-v","error","-threads","2","-ss",str(s["in"]),"-t",str(dur+.2),"-i",ext(s["src"]),"-map","0:v:0","-vf",f"setpts=(PTS-STARTPTS)/{v},fps={FPS}","-f","rawvideo","-pix_fmt",PIX,"-"],stdout=subprocess.PIPE)
    e=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt",PIX,"-s",f"{W}x{H}","-r",str(FPS),"-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv",*(["-c:v","libx265","-preset","ultrafast","-crf","12","-pix_fmt","yuv420p10le","-tag:v","hvc1","-x265-params","log-level=error"] if D10 else ["-c:v","libx264","-preset","veryfast","-crf","14","-pix_fmt","yuv420p"]),"-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",out],stdin=subprocess.PIPE)
    fr=None
    for i in range(N):
        b=p.stdout.read(3840*2160*3*B) if not("foto" in s and i) else b""
        if len(b)==3840*2160*3*B: fr=np.frombuffer(b,np.uint16 if D10 else np.uint8).reshape(2160,3840,3)
        q=i/max(1,N-1); a=1-(1-q)**2
        w=s["w"][0]+(s["w"][1]-s["w"][0])*a; h=w*16/9
        if cara: t=s["in"]+i/FPS*v; cx=np.interp(t,cara[0],cara[1])*3840; y=np.interp(t,cara[0],cara[2])*2160-h*.37
        else: cx=(s["cx"]+(s.get("cx2",s["cx"])-s["cx"])*a)*3840; y=s["cy"]*2160-h/2
        x=min(max(cx-w/2,0),3840-w); y=min(max(y,0),2160-h); z=W/w
        e.stdin.write(cv2.warpAffine(fr,np.float32([[z,0,-x*z],[0,z,-y*z]]),(W,H),flags=cv2.INTER_CUBIC).tobytes())
    e.stdin.close(); e.wait(); p.kill(); p.stdout.close(); open(cf,'w').write(clave); return out
ids=sys.argv[4].split(",") if len(sys.argv)>4 else None
S=M["planos"]; cv2.setNumThreads(1)
with ThreadPoolExecutor(3 if D10 else 4) as ex: list(ex.map(hacer,[s for s in S if not ids or s["id"] in ids]))
open(f"{DIR}/l.txt","w").write("".join(f"file '{s['id']}.mp4'\n" for s in S))
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",f"{DIR}/l.txt","-c","copy",sys.argv[2]],check=True)
# audio
import wave
R=48000;mix=np.zeros((sum(n_de(s) for s in S)*R//FPS+R,2),np.float32);pos=0
for s in S:
    n=n_de(s)*R//FPS
    if "foto" not in s:
        v=s.get("vel",1); f=(f"atempo={v}," if v!=1 else "")
        f+=("highpass=f=90,afftdn=nr=8:nf=-30,acompressor=threshold=-22dB:ratio=3:attack=5:release=80" if s["voz"] else "highpass=f=120")
        x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",str(s.get("aud",s["in"])),"-t",str(s["out"]-s["in"]+.1),"-i",f"raw/{s['src']}.mp4","-map","0:a:0","-af",f,"-ac","2","-ar",str(R),"-f","f32le","-"],capture_output=True).stdout,np.float32).reshape(-1,2)[:n].copy()
        r=20*np.log10(np.sqrt((x**2).mean())+1e-9); x*=10**(((-19 if s["voz"] else s.get("db",-30))-r)/20)
        k=int(.012*R); x[:k]*=np.linspace(0,1,k)[:,None]; x[-k:]*=np.linspace(1,0,k)[:,None]
        mix[pos:pos+len(x)]+=x
    pos+=n
sfx={k:np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"/mnt/project-files/editor/sfx/{k}.mp3","-ac","2","-ar",str(R),"-f","f32le","-"],capture_output=True).stdout,np.float32).reshape(-1,2) for k in("pop","whoosh","click","swish","rise","ding")}
T={};c=0
for s in S: T[s["id"]]=(c/FPS,s); c+=n_de(s)
for sid,t,k,g in json.load(open(os.environ.get("SFX","sfx.json"))):
    t0,s=T[sid]; j=int((t0+t)*R); y=sfx[k][:len(mix)-j]; mix[j:j+len(y)]+=y*g
mix=np.tanh(mix[:pos]*1.1)/1.1
w=wave.open(os.environ.get("AUDIO","audio.wav"),"wb");w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((mix.clip(-1,1)*32000).astype(np.int16).tobytes());w.close()
out=[]
for s in S:
    t0=T[s["id"]][0]; v=s.get("vel",1); d=n_de(s)/FPS
    P=[[round(t0+max(0,t-s["in"])/v,3),x] for t,x in s.get("pal",[])]
    out.append(dict(id=s["id"],t=t0,d=d,pal=P))
json.dump(dict(composicion="Vlog",fps=FPS,duracion=c/FPS,planos=out),open(os.environ.get("PROPS","props.json"),"w"),ensure_ascii=False)
print(c/FPS,[(o["id"],round(o["t"],2)) for o in out])
