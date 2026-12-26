import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("large-v3-turbo",device="cpu",compute_type="int8")
for f in sys.argv[1:]:
    a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-map","0:a:0","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)
    s,i=m.transcribe(a,word_timestamps=True)
    print("##",f,i.language,round(i.language_probability,2),"rms dB",20*np.log10(np.sqrt((a**2).mean())+1e-9))
    for x in s: print(round(x.start,2),round(x.end,2),x.text)
