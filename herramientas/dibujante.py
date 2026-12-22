"""Santino. Relieves ajustados al esqueleto en reposo, en milímetros."""
import bpy,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from taller import *
bpy.ops.wm.read_factory_settings(use_empty=True)
S=Matrix.Scale(.001,4)
origen(S)

def mechon(coords,width,depth,c,n=(0,0,1)):
    # Secciones elípticas sobre una cúbica, con la punta afinada.
    a,b,d,e=map(Vector,coords)
    pts=[];fs=[]
    for j in range(13):
        t=j/12;u=1-t
        r=.016+sin(pi*t)**.69*(1.18-.46*t)
        p=a*u**3+3*b*u*u*t+3*d*u*t*t+e*t**3
        axis=((b-a)*u*u+(d-b)*2*u*t+(e-d)*t*t).normalized()
        lateral=Vector(n).cross(axis).normalized()
        front=axis.cross(lateral)
        for i in range(10):
            f=i*2*pi/10
            pts.append(p+r*(width*cos(f)*lateral+depth*sin(f)*front))
            k=j*10+i;l=j*10+(i+1)%10
            if j:fs.append((k-10,l-10,l,k))
    fs.extend([tuple(range(9,-1,-1)),tuple(range(120,130))])
    push(pts,fs,c,0,0,0)

# Raya a un costado. Mechones cortos sobre la frente y remolino en la coronilla.
def pelo(w,h,col,*pts):mechon(pts,w,h,col)
pelo(52,32,'633d24',(72,1060,212),(-42,1155,317),(-199,977,290),(-258,1052,110))
pelo(43,28,'724728',(64,1060,237),(-20,1122,315),(-115,1008,314),(-221,998,200))
pelo(48,29,'5b371f',(77,1046,230),(-6,1071,315),(-123,898,283),(-240,973,142))
pelo(40,31,'6e4326',(62,1051,233),(16,1061,326),(-68,955,304),(-192,954,229))
pelo(36,23,'60381f',(56,1065,231),(89,985,277),(-9,919,293),(-59,905,262))
pelo(44,31,'694124',(36,1057,225),(177,1118,260),(195,929,217),(236,965,82))
pelo(29,24,'754a2b',(66,1044,250),(119,1026,279),(152,942,241),(197,934,192))
pelo(35,33,'6c4124',(-50,1094,147),(-5,1219,160),(97,1199,73),(121,1179,35))
pelo(26,22,'80502c',(30,1130,162),(-1,1180,167),(-64,1160,179),(-111,1201,117))
for sign in [1,-1]:
    for j in range(3):
        y=1030-46*j
        mechon([(sign*167,y+50,123),(sign*239,y+68,99),(sign*(235-j*3),y-15,4),(sign*(262-7*j),y+6,-50)],38,20,'633d24' if j!=1 else '704527',(sign,0,0))
    mechon([(sign*42,1145,48),(sign*77,1190,-56),(sign*213,1043,-162),(sign*237,999,-91)],44,30,'653c23',(0,0,-1))
# Barrido sobre el parietal y la nuca. Capas cortas en la parte de atrás.
pelo(54,32,'6c4124',(80,1066,208),(-10,1195,202),(-90,1107,312),(-181,1082,224))
pelo(36,24,'724728',(15,1123,103),(128,1168,151),(195,1068,232),(197,1030,144))
for j in range(7):
    x=(j-3)*49
    f=abs(x)/147
    z=round(57*f*f)
    y=round(58*f*f)
    mechon([(x*.62,1123-y,1),(x-62,1132-y,-185+z),(x-36,984-y,-241+z),(x+45,925-y+16*(j%3),-201+z)],44,35,['653c23','724728','633d24'][j%3],(0,0,-1))
    mechon([(x-24,1008-y,-153+z),(x+14,929-y,-250+z),(x+65,837-y,-184+z),(x+2,765-y*.42+19*(j%2),-132+z)],34,28,['653c23','633d24','6c4124'][j%3],(0,0,-1))
