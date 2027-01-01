"""Generate appearance attributes only, checking all triangles against 03."""
from pathlib import Path
import sys
import xml.etree.ElementTree as ET
from zipfile import ZipFile
from collections import Counter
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

def appearance(kind, pts, code, base, seed, entrance):
    p = pts.reshape(-1, 3)
    y = p[:, 1] - base
    wall = ['fff3de','f6e2bf','efc49e','e6e1d7','eacba8','d3dbce','e6b4a1','fff8ef']
    roof = ['a75138','ae6044','954734','854738','6d5650','615d5c','b96142','69534a']
    church = code == '3041'
    tint = wall[seed % len(wall)]
    if kind:
        # Project onto the roof plane along contour and slope.
        a,b,c = pts[0]
        normal = np.cross(b-a,c-a)
        axis = np.array([normal[2],0,-normal[0]])
        flat = np.linalg.norm(axis)<.05*np.linalg.norm(normal)
        if flat or not axis.any():
            axis = np.array([1.,0,0])
        axis /= np.linalg.norm(axis)
        cross = np.cross(axis,normal)
        cross /= max(np.linalg.norm(cross),1e-10)
        coords = p @ np.stack([axis,cross]).T
        uv = (coords-coords.min(0))/np.maximum(np.ptp(coords,axis=0),[13,13])
        tint = '918d86' if flat else roof[seed//11 % len(roof)]
        if church:
            tint = '515962' if y.max()>19 else '9c513d'
        tile = 7
        if flat:
            tile=0
            uv=uv*.015
    else:
        plan=p[:,[0,2]]
        axis=plan[np.argmax(((plan-plan[0])**2).sum(1))]-plan[0]
        x=plan @ (axis/max(np.linalg.norm(axis),1e-8))
        width=np.ptp(x)
        u=(x-x.min())/max(width,.001)
        v=y/max(y.max(),.01)
        tile=0
        # Plain plaster for narrow strips, gables and unclassified structures.
        uv=np.column_stack([u*.016,v*.016])
        if church:
            tint='ffefd1'
            if y.max()>19 and width>1.5:
                tile=6
                uv=np.column_stack([u if width>3 else u*.14,y/21.3])
            elif width>3 and y.min()<2:
                tile=5
                bays=min(5,max(1,round(width/4)))
                uv=np.column_stack([(4+u)/5 if entrance else u*min(bays,4)/5,v])
        elif width>2.2 and y.min()<1 and y.max()>1.9:
            if code in ('1010','1123','1312'):
                tile=seed%2
                n=min(8,max(1,round(width/3.2)))
                first=max(0,3-n//2) if entrance else (4 if n<=4 else 0)
                first=min(first,8-n)
                # Fit entire storeys below the lowest eave.
                upper=y[y>1.9]
                eave=upper.min()
                floors=max(1,round(eave/3))
                uv=np.column_stack([(first+u*n)/8,y/max(5*eave/floors,y.max())])
            elif code=='2463' and entrance:
                tile=2
                uv=np.column_stack([u*min(5,max(1,round(width/3.2)))/5,v])
            elif code=='2723':
                tile=3
                tint='e1c4a4'
                uv=np.column_stack([u,v])
            elif code in ('2112','2120','2140','2020'):
                tile=4
                uv=np.column_stack([u,v])
    # Pillow rows start at the top. Texture is uploaded without Y inversion.
    texels = np.clip(uv,0,1)*494+9
    texels[:,1]=512-texels[:,1]
    texels += [512*(tile%4),512*(tile//4)]
    return np.rint(texels/[2048,1024]*65535).astype('<u2'),bytes.fromhex(tint)

model = np.fromfile('../kartenlabor03/rettigheim.bin','<f4',offset=250012).reshape(-1,10)
offset=[0,48301]
colors=np.zeros((len(model),3),dtype='u1')
uvs=np.zeros((len(model),3,2),dtype='<u2')
counts=Counter()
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
                code=building.findtext('{*}function','').split('_')[-1]
                counts[code]+=1
                seed=(sum(counts.values())*2654435761)&0xffffffff
                # Choose a plausible entrance surface, not a surveyed door.
                def score(face):
                    k,v=face
                    if k or v[:,:,1].min()>base+1:
                        return -1000
                    width=np.linalg.norm(np.ptp(v.reshape(-1,3)[:,[0,2]],axis=0))
                    if code=='3041':
                        return -abs(width-5) if v[:,:,2].mean()>-40 else -100
                    return width
                entrance=max(range(len(faces)),key=lambda i:score(faces[i]))
                for i,(kind,v) in enumerate(faces):
                    start=offset[kind]
                    end=start+len(v)
                    assert np.array_equal(model[start:end,1:],v.reshape(-1,9).astype('<f4'))
                    uv,color=appearance(kind,v,code,base,seed,i==entrance)
                    uvs[start:end]=uv.reshape(-1,3,2)
                    colors[start:end]=list(color)
                    offset[kind]=end
assert offset==[48301,len(model)] and sum(counts.values())==2899
Path('surfaces.bin').write_bytes(uvs.tobytes()+colors.tobytes())
print(counts)
