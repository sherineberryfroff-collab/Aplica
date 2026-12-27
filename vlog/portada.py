# portada.py : portadas del principal (FR y ES), opcion a (cocina) y b (calle). Fotograma de nat/ + cuentas de letras. Salen en /tmp/por/
import subprocess,json,os,cv2,numpy as np
W="/tmp/por/pub";os.makedirs(W,exist_ok=True);subprocess.run(f"cp -rl pub/rec {W}/ 2>/dev/null; cp -l pub/*.woff2 pub/*.ttf {W}/ 2>/dev/null",shell=True)
E=lambda x,y,px,giro=0,img="n_estrella_g":dict(x=x,y=y,px=px,giro=giro,img=img)
for o,n,baja in(("a",24,0),("b",524,150)):
    c=cv2.VideoCapture("nat/FR-prueba-2-l-odeur.mp4");c.set(cv2.CAP_PROP_POS_FRAMES,n);f=c.read()[1]
    if baja: f=cv2.copyMakeBorder(f[:1920-baja],baja,0,0,0,cv2.BORDER_REFLECT_101)   # baja el encuadre: arriba solo hay cielo
    cv2.imwrite(f"/tmp/por/{o}.png",f);subprocess.run(f"ffmpeg -v error -y -loop 1 -i /tmp/por/{o}.png -t 1 -r 30 -vf scale=out_color_matrix=bt709 -c:v libx264 -crf 8 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 {W}/{o}.mp4",shell=True,check=True)
    for l,(r1,r2) in dict(FR=("LE FRUIT","QUI PUE"),ES=("LA FRUTA","QUE APESTA")).items():
        es=l=="ES"
        if o=="a": cap=[dict(tipo="cuentas",renglones=[[r1,540,1290],[r2,540,1425]],firma="berryvlog",y=1565,fin=99,d=106 if es else 122,piezas=[E(925,1225,125,14),E(120,1545,95,-10,"n_estrella_p")]),dict(tipo="garabatos",desde=0,hasta=99,lista=[dict(tipo="olor",x=200,y=985,px=130),dict(tipo="olor",x=880,y=930,px=130)])]
        else: cap=[dict(tipo="cuentas",renglones=[[r1,480,330],[r2,500 if es else 420,455]],firma="berryvlog",y=1590,fin=99,d=96 if es else 112,piezas=[E(955,300,115,14),E(105,570,90,-10,"n_estrella_p")]),dict(tipo="garabatos",desde=0,hasta=99,lista=[dict(tipo="olor",x=300,y=880,px=170,giro=-8)])]
        json.dump(dict(composicion="Vlog",fps=30,duracion=1,base=o+".mp4",planos=[],capas=cap),open(f"/tmp/por/{l}_{o}.json","w"))
        subprocess.run(f"cd ../berry/animacion && ESCALA_FOTO=1 node render.mjs /tmp/por/{l}_{o}.json /tmp/por/{l}_{o} {W} 0 >/tmp/por/log 2>&1",shell=True,check=True)
