"""Bake the streets, gardens, light masks and collision-tested instances for 06."""
import gzip
import json
import random
from collections import Counter
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import shapely as geo
from shapely import LineString, Point, Polygon

rnd=random.Random(606)
size=2048
def pixel(x,z):
    return ((x+1000)*size/2000,(z+1000)*size/2000)

def project(g):
    a,b=g['lat']-49.24081,g['lon']-8.69758
    return (-12.913+444.5*a+72789.1*b,-29.948+111169.7*a-289*b)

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

def parts(g):
    if g.geom_type=='Polygon':
        if not g.is_empty:
            yield g
    elif hasattr(g,'geoms'):
        for p in g.geoms:
            yield from parts(p)

def paint(image,shape,color):
    draw=ImageDraw.Draw(image)
    for p in parts(shape):
        draw.polygon([pixel(x,z) for x,z in p.exterior.coords],color)

def join(shapes):
    return geo.union_all(shapes,grid_size=.0001)

# Centerline subdivision, limits and road widths follow 05.
def runs(coords):
    points=[coords[0]]
    for a,b in zip(coords,coords[1:]):
        n=max(1,int(np.ceil(np.hypot(*(b-a))/6)))
        points.extend(a+(b-a)*j/n for j in range(1,n+1))
    current=[]
    for a,b in zip(points,points[1:]):
        if max(abs(a).max(),abs(b).max())>990 or np.hypot(*(b-a))<.02:
            if current:
                yield LineString(current)
                current=[]
            continue
        if not current:
            current.append(a)
        current.append(b)
    if current:
        yield LineString(current)

base=Image.new('RGB',(size,size),'#93a570')
shadow=Image.new('L',base.size)
light=Image.new('L',base.size)
zones=[]
streets=[]
mapped=[]
hedges=[]
road_count=0
data=json.load(gzip.open('../kartenlabor/rettigheim-osm.json.gz'))['elements']
for e in data:
    t=e.get('tags',{})
    if e['type']=='node' and t.get('natural')=='tree':
        mapped.append(project(e))
    if e['type']!='way' or len(e.get('geometry',[]))<2:
        continue
    pts=np.array(list(map(project,e['geometry'])))
    if 'highway' in t:
        road_count+=1
        for line in runs(pts):
            streets.append((line,t,width(t)/2))
    elif t.get('barrier')=='hedge':
        hedges.append(LineString(pts))
    elif t.get('natural')=='tree_row':
        row=LineString(pts)
        mapped.extend(row.interpolate(i).coords[0] for i in np.arange(0,row.length,7))
    elif len(pts)>3 and np.linalg.norm(pts[0]-pts[-1])<.1:
        key=t.get('landuse',t.get('natural',t.get('leisure')))
        if key:
            for poly in parts(geo.make_valid(Polygon(pts))):
                zones.append((key,poly))
assert road_count==306
colors=dict(residential=['#96a678'],forest=['#536d47'],wood=['#4f6943'],
            grass=['#8caa68'],meadow=['#94ae65','#a4b873','#a0af69'],
            farmland=['#bdad70','#ac9b62','#c6b577','#9fa55a'],vineyard=['#849653'],
            orchard=['#869d5d'],scrub=['#768c54'],allotments=['#79944f'],
            industrial=['#aaa599'],farmyard=['#b8aa91'],commercial=['#afa99c'],
            water=['#64858b'],cemetery=['#7b925f'],sports_centre=['#679363'])
bounds=geo.box(-990,-990,990,990)
zones.sort(key=lambda pair:-pair[1].area)
for k,p in zones:
    if k not in colors:
        continue
    paint(base,p,rnd.choice(colors[k]))
    if k in ('farmland','vineyard'):
        # Parallel crop rows clipped to the mapped field.
        left,bottom,right,top=p.intersection(bounds).bounds
        if not np.isfinite(left):
            continue
        for z in np.arange(bottom-(right-left)*.3,top,5 if k=='vineyard' else 9):
            seg=LineString([(left,z),(right,z+(right-left)*.3)]).intersection(p)
            for part in geo.get_parts(seg):
                if part.geom_type=='LineString' and not part.is_empty:
                    ImageDraw.Draw(base).line([pixel(*a) for a in part.coords],
                                              '#637b40' if k=='vineyard' else '#aa9e60',1)

