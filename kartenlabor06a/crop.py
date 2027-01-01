"""Build only from checked-in inputs. Run inside kartenlabor06a."""
import gzip
import json
from pathlib import Path
import numpy as np
from PIL import Image
import shapely as geo
from region import lo,hi,z

old=Path('../kartenlabor06')
cells=geo.box(z[lo],z[:-1],z[hi],z[1:])
area=geo.union_all(cells)
geo.prepare(area)
assert area.geom_type=='Polygon' and area.is_valid
# Only store heights actually referenced by the retained mesh.
source=Path('../kartenlabor03/rettigheim.bin')
elev=np.fromfile(source,'<f4',count=62500,offset=12).reshape(250,250)
grid=np.zeros_like(elev,bool)
for i,(l,h) in enumerate(zip(lo,hi)):
    grid[i:i+2,l:h+1]=True
terrain=elev[grid]
model=np.fromfile(source,'<f4',offset=250012).reshape(-1,10)
groups=np.loadtxt('groups.txt',dtype=int)
mask=np.zeros(len(model),bool)
centers=[]
for (w,r),(u,s) in zip(groups,groups[1:]):
    vertices=np.vstack([model[w:u],model[r:s]])[:,1:].reshape(-1,3)
    footprint=geo.convex_hull(geo.multipoints(vertices[:,[0,2]]))
    if area.covers(footprint):
        mask[w:u]=mask[r:s]=True
        centers.append(vertices[:,[0,2]].mean(0))
    else:
        assert area.disjoint(footprint),footprint
header=[len(centers),mask[:48301].sum(),mask[48301:].sum(),len(terrain)]
with open('rettigheim.bin','wb') as out:
    np.array(header,'<u4').tofile(out)
    terrain.tofile(out)
    model[mask].tofile(out)
data=np.fromfile('../kartenlabor05/surfaces.bin','u1')
with open('surfaces.bin','wb') as out:
    for block in (data[:len(model)*12],data[len(model)*12:]):
        block.reshape(len(model),-1)[mask].tofile(out)
rows=np.fromfile(old/'instances.bin','<f4').reshape(-1,7)
# Use the full horizontal extent, including diagonal fences.
radius=np.where(rows[:,0]==6,.36,np.hypot(rows[:,3],rows[:,5]))
valid=geo.contains_properly(area,geo.points(rows[:,1:3])) & (geo.distance(area.boundary,geo.points(rows[:,1:3]))>=radius)
rows[valid].tofile('instances.bin')
# Clip the four existing traffic layers. Preserve uncut triangles verbatim.
raw=gzip.decompress((old/'roads.bin.gz').read_bytes())
cursor=0
result=[]
for _ in range(4):
    n,m=map(int,np.frombuffer(raw,'<u4',2,cursor))
    cursor+=8
    points=np.frombuffer(raw,'<f4',n*2,cursor).reshape(-1,2)
    cursor+=8*n
    ids=np.frombuffer(raw,'<u4',m,cursor)
    cursor+=4*m
    triangles=points[ids].reshape(-1,3,2)
    polys=geo.polygons(triangles)
    inside=geo.covers(area,polys)
    boundary=geo.intersects(area,polys)&~inside
    cut=geo.intersection(polys[boundary],area)
    clipped=geo.get_parts(geo.constrained_delaunay_triangles(cut))
    extra=geo.get_coordinates(clipped).reshape(-1,4,2)[:,:3]
    new=np.vstack([triangles[inside],extra]).astype('<f4')
    unique,idx=np.unique(new.reshape(-1,2),axis=0,return_inverse=True)
    assert geo.covers(area,geo.points(unique)).all()
    result.extend([np.array([len(unique),idx.size],'<u4').tobytes(),
                   unique.tobytes(),idx.astype('<u4').tobytes()])
Path('roads.bin.gz').write_bytes(gzip.compress(b''.join(result),mtime=0))
# Erase georeferenced texels outside the cut, keeping the original UV basis.
coords=(np.arange(2048)+.5)*2000/2048-1000
inside=geo.intersects_xy(area,coords[None,:],coords[:,None])
for name in ['land.jpg','lighting.png']:
    pixels=np.array(Image.open(old/name))
    pixels[~inside]=0
    Image.fromarray(pixels).save(name,quality=97,subsampling=0,optimize=True)
# Count OSM ways with a nonzero centerline remaining.
roads=0
for e in json.load(gzip.open('../kartenlabor/rettigheim-osm.json.gz'))['elements']:
    if e['type']!='way' or not e.get('tags',{}).get('highway'):
        continue
    pts=[]
    for p in e['geometry']:
        a,b=p['lat']-49.24081,p['lon']-8.69758
        pts.append((-12.913+444.5*a+72789.1*b,-29.948+111169.7*a-289*b))
    if area.intersection(geo.LineString(pts)).length>0:
        roads+=1
info=dict(center=np.round(np.mean(centers,0)).astype(int).tolist(),roads=roads,
          area=area.area,rows=np.stack((lo,hi),axis=1).tolist())
Path('region.js').write_text('const REGION='+json.dumps(info)+';\n')
print(header,info['center'],roads,area.area,valid.sum(),np.bincount(rows[valid,0].astype(int)))
