"""Join the photographic depth layers and the Aconcagua elevation mosaic offline."""
import json
from aconcagua import source
import numpy as np
from scipy import ndimage as nd
from PIL import Image

def ramp(v):
    t=np.clip(v,0,1)
    return t*t*(3-2*t)

def mountains():
    profiles=json.load(open('scripts/scenes/crests.json'))
    depth=np.asarray(Image.open('assets/scenes/range.png'))[:,:,1]/255.
    n=1024
    z,x=np.meshgrid(np.linspace(-4,14,n),np.linspace(-9,9,n),indexing='ij')
    rng=np.random.default_rng(121)
    def noise(s):
        return nd.zoom(rng.normal(size=(s,s)),n/s,order=3)
    ridges=sum((.7-np.abs(noise(s)))*(.18*(16/s)**.78) for s in [16,32,64,128,256,512])
    # Unproject the same profiles at their respective distances. Use
    # smooth interpolation between bands rather than overlapping cards.
    h=np.full_like(x,-1.15)
    for k,row in reversed(list(enumerate(profiles[1:]))):
        dist=5.-.88*k
        u=np.clip(.5+.775*x/dist,0,1)
        v=np.interp(u*1024,*np.transpose(row))/698
        level=(1-2*v)*dist/2.275
        level=(level+1.15)*(1-ramp((np.abs(x)-dist/3.1)/1.25))-1.15
        h+=ramp((z-dist+.88)/.88)*(level-h)
    # Preserve the source's relief and echo its fold directions behind the ridge.
    back=np.maximum(0,z-5)
    h-=(h+1.26)*ramp(back/3.6)
    h-=.26*np.minimum(1,back)
    v=.5-1.1375*h/np.maximum(1.5,z)
    u=.5+.775*x/np.maximum(1.5,z)
    d=nd.map_coordinates(depth,[697*v,1023*u],order=1,mode='nearest')
    dist=np.hypot(x,z-5)
    h+=.27*(d-.55)+ridges*(.61+.65*ramp((dist-1)/3))
    h+=.25*noise(9)*ramp((dist-3)/2)
    h-=.19*ramp((dist-1.8)/1.6)
    # Copernicus GLO-30 point samples, 1 arcsecond per pixel. The seam
    # at 70 W is just east of the summit. South is +x, east is +z.
    dem=np.hstack([np.asarray(Image.open(source(tile))) for tile in ('071.tif','070.tif')])
    south,east=x+1.36,z-4.96
    metres=1650
    row=2352+south*metres/30.81
    col=3558+east*metres/26.06
    measured=nd.map_coordinates(dem,[row,col],order=3)
    relief=.775+(measured-dem[2352,3558])/metres
    # Preserve the photographed skyline. Ease into the measured eastern
    # slopes, retaining the western foreground and distant horizon.
    reach=np.hypot(south,east)
    fit=ramp((east+1.08)/1.18)*(1-ramp((reach-3.2)/1.6))
    # Find the actual silhouette of the original mesh along Valley rays.
    # Preserve crest vertices and constrain new relief below each ray.
    depth=np.maximum(z,1)
    ray=np.clip(np.rint(1024+1024*x/depth),0,2047).astype(int)
    skyline=np.full(2048,-np.inf)
    np.maximum.at(skyline,ray,(h/depth))
    limit=nd.maximum_filter1d(skyline,7)[ray]*depth
    fit*=ramp((limit-h-.035)/.17)
    cap=limit-.055+np.minimum(0,relief-.775)*.16
    h+=fit*(np.minimum(relief,cap)-h)
    dy,dx=np.gradient(h,18/n)
    sun=(-dx*.76+dy*.42+.53)/np.sqrt(1+dy*dy+dx*dx)
    lit=np.clip(.26+.54*sun+.36*(h-nd.gaussian_filter(h,4))+.19*h,0,1)
    v=np.round(np.clip((h+3)*768,0,4095)).astype('uint16')
    data=np.stack([v//16,(v%16)*16,np.round(lit*63)*4],-1)
    Image.fromarray(data.astype('uint8')).save('assets/scenes/slopes.png',optimize=True)

mountains()
