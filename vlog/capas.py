# capas.py VIDEO : props de Remotion (subtítulos, título, cristal) y lista de efectos de sonido, a partir de vlog.json y los tiempos del montaje
import sys,json,os
N=sys.argv[1];J=json.load(open("vlog.json"));P=J["planos"];K4=os.environ.get("K4");S=json.load(open(f"{'nat60' if K4 else 'nat'}/{N}.mp4.json"));ES=N[:2]=="ES";fr=lambda f,e:e if ES else f
T={s["id"]:s for s in S};C=[];F=[];FIN=S[-1]["t"]+S[-1]["d"]
def a(i,src):  # segundo del clip original -> segundo del video
    return T[i]["t"]+(src-P[i]["in"])/P[i].get("vel",1)
fin=lambda i:T[i]["t"]+T[i]["d"]
hay=lambda *l:next((i for i in l if i in T),None)
def capa(tipo,s=None,g=.35,**k):
    C.append(dict(tipo=tipo,**k))
    if s: F.append([k.get("desde",k.get("ini",0)),s,g])
# titulo: linea pequena, caligrafia, serif, abajo?
FT=min(2.2,max(1.8,S[0]["d"]))
EST=lambda x,y,px,giro=0,img="n_estrella_g":dict(x=x,y=y,px=px,giro=giro,img=img)
n_=N.split("-")[2] if "prueba" in N else "0"
if n_=="0": capa("cuentas",renglones=[[fr("LE FRUIT","LA FRUTA"),500,985],[fr("QUI PUE","QUE APESTA"),fr(560,520),1115]],firma="berryvlog",y=1250,fin=FT,d=fr(116,100),piezas=[EST(165,850,250,-12,"durian_medio2"),EST(925,905,120,14),EST(150,1200,86,-10,"n_estrella_p")])
elif n_=="1": capa("nota",titulo=fr("ça se mange ?","esto no se come"),app=fr("Notes","Notas"),px=fr(100,88),y=1335,fin=FT,globo="berryvlog",dichos=[[round(a(q["id"],t),3),x.replace("*","")] for q in S[:2] for t,x in P[q["id"]].get("pal_es" if ES else "pal_fr",[])],objeto=dict(img="durian_medio",x=715,y=235,alto=215,giro=12),piezas=[EST(-6,0,84,-14)])
elif n_=="2": capa("ventana",palabra=fr("l'odeur","¿a qué huele"),etiqueta=fr("du durian","un durian?"),y=1258,fin=FT,px=fr(162,100),cursor=dict(x=606,y=140,px=92),piezas=[EST(690,14,150,12,"n_estrella_cromo"),EST(12,190,84,-12,"n_estrella_p")])
elif os.environ.get("AP3","tareas")=="tareas": capa("tareas",titulo=fr("Bali pas si chill","Bali no tan chill"),tareas=[[fr("le trafic","el tráfico"),0],[fr("les klaxons","los cláxones"),.7],["chill",None]],px=fr(96,92),globo="berryvlog",y=560,fin=FT,objeto=dict(img="n_gato_gafas",x=665,y=335,alto=235,giro=7),piezas=[EST(4,424,92,-12)])
else: capa("camara",video=N+".mp4",foco=[0,-250],lineas=["Bali",fr("pas si chill","no tan chill")],firma="berryvlog",y=600,fin=FT,objeto=dict(img="n_gato_gafas",x=790,y=500,alto=230,giro=7),piezas=[EST(10,60,100,-12)])
def pega(img,d,h,x,y,alto,giro=0,k=1,s="pop",g=.3,**m): capa("objeto",s,g,img=f"rec/{img}.png",desde=d,hasta=h,x=x,y=y,alto=alto,giro=giro,k=k,**m)
i=hay("cafe","e_cafe")
if i:
    c,r=(6.62,7.55) if i=="cafe" else (3.78,4.6)
    pega("suero_cafe",a(i,c)-.1,fin(i)+.6,200,185,590,s="swish",anima="cuelga");pega("suero_redbull",a(i,r)-.1,fin(i)+.6,850,185,590,k=2,s="swish",anima="cuelga");pega("gatob_redbull",max(a(i,r)+.12,FT if n_=="0" else 0),fin(i)+.6,800,940,330,giro=5)
PZ=lambda img,x,y,alto,giro=0:dict(img="n_"+img,x=x,y=y,alto=alto,giro=giro)   # pinza que sujeta una tarjeta (x en %, y en px desde su borde de arriba)
dibuja=lambda d,h,*l:capa("garabatos",desde=d,hasta=h,lista=[dict(tipo=t,x=x,y=y,px=px,**m) for t,x,y,px,m in l])
if n_=="0": dibuja(0,FT-.3,("olor",165,680,100,{}))
i=next((s["id"] for s in S for _,x in P[s["id"]].get("pal_es" if ES else "pal_fr",[]) if x.lower().rstrip("*") in("de sensations fortes","sensaciones fuertes","de sensaciones fuertes")),None)
if i:
    d=next(a(i,t) for t,x in P[i]["pal_es" if ES else "pal_fr"] if "fortes" in x or "fuertes" in x);h=min(fin(i),d+1.3);pega("n_fuego",d,h,215,1200,230,giro=-8);pega("n_fuego",d+.1,h,865,1200,230,giro=8,k=3,s=None)
