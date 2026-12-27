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
# titulo: linea pequena, caligrafia, serif, abajo?
TIT={"FR-principal":("berryvlog","le fruit","qui pue",1),"FR-prueba-1-ca-se-mange":("berryvlog","ça se","mange ?",0),"FR-prueba-2-l-odeur":("berryvlog","l'odeur","du durian",0),"FR-prueba-3-bali-chill":("berryvlog","Bali","pas si chill",0),
"ES-principal":("berryvlog","la fruta","que apesta",1),"ES-prueba-1-no-se-come":("berryvlog","esto","no se come",0),"ES-prueba-2-apesta":("berryvlog","¿a qué huele","un durian?",0),"ES-prueba-3-bali-chill":("berryvlog","Bali","no es tan chill",0)}[N]
capa("titulo",lineas=TIT[:3],y=1160 if TIT[3] else 400,fin=min(2.2,max(1.8,S[0]["d"])),baja=TIT[3])
def pega(img,d,h,x,y,alto,giro=0,k=1,s="pop",g=.3,**m): capa("objeto",s,g,img=f"rec/{img}.png",desde=d,hasta=h,x=x,y=y,alto=alto,giro=giro,k=k,**m)
i=hay("cafe","e_cafe")
if i:
    c,r=(6.62,7.55) if i=="cafe" else (3.78,4.6)
    pega("suero_cafe",a(i,c)-.1,fin(i)+.6,200,185,590,s="swish",anima="cuelga");pega("suero_redbull",a(i,r)-.1,fin(i)+.6,850,185,590,k=2,s="swish",anima="cuelga");pega("gatob_redbull",a(i,r)+.12,fin(i)+.6,800,940,330,giro=5)
i=hay("servie","e_nivel")
if i: capa("chip","pop",.25,desde=T[i]["t"]+.15,dur=2.0,hora="16h06" if not ES else "16:06",lugar=fr("en route !","¡en camino!"),icono="scooter",y=380,e=.9)
i=hay("pluie","e_lluvia")
if i: capa("lluvia","swish",.25,desde=a(i,6.1 if i=="pluie" else 6.97),hasta=fin(i)-.02,texto=fr("il va |pleuvoir","va a |llover"))
if "foto" in T: capa("foto","click",.8,desde=T["foto"]["t"],hasta=fin("foto"),lineas=["berryvlog","mission","durian"],)
if "super" in T: capa("chip","pop",.25,desde=T["super"]["t"]+.12,dur=1.65,hora=fr("16h22","16:22"),lugar=fr("le supermarché","el súper"),icono="caddie",y=380)
if "cherche" in T: capa("cartel","swish",.4,desde=a("cherche",3.0),dur=1.25,textos=["recherché","le durian","signe particulier : il pue"])
i=hay("klaxon","e_trafico")
if i:
    d,h=a(i,5.35 if i=="klaxon" else 3.95),fin(i)-.03;capa("caos",desde=d,hasta=h)
    F+=[[d+(h-d)*.86*(q/8)**.72,"swish" if q%2 else "pop",.16+.02*q] for q in range(8)]+[[h-.75,"rise",.3]]
if "casa" in T and T["casa"]["t"]>0: capa("chip","pop",.25,desde=T["casa"]["t"]+.1,dur=1.4,hora=fr("17h02","17:02"),lugar=fr("à la maison","en casa"),icono="casa",y=380)
if "culo" in T:
    f=[(58.95,"la sueur"),(59.5,"les pieds"),(59.86,"le cul")] if not ES else [(59.0,"sudor"),(59.5,"pies"),(60.05,"culo")]
    capa("lista","swish",.25,ini=T["culo"]["t"]+.05,fin=fin("culo"),titulo=fr("ça sent :","huele a:"),filas=[[a("culo",t),x] for t,x in f],y=290);F+=[[a("culo",t),"pop",.3] for t,_ in f]
if "bocado" in T: capa("frase","pop",.25,desde=T["bocado"]["t"]+.1,hasta=fin("bocado"),y=350,lineas=[fr("première |bouchée…","primer |bocado…")],px=84)
i=hay("huele","e_nose")
if i: F+=[[T[i]["t"]+.1,"rise",.18],[T[i]["t"]+.45,"ding",.22]]   # la fruta se ilumina
u=hay("adios","e_nosecome");capa("frase","pop",.3,desde=T[u]["t"]+(.9 if u=="adios" else .75),hasta=FIN+9,y=350,lineas=[fr("t'aurais |goûté|, toi ?","¿tú lo |probarías|?")],px=88)
# stickers de Sherine
if "casa" in T: pega("rombo_00",T["casa"]["t"]+.15,fin("casa"),505,655,170,anima="rombo",g=.15);pega("globo_00",T["casa"]["t"]+.45,fin("casa"),770,640,210,giro=0)
i=hay("klaxon","e_trafico")
if i: pega("gato_07",fin(i)-.85,fin(i)-.03,540,760,520,s="pop",g=.35,anima="tiembla")
if "textura" in T: pega("gato_33",T["textura"]["t"]+1.2,fin("textura"),250,450,330,giro=-6)
if "comer" in T: pega("rombo_01",T["comer"]["t"]+.3,fin("comer"),560,365,160,anima="rombo",g=.15);pega("globo_03",a("comer",48.0),fin("comer"),800,450,260)
if "viens" in T:
    for q,(m,h) in enumerate((("menu_04",96),("menu_05",116),("menu_08",100))): pega(m,T["viens"]["t"]+.12+q*.14,fin("viens"),300,345+q*145,h*1.15,g=.2)
if "beurk" in T:
    capa("letras3d","swish",.35,desde=T["beurk"]["t"]+.05,hasta=fin("beurk"),texto=fr("BEURK","PUAJ"),y=400,alto=165 if not ES else 200);pega("gato_01",T["beurk"]["t"]+.2,fin("beurk"),285,860,370,giro=-8,s=None)
if "traga" in T: pega("gatob_llora",a("traga",111.2),fin("traga"),250,450,330,giro=-6)
LUG=lambda i:"0027" if P[i]["src"]=="0026" else {"0003":"0001","0009":"0010","0015":"0012","0011":"0012","0019":"0018"}.get(P[i]["src"],P[i]["src"])
F+=[[T[q["id"]]["t"]-.12,"whoosh",.22] for p,q in zip(S,S[1:]) if LUG(p["id"])!=LUG(q["id"])]
key="pal_es" if ES else "pal_fr"
pl=[dict(id=s["id"],t=s["t"],d=s["d"],pal=[] if s["id"] in("culo","beurk") else [[round(a(s["id"],t),3),x] for t,x in P[s["id"]].get(key,[])]) for s in S]
falta=[s["id"] for s in S if P[s["id"]]["voz"] and not P[s["id"]].get(key)]
os.makedirs("props",exist_ok=True);json.dump(dict(composicion="Vlog",fps=30,duracion=FIN,base=f"{N}.mp4",planos=pl,capas=C),open(f"props/{N}.json","w"),ensure_ascii=False)
json.dump(sorted(F),open(f"props/{N}.sfx.json","w"));print(N,round(FIN,1),"capas",len(C),"sin subtítulo:",falta,"fotos:",",".join(str(round((c.get("desde",c.get("ini",0))+.7)*30)) for c in C))
