"""Run from spiel/ with the original index.html path. Uses the last graph replacement."""
import sys,re,gzip,json
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
from shapely.geometry import LineString, Point
source=Path(sys.argv[1]).read_text()
# V0.008 omits the SVG backdrop. Use the already georeferenced local
# artwork only for registration. The field graph comes from ../index.html.
bg=Path('media/6e86de26b2a58129b775.svg').read_text()
assert 'Rettigheim 3D – V0.008' in source
def points(s):
    return np.array([float(i) for i in re.findall(r'-?\d+(?:\.\d+)?',s)]).reshape(-1,2)
shapes=[points(s) for s in re.findall('<polygon points="([^"]+)',bg)]
osm=json.load(gzip.open('../kartenlabor/rettigheim-osm.json.gz'))['elements']
def local(g):
    a,b=g['lat']-49.24081,g['lon']-8.69758
    return -12.913+444.5*a+72789.1*b,-29.948+111169.7*a-289*b
ways={w['id']:np.array(list(map(local,w['geometry']))) for w in osm if w.get('geometry')}
def hom(x):
    return np.column_stack((x,np.ones(len(x))))
transform=np.linalg.lstsq(hom(shapes[0]),ways[30281129],rcond=None)[0]
tree=cKDTree(np.concatenate(list(ways.values())))
src=hom(np.concatenate(shapes))
for tol in [2,1,.5,.15,.08]:
    dist,ix=tree.query(src@transform)
    keep=dist<tol
    transform=np.linalg.lstsq(src[keep],tree.data[ix[keep]],rcond=None)[0]
print(transform,len(src),keep.sum(),np.median(dist))
graph=source.rsplit('const coords=',1)[1]
parse=lambda k:json.JSONDecoder().raw_decode(k)[0]
coords,edges=parse(graph),parse(graph.split('edges=',1)[1])
project=lambda p:(hom(p)@transform).round(3).tolist()
fields={i:project([p])[0] for i,p in coords.items()}
paths={}
for k,d in edges.items():
    assert not re.search('[A-KN-Za-z]',d)
    a,b=k.split('-')
    p=project(points(d))
    if np.linalg.norm(np.subtract(p[0],fields[a]))>np.linalg.norm(np.subtract(p[-1],fields[a])): p.reverse()
    assert np.linalg.norm(np.subtract(p[0],fields[a]))<.1 and np.linalg.norm(np.subtract(p[-1],fields[b]))<.1,k
    paths[k]=p
print(len(fields),len(paths))
roads=[(LineString(ways[w['id']]),w['tags'].get('name',w['tags']['highway'])) for w in osm if 'highway' in w.get('tags',{}) and w['id'] in ways]
# Match the 06a carriageway buffer (06/prepare.py), before curbs and sidewalks.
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

segments=[]
for w in osm:
    if w['type']!='way' or 'highway' not in w.get('tags',{}) or w['id'] not in ways:continue
    pts=ways[w['id']]
    for a,b in zip(pts,pts[1:]):
        if np.linalg.norm(a-b)>0:
            segments.append((LineString([a,b]),width(w['tags']),(b-a)/np.linalg.norm(b-a)))
from shapely import STRtree
index=STRtree([r[0] for r in segments])
profiles={}
for key,xy in fields.items():
    pt=Point(xy)
    # At shared junctions the wider through lane determines the visible surface.
    candidates=[segments[j] for j in index.query(pt.buffer(.05)) if segments[j][0].distance(pt)<.05]
    line,w,(dx,dz)=max(candidates,key=lambda r:(r[1],-r[0].distance(pt)))
    profiles[key]=[w,round(float(dx),7),round(float(dz),7)]
