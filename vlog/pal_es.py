# palabras con tiempo de cada plano del montaje español (en segundos del clip original)
import json,subprocess,numpy as np,sys
from faster_whisper import WhisperModel
P=json.load(open("vlog.json"));V=P["videos"]["ES-principal"];P=P["planos"]
S=json.load(open("sal/ES-principal.mp4.json"))
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","sal/ES-principal.mp4","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout,np.float32)
m=WhisperModel("large-v3-turbo",compute_type="int8",cpu_threads=4)
w=[]
for s in m.transcribe(a,language="es",word_timestamps=True,condition_on_previous_text=False,beam_size=5)[0]: w+=[(x.start,x.end,x.word.strip()) for x in s.words]
o={}
for s in S:
    p=P[s["id"]];o[s["id"]]=[(round(p["in"]+(x-s["t"])*p.get("vel",1),2),z) for x,y,z in w if s["t"]<=(x+y)/2<s["t"]+s["d"]]
    print(s["id"],p["in"],p["out"],o[s["id"]])
json.dump(o,open("pal_es_bruto.json","w"),ensure_ascii=False)
