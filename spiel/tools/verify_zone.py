"""Check packed geometry, terrain, barrier and mission clearances independently."""
import gzip,json
from pathlib import Path
import numpy as np
import shapely as g

zone=Path('zone')
def read_js(p):
    return json.loads(p.read_text().split('=',1)[1].strip()[:-1])
info=read_js(zone/'region.js')
board=read_js(Path('board.js'))
grid=np.zeros((250,250),bool)
squares=[]
for i,(l,r) in enumerate(info['rows']):
    if l==r: continue
    grid[i:i+2,l:r+1]=True
    squares.append(g.box(l*8-996,i*8-996,r*8-996,i*8-988))
area=g.union_all(squares)
assert area.area==info['area']
g.prepare(area)
file=zone/'rettigheim.bin'
count,w,r,n=map(int,np.fromfile(file,'<u4',4))
assert count==info['buildings'] and n==grid.sum()
e=np.full((250,250),np.nan)
e[grid]=np.fromfile(file,'<f4',n,offset=16)
assert np.array_equal(e[grid],np.fromfile('../kartenlabor03/rettigheim.bin','<f4',62500,offset=12).reshape(250,250)[grid])
models=np.fromfile(file,'<f4',offset=16+n*4).reshape(-1,10)
assert len(models)==w+r and (zone/'surfaces.bin').stat().st_size==15*len(models)
assert g.covers(area,g.polygons(models[:,1:].reshape(-1,3,3)[:,:,[0,2]])).all()
items=np.fromfile(zone/'instances.bin','<f4').reshape(-1,7)
assert g.contains(area,g.points(items[:,1:3])).all()
raw=gzip.decompress((zone/'roads.bin.gz').read_bytes())
cursor=0
for layer in range(4):
    a,b=map(int,np.frombuffer(raw,'<u4',2,cursor))
    xy=np.frombuffer(raw,'<f4',2*a,cursor+8).reshape(-1,2)
    ids=np.frombuffer(raw,'<u4',b,cursor+8+a*8)
    cursor+=8+a*8+b*4
    triangles=g.polygons(xy[ids].reshape(-1,3,2))
    assert g.covers(area,triangles).all()
    print('layer',layer,len(triangles))
assert cursor==len(raw)
panels=np.array(info['panels']).reshape(-1,2,2)
assert np.array_equal(panels[:-1,1],panels[1:,0])
wall=g.LineString(np.vstack((panels[:,0],panels[-1,1])))
routes=g.MultiLineString(list(board['paths'].values()))
assert area.covers(routes.buffer(8)) and area.covers(wall.buffer(1))
assert wall.distance(routes)>5.99
assert len(board['fields'])==157 and len(board['paths'])==180
print('exit to steel, metres',[(i,round(wall.distance(g.Point(board['fields'][i])),1)) for i in ['5','106','174','631','15','16']])
for key,(x,z) in board['fields'].items():
    assert area.covers(g.Point(x,z).buffer(board['profiles'][key][0]/2))
props=np.array(info['props'])
radius=np.where(props[:,0]==0,8,1.5*props[:,3])
assert g.covers(area,g.buffer(g.points(props[:,1:3]),radius)).all()
assert (g.distance(routes,g.points(props[:,1:3]))>radius).all()
def height(xz):
    u,v=((xz+996)/8).T
    i,j=np.floor([u,v]).astype(int)
    s,t=u-i,v-j
    return np.where(s+t<=1,e[j,i]*(1-s-t)+s*e[j,i+1]+t*e[j+1,i],
                   e[j+1,i+1]*(s+t-1)+(1-t)*e[j,i+1]+(1-s)*e[j+1,i])
a,b=panels[:,0],panels[:,1]
h=np.array([4+(1-t)*height(a)+t*height(b)-height(a*(1-t)+b*t) for t in np.linspace(0,1,41)])
print('length',wall.length,'height',h.min(),h.max(),'average',h.mean(),'samples',h.size)
assert h.min()>3.5 and h.max()<4.48
