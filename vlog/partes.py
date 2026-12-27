import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
f,i,d,l=sys.argv[1:5];i=float(i)
m=WhisperModel("large-v3-turbo",device="cpu",compute_type="int8",cpu_threads=2)
x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-ss",str(i),"-t",d,"-i",f"raw/{f}.mp4","-map","0:a:0","-ac","1","-ar","16000","-af","highpass=f=100","-f","f32le","-"],capture_output=True).stdout,np.float32)
s,_=m.transcribe(x,language=None if l=="-" else l,multilingual=l=="-",word_timestamps=True,condition_on_previous_text=False,vad_filter=True,vad_parameters=dict(min_silence_duration_ms=350))
for q in s: print(f"{q.start+i:.2f}-{q.end+i:.2f} {q.text}")
