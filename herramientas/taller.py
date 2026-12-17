"""Formas comunes a la aldea y el bosque. El eje Y es la altura en el juego."""
from pathlib import Path
import bpy,math,random
from math import sin,cos,pi,sqrt,atan2,hypot
from mathutils import Vector,Matrix

root=Path(__file__).resolve().parents[1]/'juego'
rng=random.Random(117)
ink='432d36';oak='824237';honey='ca763e';wood='a85a36';cream='fff1c5';sand='ecb66d'
night='1b3450';glass='33627a';aqua='77d1cf';gold='ffa92c';lit='fff38a';moss='397446'
rose='e04f52';lilac='b55697';rock='766270';leaves='9ac942';chalk='fffbdf'
vert=[];faces=[];cols=[]
base=Matrix.Identity(4)
def origen(m=None):
    global base
    base=Matrix.Identity(4) if m is None else m
def rotation(angle,axis):return Matrix.Rotation(angle,4,axis)
def frame(x=0,y=0,z=0,turn=0):return Matrix.Translation((x,y,z))@rotation(turn,'Y')
def rgb(s,k=1):
    return tuple(min(1.,k*(int(s[i:i+2],16)/255)**2.2) for i in [0,2,4])+(1.,)
def push(pts,fs,col,x,y,z,R=None):
    t=base@Matrix.Translation((x,y,z))
    if R is not None:t=t@R
    start=len(vert)
    for a,b,c in pts:
        X,Y,Z=t@Vector((a,b,c))
        vert.append((X,-Z,Y));cols.append(rgb(col,1.046 if b>0 else .87))
    faces.extend([tuple(idx+start for idx in f) for f in fs])
def finish(name):
    if not vert:return
    m=bpy.data.meshes.new(name);m.from_pydata(vert,[],faces);m.update()
    a=m.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
    for i,t in enumerate(cols):a.data[i].color=t
    obj=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(obj)
    vert.clear();faces.clear();cols.clear()
def extrude(poly,d,x,y,z,col,R=None):
    n=len(poly)
    pts=[(a,b,c) for c in [-d/2,d/2] for a,b in poly]
    fs=[tuple(reversed(range(n))),tuple(range(n,n*2))]
    for i in range(n):
        j=(i+1)%n
        fs.append((i,j,j+n,i+n))
    push(pts,fs,col,x,y,z,R)
def box(x,y,z,w,h,d,col,roll=0,turn=0):
    a=w/2;b=h/2
    extrude([(-a,-b),(a,-b),(a,b),(-a,b)],d,x,y,z,col,rotation(turn,'Y')@rotation(roll,'Z'))
def disk(x,y,z,r,d,col,n=16):
    extrude([(r*cos(i*pi*2/n),r*sin(i*pi*2/n)) for i in range(n)],d,x,y,z,col)
def drum(x,y,z,r,b,h,col,n=12):
    pts=[(q*sin(i*2*pi/n+pi/n),v,q*cos(i*2*pi/n+pi/n)) for q,v in [(r,-h/2),(b,h/2)] for i in range(n)]
    fs=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    push(pts,fs,col,x,y,z)
def beam(x,y,u,v,z,w,d,col):
    box((x+u)/2,(y+v)/2,z,hypot(u-x,v-y)+.06,w,d,col,atan2(v-y,u-x))
def arch(x,y,z,w,h,d,col):
    a=w/2
    extrude([(-a,0),(a,0)]+[(cos(pi*i/10)*a,h-a+sin(pi*i/10)*a) for i in range(11)],d,x,y,z,col)
def star(x,y,z,r,c):
    extrude([(r*(1 if i%2==0 else .38)*cos(i*pi/4),r*(1 if i%2==0 else .38)*sin(i*pi/4)) for i in range(8)],.066,x,y,z,c)
def heart(x,y,z,r,c):
    extrude([(r*u,r*v) for u,v in [(0,-1),(.94,-.03),(1,.46),(.73,.84),(.38,.89),(0,.52),(-.38,.89),(-.73,.84),(-1,.46),(-.94,-.03)]],.075,x,y,z,c)
def plant(x,y,z,r,col):
    # roseta de hojas, pétalos y centro
    for a in [-.78,.78]:box(x+sin(a)*r*.53,y,z,r*.53,r*1.65,r*.65,leaves,a)
    for i in range(5):
        a=i*2*pi/5
        disk(x+r*.59*cos(a),y+r*(.6+.59*sin(a)),z+.17*r,r*.42,r*.5,col,6)
    disk(x,y+.6*r,z+.44*r,r*.45,r*.36,gold,7)
def window(x,y,z,w,accent):
    arch(x,y,z,w,1.53,.16,ink);arch(x,y+.07,z+.081,w-.13,1.39,.12,cream)
    arch(x,y+.14,z+.145,w-.24,1.24,.04,glass)
    box(x,y+.73,z+.18,.072,1.18,.065,sand)
    box(x,y+.87,z+.18,w-.22,.07,.065,sand)
    box(x,y+.57,z+.173,w-.31,.42,.02,'4d969d')
    for s in [-1,1]:
        box(x+s*(w/2+.137),y+.64,z+.075,.22,1.12,.13,accent)
        for k in [.29,.93]:box(x+s*(w/2+.137),y+k,z+.155,.22,.06,.05,oak)
    box(x,y-.04,z+.117,w+.5,.14,.37,oak)
def planter(x,y,z,w):
    box(x,y-.23,z+.31,w+.18,.32,.41,wood)
    for dy in [-.105,-.34]:box(x,y+dy,z+.525,w+.24,.065,.065,honey)
    for j in range(4):
        plant(x+w*(j/3-.5)*.85,y+.028+rng.random()*.07,z+.43,.17,[rose,chalk,gold,rose][j])
def doorway(y,z,c):
    arch(0,y,z,1.77,2.77,.23,oak);arch(0,y+.025,z+.125,1.53,2.65,.115,sand)
    arch(0,y+.04,z+.192,1.348,2.554,.07,ink);arch(0,y+.069,z+.235,1.23,2.41,.04,c)
    for i in range(-2,3):box(i*.205,y+.9,z+.268,.019,1.66,.017,ink)
    disk(0,y+1.94,z+.27,.345,.052,cream);disk(0,y+1.94,z+.305,.264,.053,night)
    star(0,y+1.94,z+.345,.228,gold)
    for i in [.28,1.39]:box(-.444,y+i,z+.283,.45,.088,.067,ink)
    disk(.363,y+.88,z+.321,.085,.126,gold,8)
    for k in range(2):box(0,y-.14-k*.182,z+.3+k*.36,2.16+.23*k,.28,.67,rock if k else 'ba8673')
def lamp(x,y,z):
    box(x,y+.32,z+.18,.095,.115,.55,oak)
    box(x,y,z+.395,.284,.414,.273,lit)
    for k in [-1,1]:
        box(x+.14*k,y,z+.54,.033,.426,.04,ink)
        box(x,y+.234*k,z+.39,.39,.085,.386,night)
    drum(x,y+.349,z+.39,.29,.049,.225,night,4)
