"""Audit base segments against the shipped triangular terrain. Bake only additions."""
from distance import height,measure
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from collections import Counter
import numpy as np,json
zone=Path('../spiel/zone')
count,nw,nr,h=map(int,np.fromfile(zone/'rettigheim.bin','<u4',4))
mesh=np.fromfile(zone/'rettigheim.bin','<f4',count=10*nw,offset=16+4*h).reshape(-1,10)
region=json.loads((zone/'region.js').read_text().split('=',1)[1].strip()[:-1])
light=Image.open(zone/'lighting.png').convert('RGB')
mask=Image.new('L',light.size)
ink=ImageDraw.Draw(mask)
scale=mask.width/2000
def pixel(pt):return tuple((v+1000)*scale for v in pt)
def y(pt):return height(*pt)-140.35
def samples(a,b):
    # All grid-aligned and diagonal slope breaks, including both endpoints.
    d=measure([a,b])[:,0]
    return a+(b-a)*np.reshape(d/d[-1],(-1,1))
vertices=[]
gaps=[]
edges=0
for row in mesh.astype(float):
    base=row[0]
    pts=row[1:].reshape(-1,3)
    foot=pts[abs(pts[:,1]-base)<.035][:,[0,2]]
    if len(foot)!=2:continue
    a,b=foot
    if np.linalg.norm(a-b)<.001:continue
    edges+=1
    ink.line([pixel(a),pixel(b)],222,width=max(1,round(scale*.65)))
    path=samples(a,b)
    floors=[y(p) for p in path]
    if min(floors)>=base:continue
    gaps.append(base-min(floors))
    for p,q,l,r in zip(path,path[1:],floors,floors[1:]):
        if min(l,r)>=base:continue
        # Both endpoints extend underneath the DEM. Since each piece lies on
        # a single triangle this bounds the full interval, not just its corners.
        A,B=(p[0],base,p[1]),(q[0],base,q[1])
        C,D=(q[0],min(base,r)-.055,q[1]),(p[0],min(base,l)-.055,p[1])
        assert C[1]<r and D[1]<l
        vertices.extend((A,B,C,A,C,D))
np.asarray(vertices,dtype='<f4').tofile('assets/plinth.bin')
print('base edges, positive gaps, max, triangles',edges,len(gaps),max(gaps),len(vertices)//3)
props=Counter()
fence=0
for k,x,z,w,h,d,angle in np.fromfile(zone/'instances.bin','<f4').reshape(-1,7).astype(float):
    props[int(k)]+=1
    v=np.array([x,z])
    assert np.isfinite(y(v))
    if k in (4,5):
        axis=w*np.array([np.cos(angle),np.sin(angle)])
        a,b=v-axis,v+axis
        ink.line([pixel(a),pixel(b)],140,width=max(1,round(scale*.4)))
        if k==5:
            a,b=v-.97*axis,v+.97*axis
            fence=max(fence,(y(a)+y(b))/2-y(v)-.14*h)
    else:
        radius=max(.6 if k==6 else .46,min(1.7,w*.48))
        ink.ellipse([pixel(v-radius),pixel(v+radius)],180)
print('props',props,'maximum centre post gap after shear',fence)
assert fence<.08
clearance=[]
for x,z,u,v in region['panels']:
    a,b=np.array([x,z]),np.array([u,v])
    ink.line([pixel(a),pixel(b)],230,width=max(1,round(scale*.82)))
    for pt in samples(a,b):
        t=np.linalg.norm(pt-a)/np.linalg.norm(b-a)
        clearance.append(y(a)*(1-t)+y(b)*t-.48-y(pt))
print('wall',len(region['panels']),max(clearance))
assert max(clearance)<0
r,g,b=light.split()
contact=mask.filter(ImageFilter.GaussianBlur(max(.62,scale*.46)))
Image.merge('RGB',(r,g,ImageChops.lighter(b,contact))).save('assets/lighting.png',optimize=True)