faces=np.fromfile('../kartenlabor03/rettigheim.bin','<f4',offset=250012).reshape(-1,10)
vertices=faces[:,1:].reshape(-1,3,3).astype(float)
plan=vertices[:,:,[0,2]]
projected=plan+(vertices[:,:,1]-faces[:,0,None])[:,:,None]*[-.65,.45]
draw=ImageDraw.Draw(shadow)
for tri in projected:
    draw.polygon([pixel(*a) for a in tri],211)
# Include walls and overhanging roofs in the exclusion test.
footprints=geo.polygons(plan)
blocks=geo.STRtree(geo.convex_hull(footprints))
buildings=list(parts(join(footprints[geo.area(footprints)>.001])))
print('building clusters',len(buildings),'road runs',len(streets),flush=True)

paths={'footway','path','track','cycleway','steps'}
urban={'residential','living_street','secondary','tertiary','unclassified'}
asphalt=[]
trails=[]
walks=[]
curbs=[]
fronts=[]
for line,t,r in streets:
    surface=line.buffer(r,quad_segs=5)
    (trails if t['highway'] in paths else asphalt).append(surface)
    if t['highway'] not in urban:
        continue
    fronts.append(line)
    side=t.get('sidewalk','both')
    if side=='both' and not any('sidewalk:'+k in t for k in ('left','right')):
        walks.append(line.buffer(r+1.5,quad_segs=5))
        curbs.append(line.buffer(r+.23,quad_segs=5))
        continue
    for sign,label in [(1,'left'),(-1,'right')]:
        if side not in ('both',label) and t.get('sidewalk:'+label)!='yes':
            continue
        if t.get('sidewalk:'+label) in ('no','separate'):
            continue
        walks.append(line.buffer(sign*(r+1.5),single_sided=True,quad_segs=4))
        curbs.append(line.buffer(sign*(r+.23),single_sided=True,quad_segs=4))
road=join(asphalt)
path=join(trails).difference(road)
lane=join([road,path])
curb=join(curbs).difference(lane)
walk=join(walks).difference(join([lane,curb]))
street_area=join([lane,curb,walk])
geo.prepare(lane)
# Keep the original centerline, including the original map-edge clipping.
for line,t,r in streets:
    assert lane.covers(line)
print('centerlines covered',flush=True)
traffic=geo.STRtree(asphalt+trails+walks+curbs)


