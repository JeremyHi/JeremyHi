"""Estimate 3D surface parameters for the two camera views, offline only."""
from pathlib import Path
import numpy as np
import os
import onnxruntime as ort
from scipy import ndimage as nd

base=Path(os.environ['SCENE_CACHE'])
def rgb(scene,width):
    return np.fromfile(base/f'{scene}{width}.rgb',np.uint8).reshape(-1,width,3).astype(np.float32)/255

def normalize(c):
    return ((c-np.array([.485,.456,.406]))/[.229,.224,.225]).transpose(2,0,1)[None].astype('f')

def depth(scene):
    c=rgb(scene,1024)
    inp=nd.zoom(c,(686/len(c),1036/1024,1),order=1)
    net=ort.InferenceSession(str(base/'depth.onnx'))
    d=net.run(None,{'pixel_values':normalize(inp)})[0][0]
    return nd.zoom((d-d.min())/np.ptp(d),(len(c)/686,1024/1036),order=1)

# Anchors on the 3887 x 2591 reference; each group selects a distinct blade.
leaves=[
 [(1020,686),(1150,1150),(842,926),(1286,819),(1266,1443)],
 [(2050,1612),(1970,2000),(2160,2160),(1750,1560),(2370,1910)],
 [(800,2168),(890,2420),(552,2113),(1015,2110),(730,1712)],
 [(2910,760),(3165,842),(2590,633),(3131,491),(2857,1140)],
 [(2094,181),(1708,427),(2390,184),(2632,49),(2013,532)],
 [(3312,1789),(3640,1433),(3119,2253),(3524,1876),(3138,1775)],
 [(235,122),(595,200),(740,306),(276,304),(64,401)],
 [(3520,244),(3587,513),(3672,384),(3792,300),(3475,432)],
 [(3493,2262),(3726,2310),(3795,2078),(3266,2527),(3552,2512)]
]
def segment():
    c=rgb('dark',1024)
    padded=np.zeros((1,3,1024,1024),'f')
    padded[:,:,:len(c)]=normalize(c)
    enc=ort.InferenceSession(str(base/'vision_encoder.onnx'))
    dec=ort.InferenceSession(str(base/'prompt_encoder_mask_decoder.onnx'))
    inputs=dict(zip(['image_embeddings','image_positional_embeddings'],enc.run(None,{'pixel_values':padded})))
    scores=[]
    for i,pts in enumerate(leaves):
        prompts=pts+[l[0] for l in leaves if l!=pts]
        masks=dec.run(None,{**inputs,'input_points':np.array(prompts,'f')[None,None]*(1024/3887),
            'input_labels':np.array([1]*5+[0]*8,'int64')[None,None]})
        conf=masks[0][0,0]
        dist=masks[1][0,0,conf.argmax()]
        scores.append(nd.zoom(dist,4,order=1)[:len(c)])
        print(i,conf.round(2))
    scores=np.stack(scores)
    ids=np.where(scores.max(0)>0,1+scores.argmax(0),0)
    return ids.astype('uint8')

if __name__=='__main__':
    ids=segment()
    ids.tofile(base/'ids.raw')
    for scene in ['light','dark']:
        d=depth(scene)
        np.save(base/f'{scene}.npy',d)

def ramp(x,a,b):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)

def canopy():
    labels=np.fromfile(base/'ids.raw','u1').reshape(683,1024)
    d=np.load(base/'dark.npy')
    y,x=np.indices(d.shape)
    # Keep overlapping blades separate at the two points of contact.
    labels[(labels==3)&(y<300)&(x>98)]=1
    labels[(labels==2)&(y<291)&(x>385)]=5
    labels[(labels==2)&(x>593)&(y<320)]=4
    labels[(labels==6)&(y<180)]=8
    ids=np.zeros_like(labels)
    green=rgb('dark',1024)[:,:,1]
    for i in range(1,10):
        patches,n=nd.label(nd.binary_closing(labels==i,iterations=3,border_value=0))
        keep=np.bincount(patches.ravel())>600
        keep[0]=False
        mask=keep[patches]&(green>.084)
        mask=nd.binary_closing(mask,iterations=2)
        ids[mask]=i
    ids=np.pad(ids[6:-6,6:-6],6,mode='edge')
    # Use the inside distance to arch each lobe. Keep the depth prior for
    # large-scale perspective, independent of the albedo on the veins.
    edge=nd.distance_transform_edt(ids>0)
    curvature=nd.gaussian_filter(np.clip(edge/42,0,1),1.6)
    depth=np.clip(.91*d+.09*curvature,0,1)
    for i in range(1,10):
        yy,xx=np.where(ids==i)
        print(i,xx.min(),yy.min(),xx.max(),yy.max())
    return np.stack((ids*24,depth*255,curvature*120),axis=-1)

def mountain():
    d=np.load(base/'light.npy')
    y,x=np.indices(d.shape)
    r,g,b=rgb('light',1024).transpose(2,0,1)
    # Cloud confidence by height, saturation and local radiance. Exclude
    # sunlit snow below the ridges. Keep the low bank in the right valley.
    cut=np.interp(x,[0,160,250,311,487,645,812,1024],[300,291,240,330,311,297,329,349])
    banks=ramp(y,148,172)*ramp(y,cut+16,cut-4)
    banks=np.maximum(banks,ramp(x,505,456)*ramp(x,214,256)*ramp(y,360,389)*ramp(y,430,412))
    banks=np.maximum(banks,ramp(x,625,810)*ramp(y,536,609))
    banks=np.maximum(banks,ramp(y,306,324)*ramp(y,353,335)*ramp(x,121,159)*ramp(x,443,380))
    cover=nd.gaussian_filter(banks*ramp(r,.11,.66),1.6)
    stone=nd.gaussian_filter((g-nd.gaussian_filter(g,6))*(1-cover),1.2)
    return np.stack((cover*255,np.clip(d+stone*.14,0,1)*255,ramp(y,165,269)*255),axis=-1)

def flow():
    a=np.fromfile(base/'flow.raw',np.uint8).reshape(32,64,112,4).astype(float)
    # Overlap the final eight time steps with the initial spin-up.
    t=ramp(np.arange(8),0,7)[:,None,None,None]
    a[:8]=a[:8]*t+a[24:]*(1-t)
    a=a[:24]
    # Store line-of-sight attenuation and the two integrated wind components.
    optical=(a[:,:,:,0]*.7+a[:,:,:,1]*.3)
    values=np.stack((optical,128+3*(a[:,:,:,2]-127),128+2*(a[:,:,:,3]-130)),axis=-1)
    np.clip(np.round(values/3)*3,0,255).astype('u1').tofile(base/'air.raw')

if __name__=='__main__':
    for name,field in [('canopy',canopy()),('range',mountain())]:
        field[:,:,1:]=np.round(field[:,:,1:]/4)*4
        field.clip(0,255).astype('u1').tofile(base/f'{name}.raw')
    flow()
