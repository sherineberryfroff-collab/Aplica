import subprocess,numpy as np
for f,a,b in(("0003",2.4,14.4),("0009",.8,10.7),("0015",3.4,9.2),("0017",25,31),("0019",0,7.4),("0026",27.5,30.6),("0026",61,63)):
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",str(a),"-t",str(b-a),"-i",f"raw/{f}.mp4","-map","0:a:0","-ac","1","-ar","16000","-af","highpass=f=250,lowpass=f=3500","-f","f32le","-"],capture_output=True).stdout,np.float32)
    n=1280;print(f," ".join(f"{a+i/16000:.2f}:{int(20*np.log10(np.sqrt((x[i:i+n]**2).mean())+1e-6))}" for i in range(0,len(x)-n,n)))
