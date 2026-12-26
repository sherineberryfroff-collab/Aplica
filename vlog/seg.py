import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss","5.0","-t","3.4","-i","raw/0010.mp4","-map","0:a:0","-ac","1","-ar","16000","-af","highpass=f=150,"+sys.argv[2],"-f","f32le","-"],capture_output=True).stdout,np.float32)
m=WhisperModel(sys.argv[1],device="cpu",compute_type="int8",cpu_threads=2)
for t in (0,0.6):
    s,_=m.transcribe(a,language="fr",beam_size=5,temperature=t); print("##",sys.argv[1],sys.argv[2],t," ".join(x.text for x in s))
