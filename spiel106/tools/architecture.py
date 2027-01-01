"""Generate optional decorative parts. No edits to LoD2 or appearance files."""
import json, math, gzip, struct
from collections import Counter
from pathlib import Path
import numpy as np
import shapely as g

zone=Path('../spiel/zone')
count,nw,nr,h=map(int,np.fromfile(zone/'rettigheim.bin','<u4',4))
mesh=np.fromfile(zone/'rettigheim.bin','<f4',offset=16+4*h).reshape(-1,10)
uv=np.fromfile(zone/'surfaces.bin','<u2',len(mesh)*6).reshape(-1,3,2)*[2048.,1024.]/65535
full=np.fromfile('../kartenlabor03/rettigheim.bin','<f4',offset=250012).reshape(-1,10)
bounds=np.loadtxt('../kartenlabor06a/groups.txt',dtype=int)
# Match complete buildings to the retained triangles, in original file order.
groups=[]
a,b=0,nw
for (i,j),(u,v) in zip(bounds,bounds[1:]):
    if np.array_equal(full[i:u],mesh[a:a+u-i]) and np.array_equal(full[j:v],mesh[b:b+v-j]):
        groups.append((a,a+u-i,b,b+v-j))
        a+=u-i
        b+=v-j
assert (a,b,len(groups))==(nw,nw+nr,count)
def xyz(lo,hi):
    return mesh[lo:hi,1:].reshape(-1,3).astype(float)
footprints=[g.MultiPoint(xyz(a,u)[:,[0,2]]).convex_hull for a,u,b,v in groups]
index=g.STRtree(footprints)
corridor=g.MultiLineString(list(json.load(open('../spiel105/geo/paths.json')).values())).buffer(1.7)
g.prepare(corridor)
parts=bytearray()
counts=Counter()

def box(kind,x,y,z,yaw,w,h,d,palette,near=False):
    if min(w,h,d)<.018:return
    # Fixed 16-byte records, centre, yaw, dimensions, tint and detail band.
    parts.extend(struct.pack('<hhhhHHHBB',round(x*32),round(y*100),round(z*32),round(yaw*10000),
        round(w*200),round(h*200),round(d*200),palette,near))
    counts[kind]+=1

