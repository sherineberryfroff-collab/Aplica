# colorear.py ANCHO_FPS(1080_30|2160_60) salida.mp4 : aplica a cada toma del banco el LUT natural de su clip
import sys,json,subprocess,os
from concurrent.futures import ThreadPoolExecutor
B,OUT=sys.argv[1:3];D=f"banco_{B}";R=json.load(open(D+"/tomas.json"));K=D+"_color";os.makedirs(K,exist_ok=True);G=B.startswith("2160")
enc="-c:v libx265 -preset ultrafast -crf 13 -pix_fmt yuv420p10le -tag:v hvc1 -x265-params log-level=error:pools=4:frame-threads=2:rc-lookahead=8" if G else "-c:v libx264 -preset veryfast -crf 13 -g 15 -pix_fmt yuv420p"
def f(r):
    n=f"{r['src']}_{r['a']:.2f}.mp4"
    subprocess.run(f"ffmpeg -v error -y -threads 2 -i {D}/{n} -vf scale=in_color_matrix=bt709,format=gbrp16le,lut3d=lut/natural_{r['src']}.cube:interp=tetrahedral,scale=out_color_matrix=bt709:out_range=tv {enc} -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 {K}/{n}",shell=True,check=True);return n
with ThreadPoolExecutor(3) as e:L=list(e.map(f,R))
open(K+"/l.txt","w").write("".join(f"file '{os.path.abspath(K)}/{n}'\n" for n in L))
subprocess.run(f"ffmpeg -v error -y -f concat -safe 0 -i {K}/l.txt -c copy {OUT}",shell=True,check=True)
