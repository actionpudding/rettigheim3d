"""Rebuild V0.103 in spiel/zone. Run from spiel/ with Shapely 2.1, Pillow, numpy."""
import gzip, json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import shapely as g

lab=Path('../kartenlabor06a')
sys.path.insert(0,str(lab.resolve()))
from region import lo,hi,z
out=Path('zone')
board=json.loads(Path('board.js').read_text().split('=',1)[1].strip()[:-1])
# Hand digitization in the supplied 1099 x 1039 image. Registration via
# corners of 06a and road junctions, in metres relative to the 06a origin.
def world(points):
    matrix=np.array([[.378,.206],[.206,-.378]])
    return (np.asarray(points)-[615,427])@np.linalg.inv(matrix)
rim=g.Polygon(world([(398,276),(466,245),(565,206),(685,198),(715,215),(731,252),
 (739,318),(766,350),(799,413),(790,516),(786,654),(772,706),(736,749),
 (690,765),(573,766),(491,796),(391,790),(350,763),(323,701),(320,620),
 (297,568),(300,507),(323,431),(350,352)]))
yellow=[g.Polygon(world(points)) for points in [
 [(372,625),(456,642),(515,655),(553,670),(576,694),(594,735),(510,771),
  (424,784),(339,763),(352,693)],
 [(303,485),(348,443),(373,414),(388,370),(408,377),(392,428),(359,466),
  (333,512),(336,566),(360,619),(342,615),(300,562)]]]
blue=g.LinearRing(world([(431,307),(435,284),(469,252),(491,248),(506,254),
 (534,287),(546,287),(558,278),(563,257),(577,232),(598,216),(617,212),
 (650,210),(669,220),(688,239),(691,253),(691,322),(695,342),(706,359),
 (720,367),(751,374),(754,380),(751,451),(753,461),(777,479),(782,488),
 (782,524),(752,524),(752,542),(756,558),(769,575),(769,585),(756,595),
 (733,604),(732,611),(743,641),(743,668),(730,697),(723,703),(699,709),
 (620,709),(598,705),(583,686),(550,657),(520,647),(485,643),(453,633),
 (425,628),(392,615),(372,610),(342,579),(339,569),(339,526),(349,495),
 (368,482),(406,464),(414,454),(420,434),(426,346)]))
fields={i:g.Point(v) for i,v in board['fields'].items()}
paths={i:g.LineString(v) for i,v in board['paths'].items()}
route=g.union_all(list(paths.values()))
debris=g.union_all([yellow[0].buffer(18).difference(g.Polygon(blue)),yellow[1]])
def affected(poly,items):
    return [k for k,v in items.items() if poly.intersects(v)]
for name,shape in [('red',route.buffer(10).difference(rim)),('yellow',debris),('outside',route.buffer(10).difference(g.Polygon(blue))),('wall',blue)]:
    print(name,affected(shape,fields),affected(shape,paths))
print('yellow clearance',debris.distance(route),'red clearance',rim.boundary.distance(route))
print('crossings',blue.intersection(route))
print('exits',[(k,round(v.distance(blue))) for k,v in fields.items() if k in ['5','106','174','631']])
# Keep only complete cells of 06a. Empty rows carry no vertices.
base=g.union_all(g.box(z[lo],z[:-1],z[hi],z[1:]))
rows=np.zeros((249,2),dtype=int)
for j,(a,b) in enumerate(zip(lo,hi)):
    i=np.arange(a,b)
    keep=i[g.covers(rim,g.box(z[i],z[j],z[i+1],z[j+1]))]
    if len(keep):
        assert np.all(np.diff(keep)==1)
        rows[j]=[keep[0],keep[-1]+1]
valid=rows[:,1]>0
area=g.union_all(g.box(z[rows[valid,0]],z[:-1][valid],z[rows[valid,1]],z[1:][valid]))
g.prepare(area)
print("edge",area.covers(route),area.boundary.distance(route),base.boundary.distance(route),affected(area.boundary.buffer(5),fields))
print('area',area.area,'clearance',area.boundary.distance(route),'wall',blue.length,area.covers(blue))
model=np.fromfile('../kartenlabor03/rettigheim.bin','<f4',offset=250012).reshape(-1,10)
groups=np.loadtxt(lab/'groups.txt',dtype=int)
hulls=[]
slices=[]
g.prepare(base)
for (w,r),(u,s) in zip(groups,groups[1:]):
    vertices=np.vstack([model[w:u],model[r:s]])[:,1:].reshape(-1,3)
    hull=g.convex_hull(g.multipoints(vertices[:,[0,2]]))
    if base.covers(hull):
        hulls.append(hull)
        slices.append((w,r,u,s))
