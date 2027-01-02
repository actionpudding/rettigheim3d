"""Small, terrain-only relief map for the revealed neighborhoods. No POIs."""
import numpy as np
from distance import heights
from PIL import Image
from pathlib import Path
w=2048
u=np.clip(((np.arange(w)+.5)/w*2000-4)/8,0,248.9999)
i=u.astype(int)
a=heights[i[:,None],i[None,:]]
b=heights[i[:,None],i[None,:]+1]
c=heights[i[:,None]+1,i[None,:]]
d=heights[i[:,None]+1,i[None,:]+1]
s=u-i
t=s[:,None]
z=np.where(s+t<=1,a*(1-s-t)+b*s+c*t,d*(s+t-1)+b*(1-t)+c*(1-s))
z=np.nan_to_num(z,nan=150)
y,x=np.gradient(z)
l=np.clip(10+42*(y-x)+z%5*1.35,0,35)
l+=14*((np.abs(z%5-2.5))<np.maximum(.05,np.hypot(y,x)*.58))
Image.fromarray(np.stack([23+l,40+l,38+l],axis=-1).astype('uint8')).save(Path('geo/relief.png'),optimize=True)
# Only confirmed building anchors can supply a recognizable outline.
import json,shapely as g
zone=Path('../spiel/zone')
_,nw,nr,h=map(int,np.fromfile(zone/'rettigheim.bin','<u4',4))
roof=np.fromfile(zone/'rettigheim.bin','<f4',offset=16+4*h+40*nw).reshape(-1,10)[:,1:].reshape(-1,3,3)
outlines={}
for key,(x,y,z) in json.loads(Path('geo/anchors.json').read_text()).items():
    near=roof[np.min((roof[:,:,0]-x)**2+(roof[:,:,2]-z)**2,axis=1)<35**2]
    shapes=g.get_parts(g.union_all(g.polygons(near[:,:,[0,2]]),grid_size=.03))
    site=g.Point(x,z)
    shape=min(shapes,key=site.distance)
    if site.distance(shape)<1 and shape.area<1200:
        outlines[key]=np.asarray(shape.simplify(.12).exterior.coords).round(2).tolist()
Path('geo/sites.js').write_text('const SiteOutlines='+json.dumps(outlines,separators=(',',':'))+';\n')
print('verified anchors',list(outlines))
