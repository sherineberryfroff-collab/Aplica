# trozos por silencios, idioma por trozo
import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("large-v3-turbo",device="cpu",compute_type="int8",cpu_threads=2)
f=sys.argv[1]
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-map","0:a:0","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)
s,i=m.transcribe(a,word_timestamps=True,multilingual=True,vad_filter=True,vad_parameters=dict(min_silence_duration_ms=400))
print("##",f)
for x in s: print(round(x.start,2),round(x.end,2),x.text)
