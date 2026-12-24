"""Bake light, snow accumulation and shadow for the central alpine massif."""
import numpy as np
from scipy import ndimage as nd
from PIL import Image

# Match the vertex shader's height decoding and normalized texel centres.
n = 3200
step = 10 / n
rng = np.random.default_rng(482)
grid = (np.arange(n, dtype=np.float32) + .5) * step - 5
z, x = np.meshgrid(grid, grid - 1.18, indexing='ij')
data = np.asarray(Image.open('assets/scenes/slopes.png'), dtype=np.float32)
height = (data[:,:,0]*16 + data[:,:,1]/16)/768 - 3
h = nd.map_coordinates(height, [(z/18+.5)*1024-.5, (x/18+.5)*1024-.5], order=3)

surface = h.copy()

def noise(size,order=3):
    cells = rng.standard_normal((size,size), dtype=np.float32)
    return nd.zoom(cells, n/size, order=order)

def ramp(t):
    t = np.clip(t,0,1)
    return t*t*(3-2*t)

def smooth(a,width):
    return nd.uniform_filter(nd.uniform_filter(a,width),width)

# Stretch fractured rock along downhill drainage paths. Each octave follows
# the relief left by the last, breaking up the broad rounded height samples.
rows, cols = np.indices(h.shape, dtype=np.float32)
for span, amplitude in [(54,.035),(27,.020),(13,.013),(6,.006),(3,.0028)]:
    dz, dx = np.gradient(smooth(h,span),step)
    scale = span*.28 / np.sqrt(dx*dx+dz*dz+.08)
    grain = noise(round(n/span),order=1)
    folds = grain.copy()
    for shift in [-2,-1,1,2]:
        folds += nd.map_coordinates(grain,[rows+shift*dz*scale,cols+shift*dx*scale],
                                    order=1,mode='reflect')
    h += .44*amplitude*(.46-np.abs(folds*.47))
    # Bedding crosses the drainage pattern. Narrow broken strata form
    # ledges where the rock dips into the slope.
    joint = noise(round(n/span))
    tilt = (h*.46+x*.21+z*.13)*(.68/(span*step))
    h += amplitude*.14*(.5-np.abs(np.sin(tilt+joint*.31)))
    print('baked rock scale',span,flush=True)

# Trace toward a single low sun in the same direction as the outer slopes.
shadow = np.zeros_like(h)
for distance in np.unique(np.geomspace(2,900,42).astype(int)):
    offset = (round(distance*.48),-round(distance*.878))
    blocker = np.roll(h,offset,axis=(0,1))
    shadow = np.maximum(shadow,(blocker-h)/(step*distance))
visibility = ramp((.72-shadow)/.22)
dz,dx = np.gradient(h,step)
up = 1/np.sqrt(1+dx*dx+dz*dz)
sun = np.maximum(0,(.61-.878*dx+.48*dz)*up*.85)
# Occlusion at three scales, from seams to broad ravines.
cavity = (h-smooth(h,9))*20+(h-smooth(h,28))*8+(h-smooth(h,72))*2.2
shelter = np.clip((smooth(h,21)-h)*12+(smooth(h,68)-h)*3,-1.,1.)
ambient = np.clip(.39+.32*up+.24*cavity-.22*shelter,0,1)
# Snow collects in gullies and on shelves. Exposed faces retain dark stone.
shelf = smooth(up,16)
snow = ramp((.67*up+.33*shelf+.23*h-.13*cavity+.087*noise(70)+.055*noise(960)-.49)/.21)
# Valley is backlit. Keep the shadow faces deep blue with a warm rim
# where the low sun clears a ridge. Broader cloud shadows cross the snow.
# The light in the source falls in broad patches. Soften the
# visibility term over nearby faces and keep glints inside those patches.
opening = ramp((noise(8)+.25*noise(22)+.34)*.76)
direct_light = (sun*.86+.14)*visibility
diffuse = (.72*direct_light+.28*smooth(direct_light,28))*(.35+.77*opening+.39*ramp((surface-.32)/.46))
snow = .76*snow+.24*smooth(snow,18)
channels = []
for dark, sky, ice, direct, warm in zip([1,28,60],[5,50,70],[19,44,52],
                                        [65,59,50],[245,167,85]):
    tint = dark + ambient*(sky + snow*ice)
    tint += diffuse*(direct*(.36+.64*ambient) + snow*warm)
    channels.append(tint)

# Identify the visible parts of the photographic surface by tracking the
# horizon along each ray from the original lens. Never project clouds, or
# carry the front's snow markings across an occluding ridge onto the back.
depth = z+5
u = .5+.775*x/np.maximum(.1,depth)
v = .5-1.1375*surface/np.maximum(.1,depth)
row = np.clip(np.round(u*2047),0,2047).astype(int)
skyline = np.ones((n,2048),np.float32)
np.minimum.at(skyline,(rows.astype(int),row),v)
np.minimum.accumulate(skyline,axis=0,out=skyline)
hidden = v-nd.minimum_filter1d(skyline,7,axis=1)[rows.astype(int),row]
weight = ramp(1-hidden/.04)*ramp((depth-1.65)/.55)*ramp((5.2-depth)/.45)
weight *= ramp((.49-np.maximum(abs(u-.5),abs(v-.5)))/.08)
mask = np.asarray(Image.open('assets/scenes/range.png'),dtype=np.float32)[:,:,0]/255
weight *= 1-ramp(nd.map_coordinates(mask,[697*v,1023*u],order=1)*3)
weight *= ramp((v-.41)/.08)
# Compute incidence on the continuous field. Per-triangle derivatives
# would carve sharp dark wedges into the snow as the mesh turns.
dz, dx = np.gradient(smooth(surface,9),step)
facing = (dx*x + dz*depth - surface) / np.sqrt(
    (1 + dx*dx + dz*dz)*(x*x + depth*depth + surface*surface))
weight *= ramp((facing-.025)/.32)
weight = smooth(weight,16)
# A compact visibility map keeps the full-resolution source available
# at run time, with the same markings fixed to these slopes from any angle.
# Keep relief geometry and baked lighting registered. The green channel
# carries signed displacement; blue stores the fractional snow coverage.
def downsample(v):
    return np.asarray(Image.fromarray(v).resize((1024,1024),Image.Resampling.LANCZOS))
maps = np.stack([downsample(weight)*255,128+downsample(h-surface)*920,
                 downsample(snow)*255],-1)
# Preserve full precision for visibility and quantize the interpolated fields.
maps[:,:,1] = np.round(maps[:,:,1]/4)*4
maps[:,:,2] = np.round(maps[:,:,2]/17)*17
Image.fromarray(np.uint8(np.clip(maps.round(),0,255))).save('assets/scenes/exposure.png',optimize=True)
Image.fromarray(np.uint8(np.clip(np.stack(channels,-1),0,255))).save(
    'assets/scenes/relief.webp',quality=87,method=5)
