import sys,subprocess,numpy as np,json
from faster_whisper import WhisperModel
name,f,prompt=sys.argv[1:4]
m=WhisperModel(name,device="cpu",compute_type="int8",cpu_threads=2)
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"raw/{f}.mp4","-map","0:a:0","-ac","1","-ar","16000","-af","highpass=f=120","-f","f32le","-"],capture_output=True).stdout,np.float32)
s,_=m.transcribe(a,language="fr",word_timestamps=True,beam_size=5,initial_prompt=prompt or None)
w=[(round(x.start,2),round(x.end,2),x.word.strip()) for q in s for x in q.words]
json.dump(w,open(f"w_{f}_{name}.json","w"),ensure_ascii=False)
print("##",f,name," ".join(f"{a}:{t}" for a,b,t in w))
