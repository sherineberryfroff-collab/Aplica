import onnxruntime as ort,numpy as np,cv2
o=ort.SessionOptions(); o.graph_optimization_level=ort.GraphOptimizationLevel.ORT_DISABLE_ALL
s=ort.InferenceSession('birefnet.onnx',o); im=cv2.imread('foto.png'); h,w=im.shape[:2]
x=cv2.resize(im[...,::-1],(1024,1024),interpolation=cv2.INTER_AREA)/255.
x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
m=s.run(None,{s.get_inputs()[0].name:x})[-1][0,0]
if m.max()>1.01 or m.min()<-.01: m=1/(1+np.exp(-m))
m=cv2.resize(m,(w,h))
import mediapipe as mp
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
g=V.ImageSegmenter.create_from_options(V.ImageSegmenterOptions(base_options=P.BaseOptions(model_asset_path="/mnt/project-files/editor/berry/selfie.tflite"),output_category_mask=True,output_confidence_masks=False))
c=g.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(im[...,::-1]))).category_mask.numpy_view().squeeze()
z=cv2.GaussianBlur(cv2.dilate(((c>0)&(c<5)).astype(np.uint8),np.ones((9,9),np.uint8)).astype(np.float32),(0,0),3)
m=m*z
k,l,st,_=cv2.connectedComponentsWithStats((m>.3).astype(np.uint8)); m=m*cv2.dilate((l==1+st[1:,4].argmax()).astype(np.uint8),np.ones((9,9),np.uint8))
a=(m>.4).astype(np.uint8)*255
b=cv2.GaussianBlur(cv2.dilate(a,cv2.getStructuringElement(2,(61,61))),(0,0),6); b=((b.astype(np.float32)-110)/35).clip(0,1)
c=np.dstack([im*m[...,None]+np.float32([236,241,244])*(1-m[...,None]),np.maximum(b,m)*255]).astype(np.uint8)
cv2.imwrite('pub/sherine_limpia.png',cv2.resize(np.dstack([im,(m*255).astype(np.uint8)]),(1000,1440),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_PNG_COMPRESSION,1])
cv2.imwrite('pub/sherine.png',cv2.resize(c,(1000,1440),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_PNG_COMPRESSION,1])
