"""Generate optional decorative parts. No edits to LoD2 or appearance files."""
import json, math, gzip, struct
from collections import Counter
from pathlib import Path
import numpy as np
import shapely as g
from distance import height
audit=Counter()
checked=set()
def ground(pt):return height(*pt)-140.35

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
corridor=g.MultiLineString(list(json.load(open('geo/paths.json')).values())).buffer(1.7)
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
    checked.add(key)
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
    # Fit the same floor grid on every side of a building.
    eave=float(np.percentile(ys[ys>base+1.5],25)-base) if max(ys)>base+1.5 else 3.
    pitch=min(3.35,max(2.78,eave/max(1,round(eave/3.03))))
    hasDoor=False
    for i in range(a,u):
        tri=xyz(i,i+1)
        bottom=np.flatnonzero(abs(tri[:,1]-base)<.035)
        if len(bottom)!=2:continue
        tile=styles[i-a]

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
        if max(edge)-base<2.3:continue
        if g.intersects(corridor,g.LineString([p,p+axis*width])):continue
        def free(s,d):
            test=g.Point(p+axis*s+out*d)
            return not any(k!=key for k in index.query(test,predicate='intersects')) and not g.intersects(corridor,test)
        if not free(width/2,.27):continue
        def add(kind,s,y,w,h,d,tint,near=False,offset=None):
            x,z=p+axis*s+out*(offset if offset is not None else d/2-.015)
            box(kind,x,y,z,yaw,w,h,d,tint,near)
        if np.ptp(edge)<.28 and tile not in (2,5,6):
            add('eaves',width/2,high-.065,width+.12,.14,.31,0)
            add('gutter',width/2,high-.14,width+.12,.11,.13,1,offset=.32)
            if width>4.5 and free(.2,.2):
                add('pipe',.2,(high+base)/2-.08,.103,high-base-.16,.105,1)
                for dy in [1.1,high-base-.62]:
                    add('band',.2,base+dy,.14,.055,.14,0,True)
        # Project *whole* coplanar triangles into the local (s, height) plane.
        # Triangle containment alone would split a bay on a triangulation seam.
        faces=np.column_stack([along,ys]).reshape(-1,3,2)[coplanar.reshape(-1,3).all(axis=1)]
        wall=g.union_all(g.polygons(faces))
        if wall.is_empty:continue
        g.prepare(wall)
        openings=[]
        audit['walls']+=1
        def fit(s,y,w,h,style,kind='window'):
            # Include frame, shutters, sill and rounding margin in the envelope.
            x0,x1=s-w/2-.09,s+w/2+.09
            rect=g.box(x0,y-.06,x1,y+h+.13)
            if x0<.17 or x1>width-.17 or not g.covers(wall,rect) or any(rect.intersects(o) for o in openings):
                audit['rejected outline']+=1
                return False
            pad=g.Polygon([p+axis*t+out*d for t,d in [(x0,.01),(x1,.01),(x1,.2),(x0,.2)]])
            if (any(k!=key for k in index.query(pad,predicate='intersects')) or pad.intersects(corridor)
                or not all(ground(p+axis*x+out*.07)<y-.03 for x in np.linspace(x0,x1,7))):
                audit['rejected ground/neighbor']+=1
                return False
            assert g.covers(wall,rect)
            # Recheck the quantized record that will actually reach the renderer.
            packed=np.round((p+axis*s+out*.032)*32)/32
            centre=float((packed-p)@axis)
            half=round(w*200)/400
            middle=round((y+h/2)*100)/100
            rise=round(h*200)/400
            assert g.covers(wall,g.box(centre-half-.045,middle-rise-.04,centre+half+.045,middle+rise+.04))
            openings.append(rect)
            add(kind,s,y+h/2,w,h,.074,style,offset=.032)
            if kind in ('window','gable','arch'):
                sill=min(1.48,w+.08)
                add('sill',s,y-.035,sill,.077,.19,2,True)
            if kind=='door' and free(s,1.05):
                # Integrate the entrance with the ground, including on slopes.
                for depth,top in [(.72,y-.105),(.4,y+.005)]:
                    foot=min(ground(p+axis*t+out*depth) for t in (s-.68,s,s+.68))-.08
                    if top>foot:add('step',s,(foot+top)/2,1.36,top-foot,depth,3,True)
                if width>2.8 and g.covers(wall,g.box(s-.91,y+h,s+.91,y+h+.36)):
                    add('canopy',s,y+h+.22,1.78,.11,.92,1)
                    for dx in [-.48,.48]:add('bracket',s+dx,y+h+.1,.07,.17,.45,0,True)
            return True

        # A separate, nonrepeating atlas region for each accepted opening.
        if tile==6:
            for t,sz,style,kind in [(.78,1.96,12,'clock'),(.62,2.1,13,'belfry'),(.36,.98,14,'slit'),(.16,.98,14,'slit')]:
                fit(width/2,base+t*(high-base),min(width-.62,sz),sz,style,kind)
            continue
        if tile==5:
            n=max(1,int(width/3.2))
            for j in range(n):
                x=(j+.5)*width/n
                fit(x,base+1.75,1.65,min(5.,high-base-2.1),11,'arch') if high>base+3.8 else None
            if not openings:fit(width/2,base+.14,1.55,2.35,7,'door')
            continue
        if tile in (2,3) and np.ptp(tex[:,0])>50:
            n=max(1,int(width/3.4)) if tile==2 else 1
            for j in range(n):
                x=(j+.5)*width/n
                y=max(base+.09,ground(p+axis*x)+.12)
                h=min(2.32 if tile==2 else 3.65,high-y-.27)
                if h>1.86:fit(x,y,min(width/n-.65,2.86 if tile==2 else 3.48),h,8 if tile==2 else 9,'gate')
        elif tile not in (2,3) and np.ptp(tex[:,0])>35:
            # The previous atlas reserves column 3 on the likely entrance side.
            start=(min(tex[:,0])-512*tile-9)/61.75
            entrance=tile==4 or start<=3.5<=start+np.ptp(tex[:,0])/61.75
            n=max(1,int((width-.25)/2.86))
            bay=width/n
            for j in range(n):
                x=bay*(j+.5)
                for k in range(min(9,int((high-base+.45)/pitch))):
                    y=base+k*pitch
                    if entrance and not hasDoor and k==0 and j==(n-1)//2 and width>=2.6:
                        sill=max(y+.15,ground(p+axis*x)+.16)
                        if sill<base+.6 and fit(x,sill,1.19,2.12,7,'door'):
                            hasDoor=True
                            continue
                    shutters=tile==1 and bay>2.56
                    w=2.02 if shutters else 1.37
                    style=6 if shutters else 10 if tile==4 else 5+(key+j+k)%2*10
                    if fit(x,y+.88,w,1.38,style) and k==1 and j==n//2 and key%4==0 and bay>=2.8 and free(x,1.3):
                        bw=min(3.1,bay*.95)
                        add('balcony',x,y+.09,bw,.17,1.15,3)
                        for dx in [-bw*.48,bw*.48]:add('rail',x+dx,y+.65,.06,1.,1.1,0)
                        for dy in [1.12,.25]:add('rail',x,y+dy,bw,.09,.08,1,offset=1.09)
                        for dx in np.linspace(-bw*.45,bw*.45,12):
                            add('baluster',x+dx,y+.66,.038,.84,.05,1,True,1.09)
        if max(edge)-high>1.5 and tile!=2 and (residential or tile in (3,4)):
            ridge=along[coplanar & (ys>=max(edge)-.01)&(along>=0)&(along<=width)]
            if len(ridge):
                x=float(np.mean(ridge))
                y=high+.34
                if openings:y=max(y,max(o.bounds[3] for o in openings)+.38)
                for w,h in [(1.18,1.19),(.86,.95)]:
                    if fit(x,y,w,h,5,'gable'):break
assert len(checked)==1606 and counts['gable']>0
print(len(checked),audit)
print(counts,len(parts)//16)
Path('assets/details.gz').write_bytes(gzip.compress(parts,compresslevel=7,mtime=0))