finish('Remolino')
def rect(x,y,z,w,h,rad,d,c):
    shape=[]
    for i,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for j in range(5):
            a=(i+j/4)*pi/2
            shape.append((sx*(w/2-rad)+rad*cos(a),sy*(h/2-rad)+rad*sin(a)))
    extrude(shape,d,x,y,z,c)
# Cordones del buzo y cierre
origen(S)
for s in [-1,1]:
    x=9+37*s
    mechon([(x,608,103),(x+s*13,577,168),(x,551,158),(x,515,144)],5,5,'ffe09c')
    drum(x,522,147,6,6,22,'e09433',8)
rect(8,561,151,18,29,6,10,'f6ad2f')
rect(8,558,157,8,11,3,3,'844120')
# Pañuelo de explorador, anudado bajo la barbilla
def cuello(y,h,r,d,tono):
    pts=[];fs=[]
    for i in range(32):
        a=i*2*pi/32
        for j in range(8):
            b=j*2*pi/8
            pts.append((5+(r+11*cos(b))*sin(a),y+h*sin(b)+sin(a)*7-31*max(0,cos(a))**3,22+(d+12*cos(b))*cos(a)))
            k=8*i+j;l=8*((i+1)%32)+j
            fs.append((k,l,l-j+(j+1)%8,k-j+(j+1)%8))
    push(pts,fs,tono,0,0,0)
cuello(632,17,111,121,'942439')
cuello(641,18,117,131,'d63036')
cuello(655,16,111,127,'f44739')
cuello(670,19,93,112,'bc2334')
cuello(682,17,83,96,'e93d32')
cuello(668,27,67,78,'a52338')
cuello(633,3,118,133,'ffa938')
finish('Equipo')
# ---------- el morral que regala mamá ----------
# Correa: del costado derecho al hombro izquierdo, apoyada sobre el cuerpo con rayos contra el modelo.
from mathutils.bvhtree import BVHTree
antes=set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=str(root.parent/'vista-previa'/'modelos'/'santino_r.glb'))
nuevos=[o for o in bpy.data.objects if o not in antes]
cuerpo=next(o for o in nuevos if o.type=='MESH' and len(o.data.vertices)>5000)
E=1170/1.00316
pv=[(v.co.y*E, v.co.z*E, v.co.x*E) for v in cuerpo.data.vertices]  # a milímetros del juego: frente +Z
arbol=BVHTree.FromPolygons(pv,[tuple(p.vertices) for p in cuerpo.data.polygons])
for o in nuevos:bpy.data.objects.remove(o)
def toca(o,d):
    r=arbol.ray_cast(Vector(o),Vector(d));return r[0],r[1]
def tramo(pts,o,d):
    r=[]
    for x,y in pts:
        p,n=toca(o(x,y),d)
        if p is not None:r.append((p,n))
    return r
adelante=tramo([(-128,437),(-112,456),(-94,477),(-74,500),(-52,524),(-28,550),(-3,576),(24,603),(48,626),(70,645)],lambda x,y:(x,y,600),(0,0,-1))
atras=tramo([(72,628),(50,604),(24,574),(-4,543),(-32,513),(-60,484),(-88,457),(-112,435)],lambda x,y:(x,y,-600),(0,0,1))
hombro=[(Vector((86,656,40)),Vector((.4,.9,.1))),(Vector((90,660,8)),Vector((.4,.9,0))),(Vector((84,650,-32)),Vector((.4,.9,-.1)))]
lazo=[(p+n*9,n) for p,n in adelante]+hombro+[(p+n*9,n) for p,n in atras]
# suavizar
for _ in range(3):
    lazo=[lazo[0]]+[((lazo[i-1][0]+2*lazo[i][0]+lazo[i+1][0])/4,(lazo[i-1][1]+2*lazo[i][1]+lazo[i+1][1]).normalized()) for i in range(1,len(lazo)-1)]+[lazo[-1]]
