"""Draw the shared procedural material atlas, no source photos required."""
from PIL import Image,ImageDraw
import numpy as np
from math import sin,cos,pi

normals=Image.new('RGB',(2048,1024))
atlas=Image.new('RGB',(2048,1024))
rng=np.random.default_rng(501)
stone='#b79a79'
dark='#393839'
glass='#526876'
trim='#f6f1e4'
for tile in range(8):
    im=Image.new('RGB',(512,512),'#f4f2ee')
    d=ImageDraw.Draw(im)
    rect=d.rectangle
    line=d.line
    def arch(x,y,w,h,color):
        rise=w if tile==5 else w/5
        d.ellipse((x-w,y,x+w,y+2*rise),fill=color)
        rect((x-w,y+rise,x+w,y+h),color)
    def window(x,y,w,h):
        rect((x-w-3,y-3,x+w+3,y+h+4),'#aa9f90')
        rect((x-w-1,y-1,x+w+1,y+h+1),trim)
        rect((x-w,y,x+w,y+h),glass)
        rect((x-w,y,x+w,y+4),dark)
        rect((x-w+2,y+5,x-2,y+h-2),'#81919a')
        line((x,y,x,y+h),trim,2)
        line((x-w,y+h*.35,x+w,y+h*.35),trim,2)
        # Sloped reflection, frame joints, partial roller shutters and sill.
        for j in [4,8]:
            line((x+1,y+h-j,x+w-2,y+h-j-5),'#768898',1)
        if tile<2 and (x*7+y)%5<2:
            reach=8+(x+y)%23
            rect((x-w,y,x+w,y+reach),'#b2aea2')
            for j in range(1,reach,3):
                line((x-w,y+j,x+w,y+j),'#848783')
                line((x-w,y+j+1,x+w,y+j+1),'#d0cdc1')
        rect((x-w-4,y+h+1,x+w+4,y+h+3),trim)
        rect((x-w-3,y+h+4,x+w+4,y+h+5),'#948775')
        line((x-w,y,x-w,y+h),'#b4ac9f')
    if tile<2:
        rect((0,492,511,511),'#b2aca4')
        for row in range(5):
            for col in range(8):
                x=round(9+(col+.5)*494/8)
                y=503-round(row*98.8)
                if col==3 and row==0:
                    rect((x-15,y-80,x+15,y),stone)
                    rect((x-12,y-76,x+12,y),'#594338')
                    rect((x-8,y-69,x+8,y-35),glass)
                    line((x+8,y-34,x+8,y-25),'#e6c691',2)
                    rect((x-19,y-2,x+19,y+1),dark)
                    for j in [-9,1]:
                        rect((x+j,y-30,x+j+8,y-7),'#825d43','#412f25')
                    line((x-8,y-53,x+8,y-53),trim)
                    line((x,y-69,x,y-35),trim)
                    rect((x+16,y-46,x+19,y-40),'#61554c')
                    line((x+17,y-45,x+18,y-45),'#f9df97')
                else:
                    if tile:
                        for a in [x-26,x+15]:
                            rect((a,y-72,a+11,y-26),'#385951')
                            for j in range(y-70,y-26,4):
                                line((a,j,a+11,j),'#56776a')
                    window(x,y-71,11,43)
    elif tile==2:
        for i in range(5):
            x=14+i*99
            rect((x,65,x+87,510),dark)
            rect((x+2,71,x+85,505),'#aeafac')
            for j in range(76,504,24):
                line((x+2,j,x+85,j),'#767875',3)
                line((x+2,j+4,x+85,j+4),'#dfded6',2)
            rect((x+39,329,x+48,340),dark)
            for dx in (7,32,57):
                rect((x+dx,166,x+dx+20,202),'#3c4548')
                rect((x+dx+2,170,x+dx+18,196),glass)
            for dx in (4,81):
                for yy in range(100,495,72):
                    rect((x+dx,yy,x+dx+2,yy+6),'#676864')
    elif tile==3:
        for i in range(0,512,9):
            rect((i,0,i+8,511),'#937264')
            line((i,0,i,511),'#5f483e',2)
        rect((0,295,511,511),'#d9cfba')
        rect((144,155,368,511),'#493e37')
        for i in [153,258]:
            rect((i,166,i+101,511),'#876353')
            for j in range(i,i+101,8):
                line((j,166,j,511),'#6b4c3b',2)
            line((i,175,i+100,493),'#b69172',8)
            line((i+100,175,i,493),'#b69172',8)
        for x in [80,432]:window(x,95,20,66)
    elif tile==4:
        for i in range(0,512,6):line((i,0,i,511),'#cececa',2)
        for y in [95,230]:
            for x in range(32,500,40):window(x,y,17,68)
        rect((0,35,511,49),'#667781')
        rect((25,335,163,511),dark)
        for y in range(343,510,9):line((30,y,158,y),'#979b9d',7)
        for x in range(192,490,40):window(x,368,16,70)
    elif tile in (5,6):
        rect((0,475,511,511),stone)
        for y in [14,25,464]:
            line((0,y,511,y),stone,5)
        if tile==5:
            for i in range(5):
                x=round(9+98.8*(i+.5))
                arch(x,86,27,265,stone)
                arch(x,95,22,248,dark)
                for j in [-12,0,12]:
                    arch(x+j,124,5,212,'#647888')
                for j in range(160,335,34):line((x-20,j,x+20,j),dark,3)
                if i==4:
                    arch(x,293,38,217,stone)
                    arch(x,310,30,200,'#593e31')
                    line((x,340,x,510),dark,3)
                    for j in [-12,12]:
                        rect((x+j-2,411,x+j+2,421),'#d7ad56')
        else:
            for x in [20,452]:
                for y in range(0,512,13):rect((x,y,x+40,y+11),stone)
            for y in [84,92,190,195,350]:line((0,y,511,y),stone,5)
            for x in [170,342]:
                arch(x,103,64,70,stone)
                arch(x,109,50,62,dark)
                for j in range(133,170,6):line((x-48,j,x+48,j),'#826756',3)
            # Clock compensated for the narrow tower wall.
            for w,h,color in [(145,31,stone),(132,28,dark),(119,25,'#f8ebcc')]:
                d.ellipse((256-w,51-h,256+w,51+h),fill=color)
            for i in range(12):
                a=i*pi/6
                line((256+87*cos(a),51+18*sin(a),256+110*cos(a),51+23*sin(a)),dark,4)
            line((198,39,256,51,329,37),dark,4)
            for y in [230,380]:rect((228,y,284,y+32),dark)
    else:
        for y in range(-10,512,13):
            for x in range(-10+(y//13%2)*5,512,10):
                value=int(rng.integers(210,254))
                rect((x,y,x+9,y+12),(value,)*3)
                line((x,y,x,y+12),'#bdbdbd',2)
                line((x,y+12,x+9,y+12),'#999999',2)
                line((x+3,y,x+3,y+10),'white')
    # Deterministic plaster grain, eave streaks and plinth stains.
    base=np.array(im,dtype=float)
    y,x=np.mgrid[:512,:512]
    patina=.5+.22*np.cos(x*.17+y*.026)+.2*np.sin(x*.039-y*.055)+.08*np.cos(x*.8)
    shade=patina*(.04+(.13*(y/512)**12 if tile<7 else .11))
    if tile<2:
        shade+=.08*np.exp(-((y-477)/29)**2)*(.6+.4*np.sin(x*.53))
    height=base.mean(axis=2)/255.
    if tile==7:
        height+=.21*np.cos(x*.6283)+.19*((y+10)%13)/13
        shade+=.07*(1-np.cos(x*.6283))
    grain=rng.normal(0,1,(512,512))
    pixels=base*(1-shade[:,:,None])+grain[:,:,None]*3.3
    # Tangent-space normal, positive Z out of the texture.
    gy,gx=np.gradient(height+.014*grain)
    n=np.stack([-gx*2.4,-gy*2.4,np.ones_like(gx)],axis=-1)
    n/=np.linalg.norm(n,axis=-1,keepdims=True)
    loc=(tile%4*512,tile//4*512)
    normals.paste(Image.fromarray((127.5*(1+n)).astype('uint8')),loc)
    atlas.paste(Image.fromarray(np.clip(pixels,0,255).astype('uint8')),loc)
atlas.save('assets/atlas.jpg',quality=90,subsampling=0)
normals.save('assets/normal.jpg',quality=87,subsampling=0)
