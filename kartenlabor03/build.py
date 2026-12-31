"""Run in kartenlabor03 with the directory containing the four LGL ZIPs."""
from pathlib import Path
import sys
import xml.etree.ElementTree as ET
from zipfile import ZipFile
import numpy as np
from mapbox_earcut import triangulate_float64

origin = [478000, 5454300, 140]
grid = np.full((4000, 2000), np.nan)
groups = [[], []]
count = 0


def triangulate(poly):
    rings = [np.fromstring(p.text, sep=' ').reshape(-1, 3)[:-1]
             for p in poly.iterfind('.//{*}posList')]
    points = np.vstack(rings) - origin
    # Drop the dominant normal axis to preserve vertical walls and holes.
    ring = points[:len(rings[0])]
    normal = np.cross(ring[1:-1]-ring[0], ring[2:]-ring[0]).sum(axis=0)
    axis = abs(normal).argmax()
    ends = np.cumsum(list(map(len, rings)), dtype=np.uint32)
    indices = triangulate_float64(np.delete(points, axis, 1), ends).reshape(-1, 3)
    assert len(indices) or np.linalg.norm(normal) < .001
    if normal[axis] * (-1)**axis < 0:
        indices = indices[:, ::-1]
    return points[indices][:, :, [0, 2, 1]]


for north in [5452, 5454]:
    for product in ['dgm1', 'LoD2']:
        with ZipFile(Path(sys.argv[1])/f'{product}_32_477_{north}_2_bw.zip') as archive:
            for name in sorted(archive.namelist()):
                if name.endswith('.xyz'):
                    x, y, h = np.loadtxt(archive.open(name)).T
                    grid[y.astype(int)-5452000, x.astype(int)-477000] = h
                if not name.endswith('.gml'):
                    continue
                for building in ET.parse(archive.open(name)).iterfind('.//{*}Building'):
                    faces = []
                    for kind, tag in enumerate(['WallSurface', 'RoofSurface']):
                        for poly in building.iterfind(f'.//{{*}}{tag}//{{*}}Polygon'):
                            faces.append((kind, triangulate(poly)))
                    if not faces:
                        continue
                    vertices = np.vstack([v for _, v in faces]).reshape(-1, 3)
                    if abs(vertices[:, [0, 2]]).max() > 999.5:
                        continue
                    count += 1
                    for kind, v in faces:
                        groups[kind].append(np.column_stack((
                            np.full(len(v), vertices[:, 1].min()), v.reshape(-1, 9))))

terrain = grid[1300:3300, :].reshape(250, 8, 250, 8).mean(axis=(1, 3))
assert 80 < terrain.min() < terrain.max() < 350
walls, roofs = map(np.vstack, groups)
print(count, walls.shape, roofs.shape, terrain.min(), terrain.max())
with open('rettigheim.bin', 'wb') as out:
    np.array([count, len(walls), len(roofs)], dtype='<u4').tofile(out)
    for data in (terrain, walls, roofs):
        assert np.isfinite(data).all()
        data.astype('<f4').tofile(out)
