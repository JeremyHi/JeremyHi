"""Bake leaf ownership, edge distance and hidden-layer luminance for WebGL."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

assets = Path('assets/scenes')
source = Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/'Downloads/tropical-green-leaves-background.jpg'
photo = Image.open(source)
if photo.size != (7000,4667):
    raise ValueError('Expected the 7000 × 4667 tropical leaves photograph')

# Encode a high-resolution material for the moving geometry. Keep the small
# CSS stills independent for first paint and reduced motion.
for name, width in [('large',3840), ('compact',2560)]:
    size = (width,round(width*photo.height/photo.width))
    photo.resize(size,Image.Resampling.LANCZOS).save(
        assets/f'foliage-{name}.webp',quality=94,method=5)

labels=np.asarray(Image.open(assets/'canopy.png'))[:,:,0]
green=np.asarray(photo.getchannel('G').resize((1024,683),Image.Resampling.LANCZOS),dtype='f')
# The segmentation left bright pieces of two midribs in the gaps. Restore
# the stems in camera coordinates without closing the natural dark slits.
y,x=np.indices(labels.shape)
labels=labels.copy()
for blade,x0,y0,x1,y1,radius in [(1,265,105,301,220,10),(4,666,103,789,229,10),
                                  (6,1018,209,869,545,12)]:
    t=np.clip(((x-x0)*(x1-x0)+(y-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2),0,1)
    stem=np.hypot(x-x0-t*(x1-x0),y-y0-t*(y1-y0))<radius
    labels[stem&(green>34)]=blade*24
# Smooth ownership at contact lines so tiny disconnected fragments
# cannot move with the neighbouring leaf.
scores=np.stack([nd.gaussian_filter((labels==i*24).astype('f'),2.2) for i in range(1,10)])
labels=np.where(labels>0,(1+scores.argmax(axis=0))*24,0).astype('uint8')
inside=labels!=0
indices=nd.distance_transform_edt(~inside,return_distances=False,return_indices=True)
owner=labels[tuple(indices)]
# Expand under-segmented lobes to the photographic edge and remove
# isolated pinholes. Leave narrow fenestrations between fingers open.
inside |= (green>37)&(nd.distance_transform_edt(~inside)<4.4)
inside = nd.gaussian_filter(inside.astype('f'),1.55)>.39
holes,_=nd.label(~inside)
inside |= np.bincount(holes.ravel())[holes]<85
distance=nd.distance_transform_edt(inside)-nd.distance_transform_edt(~inside)
# Exclude the whole feather region when measuring hidden-layer light.
outside=(distance < -3).astype('f')
def interpolate(radius):
    mass=nd.gaussian_filter(outside,radius)
    return nd.gaussian_filter(green*outside,radius)/np.maximum(mass,1e-5), mass
near,mass=interpolate(6)
far,_=interpolate(36)
light=far+(near-far)*np.clip(mass*12,0,1)
light=np.minimum(35,light)
light*=.80-.49*np.clip(distance/19,0,1)
# Subpixel silhouettes follow veins and finger edges in the source.
# A nearest-owner lookup extends the correct blade into its soft fringe.
def expand(a,order=1):
    return nd.zoom(a,2,order=order,mode='nearest',grid_mode=True)
edge=expand(nd.gaussian_filter(distance,.72))
detail=np.asarray(photo.getchannel('G').resize((2048,1366),Image.Resampling.LANCZOS),dtype='f')
edge+=np.clip((detail-nd.gaussian_filter(detail,2))*.047,-.65,.65)
# Pin the narrow seams where neighbouring leaves touch. Each blade has 24
# consecutive codes that carry the freedom to move at each vertex.
lo=nd.minimum_filter(np.where(inside,owner,255),5)
hi=nd.maximum_filter(np.where(inside,owner,0),5)
contacts=lo<hi
mobility=np.clip((nd.distance_transform_edt(~contacts)-8)/32,0,1)
packed_owner=(owner-24) + np.rint(23*mobility)
packed=np.stack([expand(packed_owner,0),128+edge*23,
                 np.where(edge>-5,expand(light),0)],axis=-1)
assert np.array_equal(packed_owner//24+1,owner//24)
Image.fromarray(np.uint8(np.clip(np.rint(packed),0,255))).save(assets/'understory.png',optimize=True)