assert len(hulls)==1956
keep=g.covers(area,hulls)&g.disjoint(debris,hulls)
print('retain',keep.sum(),'yellow',g.intersects(debris,hulls).sum())
# Round local bends around retained buildings instead of cutting through them.
town=g.Polygon(blue)
obstacles=g.union_all(g.buffer(np.array(hulls)[keep],2.2,quad_segs=2))
for obstacle in g.get_parts(obstacles):
    if obstacle.intersects(town.exterior):
        town=town.union(obstacle)
town=town.buffer(6).buffer(-6).simplify(.45)
wall=town.exterior
print('actual wall',wall.length,wall.distance(area.boundary),wall.difference(area).length,wall.distance(obstacles),wall.intersection(route),wall.distance(debris))
print('edge buildings',np.where(~keep & g.disjoint(debris,hulls))[0]+1)
print('proximity',affected(wall.buffer(8),fields),affected(wall.buffer(8),paths))
print('detour',wall.hausdorff_distance(blue),'buildings near',g.distance(wall,np.array(hulls)[keep]).min())
print('yellow inside',town.intersection(debris).area,'debris m²',area.intersection(debris).area)
print('fold',sum(1 for h,k in zip(hulls,keep) if k and not h.within(town)))
assert all(h.within(town) for h,k in zip(hulls,keep) if k)
assert area.covers(route.buffer(8)) and debris.disjoint(route)
assert affected(wall.buffer(8),paths)==['16-460'] and not affected(wall.buffer(8),fields)
assert all(keep[i-1] for i in [1599,1682])
assert all(any(k and h.covers(g.Point(x,z)) for h,k in zip(hulls,keep)) for x,y,z in board['anchors'].values())
assert area.covers(wall.buffer(1)) and min(g.distance(wall,np.array(hulls)[keep]))>1
# One opening around the original trail. No virtual barriers in the field graph.
line=wall.difference(route.buffer(6))
parts=g.get_parts(g.line_merge(line))
assert len(parts)==1
panels=[]
for a,b in zip(parts[0].coords,list(parts[0].coords)[1:]):
    n=math.ceil(math.dist(a,b)/4)
    p=np.linspace(a,b,n+1)
    panels.extend([*u,*v] for u,v in zip(p,p[1:]))
print('panels',len(panels),'gap',wall.length-line.length)
# Pack referenced DGM samples and complete LoD2 buildings in original order.
grid=np.zeros((250,250),bool)
for j,(l,r) in enumerate(rows):
    if r:grid[j:j+2,l:r+1]=True
terrain=np.fromfile('../kartenlabor03/rettigheim.bin','<f4',count=62500,offset=12).reshape(250,250)[grid]
mask=np.zeros(len(model),bool)
for k,(w,r,u,s) in zip(keep,slices):
    if k:mask[w:u]=mask[r:s]=True
with (out/'rettigheim.bin').open('wb') as f:
    np.array([keep.sum(),mask[:48301].sum(),mask[48301:].sum(),len(terrain)],'<u4').tofile(f)
    terrain.tofile(f)
    model[mask].tofile(f)
data=np.fromfile('../kartenlabor05/surfaces.bin','u1')
with (out/'surfaces.bin').open('wb') as f:
    for block in (data[:len(model)*12],data[len(model)*12:]):
        block.reshape(len(model),-1)[mask].tofile(f)
