"""Generate network from 06a's OSM source, V0.103 and its unchanged perimeter."""
from pathlib import Path
import numpy as np, shapely as g, json, gzip, re, collections
from shapely.ops import substring
from collections import Counter,defaultdict
def js(file):return json.loads(Path(file).read_text().split('=',1)[1].strip()[:-1])
old=js('../spiel/board.js')
data=js('../spiel/zone/region.js')
panels=np.array(data['panels'])
town=g.Polygon(panels[:,:2].tolist()+[panels[-1,2:].tolist()])
assert town.is_valid
osm=json.load(gzip.open('../kartenlabor/rettigheim-osm.json.gz'))['elements']
def local(p):
    a,b=p['lat']-49.24081,p['lon']-8.69758
    return -12.913+444.5*a+72789.1*b,-29.948+111169.7*a-289*b
ways=[(w['id'],w['tags'],g.LineString([local(p) for p in w['geometry']])) for w in osm if w['type']=='way' and w.get('tags',{}).get('highway')]
existing={tuple(map(int,k.split('-'))):g.LineString(v) for k,v in old['paths'].items()}
for (a,b),l in list(existing.items()):
    existing[a,b]=g.LineString([old["fields"][str(a)],*list(l.coords)[1:-1],old["fields"][str(b)]])
axis=g.MultiLineString(list(existing.values()))
print('outside OSM',axis.difference(g.MultiLineString([w for _,t,w in ways]).buffer(.09)).length)
# The open gate is traversed by an existing edge, never extend the board
# outside the steel. Use only roads open to the public for extensions.
cover=axis.buffer(.06)
public=[]
for i,t,w in ways:
    if t['highway'] not in ('residential','tertiary','secondary','unclassified','service'):continue
    if t.get('service') in ('driveway','parking_aisle') or t.get('access') in ('private','no'):continue
    public.append(w.intersection(town.buffer(-4)))
new=g.line_merge(g.union_all(public).difference(cover))
lines=list(existing.values())
for piece in g.get_parts(new):
    if piece.length<.4:continue
    c=list(piece.coords)
    for i in [0,-1]:
        p=g.Point(c[i])
        if axis.distance(p)<.8:
            l=min(existing.values(),key=lambda l:l.distance(p))
            c[i]=l.interpolate(l.project(p)).coords[0]
    lines.append(g.LineString(c))
# Node every shared junction, maintaining the precise road shape between stops.
parts=list(g.get_parts(g.union_all(lines,grid_size=.001)))
points={tuple(p):int(i) for i,p in old['fields'].items()}
neighbors=defaultdict(set)
edges={}
for p in parts:
    a,b=p.coords[0],p.coords[-1]
    if a==b:print('loop',p.length);continue
    if (a,b) in edges:print('parallel',p.length)
    edges[a,b]=p
    edges[b,a]=g.reverse(p)
    neighbors[a].add(b)
    neighbors[b].add(a)
def component(start):
    seen={start}
    q=[start]
    for v in q:
        for w in neighbors[v]-seen:
            seen.add(w);q.append(w)
    return seen
keep=component(old['fields']['0'] and tuple(old['fields']['0']))
print('connected',len(keep),len(neighbors),'missing',len(set(points)-keep))
print('isolated roads',[(round(l.length),k[0]) for k,l in edges.items() if k[0] not in keep and k[0]<k[1] and l.length>2][:16])
assert not set(points)-keep
# Coalesce very close branch points into one stop. Preserve the short approach
# in each outgoing polyline, even where an old field is not quite at the fork.
for a,b in sorted(list(edges),key=lambda k:(edges[k].length,k)):
    if a not in keep or b not in keep or (a,b) not in edges:continue
    if edges[a,b].length>=11 or b in points or len(neighbors[a])==1 and a not in points:continue
    for v in neighbors[b]-{a}:
        assert v not in neighbors[a]
        l=g.LineString(list(edges[a,b].coords)+list(edges[b,v].coords)[1:])
        edges[a,v]=l;edges[v,a]=g.reverse(l)
        neighbors[v].add(a);neighbors[a].add(v)
    for v in neighbors[b]:
        del edges[v,b],edges[b,v]
        neighbors[v].remove(b)
    del neighbors[b]
    keep.remove(b)
assert component(tuple(old['fields']['0']))==keep
print('after merging',len(keep))
# Preserve original numbers, reserve 700+ exclusively for new ordinary fields.
registry=Path('geo/ids.json')
ids=json.loads(registry.read_text()) if registry.exists() else {}
def identify(xy):
    if xy not in points:
        key='%.3f,%.3f'%xy
        if key not in ids:ids[key]=max(ids.values(),default=699)+1
        points[xy]=ids[key]
    return points[xy]
