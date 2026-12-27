# cuatrok.py VIDEO [VIDEO...] : export final 4K 60. Antes, una vez: colorear.py 2160_60 banco60_nat.mp4 y fx.py 2160 60 banco60_nat.mp4 banco_2160_60/tomas.json fx60
# montar -> capas -> dentro -> Remotion por tramos (se puede reanudar) -> sonido. Sale fin4k/VIDEO.mp4
import sys,json,subprocess,os,glob,shutil,numpy as np
E=dict(os.environ,K4="1",FX="fx60",HILOS=os.environ.get("HILOS","4"));C=lambda c:subprocess.run(c,shell=True,check=True,stdin=subprocess.DEVNULL,env=E);R=48000;T=600
for d in("nat60","pub60","fin4k"): os.makedirs(d,exist_ok=True)
for N in sys.argv[1:]:
    if os.path.exists(f"fin4k/{N}.mp4"): continue
    if not os.path.exists(f"nat60/{N}.mp4.json"): C(f"python3 tools/montar.py {N} banco60_nat.mp4 banco_2160_60/tomas.json 2160 60 nat60/{N}.mp4")
    C(f"python3 tools/capas.py {N}")
    if not os.path.exists(f"nat60/{N}.dentro"): C(f"python3 tools/dentro.py {N} 2>/dev/null");open(f"nat60/{N}.dentro","w").close()
    for f in glob.glob("pub/*"):   # recursos (sin los montajes a 1080)
        b=os.path.basename(f)
        if b[:3] in("FR-","ES-") or os.path.exists("pub60/"+b): continue
        C(f"cp -rl {f} pub60/")
    p=json.load(open(f"props/{N}_4k.json"));n=round(p["duracion"]*60);k=f"fin4k/{N}_t";os.makedirs(k,exist_ok=True);L=[]
    for a in range(0,n,T):
        o=f"{k}/{a:05d}.mp4";L.append(f"file '{os.path.abspath(o)}'\n")
        if os.path.exists(o+".ok"): continue
        C(f"cd ../berry/animacion && TRAMO={a}-{min(a+T,n)-1} node render.mjs ../../vlog/props/{N}_4k.json {os.path.abspath(o)} ../../vlog/pub60 >/tmp/r4_{N}.log 2>&1");open(o+".ok","w").close();print(N,min(a+T,n),"/",n,flush=True)
        for d in glob.glob("/tmp/remotion-*"): shutil.rmtree(d,ignore_errors=True)
    open(k+"/l.txt","w").writelines(L)
    S=lambda f:np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-map","0:a:0","-ac","2","-ar",str(R),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
    m=S(f"nat60/{N}.mp4");X={}
    for t,q,g in json.load(open(f"props/{N}_4k.sfx.json")):
        y=X.setdefault(q,S(f"/mnt/project-files/editor/sfx/{q}.mp3"));j=max(0,int(t*R));y=y[:len(m)-j];m[j:j+len(y)]+=y*g*.7
    m=np.where(np.abs(m)>.8,np.sign(m)*(.8+.18*np.tanh((np.abs(m)-.8)/.18)),m).astype(np.float32)
    subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",k+"/l.txt","-f","f32le","-ar",str(R),"-ac","2","-i","-","-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","256k","-movflags","+faststart",f"fin4k/{N}.mp4"],input=m.tobytes(),check=True);os.remove(f"pub60/{N}.mp4");print(N,"LISTO",flush=True)