i=hay("servie","e_nivel")
if i: capa("chip","pop",.25,desde=T[i]["t"]+.15,dur=2.0,hora="16h06" if not ES else "16:06",lugar=fr("en route !","¡en camino!"),icono="scooter",y=400,e=.9,pinza=[PZ("chincheta",92,8,110,8)])
i=hay("pluie","e_lluvia")
if i: capa("lluvia","swish",.25,desde=a(i,6.1 if i=="pluie" else 6.97),hasta=fin(i)-.02,texto=fr("il va |pleuvoir","va a |llover"),pinza=[PZ("imperdible",88,4,96,8)])
if "foto" in T: F.append([T["foto"]["t"]-1,os.environ.get("INTRO","intro_plato"),1.1]);capa("foto","click",.5,desde=T["foto"]["t"],hasta=fin("foto"),etiqueta=fr("le fruit qui pue","la fruta que apesta"),lineas=["mission","durian"] if not ES else ["misión","durian"]);F+=[[T["foto"]["t"]+.08+.07*q,"pop",.2] for q in range(4)]
if "super" in T: capa("chip","pop",.25,desde=T["super"]["t"]+.12,dur=1.65,hora=fr("16h22","16:22"),lugar=fr("le supermarché","el súper"),icono="caddie",y=420,pinza=[PZ("clip_oliva",50,-30,150,3)])
if "cherche" in T: capa("cartel","swish",.4,desde=a("cherche",3.0),dur=1.25,textos=["recherché","le durian","signe particulier : il pue"],pinza=[PZ("clip_leopardo",50,-36,170,-4)])
# memes DENTRO de la escena, detras de las personas (dentro.py): x,y = centro de la base. sigue=1 si la camara se mueve
DEN=[]
def mete(i,img,x,y,alto,d=.3,h=None,giro=0,g=.3,**m):
    if i in T: DEN.append(dict(plano=i,t=T[i]["t"]+d,h=h or fin(i),img=img,x=x,y=y,alto=alto,giro=giro,**m));F.append([T[i]["t"]+d,"pop",g])
i=hay("trafic","e_chill")
if i: mete(i,"n_gato_gafas",*((733,1125) if i=="trafic" else (195,1290)),330,d=max(FT if T[i]["t"]==0 else 0,next((a(i,t) for t,x in P[i].get("pal_es" if ES else "pal_fr",[]) if "stressant" in x or "chill" in x),T[i]["t"]+1))-T[i]["t"],detras=0,sigue=1)
mete("servie","gato_26",55,900,370,d=1.23,giro=-14,sigue=1)
mete("pue","n_bolsa",930,1400,430,d=.5);mete("malade","n_mono0",150,806,370,d=.35);mete("textura","gato_33",165,806,350,d=1.2)
mete("e_huele1","gato_36",130,985,380,d=.5,sigue=1);mete("e_no","gato_29",250,836,330,d=.25);mete("e_pincha","gatob_llora",120,836,250,d=.35);mete("e_apesta","n_mono0",150,806,370,d=.3)
mete("e_prueba","n_perro",160,806,370,d=.25);mete("e_joder","gato_27",215,806,390,d=.2);mete("e_nosecome","gato_34",900,806,330,d=.35)
if "e_huele1" in T: dibuja(T["e_huele1"]["t"]+.4,fin("e_huele1"),("olor",530,330,110,dict(color="#E9F0D8")))
mete("comer","n_perro",170,806,380,d=.5);mete("beurk","gato_01",420,800,340,d=.2,giro=-6);mete("traga","gatob_llora",400,800,270,d=max(0,a("traga",111.2)-T["traga"]["t"]) if "traga" in T else 0)
i=hay("klaxon","e_trafico")
if i:
    d,h=a(i,5.35 if i=="klaxon" else 3.95),fin(i)-.03;pega("n_semaforo",T[i]["t"]+.15,d+.5,210,560,520,giro=-4);capa("caos",desde=d,hasta=h)
    F+=[[d+(h-d)*.86*(q/8)**.72,"swish" if q%2 else "pop",.16+.02*q] for q in range(8)]+[[h-.75,"rise",.3]]
    pega("n_stop",h-1.25,h,255,1010,330,giro=-9,anima="tiembla");pega("n_gato_cascos",h-1.0,h,790,1060,420,giro=8,anima="tiembla",s=None);pega("gato_07",h-.8,h,540,640,470,s="pop",g=.35,anima="tiembla")
