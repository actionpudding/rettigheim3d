"""Subdivide only the shipped V0.105 roads. Keep each bend and junction."""
import math
from distance import measure
from pathlib import Path
import numpy as np, shapely as g, json, gzip, re
from shapely.ops import substring
def js(file):return json.loads(Path(file).read_text().split('=',1)[1].strip()[:-1])
old=js('../spiel105/board.js')
data=js('../spiel/zone/region.js')
panels=np.array(data['panels'])
town=g.Polygon(panels[:,:2].tolist()+[panels[-1,2:].tolist()])
assert town.is_valid
osm=json.load(gzip.open('../kartenlabor/rettigheim-osm.json.gz'))['elements']
def local(p):
    a,b=p['lat']-49.24081,p['lon']-8.69758
    return -12.913+444.5*a+72789.1*b,-29.948+111169.7*a-289*b
ways=[(w['id'],w['tags'],g.LineString([local(p) for p in w['geometry']])) for w in osm if w['type']=='way' and w.get('tags',{}).get('highway')]

source=Path('../spiel105/geo')
def read(name):return json.loads((source/(name+'.json')).read_text())
ids=json.loads(Path('geo/ids.json').read_text())
fields=old['fields'].copy()
paths={}
chains={}
lengths=[]
for key,points in old['paths'].items():
    a,b=map(int,key.split('-'))
    road=g.LineString(points)
    table=measure(points)
    length=table[-1,1]
    lengths.append(length)
    segments=math.ceil(length/25)
    cuts=np.interp(np.linspace(0,length,segments+1),table[:,1],table[:,0])
    cuts[-1]=road.length
    route=[a]
    for pos in cuts[1:-1]:
        xy=np.round(road.interpolate(pos).coords[0],6).tolist()
        name='%.6f,%.6f'%tuple(xy)
        if name not in ids:ids[name]=max(ids.values())+1
        identifier=ids[name]
        assert str(identifier) not in fields
        fields[str(identifier)]=xy
        route.append(identifier)
    route.append(b)
    chains[key]=route
    for i,(u,v) in enumerate(zip(route,route[1:])):
        path=[list(p) for p in substring(road,cuts[i],cuts[i+1]).coords]
        path[0],path[-1]=fields[str(u)],fields[str(v)]
        if u>v:u,v,path=v,u,path[::-1]
        assert f'{u}-{v}' not in paths
        paths[f'{u}-{v}']=path
assert len(paths)-len(old['paths'])==len(fields)-len(old['fields'])
print('fields, paths',len(fields),len(paths))
new_lengths=[measure(p)[-1,1] for p in paths.values()]
print('3D max',max(lengths),max(new_lengths))
assert max(new_lengths)<=25
def width(tags):
    try:
        w=float(tags.get('width',0))
        if 1<=w<=25:
            return w
    except ValueError:
        pass
    return dict(primary=8,secondary=7,tertiary=6,residential=5.5,unclassified=5.5,
                living_street=4.5,service=3.3,track=2.5,cycleway=2,footway=1.6,
                path=1.4,steps=1.5,pedestrian=4).get(tags['highway'],4)

# 06a uses the same OSM width defaults, excluding pavements.
segments=[]
for way,tags,line in ways:
    xy=np.array(line.coords)
    for a,b in zip(xy,xy[1:]):
        if not np.array_equal(a,b):
            segments.append((g.LineString([a,b]),width(tags),(b-a)/np.linalg.norm(b-a)))
index=g.STRtree([s[0] for s in segments])
profiles=old['profiles'].copy()
for i,xy in fields.items():
    p=g.Point(xy)
    match=[segments[j] for j in index.query(p,predicate='dwithin',distance=.05)]
    assert match,(xy,i)
    line,w,d=max(match,key=lambda v:(v[1],-v[0].distance(p)))
    if i not in profiles:profiles[i]=[w,*np.round(d,7)]
# Check the exact axes and placement constraints before writing any output.
roads=g.MultiLineString([w for _,t,w in ways])
net=g.MultiLineString(list(paths.values()))
print('unmatched',net.difference(roads.buffer(.06)).length)
assert roads.buffer(.06).covers(net)

# 015–016 is an existing playable road beyond the open gate. It is the
# only allowed extension outside the wall. Neither terminal moves.
outside={int(i) for i,xy in fields.items() if not town.contains(g.Point(xy))}
print('outside',outside)
assert outside==set(chains['15-16'])
assert not net.intersects(g.LineString([list(p) for p in panels[:,:2]]))
coords=read('coords')
transform=np.array(read('transform'))
svg=old['svg'].copy()
for i,xy in fields.items():
    if i in coords:continue
    coords[i]=np.round([*xy,1]@transform,4).tolist()
    # Read the closest rendered street stroke, including extensions from 104.
    svg[i]=12
bg=(source/'paper.svg').read_text()
flat=[(g.LineString(np.fromstring(s.replace(',',' '),sep=' ').reshape(-1,2)),float(w)) for s,w in re.findall(
    r'<polyline points="([^"]+)"[^>]*stroke="#f1e4c4" stroke-width="([^"]+)"',bg)]
idx=g.STRtree([p[0] for p in flat])
for i,xy in coords.items():
    if i in old['svg']:continue
    p=g.Point(xy)
    matches=idx.query(p,predicate='dwithin',distance=.2)
    if len(matches):svg[i]=max(flat[j][1] for j in matches)
for pts,widths in [(fields,{i:p[0] for i,p in profiles.items()}),(coords,svg)]:
    gaps=[(math.dist(p,q)-.3875*(widths[i]+widths[j]),i,j) for i,p in pts.items() for j,q in pts.items() if i<j]
    print('nearest rims',sorted(gaps)[:4])
    assert min(gaps)[0]>0
def write(key,value):
    Path('geo/'+key+'.json').write_text(json.dumps(value,ensure_ascii=False,indent=1)+'\n')
for name in ['ids','fields','paths','profiles','coords','svg','chains']:write(name,globals()[name])
