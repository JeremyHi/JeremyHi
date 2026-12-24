"""Bake a periodic, lighting-neutral rock material from Aconcagua south wall 2020 by Dmitry A. Mottl (CC BY-SA 4.0)."""
from aconcagua import photo, source
import numpy as np
from PIL import Image
from scipy import ndimage as nd

rng = np.random.default_rng(136)
image = Image.open(source(photo))
# Rock shelves, névés and hanging glaciers. Exclude the skyline, clouds,
# valley floor and people. Coordinates are at native 5184 x 3456 resolution.
areas = [(940,780,1800,1260),(1500,755,3150,1500),(2150,995,3400,1940),
         (3200,1050,4090,1440),(790,1290,1450,1870)]
greens = np.asarray(image.getchannel('G'),dtype=np.float32)
signal = np.log(greens+7)
def blur(a,r):
    return nd.uniform_filter(nd.uniform_filter(a,r),r)

# Strip broad light gradients in log space. Limit local contrast gain to
# avoid amplifying JPEG noise on nearly uniform snowfields.
residual = signal-blur(signal,115)
detail = np.clip(residual/np.sqrt(.006+blur(residual**2,49)),-3,3)
step, overlap = 320,64
width = step+overlap
size = 6*step
tile = np.zeros((size,size),np.float32)
seen = np.zeros_like(tile,dtype=bool)
for j in range(0,size,step):
    for i in range(0,size,step):
        # Periodic indexing joins the final row and column to the first.
        at = np.ix_((j+np.arange(width))%size,(i+np.arange(width))%size)
        old, used = tile[at],seen[at]
        def sample():
            x0,y0,x1,y1 = areas[rng.choice(len(areas),p=[.26,.34,.16,.17,.07])]
            x,y = rng.integers(x0,x1-width),rng.integers(y0,y1-width)
            patch = detail[y:y+width,x:x+width]
            return patch if rng.random()>.5 else patch[:,::-1]
        def error(candidate):
            return ((candidate[::5,::5]-old[::5,::5])**2*used[::5,::5]).sum()
        patch = min((sample() for _ in range(24)),key=error)
        # Form a ragged join where the two patterns agree. Keep a single
        # source per texel except for a narrow band along that join.
        if used.any():
            dist = nd.distance_transform_edt(used)
            noise = nd.zoom(rng.standard_normal((20,20)),width/20,order=1)
            keep = nd.gaussian_filter((dist+noise*7>overlap/2).astype('f'),2)
            tile[at] = old*keep+patch*(1-keep)
        else:
            tile[at] = patch
        seen[at] = True

# Store middle and fine frequencies separately. Use green for the sharp
# signal since WebP encodes luminance at higher resolution than chroma.
mid = nd.gaussian_filter(tile,2.,mode='wrap')
broad = nd.gaussian_filter(tile,10.,mode='wrap')
channels = np.stack([mid-broad,(tile-mid)*1.65,broad],axis=-1)
packed = np.uint8(np.clip(128+61*channels,0,255))
Image.fromarray(packed).save('assets/scenes/strata.webp',quality=93,method=5)

# Retain continuous cliff bands on the south wall as a separate material.
# Pack broad contrast, sharpened luma residual and snow evidence. The upper
# edge follows the ridge to keep clouds out of the terrain projection.
left, top = 896, 512
width, height = 3072, 1536
wall = greens[top:top+height,left:left+width]
edge = np.interp((np.arange(width)+left)/5.184,
                 [172,195,286,315,405,490,598,651,704,766],
                 [166,144,132,114,148,119,131,169,176,207])
rows = np.arange(height)[:,None]
start = np.ceil(edge*5.184-top).astype(int)
wall = wall[np.maximum(rows,start), np.arange(width)]
signal = np.log(wall+7)
base = blur(signal,45)
high = signal-base
broad = base-blur(signal,310)
mask = np.clip((rows-start)/74,0,1)
fine = signal-nd.gaussian_filter(signal,1.4)
packed = np.stack([broad*154,(high+.75*fine)*132,(wall-142)*.92],-1)
packed = np.uint8(np.clip(128+packed*mask[:,:,None],0,255))
Image.fromarray(packed).save('assets/scenes/aconcagua.webp',quality=94,method=5)
