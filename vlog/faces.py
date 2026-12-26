import sys,subprocess,numpy as np,json,mediapipe as mp,cv2
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
s=V.ImageSegmenter.create_from_options(V.ImageSegmenterOptions(base_options=P.BaseOptions(model_asset_path="/mnt/project-files/editor/berry/selfie.tflite"),output_category_mask=True,output_confidence_masks=False))
for n in sys.argv[1:]:
    p=subprocess.run(["ffmpeg","-v","error","-i",f"raw/{n}.mp4","-map","0:v:0","-vf","fps=8,scale=640:360","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    F=np.frombuffer(p,np.uint8).reshape(-1,360,640,3);o=[]
    for i,f in enumerate(F):
        m=(s.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=f.copy())).category_mask.numpy_view().squeeze()==3).astype(np.uint8)
        k,l,st,c=cv2.connectedComponentsWithStats(m)
        if k>1:
            j=1+st[1:,4].argmax()
            if st[j,4]>400: o.append([round(i/8,3),round(c[j][0]/640,4),round(c[j][1]/360,4),int(st[j,3])])
    json.dump(o,open(f"face_{n}.json","w")); print(n,len(F),len(o),o[::10])
