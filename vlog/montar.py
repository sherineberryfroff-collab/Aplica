# montar.py VIDEO banco.mp4 tomas.json ANCHO FPS salida.mp4 : monta un video de vlog.json desde el banco (con o sin color)
import sys,json,subprocess,numpy as np,cv2,wave,os
N,BANCO,TOM,W,FPS,OUT=sys.argv[1:7];W=int(W);H=W*16//9;FPS=int(FPS);J=json.load(open("vlog.json"));P=J["planos"];S=J["videos"][N]
R=json.load(open(TOM));donde={i:r for r in R for i in r["ids"]};donde.update({i:donde[p["de"]] for i,p in P.items() if "de" in p})
LUGAR={"0001":"cuarto","0003":"cuarto","0010":"moto","0009":"moto","0011":"super","0012":"super","0015":"super","0017":"calle","0018":"trafico","0019":"trafico","0026":"cocina","0027":"cocina"}
nf=lambda p:round(p["quieto"]*FPS) if "quieto" in p else round((p["out"]-p["in"])/p.get("vel",1)*FPS)
ini=[];c=0
for i in S: ini.append(c);c+=nf(P[i])
barr=[ini[k] for k in range(1,len(S)) if LUGAR[P[S[k]]["src"]]!=LUGAR[P[S[k-1]]["src"]]]
enc=["-c:v","libx264","-preset","veryfast" if FPS==30 else "medium","-crf","16","-pix_fmt","yuv420p"]
e=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv",*enc,"-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",OUT+".v.mp4"],stdin=subprocess.PIPE)
cv2.setNumThreads(1)
for k,i in enumerate(S):
    p=P[i];r=donde[i];n=nf(p);v=p.get("vel",1);t=r["t"]+p["in"]-r["a"]
    B_=BANCO;x_=f"{os.environ.get('FX','')}/{r['ids'][0]}.mp4"   # toma con efecto (fx.py), si la hay
    if os.path.exists(x_): B_=x_;t=p["in"]-r["a"]
    d=subprocess.Popen(["ffmpeg","-v","error","-threads","2","-ss",f"{t+.25/FPS:.4f}","-t",str(n/FPS*v+.2),"-i",B_,"-map","0:v:0","-vf",f"setpts=(PTS-STARTPTS)/{v},fps={FPS},scale={W}:{H}:in_color_matrix=bt709","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE);fr=None
    for j in range(n):
        b=d.stdout.read(W*H*3)
        if len(b)==W*H*3 and not (j and "quieto" in p): fr=np.frombuffer(b,np.uint8).reshape(H,W,3)
        q=j/max(1,n-1);q=1-(1-q)**2;z=p["z"][0]+(p["z"][1]-p["z"][0])*q;x=-(z-1)*W*.5;y=-(z-1)*H*p["fy"]
        g=ini[k]+j;w=0
        for u in barr:
            s=(g-u)*30/FPS
            if abs(s)<5:w=(1 if s<0 else -1)*(1-abs(s)/5)
        a=abs(w)
        if a: zz=1+.22*a; x=x*zz-(zz-1)*W/2-w*W/12; y=y*zz-(zz-1)*H/2; z*=zz
        o=fr if z==1 else cv2.warpAffine(fr,np.float32([[z,0,x],[0,z,y]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        if a:
            m=max(1,int(a*W*.085))|1
            for _ in(0,1):o=cv2.blur(o,(m,1))
        e.stdin.write(o.tobytes())
    d.kill()
e.stdin.close();e.wait()
A=48000;mix=np.zeros((c*A//FPS+A,2),np.float32)
for k,i in enumerate(S):
    p=P[i];n=nf(p)*A//FPS
    if "quieto" in p: continue
    v=p.get("vel",1);f=f"atempo={v}," if v!=1 else ""
    f+="highpass=f=90,afftdn=nr=8:nf=-30,acompressor=threshold=-22dB:ratio=3:attack=5:release=80" if p["voz"] else "highpass=f=120"
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",str(p.get("aud",p["in"])),"-t",str(p["out"]-p["in"]+.1),"-i",f"raw/{p['src']}.mp4","-map","0:a:0","-af",f,"-ac","2","-ar",str(A),"-f","f32le","-"],capture_output=True).stdout,np.float32).reshape(-1,2)[:n].copy()
    x*=10**(((-19 if p["voz"] else p.get("db",-30))-20*np.log10(np.sqrt((x**2).mean())+1e-9))/20)
    h=576;x[:h]*=np.linspace(0,1,h)[:,None];x[-h:]*=np.linspace(1,0,h)[:,None];q=ini[k]*A//FPS;mix[q:q+len(x)]+=x
mix=np.tanh(mix[:c*A//FPS]*1.1)/1.1
w=wave.open(OUT+".wav","wb");w.setnchannels(2);w.setsampwidth(2);w.setframerate(A);w.writeframes((mix.clip(-1,1)*32000).astype(np.int16).tobytes());w.close()
subprocess.run(["ffmpeg","-v","error","-y","-i",OUT+".v.mp4","-i",OUT+".wav","-c:v","copy","-af","loudnorm=I=-15:TP=-1.5","-c:a","aac","-b:a","256k","-ar","48000","-shortest","-movflags","+faststart",OUT],check=True)
os.remove(OUT+".v.mp4")
json.dump([dict(id=i,t=ini[k]/FPS,d=nf(P[i])/FPS) for k,i in enumerate(S)],open(OUT+".json","w"))
print(N,round(c/FPS,1))
