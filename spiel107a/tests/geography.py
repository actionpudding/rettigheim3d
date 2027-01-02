"""Reassemble every old curve, compare junctions, test zones, check 3D lengths."""
from pathlib import Path
import json,sys,math
from collections import Counter
import shapely as g
import numpy as np
sys.path.insert(0,'tools')
from distance import measure
def js(file):return json.loads(Path(file).read_text().split('=',1)[1].strip()[:-1])
old,board=js('../spiel105/board.js'),js('board.js')
chains=json.loads(Path('geo/chains.json').read_text())
assert chains.keys()==old['paths'].keys()
seen=Counter()
for name,route in chains.items():
    line=[]
    assert route[0]==int(name.split('-')[0]) and route[-1]==int(name.split('-')[1])
    for a,b in zip(route,route[1:]):
        key=f'{min(a,b)}-{max(a,b)}'
        seen[key]+=1
        pts=board['paths'][key]
        if a>b:pts=pts[::-1]
        assert not line or line[-1]==pts[0]
        line.extend(pts[1:] if line else pts)
    assert g.hausdorff_distance(g.LineString(line),g.LineString(old['paths'][name]))<.00001
    assert abs(g.LineString(line).length-g.LineString(old['paths'][name]).length)<.00001
assert set(seen.values())=={1} and seen.keys()==board['paths'].keys()
for data in [old,board]:
    lengths=[measure(p)[-1,1] for p in data['paths'].values()]
    print('3D min/median/max',np.percentile(lengths,[0,50,100]),'over 25 m',sum(x>25 for x in lengths))
assert max(lengths)<=25
camera=js('geo/sightlines.js')['track']
assert all(measure(v)[-1,1]<=25 for v in camera.values())
print('Camera correction',[(k,measure(v)[-1,1]) for k,v in camera.items()])
# Recreate the two non-playable areas from the V0.103 digitization.
def world(points):
    matrix=np.array([[.378,.206],[.206,-.378]])
    return (np.asarray(points)-[615,427])@np.linalg.inv(matrix)
south=g.Polygon(world([(372,625),(456,642),(515,655),(553,670),(576,694),(594,735),(510,771),
 (424,784),(339,763),(352,693)]))
west=g.Polygon(world([(303,485),(348,443),(373,414),(388,370),(408,377),(392,428),(359,466),
 (333,512),(336,566),(360,619),(342,615),(300,562)]))
# The southern debris extension is outside the original blue ring only.
zone=Path('../spiel/tools/zone.py').read_text()
import ast
blue=g.Polygon(world(ast.literal_eval(zone.split('blue=g.LinearRing(world(')[1].split('))')[0])))
debris=south.buffer(18).difference(blue).union(west)
region=js('../spiel/zone/region.js')
area=g.union_all([g.box(l*8-996,j*8-996,r*8-996,j*8-988) for j,(l,r) in enumerate(region['rows']) if r>l])
panels=region['panels']
wall=g.LineString([p[:2] for p in panels]+[panels[-1][2:]])
net=g.MultiLineString(list(board['paths'].values()))
print('debris / wall / edge',net.distance(debris),net.distance(wall),net.distance(area.boundary))
assert area.covers(net) and net.disjoint(debris) and net.disjoint(wall)
ids=set(board['fields'])-set(old['fields'])
assert set(map(int,ids))==set(range(861,1222))
for k,xy in board['fields'].items():
    disk=g.Point(xy).buffer(.3875*board['profiles'][k][0])
    assert area.covers(disk) and disk.disjoint(debris) and disk.disjoint(wall),k
print('all old polylines, disks and zones OK')