names={i['id']:i.get('name') for i in json.loads(Path('tools/places.json').read_text())}
rows=['# Feldregister','', 'Nächstgelegene OSM-Wegachse, kein Adressnachweis. Abstände über 8 m sind mit * gekennzeichnet. Die Namen der Spielorte stammen aus dem Spiel.','', '| Feld | Spielort | X / Z (m) | nächste Achse | Abstand (m) |','|---|---|---|---|---|']
for i,(x,z) in fields.items():
    d,name=min((w.distance(Point(x,z)),n) for w,n in roads)
    if d>8: print(i,name,round(d,1))
    rows.append(f"| {int(i):03} | {names.get(int(i)) or '–'} | {x} / {z} | {name} | {d:.1f}{' *' if d>8 else ''} |")
# Keep the token on the actual path. Only name a separate building where OSM
# supplies supporting evidence. The first matching roof need not be the destination.
import shapely as geo
lab=Path('../kartenlabor06a')
sys.path.insert(0,str(lab.resolve()))
from region import lo,hi,z as grid
area=geo.union_all(geo.box(grid[lo],grid[:-1],grid[hi],grid[1:]))
assert area.covers(geo.MultiLineString(list(paths.values())))
groups=np.loadtxt(lab/'groups.txt',dtype=int)
model=np.fromfile('../kartenlabor03/rettigheim.bin','<f4',offset=250012).reshape(-1,10)
roofs=[]
for (w,r),(u,s) in zip(groups,groups[1:]):
    vertices=np.vstack([model[w:u],model[r:s]])[:,1:].reshape(-1,3)
    hull=geo.convex_hull(geo.multipoints(vertices[:,[0,2]]))
    if area.covers(hull):
        roofs.append((hull,float(vertices[:,1].max())))
assert len(roofs)==1956
anchors={}
matches={0:30281129,631:181318504,73:30281841}
ambiguous=['','## Gebäudezuordnung','',
 'Eine Wegposition ist keine Hausadresse. Die Tabelle nennt für jeden Spielort den nächsten Modellumriss (konvexe Hülle) als geometrischen Anhaltspunkt. Nur bei passenden OSM-Namen wird zusätzlich ein Dach markiert. Die Nummer ist ein lokaler Modellindex ab 1, keine amtliche Kennung.','',
 '| Feld | Spielort | Nächstes Modell | Abstand (m) | Prüfung |','|---|---|---|---|---|']
for i,name in names.items():
    p=Point(fields[str(i)])
    d,index=min((p.distance(h),j) for j,(h,y) in enumerate(roofs))
    status='Identität offen'
    if i in matches:
        building=geo.Polygon(ways[matches[i]])
        share,j=max((h.intersection(building).area/building.area,j) for j,(h,y) in enumerate(roofs))
        h,y=roofs[j]
        assert share>.35,(i,share)
        anchors[i]=[round(h.centroid.x,2),round(y+.5,2),round(h.centroid.y,2)]
        status=f"[OSM {matches[i]}](https://www.openstreetmap.org/way/{matches[i]}) · Modell {j+1}"+(' · Gemeindehaus als Annahme' if i==73 else '')
    if i==25:status='Beim Friedhof, Vereinsheim ungeklärt'
    if i==37:status='OSM Trödelkeller (132833372) liegt an anderer Stelle'
    if i==106:status='Festplatz, kein eindeutiges Einzelgebäude'
    ambiguous.append(f'| {i:03} | {name} | {index+1} | {d:.1f} | {status} |')
# The optional SVG has its own two road classes in drawing units.
flat=[(LineString(points(p)),float(w)) for p,w in re.findall(
    r'<polyline points="([^"]+)"[^>]*stroke="#f1e4c4" stroke-width="([^"]+)"',bg)]
assert flat
svg={}
for i,xy in coords.items():
    d,negative=min((line.distance(Point(xy)),-width) for line,width in flat)
    svg[i]=-negative
print('SVG max offset',max(min(line.distance(Point(xy)) for line,_ in flat) for xy in coords.values()))
print('building anchors',anchors)
Path('felder.md').write_text('\n'.join(rows+ambiguous)+'\n')
Path('board.js').write_text('const BOARD='+json.dumps(dict(fields=fields,paths=paths,anchors=anchors,profiles=profiles,svg=svg),separators=(',',':'))+';\n')