items=np.fromfile(lab/'instances.bin','<f4').reshape(-1,7)
radius=np.where(items[:,0]==6,.36,np.hypot(items[:,3],items[:,5]))
points=g.points(items[:,1:3])
safe=area.difference(debris.union(line.buffer(.8)))
valid=g.contains(safe,points)&(g.distance(safe.boundary,points)>radius)
items=items[valid]
items.tofile(out/'instances.bin')
# Clip the four 06a traffic meshes against retained 8 m cells.
raw=gzip.decompress((lab/'roads.bin.gz').read_bytes())
cursor=0
result=[]
paved=[]
for _ in range(4):
    n,m=map(int,np.frombuffer(raw,'<u4',2,cursor))
    cursor+=8
    points=np.frombuffer(raw,'<f4',n*2,cursor).reshape(-1,2)
    cursor+=8*n
    ids=np.frombuffer(raw,'<u4',m,cursor)
    cursor+=4*m
    triangles=points[ids].reshape(-1,3,2)
    polys=g.polygons(triangles)
    inside=g.covers(area,polys)
    cut=g.intersection(polys[g.intersects(area,polys)&~inside],area)
    clipped=g.get_parts(g.constrained_delaunay_triangles(cut))
    extra=g.get_coordinates(clipped).reshape(-1,4,2)[:,:3]
    new=np.vstack([triangles[inside],extra]).astype('<f4')
    unique,idx=np.unique(new.reshape(-1,2),axis=0,return_inverse=True)
    assert g.covers(area,g.points(unique)).all()
    result.extend([np.array([len(unique),idx.size],'<u4').tobytes(),
                   unique.tobytes(),idx.astype('<u4').tobytes()])
    paved.extend(polys[g.intersects(debris,polys)])
(out/'roads.bin.gz').write_bytes(gzip.compress(b''.join(result),mtime=0))
# Scatter deterministic debris only on dry lots, never on a road or path.
rng=np.random.default_rng(103)
lots=debris.intersection(area).difference(line.buffer(2))
lots=lots.difference(g.union_all(paved))
props=[]
for zone,count in zip(yellow,[6,2]):
    local=lots.intersection(zone)
    # Spatially separated masonry shells, aligned with the old footprints where possible.
    candidates=[(h.centroid,h.minimum_rotated_rectangle) for h in hulls if h.area>70 and local.contains(h.centroid)]
    samples=g.points(rng.uniform(local.bounds[:2],local.bounds[2:],(6500,2)))
    samples=samples[g.contains(local,samples)]
    candidates.extend((s,None) for s in samples)
    ruins=[]
    for p,r in candidates:
        if p.distance(local.boundary)<9 or any(p.distance(q)<72 for q in ruins):continue
        if r:
            x,y=np.diff(r.exterior.coords[:2],axis=0)[0]
            angle=math.atan2(y,x)
        else:angle=rng.uniform(0,6.28)
        ruins.append(p)
        props.append([0,p.x,p.y,1,rng.uniform(.65,1.1),1,angle])
        if len(ruins)==count:break
    assert len(ruins)==count
    for p in samples[:count*140]:
        size=rng.uniform(.6,3.8)
        if p.distance(lots.boundary)<size*1.5:continue
        props.append([1,p.x,p.y,size,rng.uniform(.25,.68)*size,size*.85,rng.uniform(0,6.28)])
print('ruins and rubble',len(props),'items',len(items))
# Remove baked garden details, shadows and light pools at ruins, then bake dusty terrain.
coords=(np.arange(2048)+.5)*2000/2048-1000
inside=g.intersects_xy(area,coords[None,:],coords[:,None])
dust=g.intersects_xy(debris,coords[None,:],coords[:,None])&inside
# Bake shadows into the existing 06a lighting channels without an extra
# render pass. Contact marks on the ground remain visible beyond debris LOD.
shadow=Image.new('L',(2048,2048))
draw=ImageDraw.Draw(shadow)
def texel(x,z):
    return (x+1000)*1.024,(z+1000)*1.024
for x,z,u,v in panels:
    draw.polygon([texel(x,z),texel(u,v),texel(u-2.6,v+1.8),texel(x-2.6,z+1.8)],fill=156)
for kind,x,z,w,h,d,a in props:
    if kind:
        u,v=texel(x-.36*h,z+.24*h)
        draw.ellipse((u-w,v-d,u+w,v+d),fill=155)
    else:
        c,s=math.cos(a),math.sin(a)
        draw.polygon([texel(x+i*c-j*s-1.6,z+i*s+j*c+1) for i,j in
                      [(-5,-4),(5,-4),(5,4),(-5,4)]],fill=169)
shade=np.asarray(shadow.filter(ImageFilter.GaussianBlur(.72)))
for name in ['land.jpg','lighting.png']:
    pixels=np.array(Image.open(lab/name))
    pixels[~inside|dust]=0
    if name=='land.jpg':
        patches=Image.fromarray(rng.integers(0,64,(125,125),dtype=np.uint8)).resize((2048,2048),Image.Resampling.BICUBIC)
        tone=np.asarray(patches)[dust,None]+rng.normal(0,11,(dust.sum(),1))
        pixels[dust]=np.clip(tone+[98,82,66],0,255)
    else:
        pixels[:,:,0]=np.maximum(pixels[:,:,0],shade*inside)
    Image.fromarray(pixels).save(out/name,quality=97,subsampling=0,optimize=True)