for key,(a,u,b,v) in enumerate(groups):
    walls=xyz(a,u)
    roofs=xyz(b,v)
    if not len(walls) or not len(roofs):continue
    ys=walls[:,1]
    base=mesh[a,0]
    styles=(uv[a:u,0,0]//512+4*(uv[a:u,0,1]//512)).astype(int)
    residential=np.any((styles<2)&(np.ptp(uv[a:u,:,0],axis=1)>35))
    if residential and key%3!=1 and footprints[key].area>50 and np.ptp(roofs[:,1])>1.3:
        # A flue rises from a large sloped roof triangle. Sink its base
        # through the face so it remains connected on both sides.
        triangles=roofs.reshape(-1,3,3)
        normal=np.cross(triangles[:,1]-triangles[:,0],triangles[:,2]-triangles[:,0])
        main=np.argmax(abs(normal[:,1]))
        tri=triangles[main]
        x,y,z=tri.mean(axis=0)
        if abs(normal[main,1])>12:
            axis=tri[1]-tri[0]
            yaw=math.atan2(axis[2],axis[0])
            top=max(y+1.25,tri[:,1].max()+.35)
            box('chimney',x,(top+y-.68)/2,z,yaw,.49,top-y+.68,.55,4)
            box('cap',x,top,z,yaw,.62,.12,.66,1)
    for i in range(a,u):
        tri=xyz(i,i+1)
        bottom=np.flatnonzero(abs(tri[:,1]-base)<.035)
        if len(bottom)!=2:continue
        tile=styles[i-a]
        if tile in (5,6):continue
        tex=uv[i]
        l,r=sorted(bottom,key=lambda j:tex[j,0])
        p=tri[l,[0,2]]
        axis=tri[r,[0,2]]-p
        width=np.linalg.norm(axis)
        if width<2.3:continue
        axis/=width
        yaw=math.atan2(axis[1],axis[0])
        out=-np.cross(tri[1]-tri[0],tri[2]-tri[0])[[0,2]]
        out/=max(.001,np.linalg.norm(out))
        along=(walls[:,[0,2]]-p)@axis
        coplanar=abs((walls[:,[0,2]]-p)@out)<.025
        edge=ys[coplanar & (along>=-.01) & (along<=width+.01) & (ys>base+1.8)]
        if not len(edge):continue
        high=edge.min()
        if high-base<2.3:continue
        centre=p+axis*width/2
        if g.intersects(corridor,g.LineString([p,p+axis*width])):continue
        def free(s,d):
            test=g.Point(p+axis*s+out*d)
            return not any(k!=key for k in index.query(test,predicate='intersects')) and not g.intersects(corridor,test)
        if not free(width/2,.27):continue
        def add(kind,s,y,w,h,d,tint,near=False,offset=None):
            x,z=p+axis*s+out*(offset if offset is not None else d/2-.015)
            box(kind,x,y,z,yaw,w,h,d,tint,near)
        if np.ptp(edge)<.28 and tile!=2:
            add('eaves',width/2,high-.065,width+.12,.14,.31,0)
            add('gutter',width/2,high-.14,width+.12,.11,.13,1,offset=.32)
            if width>4.5 and free(.2,.2):
                add('pipe',.2,(high+base)/2-.08,.103,high-base-.16,.105,1)
                for dy in [1.1,high-base-.62]:
                    add('band',.2,base+dy,.14,.055,.14,0,True)
        span=tex[r,0]-tex[l,0]
        if tile==2 and span>65:
            for t in (0,width):add('gate post',t,base+(high-base)*.5,.115,high-base,.18,2,True)
            add('gate lintel',width/2,high-.21,width,.16,.24,1)
        if tile not in (0,1) or span<40:continue
        # Same atlas bay coordinates as the K05 wall UVs. Plain wall
        # strips and non-residential tiles never receive domestic windows.
        top=np.argmax(tri[:,1])
        metres=(tri[top,1]-base)/max(1.,503-tex[top,1])
        if not .015<metres<.065:continue
        for col in range(8):
            x=(9+(col+.5)*494/8+tile*512-tex[l,0])*width/span
            if not .55<x<width-.55:continue
            bay=width*494/(span*8)
            for row in range(5):
                floor=base+98.8*row*metres
                lintel=floor+71*metres
                if lintel>high-.05:continue
                if row==0 and col==3:
                    if bay>=2.4 and free(x,.95):
                        w=min(1.75,bay*.7)
                        add('step',x,base+.05,w,.16,.67,3,True)
                        add('step',x,base+.16,w,.11,.39,2,True)
                        if base+84*metres<high-.06:
                            add('canopy',x,base+84*metres,w+.17,.115,.9,1)
                            for dx in [-.45,.45]:add('bracket',x+dx,base+84*metres-.12,.06,.17,.45,0,True)
                    continue
                add('sill',x,floor+25*metres,min(1.72,bay*.5),.09,.18,2,True)
                if row==1 and col==3 and key%4==0 and bay>=2.8 and free(x,1.3):
                    w=min(3.1,bay*.95)
                    add('balcony',x,floor+.09,w,.17,1.15,3)
                    for dx in [-w*.48,w*.48]:
                        add('rail',x+dx,floor+.65,.06,1.,1.1,0)
                    add('rail',x,floor+1.12,w,.085,.075,1,offset=1.09)
                    add('rail',x,floor+.25,w,.10,.08,1,offset=1.09)
                    for dx in np.linspace(-w*.45,w*.45,12):
                        add('baluster',x+dx,floor+.66,.038,.84,.05,1,True,1.09)
print(counts,len(parts)//16)
Path('assets/details.gz').write_bytes(gzip.compress(parts,compresslevel=7,mtime=0))
