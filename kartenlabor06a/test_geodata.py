"""Check the packed outputs independently of prepare.py. Needs Node.js and Shapely."""
import gzip
import json
from pathlib import Path
import subprocess
import numpy as np
import shapely as geo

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
from region import lo,hi,z
area=geo.union_all(geo.box(z[lo],z[:-1],z[hi],z[1:]))
geo.prepare(area)
assert geo.covers(area,np.concatenate(surfaces)).all()
# Union on a 1 mm grid to remove roundoff cracks at tile joins.
paved=geo.union_all(np.concatenate(surfaces[:2]),grid_size=.001)
geo.prepare(paved)
segments=geo.linestrings(roads['segments'])
segments=geo.intersection(segments,area)
segments=segments[geo.length(segments)>0]
bad=segments[~geo.covers(paved,segments)]
if len(bad):
    assert geo.covers(geo.buffer(paved,.002),bad).all()
print('05 centerlines:',len(segments),'segments,',len(bad),'requiring 2 mm tolerance')

n,w,r,h=map(int,np.fromfile('rettigheim.bin','<u4',4))
assert (n,w,r,h)==(1956,33212,13349,39240)
model=np.fromfile('rettigheim.bin','<f4',offset=16+4*h).reshape(-1,10)
assert geo.covers(area,geo.points(model[:,1:].reshape(-1,3)[:,[0,2]])).all()
assert Path('surfaces.bin').stat().st_size==len(model)*15
trees=np.fromfile('instances.bin','<f4').reshape(-1,7)
assert geo.covers(area,geo.points(trees[:,1:3])).all()
# Check all OSM buildings explicitly addressed in Rettigheim.
addresses=0
north=0
for e in json.load(gzip.open('../kartenlabor/rettigheim-osm.json.gz'))['elements']:
    t=e.get('tags',{})
    address=t.get('addr:suburb')=='Rettigheim' and t.get('building') and e.get('geometry')
    if address or e.get('id')==280252338:
        covered=False
        for p in e['geometry']:
            a,b=p['lat']-49.24081,p['lon']-8.69758
            point=geo.Point(-12.913+444.5*a+72789.1*b,-29.948+111169.7*a-289*b)
            if geo.box(-996,-996,996,996).covers(point):
                assert area.covers(point),point
                covered=True
        if address and covered:
            addresses+=1
        if not address and covered:
            north+=1
assert north==1 and addresses==765
print('Buildings with Rettigheim suburb tag:',addresses)
