# capas.py VIDEO : props de Remotion (subtítulos, título, cristal) y lista de efectos de sonido, a partir de vlog.json y los tiempos del montaje
import sys,json,os
N=sys.argv[1];J=json.load(open("vlog.json"));P=J["planos"];S=json.load(open(f"nat/{N}.mp4.json"));ES=N[:2]=="ES";fr=lambda f,e:e if ES else f
T={s["id"]:s for s in S};C=[];F=[];FIN=S[-1]["t"]+S[-1]["d"]
def a(i,src):  # segundo del clip original -> segundo del video
    return T[i]["t"]+(src-P[i]["in"])/P[i].get("vel",1)
fin=lambda i:T[i]["t"]+T[i]["d"]
hay=lambda *l:next((i for i in l if i in T),None)
def capa(tipo,s=None,g=.35,**k):
    C.append(dict(tipo=tipo,**k))
    if s: F.append([k.get("desde",k.get("ini",0)),s,g])
TIT={"FR-principal":("le fruit","qui pue",1),"FR-prueba-1-ca-se-mange":("ça se","mange ?",0),"FR-prueba-2-l-odeur":("l'odeur","du durian",0),"FR-prueba-3-bali-chill":("bali","pas si chill",0),
"ES-principal":("la fruta","que apesta",1),"ES-prueba-1-no-se-come":("esto","no se come",0),"ES-prueba-2-apesta":("¿a qué huele","un durian?",0),"ES-prueba-3-bali-chill":("bali","no es tan chill",0)}[N]
g=len(TIT[1]);capa("titulo",lineas=TIT[:2],y=1050 if TIT[2] else 205,px=[130,250 if TIT[2] and g<8 else 205 if g<12 else 180],fin=min(2.2,max(1.8,S[0]["d"])),baja=TIT[2])
i=hay("cafe","e_cafe")
if i:
    c,r=(6.62,7.55) if i=="cafe" else (3.78,4.6)
    capa("taza","pop",desde=a(i,c),hasta=fin(i),x=165,y=430,giro=-6,k=1);capa("lata","pop",desde=a(i,r),hasta=fin(i),x=915,y=430,giro=6,k=2)
i=hay("servie","e_nivel")
if i: capa("chip","pop",.25,desde=T[i]["t"]+.15,dur=2.0,hora="16h06" if not ES else "16:06",lugar=fr("en route !","¡en camino!"),icono="scooter",y=1530,e=.72)
i=hay("pluie","e_lluvia")
if i: capa("lluvia","swish",.25,desde=a(i,6.1 if i=="pluie" else 6.97),hasta=fin(i)-.02,texto=fr("il va pleuvoir","va a llover"))
if "super" in T: capa("chip","pop",.25,desde=T["super"]["t"]+.12,dur=1.65,hora=fr("16h22","16:22"),lugar=fr("le supermarché","el súper"),icono="caddie",y=360)
if "cherche" in T: capa("cartel","swish",.4,desde=a("cherche",3.0),dur=1.25,textos=["recherché","le durian","signe particulier : il pue"])
i=hay("klaxon","e_trafico")
if i: capa("tut","pop",.4,desde=a(i,5.9 if i=="klaxon" else 4.29),hasta=a(i,7.0 if i=="klaxon" else 5.4))
if "casa" in T and T["casa"]["t"]>0: capa("chip","pop",.25,desde=T["casa"]["t"]+.1,dur=1.4,hora=fr("17h02","17:02"),lugar=fr("à la maison","en casa"),icono="casa",y=400)
if "culo" in T:
    f=[(58.95,"la sueur"),(59.5,"les pieds"),(59.86,"le cul")] if not ES else [(59.0,"sudor"),(59.5,"pies"),(60.05,"culo")]
    capa("lista","swish",.25,ini=T["culo"]["t"]+.05,fin=fin("culo"),titulo=fr("ça sent :","huele a:"),filas=[[a("culo",t),x] for t,x in f],y=190);F+=[[a("culo",t),"pop",.3] for t,_ in f]
if "bocado" in T: capa("frase","pop",.25,desde=T["bocado"]["t"]+.1,hasta=fin("bocado"),y=290,lineas=[fr("première bouchée…","primer bocado…")],px=104)
i=hay("huele","e_nose")
if i: F+=[[T[i]["t"]+.1,"rise",.18],[T[i]["t"]+.45,"ding",.22]]   # la fruta se ilumina
u=hay("adios","e_nosecome");capa("frase","pop",.3,desde=T[u]["t"]+(.9 if u=="adios" else .75),hasta=FIN+9,y=300,lineas=[fr("t'aurais goûté, toi ?","¿tú lo probarías?")],px=100)
LUG=lambda i:"0027" if P[i]["src"]=="0026" else {"0003":"0001","0009":"0010","0015":"0012","0011":"0012","0019":"0018"}.get(P[i]["src"],P[i]["src"])
F+=[[T[q["id"]]["t"]-.12,"whoosh",.22] for p,q in zip(S,S[1:]) if LUG(p["id"])!=LUG(q["id"])]
key="pal_es" if ES else "pal_fr"
pl=[dict(id=s["id"],t=s["t"],d=s["d"],pal=[] if s["id"]=="culo" else [[round(a(s["id"],t),3),x] for t,x in P[s["id"]].get(key,[])]) for s in S]
falta=[s["id"] for s in S if P[s["id"]]["voz"] and not P[s["id"]].get(key)]
os.makedirs("props",exist_ok=True);json.dump(dict(composicion="Vlog",fps=30,duracion=FIN,base=f"{N}.mp4",planos=pl,capas=C),open(f"props/{N}.json","w"),ensure_ascii=False)
json.dump(sorted(F),open(f"props/{N}.sfx.json","w"));print(N,round(FIN,1),"capas",len(C),"sin subtítulo:",falta,"fotos:",",".join(str(round((c.get("desde",c.get("ini",0))+.7)*30)) for c in C))
