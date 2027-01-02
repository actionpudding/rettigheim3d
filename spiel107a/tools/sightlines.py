"""Bake conservative label visibility and check first-person facade clearance.
Run in spiel106 with Python, NumPy and Shapely 2.1. No runtime ray casting."""
from pathlib import Path
import json
import numpy as np
import shapely as g

raw = Path('../spiel/zone/rettigheim.bin').read_bytes()
_, walls, _, h = map(int, np.frombuffer(raw, '<u4', 4))
faces = np.frombuffer(raw, '<f4', offset=16+4*h).reshape(-1, 10)[:walls]
lines = g.linestrings(faces[:,[1,3,4,6,7,9]].reshape(-1,3,2))
index = g.STRtree(lines)
fields = json.loads(Path('geo/fields.json').read_text())
paths = json.loads(Path('geo/paths.json').read_text())
clearance = {}
corrections = {}
for key, pts in paths.items():
    line = g.LineString(pts)
    if key == '309-1086':
        # Move the camera alone one metre right alongside this facade.
        offset = line.offset_curve(-1.)
        assert len(pts) == 2
        pts = [pts[0], *(list(offset.interpolate(t, normalized=True).coords[0]) for t in (.22,.94)), pts[1]]
        corrections[key] = pts
        line = g.LineString(pts)
    clearance[key] = line.distance(lines[index.nearest(line)])
print('Nearest walls (m)', sorted(clearance.items(), key=lambda p:p[1])[:5])
assert min(clearance.values()) > .40

# Each label starts at a field centre. Bake unobstructed pairs up to the
# 105-m display limit to avoid querying thousands of walls during a drag.
ids = list(fields)
xy = np.array(list(fields.values()))
visible = {k:[] for k in ids}
for i, p in enumerate(xy):
    for j in np.flatnonzero(np.linalg.norm(xy-p,axis=1) <= 105):
        if j<=i: continue
        if not len(index.query(g.LineString([p,xy[j]]),predicate='intersects')):
            visible[ids[i]].append(int(ids[j]))
            visible[ids[j]].append(int(ids[i]))
data = dict(clear=visible, track=corrections)
Path('geo/sightlines.js').write_text('const StreetData='+json.dumps(data,separators=(',',':'))+';\n')
print('Visible pairs',sum(map(len,visible.values()))//2)
