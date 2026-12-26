import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel(sys.argv[1],device="cpu",compute_type="int8",cpu_threads=2)
for a in sys.argv[2:]:
    f,i,d,l=a.split(","); x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",i,"-t",d,"-i",f"raw/{f}.mp4","-map","0:a:0","-ac","1","-ar","16000","-af","highpass=f=120","-f","f32le","-"],capture_output=True).stdout,np.float32)
    s,_=m.transcribe(x,language=l,word_timestamps=True,condition_on_previous_text=False)
    print("##",sys.argv[1],a," ".join(f"{w.start+float(i):.2f}:{w.word.strip()}" for q in s for w in q.words))
