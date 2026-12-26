import subprocess,numpy as np
for f,a,b in (("0001",5.6,17.2),("0012",0,6.1),("0010",1.2,9.9),("0018",0,7.9),("0024",0.4,6.6)):
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"raw/{f}.mp4","-map","0:a:0","-ac","1","-ar","16000","-af","highpass=f=250,lowpass=f=3500","-f","f32le","-"],capture_output=True).stdout,np.float32)
    n=640;e=[20*np.log10(np.sqrt((x[i:i+n]**2).mean())+1e-6) for i in range(int(a*16000),min(int(b*16000),len(x))-n,n)]
    print(f,a,"step .04");print(" ".join(str(int(v)) for v in e))