origen(S)
def cinta(lazo,ancho,grueso,col,alza=0):
    pts=[];fs=[];N=len(lazo)
    for i,(p,n) in enumerate(lazo):
        t=(lazo[min(N-1,i+1)][0]-lazo[max(0,i-1)][0]).normalized();l=t.cross(n).normalized();n=l.cross(t).normalized()
        for a,b in [(-1,0),(1,0),(1,1),(-1,1)]:pts.append(p+l*a*ancho/2+n*(b*grueso+alza))
        if i:
            k=4*i
            for j in range(4):fs.append((k-4+j,k-4+(j+1)%4,k+(j+1)%4,k+j))
    fs+=[(3,2,1,0),(4*N-4,4*N-3,4*N-2,4*N-1)]
    push(pts,fs,col,0,0,0)
cinta(lazo,30,8,'6b3a22');cinta(lazo,22,3,'b06a38',7)
p,n=lazo[5];R=n.to_track_quat('Z','Y').to_matrix().to_4x4()
origen(S@Matrix.Translation(p+n*11)@R@rotation(-.72,'Z'))
rect(0,0,0,40,30,7,7,'ffb539');rect(0,0,3,26,17,4,5,'7a4124');box(0,0,7,5,24,4,'ffe08a')
finish('Correa')
# La bolsa cuelga del costado derecho y mira hacia afuera. El origen queda arriba, para poder hamacarla.
origen(S)
def tapa(w,y0,y1,z,c,grueso):
    pts=[(-w/2,y1),(w/2,y1)]+[(w/2*cos(i*pi/10),y0+26*(1-sin(i*pi/10))) for i in range(11)]
    extrude(pts,grueso,0,0,z,c)
rect(0,-72,0,158,132,34,62,'7d4426')
rect(0,-72,0,146,120,30,72,'a96234')
rect(0,-16,0,150,26,12,76,'8f5029')
tapa(156,-92,0,38,'6b3a22',12);tapa(144,-84,-5,44,'c47a41',8)
for i in range(-4,5):box(i*15,-10,49,8,3,2,'ffd998')
for i in (-1,1):
    rect(i*48,-84,47,20,54,6,8,'6b3a22');rect(i*48,-92,52,26,22,5,6,'ffb539');rect(i*48,-92,55,15,11,3,4,'7a4124')
def aro(r,d,z,c,n=20):disk(0,-52,z,r,d,c,n)
aro(35,9,50,'a25229');aro(32,9,53,'fbb23a');aro(26,8,57,'14345c');star2=[(0,24,'fff1af'),(4,17,'fbb23a')]
for dz,r,c in star2:extrude([(r*(1 if i%2==0 else .36)*cos(i*pi/4),r*(1 if i%2==0 else .36)*sin(i*pi/4)) for i in range(8)],5,0,-52,62+dz,c)
disk(0,-52,69,6,5,'37dcca',10)
# lápices y una margarita, como en el dibujo del regalo
for j,c in enumerate(['f5ad2c','168d96','e23f4a']):
    origen(S@frame(-44+j*17,14,-14)@rotation(.16-j*.1,'Z'))
    drum(0,0,0,7.5,7.5,56,c,8);drum(0,35,0,7.5,3,14,'ffda96',8);drum(0,44,0,3,.6,6,c,8)
origen(S@frame(48,20,-8)@rotation(-.25,'Z'))
box(0,0,0,4,40,4,'5f9a3a');disk(0,24,0,7,10,'ffc23a',10)
for i in range(7):
    a=i*2*pi/7;disk(12*cos(a),24+12*sin(a),0,6.5,6,'fffaf0',8)
finish('Morral')
for o in bpy.context.scene.objects:
    if o.name=='Remolino':
        for poly in o.data.polygons:poly.use_smooth=True
bpy.ops.export_scene.gltf(filepath=str(root/'dibujante.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)

