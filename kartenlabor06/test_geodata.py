"""Check the packed outputs independently of prepare.py. Needs Node.js and Shapely."""
import gzip
import json
from pathlib import Path
import subprocess
import numpy as np
import shapely as geo

assert Path('camera.js').read_bytes()==Path('../kartenlabor05/camera.js').read_bytes()
raw=gzip.decompress(Path('roads.bin.gz').read_bytes())
cursor=0
surfaces=[]
for _ in range(4):
    n,m=map(int,np.frombuffer(raw,'<u4',2,cursor))
    cursor+=8
    points=np.frombuffer(raw,'<f4',n*2,cursor).reshape(-1,2)
    cursor+=8*n
    indices=np.frombuffer(raw,'<u4',m,cursor)
    cursor+=4*m
    assert np.isfinite(points).all() and indices.max()<n and m%3==0
    surfaces.append(geo.polygons(points[indices].reshape(-1,3,2)))
assert cursor==len(raw)

# Replay 05's actual JavaScript projection and subdivision. Capture its quads
# before height adjustment and verify each centerline in the exported triangles.
script=Path('../kartenlabor05/index.html').read_text().splitlines()
functions='\n'.join(line for line in script if line.startswith(('const center=', 'function ribbon(', 'function width(')))
start=script.index('function project(g){')
functions+='\n'+'\n'.join(script[start:start+4])
check=functions+"""
const data=JSON.parse(require('zlib').gunzipSync(require('fs').readFileSync('../kartenlabor/rettigheim-osm.json.gz')));
const usingRelief=true,segments=[];
function triangle(){}
function quad(k,c,a,b,d,e){
  segments.push([[(a[0]+e[0])/2,(a[2]+e[2])/2],[(b[0]+d[0])/2,(b[2]+d[2])/2]]);
}
let count=0;
for(const way of data.elements)if(way.type==='way' && way.tags?.highway){
 count++;
 ribbon('','',way.geometry.map(project),width(way.tags),0);
}
console.log(JSON.stringify({segments,count}));
"""
roads=json.loads(subprocess.check_output(['node','-e',check]))
assert roads['count']==306
# Union on a 1 mm grid to remove roundoff cracks at tile joins.
paved=geo.union_all(np.concatenate(surfaces[:2]),grid_size=.001)
geo.prepare(paved)
segments=geo.linestrings(roads['segments'])
bad=segments[~geo.covers(paved,segments)]
if len(bad):
    assert geo.covers(geo.buffer(paved,.002),bad).all()
print('05 centerlines:',len(segments),'segments,',len(bad),'requiring 2 mm tolerance')

model=np.fromfile('../kartenlabor03/rettigheim.bin','<f4',offset=250012).reshape(-1,10)
assert len(model)==67601
triangles=model[:,1:].reshape(-1,3,3)[:,:,[0,2]]
plots=geo.convex_hull(geo.polygons(triangles))
instances=np.fromfile('instances.bin','<f4').reshape(-1,7)
assert np.isfinite(instances).all()
trees=instances[instances[:,0]<4]
centers=geo.points(trees[:,1:3])
radii=trees[:,3]+.09
for shapes in (plots,np.concatenate(surfaces)):
    hits=geo.STRtree(shapes).query(centers,predicate='dwithin',distance=radii)
    assert not hits.size,hits.shape
print('Clear crowns and bushes:',len(trees),'instances:',np.bincount(instances[:,0].astype(int)))