# Two streets briefly leave the perimeter. Set their separate terminal stops
# back from the wall without joining them across the excluded section.
ends=[a for a in keep if len(neighbors[a])==1 and a not in points]
setback={a for a in ends if any(0<np.linalg.norm(np.subtract(a,b))<11 for b in ends)}
paths={}
for (a,b),line in sorted(edges.items()):
    if a>=b or a not in keep:continue
    if a in setback or b in setback:
        line=substring(line,7 if a in setback else 0,line.length-(7 if b in setback else 0))
    # Shorter spacing at the reference block in the village centre.
    endpoints=tuple(sorted([points.get(a,-1),points.get(b,-1)]))
    count=max(1,round(line.length/37))
    if endpoints in [(5,28),(5,14),(14,43)]:count=2
    if endpoints==(14,20):count=3
    for i in range(count):
        path=np.array(substring(line,i/count,(i+1)/count,normalized=True).coords).round(3)
        u,v=identify(tuple(path[0])),identify(tuple(path[-1]))
        if u>v:u,v,path=v,u,path[::-1]
        assert u!=v and f'{u}-{v}' not in paths
        paths[f'{u}-{v}']=path.tolist()
fields={str(i):list(p) for p,i in sorted(points.items(),key=lambda i:i[1])}
print('TOTAL',len(fields),len(paths))
print('min distance',min((g.Point(a).distance(g.Point(b)),i,j) for a,i in points.items() for b,j in points.items() if i<j))
print('lengths',np.percentile([g.LineString(p).length for p in paths.values()],[0,10,50,90,100]))
print('new inside',all(town.contains(g.Point(p)) for p,i in points.items() if i>=700))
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
assert all(town.contains(g.Point(p)) for p,i in points.items() if i>=700)
assert all(g.Point(a).distance(g.Point(b))>max(10,.4*(profiles[str(i)][0]+profiles[str(j)][0])) for a,i in points.items() for b,j in points.items() if i<j)
assert not net.intersects(g.LineString([list(p) for p in panels[:,:2]]))
# Reuse the exact legacy positions on paper and extend the same registration.
host=Path('../spiel/index.html').read_text().rsplit('const coords=',1)[1]
coords=json.JSONDecoder().raw_decode(host)[0]
transform=np.linalg.lstsq([fields[i]+[1] for i in coords],list(coords.values()),rcond=None)[0]
def paper(xy):return np.round([*xy,1]@transform,3).tolist()
for i,xy in fields.items():coords.setdefault(i,paper(xy))
bg=Path('../spiel/media/6e86de26b2a58129b775.svg').read_text()
flat=[(g.LineString(np.fromstring(s.replace(',',' '),sep=' ').reshape(-1,2)),float(w)) for s,w in re.findall(
    r'<polyline points="([^"]+)"[^>]*stroke="#f1e4c4" stroke-width="([^"]+)"',bg)]
svg=old['svg'].copy()
for i,xy in coords.items():
    if i in svg:continue
    pt=g.Point(xy)
    d,negative=min((line.distance(pt),-w) for line,w in flat)
    svg[i]=-negative if d<.2 else 12
print('paper range',np.min(list(coords.values()),0),np.max(list(coords.values()),0))
# Draw new sections missing from the old paper map with the same lane widths.
paperLines=[]
mask=g.MultiLineString([l for l,w in flat]).buffer(.18)
for v in paths.values():
    for part in g.get_parts(g.LineString([paper(p) for p in v]).difference(mask)):
        if part.length>.1:
            xy=' '.join(f'{x:.2f},{y:.2f}' for x,y in part.coords)
            paperLines.append(f'<polyline points="{xy}" stroke="#f1e4c4" stroke-width="12" stroke-linecap="round" fill="none"/>')
bg=bg.replace('width="1536" height="1024" viewBox="0 0 1536 1024"','width="2000" height="2120" viewBox="-200 -460 2000 2120"')
bg=bg.replace('<rect width="1536" height="1024"','<rect x="-200" y="-460" width="2000" height="2120"')
bg=bg.replace('</svg>',''.join(paperLines)+'</svg>')
Path('geo/paper.svg').write_text(bg)
def write(key,value):
    Path('geo/'+key+'.json').write_text(json.dumps(value,ensure_ascii=False,indent=1)+'\n')
for name,data in [('ids',ids),('fields',fields),('paths',paths),('profiles',profiles),('coords',coords),('svg',svg),('anchors',old['anchors']),('transform',transform.tolist())]:write(name,data)
