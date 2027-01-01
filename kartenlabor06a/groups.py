"""Recover the CityGML building boundaries omitted from the original mesh."""
from pathlib import Path
import sys
import xml.etree.ElementTree as ET
from zipfile import ZipFile
import numpy as np
from mapbox_earcut import triangulate_float64
origin = [478000, 5454300, 140]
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

model=np.fromfile('../kartenlabor03/rettigheim.bin','<f4',offset=250012).reshape(-1,10)
offset=[0,48301]
groups=[]
for north in [5452,5454]:
    with ZipFile(Path(sys.argv[1])/f'LoD2_32_477_{north}_2_bw.zip') as archive:
        for name in sorted(archive.namelist()):
            if not name.endswith('.gml'):
                continue
            for building in ET.parse(archive.open(name)).iterfind('.//{*}Building'):
                faces=[]
                for kind,tag in enumerate(['WallSurface','RoofSurface']):
                    for poly in building.iterfind(f'.//{{*}}{tag}//{{*}}Polygon'):
                        v=triangulate(poly)
                        if len(v):
                            faces.append((kind,v))
                if not faces:
                    continue
                vertices=np.vstack([v for _,v in faces]).reshape(-1,3)
                if abs(vertices[:,[0,2]]).max()>999.5:
                    continue
                base=vertices[:,1].min()
                before=offset.copy()
                for kind,v in faces:
                    start=offset[kind]
                    end=start+len(v)
                    assert np.array_equal(model[start:end,1:],v.reshape(-1,9).astype('<f4'))
                    offset[kind]=end
                groups.append(before)
assert offset==[48301,len(model)] and len(groups)==2899
np.savetxt('groups.txt',groups+[offset],fmt='%d')
