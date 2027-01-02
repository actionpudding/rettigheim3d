"""Measure the 3D polyline on the same triangular DGM surface as the game."""
import json, math
from pathlib import Path
import numpy as np
rows=json.loads(Path('../spiel/zone/region.js').read_text().split('=',1)[1].strip()[:-1])['rows']
mask=np.zeros((250,250),bool)
for j,(l,r) in enumerate(rows):
    if r:mask[j:j+2,l:r+1]=True
heights=np.full((250,250),np.nan)
heights[mask]=np.fromfile('../spiel/zone/rettigheim.bin','<f4',int(mask.sum()),offset=16)

def height(x,z):
    u,v=(x+996)/8,(z+996)/8
    i,j=int(u),int(v)
    s,t=u-i,v-j
    (a,b),(c,d)=heights[j:j+2,i:i+2]
    h=a*(1-s-t)+s*b+t*c if s+t<=1 else d*(s+t-1)+(1-t)*b+(1-s)*c
    assert math.isfinite(h)
    return float(h)

def measure(points):
    """Cumulative road distance at every x/z grid and diagonal crossing."""
    result=[(0.,0.)]
    for (x,z),(u,v) in zip(points,points[1:]):
        cuts={1.}
        for a,b in [(x+996,u+996),(z+996,v+996),(x+z+1992,u+v+1992)]:
            for k in range(math.floor(min(a,b)/8)+1,math.ceil(max(a,b)/8)):
                t=(k*8-a)/(b-a)
                if 0<t<1:cuts.add(t)
        prev=(x,z,height(x,z))
        for t in sorted(cuts):
            xy=(x+t*(u-x),z+t*(v-z))
            p=(*xy,height(*xy))
            if math.dist(p,prev)>1.e-9:
                result.append((result[-1][0]+math.dist(p[:2],prev[:2]),result[-1][1]+math.dist(p,prev)))
            prev=p
    return np.array(result)
