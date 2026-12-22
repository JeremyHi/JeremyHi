"""Compare matched field-of-view captures at a normal viewing scale.
No keypoint alignment or registration. Camera motion counts against SSIM.
"""
from pathlib import Path
import numpy as np
from skimage.metrics import structural_similarity
from skimage.transform import resize
from skimage.io import imread
import os
folder=Path('test-results/reference')
for mode in ['light','dark']:
    raw=np.fromfile(Path(os.environ['SCENE_CACHE'])/(mode+'2560.rgb'),'u1').reshape(-1,2560,3)
    for width,height in [(1440,900),(390,844)]:
        margin=1.022 if mode=='light' else 1.012
        scale=max(width/2560,height/len(raw))*margin
        h,w=round(height/scale),round(width/scale)
        x,y=(2560-w)//2,(len(raw)-h)//2
        factor=max(1,round(min(width,height)/256))
        def luma(c):
            return resize(c[:,:,:3].astype('f')@[.2126,.7152,.0722],(height//factor,width//factor),anti_aliasing=True)
        ref=luma(raw[y:y+h,x:x+w])
        scores=[]
        for t in (0,4,12,21,31,44):
            screen=imread(folder/f'{mode}{width}-{t}.png')
            scores.append(structural_similarity(ref,luma(screen),data_range=255,gaussian_weights=True,sigma=1.5,use_sample_covariance=False))
        print(mode,width,np.round(scores,4),round(np.mean(scores),4))