def bake_roads():
    # Clip each material to the SAME triangular grid as the DGM scene.
    # This avoids road/ground intersections on slopes and overlapping joins.
    x,z=np.meshgrid(np.arange(-996,996,8),np.arange(-996,996,8))
    cell=np.stack([x.ravel(),z.ravel()],axis=1)[:,None,:]
    cells=geo.polygons(np.vstack([cell+[[0,0],[8,0],[0,8]],
                                   cell+[[8,8],[0,8],[8,0]]]))
    tree=geo.STRtree(cells)
    result=[]
    for index,g in enumerate((road,path,curb,walk)):
        # Break long connected road networks into local pieces before clipping.
        chunks=[]
        for i in range(-996,996,128):
            for j in range(-996,996,128):
                clip=geo.clip_by_rect(g,i,j,i+128,j+128)
                if clip.is_empty:
                    continue
                clip=geo.make_valid(clip)
                hits=tree.query(clip,predicate='intersects')
                shapes=geo.intersection(cells[hits],clip,grid_size=.00001)
                polygons=geo.get_parts(shapes)
                polygons=polygons[geo.get_type_id(polygons)==3]
                if not len(polygons):
                    continue
                tris=geo.get_parts(geo.constrained_delaunay_triangles(polygons))
                coords=geo.get_coordinates(tris).reshape(-1,4,2)[:,:3]
                chunks.append(coords)
        points=np.vstack(chunks).reshape(-1,2).astype('<f4')
        unique,ids=np.unique(points,axis=0,return_inverse=True)
        print(index,len(unique),len(points)//3,flush=True)
        result.extend([np.array([len(unique),len(points)],'<u4').tobytes(),
                       unique.tobytes(),ids.astype('<u4').tobytes()])
    Path('roads.bin.gz').write_bytes(gzip.compress(b''.join(result),mtime=0))

bake_roads()

# Rows encode kind, east, north, half-width, height, half-depth and yaw.
items=[]
occupied={}
counts=Counter()
def clear(shape,padding):
    return not any(len(index.query(shape,predicate='dwithin',distance=padding))
                   for index in (blocks,traffic))

def reserve(x,z,r):
    i,j=int(x//8),int(z//8)
    for a in range(i-1,i+2):
        for b in range(j-1,j+2):
            for u,v,w in occupied.get((a,b),()):
                if (u-x)**2+(v-z)**2<(w+r)**2:
                    return False
    occupied.setdefault((i,j),[]).append((x,z,r))
    return True

def shade(x,z,r,h):
    u,v=pixel(x-.45*h,z+.31*h)
    draw.ellipse((u-r,v-r,u+r,v+r),fill=135)

def plant(x,z,h,kind):
    r=h*[.31,.24,.185,.64][kind]
    if max(abs(x),abs(z))>990 or not clear(Point(x,z),r+.35) or not reserve(x,z,r*.82):
        return False
    items.append((kind,x,z,r,h,r,rnd.uniform(0,6.28)))
    return True

def border(a,b,kind):
    line=LineString([a,b])
    length=line.length
    if length<1.6 or not clear(line,.55):
        return
    x,z=line.centroid.coords[0]
    yaw=np.arctan2(b[1]-a[1],b[0]-a[0])
    items.append((kind,x,z,length/2,rnd.uniform(1,1.35),.38 if kind==4 else .06,yaw))

for x,z in mapped:
    counts['mapped trees']+=plant(x,z,rnd.uniform(4.6,8),rnd.randrange(2))
for line in hedges:
    for s in np.arange(0,line.length,4):
        border(line.interpolate(s).coords[0],line.interpolate(s+4).coords[0],4)

# One-sided lamps beside streets. Stop at intersections and buildings.
lamps=ImageDraw.Draw(light)
for line,t,r in streets:
    if t['highway'] not in urban or t.get('lit')=='no':
        continue
    for s in np.arange(12,line.length-2,39):
        center=np.array(line.interpolate(s).coords[0])
        vx,vz=np.array(line.interpolate(s+1).coords[0])-center
        for sign in [1,-1]:
            x,z=center+sign*np.array([-vz,vx])*(r+2.05)
            if not clear(Point(x,z),.38) or not reserve(x,z,2.1):
                continue
            items.append((6,x,z,1,1,1,0))
            break

# Plausible forecourts between a LoD2 cluster and the nearest street.
front_tree=geo.STRtree(fronts)
drives=[]
building_index=geo.STRtree(buildings)
for building in buildings:
    if not 24<building.area<850:
        continue
    center=building.centroid
    if not bounds.contains(center):
        continue
    street=fronts[front_tree.nearest(center)]
    end=street.interpolate(street.project(center))
    length=end.distance(center)
    if not 5<length<31:
        continue
    vec=(np.array(end.coords[0])-center.coords[0])/length
    side=np.array([-vec[1],vec[0]])
    def local(s,t):
        return np.array(center.coords[0])+vec*s+side*t
    w=min(11,max(5,building.area**.5*.68))
    start=-w-3
    garden=Polygon([local(s,t) for s,t in [(start,-w),(start,w),(length,w),(length,-w)]])
    paint(base,garden,rnd.choice(['#89975d','#83a05f','#96ad66','#abb77b','#7e995e']))
    # Small vegetable beds on deep rear lawns, drawn into the ground map.
    if w>=6:
        for i in range(3):
            strip=Polygon([local(s,t) for s,t in [(start+.7,-3+i*2),(start+1.9,-3+i*2),
                                                  (start+1.9,-1.7+i*2),(start+.7,-1.7+i*2)]])
            paint(base,strip,'#798747' if i!=1 else '#988459')
    counts['gardens']+=1
    kind=rnd.choice([4,4,5])
    for s in np.arange(start,length-6,3.8):
        if rnd.random()<.78:
            border(local(s,w),local(s+3.75,w),kind)
    for t in [-w*.58,w*.58]:
        a=local(start+1,t)
        plant(*a,rnd.uniform(3.5,6.6),rnd.randrange(3))
    for j in range(3):
        plant(*local(rnd.uniform(1,length-4),rnd.uniform(.52,.9)*w),rnd.uniform(1,2.1),3)
    # Choose the last roof edge facing the street, skip obstructed access.
    axis=LineString([center,end])
    cut=axis.intersection(building)
    if cut.is_empty:
        continue
    edge=max(axis.project(Point(p)) for p in geo.get_coordinates(cut))
    if length-edge<2.8:
        continue
    drive=LineString([local(edge-.8,0),end]).buffer(rnd.uniform(1.35,1.9),cap_style='flat')
    if any(p!=building and p.intersects(drive) for p in
           [buildings[i] for i in building_index.query(drive)]):
        continue
    court=Polygon([local(s,t) for s,t in [(edge-2,-w*.58),(edge+2,-w*.58),
                                            (edge+2,w*.58),(edge-2,w*.58)]])
    drives.append((drive,court))

for drive,court in drives:
    surface=rnd.choice(['#bbaf9c','#b2aea0','#b9aba3','#9a9791'])
    paint(base,drive,surface)
    paint(base,court,surface)
# Back the curb faces with dark paving rather than exposed grass.
for line,t,r in streets:
    ImageDraw.Draw(base).line([pixel(*a) for a in line.coords],
        fill='#968874' if t['highway'] in paths else '#706f66',width=round(2*r+1))
counts['drives']=len(drives)
drive_index=geo.STRtree([p for pair in drives for p in pair])
for k,p in zones:
    if k not in ('wood','forest','orchard','scrub','meadow','allotments'):
        continue
    p=p.intersection(bounds)
    if p.is_empty:
        continue
    spacing={'wood':10,'forest':10,'orchard':10,'scrub':6,'meadow':47,'allotments':10}[k]
    left,bottom,right,top=p.bounds
    geo.prepare(p)
    for x in np.arange(left,right,spacing):
        for z in np.arange(bottom,top,spacing):
            j=1 if k=='orchard' else spacing*.43
            a=x+rnd.uniform(-j,j)
            b=z+rnd.uniform(-j,j)
            if geo.contains_xy(p,a,b):
                kind=3 if k=='scrub' else rnd.randrange(3) if k in ('wood','forest') else 0
                height=rnd.uniform(*((1.3,2.8) if kind==3 else
                                     (6,13) if k in ('wood','forest') else (3.4,6)))
                plant(a,b,height,kind)
# A final disk test after serialization includes the full crown and all accesses.
rows=[]
kept=0
for row in np.array(items,dtype='<f4'):
    kind,x,z,r,h,depth,yaw=map(float,row)
    center=Point(x,z)
    if kind<4:
        if len(drive_index.query(center,predicate='dwithin',distance=r+.1)):
            continue
        assert clear(center,r+.1)
        kept+=1
    if kind in (4,5):
        dx,dz=r*np.cos(yaw),r*np.sin(yaw)
        segment=LineString([(x-dx,z-dz),(x+dx,z+dz)])
        if len(drive_index.query(segment,predicate='dwithin',distance=depth)):
            continue
    if kind==6 and len(drive_index.query(center,predicate='dwithin',distance=.3)):
        continue
    if kind<4:
        shade(x,z,r,h)
    elif kind==6:
        u,v=pixel(x,z)
        lamps.ellipse((u-5,v-5,u+5,v+5),255)
    else:
        dx,dz=r*np.cos(yaw),r*np.sin(yaw)
        draw.line([pixel(x-dx-.45,z-dz+.3),pixel(x+dx-.45,z+dz+.3)],fill=112,width=2)
    counts[int(kind)]+=1
    rows.append(row)
print(counts, "verified plants:",kept)
np.asarray(rows,dtype='<f4').tofile('instances.bin')
base.save('land.jpg',quality=92,subsampling=0)
# Channel R = projected shadow, G = pool of light, B = local contact shade.
contact=Image.new('L',base.size)
for p in buildings:
    paint(contact,p,255)
mask=Image.merge('RGB',(shadow.filter(ImageFilter.GaussianBlur(.7)),
                        light.filter(ImageFilter.GaussianBlur(3)),
                        contact.filter(ImageFilter.GaussianBlur(1.7))))
mask.save('lighting.png',optimize=True)
rng=np.random.default_rng(606)
Image.fromarray(np.clip(rng.normal(128,28,(256,256)),0,255).astype('u1')).save('grain.png')