roads=0
for e in json.load(gzip.open('../kartenlabor/rettigheim-osm.json.gz'))['elements']:
    if e['type']!='way' or not e.get('tags',{}).get('highway'):
        continue
    pts=[]
    for p in e['geometry']:
        a,b=p['lat']-49.24081,p['lon']-8.69758
        pts.append((-12.913+444.5*a+72789.1*b,-29.948+111169.7*a-289*b))
    if area.intersection(g.LineString(pts)).length>0:
        roads+=1
info=dict(center=[-44,-259],buildings=int(keep.sum()),roads=roads,area=area.area,rows=rows.tolist(),
          panels=np.round(panels,4).tolist(),props=np.round(props,4).tolist())
(out/'region.js').write_text('const REGION='+json.dumps(info,separators=(',',':'))+';\n')
print(roads,'ways',len(terrain),'samples')

# Review diagram in the screenshot's orientation. It is not a game asset.
def project(coords):
    return np.array(coords)@np.array([[.378,.206],[.206,-.378]])+[615,427]
def path(shape):
    coords=shape.exterior.coords if shape.geom_type=='Polygon' else shape.coords
    return 'M'+' '.join(f'{x:.1f},{y:.1f}' for x,y in project(coords))
def layer(parts,fill,stroke='none',width=1):
    return f'<path fill="{fill}" stroke="{stroke}" stroke-width="{width}" d="{"".join(map(path,parts))}"/>'
svg=['''<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="780" viewBox="0 0 1000 780">
<title>Rettigheim 3D · V0.103 · Kontrolle des Kartenausschnitts</title>
<rect width="1000" height="780" fill="#192523"/>
<g font-family="system-ui,sans-serif" fill="#f3edda">
<text x="36" y="46" font-weight="bold" font-size="24">RETTIGHEIM 3D · V0.103</text>
<text x="36" y="72" font-size="16">Kartenausschnitt in der Orientierung der Vorlage</text>
<clipPath id="frame"><rect x="0" y="93" width="1000" height="618"/></clipPath><g clip-path="url(#frame)"><g transform="translate(-65 -105)">''',
layer([base],'#4c302d'),layer([area],'#93a383'),layer(g.get_parts(area.intersection(debris)),'#cca34f'),
layer([h for h,k in zip(hulls,keep) if k],'#48554c'),
layer(paths.values(),'none','#f8f6dd',1.8),layer([parts[0]],'none','#006fee',4)]
for p in fields.values():
    x,y=project(p.coords)[0]
    svg.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2" fill="#203634"/>')
for k,x,y,title in [('5',463,551,'005 · Auto'),('106',320,400,'106 · Hubschrauber'),
                    ('174',840,341,'174 · Wald'),('631',856,544,'631 · Kapelle'),
                    ('16',850,422,'016'),('15',881,382,'015')]:
    a,b=project(fields[k].coords)[0]
    svg.append(f'<path d="M{a:.1f} {b:.1f}L{x} {y}" stroke="#162420"/><circle cx="{a:.1f}" cy="{b:.1f}" r="4" fill="#ffe59e" stroke="#13211d"/><text x="{x}" y="{y}" text-anchor="middle" stroke="#162420" stroke-width="5" paint-order="stroke" font-size="15" font-weight="bold">{title}</text>')
x,y=project(wall.intersection(route).coords)[0]
svg.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="9" stroke="#fffcdd" fill="none" stroke-width="2"/><path d="M{x+7} {y+7} L825 458" stroke="#fffcdd"/><text x="828" y="464" font-size="16">Durchlass</text></g></g>')
for i,(color,name) in enumerate([('#4c302d','Entfernt aus 06a'),('#93a383','Gelände'),('#cca34f','Trümmerzonen'),('#006fee','Stahlmauer'),('#f8f6dd','Spielwege')]):
    svg.append(f'<rect x="{38+i*190}" y="735" width="17" height="17" fill="{color}" stroke="#ddd9"/><text x="{64+i*190}" y="749" font-size="16">{name}</text>')
Path('zuschnitt.svg').write_text('\n'.join(svg+['</g></svg>\n']))
