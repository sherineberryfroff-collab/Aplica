# terminar.py VIDEO : capas -> memes en la escena -> imagen (Remotion) -> voz del montaje + efectos de sonido -> fin/VIDEO.mp4
import sys,json,subprocess,os,numpy as np
N=sys.argv[1];R=48000;os.makedirs("fin",exist_ok=True);C=lambda c:subprocess.run(c,shell=True,check=True,stdin=subprocess.DEVNULL)
C(f"python3 tools/capas.py {N}")
C(f"python3 tools/dentro.py {N} 2>/dev/null")   # memes dentro de la escena: nat -> pub
C(f"cd ../berry/animacion && HILOS={os.environ.get('HILOS','4')} node render.mjs ../../vlog/props/{N}.json /home/user/vlog/fin/{N}.v.mp4 ../../vlog/pub >/tmp/r_{N}.log 2>&1")
import glob,shutil
for d in glob.glob("/tmp/remotion-*"): shutil.rmtree(d,ignore_errors=True)   # cada render copia pub/ entero en /tmp
L=lambda f,ch="":np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-map","0:a:0","-ac","2","-ar",str(R),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
m=L(f"nat/{N}.mp4");X={}
for t,k,g in json.load(open(f"props/{N}.sfx.json")):
    y=X.setdefault(k,L(f"/mnt/project-files/editor/sfx/{k}.mp3"));j=max(0,int(t*R));y=y[:len(m)-j];m[j:j+len(y)]+=y*g*.7
m=np.where(np.abs(m)>.8,np.sign(m)*(.8+.18*np.tanh((np.abs(m)-.8)/.18)),m).astype(np.float32)
subprocess.run(["ffmpeg","-v","error","-y","-i",f"fin/{N}.v.mp4","-f","f32le","-ar",str(R),"-ac","2","-i","-","-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","256k","-movflags","+faststart",f"fin/{N}.mp4"],input=m.tobytes(),check=True);os.remove(f"fin/{N}.v.mp4");print(N,"OK",flush=True)
