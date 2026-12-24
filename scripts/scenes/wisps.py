"""Bake two density and light volumes from the Valley cloud masks."""
import numpy as np
from scipy import ndimage as nd
from PIL import Image

rng = np.random.default_rng(54)
field = np.asarray(Image.open('assets/scenes/range.png'), dtype=np.float32)[:,:,0]/255
albedo = np.asarray(Image.open('assets/scenes/light-still.webp'), dtype=np.float32)[:,:,1]/255
shape = (32,32,256)
z,y,x = np.meshgrid(*(np.linspace(-1,1,n,dtype=np.float32) for n in shape),indexing='ij')

def sample(image, u, v):
    h,w = image.shape
    return nd.map_coordinates(image, [v*(h-1),u*(w-1)], order=1)

def noise():
    result = np.zeros_like(x)
    for scale in [1,2,4,8]:
        grain = rng.standard_normal((4*scale,3*scale,14*scale),dtype=np.float32)
        result += nd.zoom(grain,np.divide(shape,grain.shape),order=1)/scale**.68
    return result

def bank(cx,cy,cz,sx,sy,sz):
    depth = cz+z*sz
    u = .5+.775*(cx+sx*x)/depth
    v = .5-1.1375*(cy+sy*y)/depth
    cover = sample(field,u,v)
    light = sample(albedo,u,v)
    # Keep the silhouette at the source lens. Turbulence breaks the
    # extrusion into separate puffs visible at grazing angles.
    turbulence = noise()
    falloff = np.clip(1.1-.8*x*x-.86*y*y-.92*z*z,0,1)
    falloff *= np.clip((1-np.maximum.reduce([abs(x),abs(y),abs(z)]))*6,0,1)
    density = np.clip(cover*1.4-.39+turbulence*.77,0,1)*falloff
    density *= np.clip(cover*5,0,1)
    # Integrate optical depth up to a light above the right ridge.
    optical = np.zeros_like(x)
    for step in range(1,17,2):
        optical += nd.shift(density, (step*.6,-step,-step),order=1)
    radiance = np.clip(.46*light+.54*(.59+.43*np.exp(-.31*optical))+.074*turbulence,0,1)
    return np.stack([density, radiance*(density>0),np.zeros_like(x)],axis=-1)

voxels = np.concatenate([bank(-.90,.088,3.28,.82,.135,.32),bank(-.46,-.14,2.26,.54,.13,.24)])
packed = np.uint8(np.round(voxels*63)*4).reshape((-1,256,3))
Image.fromarray(packed).save('assets/scenes/wisps.png',optimize=True)
