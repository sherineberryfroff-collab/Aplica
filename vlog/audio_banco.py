# audio_banco.py tomas.json FPS salida.m4a : sonido original de cada toma, pegado en el mismo orden que el banco
import sys,json,subprocess
import numpy as np
R=json.load(open(sys.argv[1]));F=int(sys.argv[2]);o=[]
for r in R:
    a=round(r["t"]*48000);n=round((r["t"]+r["n"]/F)*48000)-a
    q=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",str(r["a"]),"-t",str(n/48000+.05),"-i",f"raw/{r['src']}.mp4","-map","0:a:0","-ac","2","-ar","48000","-f","s16le","-"],capture_output=True,check=True).stdout,np.int16).reshape(-1,2)[:n]
    o.append(np.pad(q,((0,n-len(q)),(0,0))))
x=np.concatenate(o)
subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ar","48000","-ac","2","-i","-","-c:a","aac","-b:a","256k",sys.argv[3]],input=x.tobytes(),check=True);print(len(x)/48000)