if "casa" in T and T["casa"]["t"]>0: capa("chip","pop",.25,desde=T["casa"]["t"]+.1,dur=1.4,hora=fr("17h02","17:02"),lugar=fr("à la maison","en casa"),icono="casa",y=400,pinza=[PZ("clip_oro",50,-14,90)])
if "dura" in T: pega("n_error",T["dura"]["t"]+.35,fin("dura"),270,480,270)
if "dura" in T: capa("etiqueta","pop",.25,desde=T["dura"]["t"]+.15,hasta=fin("dura"),x=190,y=1190,texto=fr("la bête","la bestia"));dibuja(T["dura"]["t"]+.3,fin("dura"),("flecha",225,1330,130,dict(giro=22)))
if "culo" in T:
    f=[(58.95,"la sueur"),(59.5,"les pieds"),(59.86,"le cul")] if not ES else [(59.0,"sudor"),(59.5,"pies"),(60.05,"culo")]
    capa("lista","swish",.25,ini=T["culo"]["t"]+.05,fin=fin("culo"),titulo=fr("ça sent :","huele a:"),filas=[[a("culo",t),x] for t,x in f],y=290,pinza=[PZ("pinza_cromo",50,-26,130)]);F+=[[a("culo",t),"pop",.3] for t,_ in f]
if "bocado" in T: capa("frase","pop",.25,desde=T["bocado"]["t"]+.1,hasta=fin("bocado"),y=1300,lineas=[fr("première |bouchée…","primer |bocado…")],px=84,pinza=[PZ("clip_corazon",2,-14,140,-14)])
i=hay("huele","e_nose")
if i: F+=[[T[i]["t"]+.1,"rise",.18],[T[i]["t"]+.45,"ding",.22]]   # la fruta se ilumina
if "beurk" in T:
    capa("letras3d","swish",.35,desde=T["beurk"]["t"]+.05,hasta=fin("beurk"),texto=fr("BEURK","PUAJ"),y=1290,alto=190 if not ES else 215)
u=hay("adios","e_nosecome");d=T[u]["t"]+(.9 if u=="adios" else .75)
capa("frase","pop",.3,desde=d,hasta=FIN+9,y=1165 if u=="adios" else 1200,lineas=[fr("t'aurais |goûté|, toi ?","¿tú lo |probarías|?")],px=88,pinza=[PZ("chincheta",98,-10,100,8)]);pega("n_mano",d+.45,FIN+9,865,1232 if u=="adios" else 1267,112,giro=-8,s="click",g=.5)
f=f"props/{N}.cabezas.json"   # rombo de los Sims siguiendo a cada persona en la cocina (cabezas.py)
if os.path.exists(f):
    K=json.load(open(f));CH={"casa":120,"dura":130,"culo":100,"pue":130}
    capa("rombos",planos=[dict(t=T[i]["t"],d=T[i]["d"],alto=CH.get(i,165),cab=[[None if h and i=="pue" and h[0]<200 and h[1]>530 else h for h in c] for c in K[i]]) for i in T if K.get(i)])
LUG=lambda i:"0027" if P[i]["src"]=="0026" else {"0003":"0001","0009":"0010","0015":"0012","0011":"0012","0019":"0018"}.get(P[i]["src"],P[i]["src"])
F+=[[T[q["id"]]["t"]-.12,"whoosh",.22] for p,q in zip(S,S[1:]) if LUG(p["id"])!=LUG(q["id"])]
key="pal_es" if ES else "pal_fr"
pl=[dict(id=s["id"],t=s["t"],d=s["d"],pal=[] if s["id"] in("culo","beurk") else [[round(a(s["id"],t),3),x] for t,x in P[s["id"]].get(key,[])]) for s in S]
falta=[s["id"] for s in S if P[s["id"]]["voz"] and not P[s["id"]].get(key)]
C.sort(key=lambda c:c["tipo"] not in("rombos",))
os.makedirs("props",exist_ok=True);json.dump(DEN,open(f"props/{N}{'_4k' if K4 else ''}.dentro.json","w"));json.dump(dict(composicion="Vlog",fps=60 if K4 else 30,escala=2 if K4 else 1,duracion=FIN,base=f"{N}.mp4",planos=pl,capas=C),open(f"props/{N}{'_4k' if K4 else ''}.json","w"),ensure_ascii=False)
json.dump(sorted(F),open(f"props/{N}{'_4k' if K4 else ''}.sfx.json","w"));print(N,round(FIN,1),"capas",len(C),"sin subtítulo:",falta,"fotos:",",".join(str(round((c.get("desde",c.get("ini",0))+.7)*30)) for c in C))
