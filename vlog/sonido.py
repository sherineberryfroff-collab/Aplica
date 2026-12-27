# sonido.py VIDEO : rehace solo el sonido de fin/VIDEO.mp4 (la imagen se copia tal cual)
import sys,json,subprocess,os,numpy as np
N=sys.argv[1];R=48000;subprocess.run(["python3","tools/capas.py",N],check=True,stdout=subprocess.DEVNULL)
L=lambda f:np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-map","0:a:0","-ac","2","-ar",str(R),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
m=L(f"nat/{N}.mp4");X={}
for t,k,g in json.load(open(f"props/{N}.sfx.json")):
    y=X.setdefault(k,L(f"/mnt/project-files/editor/sfx/{k}.mp3"));j=max(0,int(t*R));y=y[:len(m)-j];m[j:j+len(y)]+=y*g*.7
m=np.where(np.abs(m)>.8,np.sign(m)*(.8+.18*np.tanh((np.abs(m)-.8)/.18)),m).astype(np.float32)
subprocess.run(["ffmpeg","-v","error","-y","-i",f"fin/{N}.mp4","-f","f32le","-ar",str(R),"-ac","2","-i","-","-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","256k","-movflags","+faststart",f"fin/{N}.n.mp4"],input=m.tobytes(),check=True);os.replace(f"fin/{N}.n.mp4",f"fin/{N}.mp4");print(N,"OK",flush=True)
