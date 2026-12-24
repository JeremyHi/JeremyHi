"""Compare local green-channel contrast across the desktop orbit captures.

These statistics detect blur and excess grain. Different slopes and lighting
make a pixel-wise similarity score inappropriate.
"""
from pathlib import Path
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter


def report(label, path, box):
    with Image.open(path) as frame:
        if frame.size != (1440, 900):
            raise ValueError(f'Expected a 1440 x 900 capture at {path}')
        green = np.asarray(frame.crop(box).getchannel('G'), dtype=float)
    narrow, medium, wide = [gaussian_filter(green, sigma) for sigma in (1.1, 4, 15)]
    values = (green.mean(), green.std(), (green-narrow).std(),
              (narrow-medium).std(), (medium-wide).std())
    print(f'{label:16}', *(f'{value:7.2f}' for value in values))


for directory in sys.argv[1:] or ['test-results']:
    root = Path(directory)
    print(root)
    print('Sample              Mean   Total    Fine  Medium  Coarse')
    valley = root / 'orbit-1440-valley.jpg'
    report('Valley shadow', valley, (186, 578, 447, 785))
    report('Valley sun', valley, (657, 554, 886, 699))
    for bearing in (0, 15, 45, 75, 100, 130, 180, 225, 240, 255, 270, 285, 300, 310, 315, 320, 330, 345):
        report(f'{bearing}°', root / f'orbit-1440-close{bearing}.jpg', (510, 400, 935, 735))
