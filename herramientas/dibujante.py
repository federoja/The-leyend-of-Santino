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
# Bolsillo de cuero, solapa y presillas. El eje de la mochila está levemente girado.
origen(S@frame(-27,0,-245,.13))
def rect(x,y,z,w,h,rad,d,c):
    shape=[]
    for i,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for j in range(5):
            a=(i+j/4)*pi/2
            shape.append((sx*(w/2-rad)+rad*cos(a),sy*(h/2-rad)+rad*sin(a)))
    extrude(shape,d,x,y,z,c)
rect(0,377,10,239,99,32,48,'73263a')
rect(0,380,-14,225,89,28,11,'b63b36')
rect(0,396,-22,224,49,18,10,'ec5740')
for i in range(-5,6):box(i*17,380,-28,10,3,3,'ffd390')
for i in (-1,1):
    x=i*71
    rect(x,391,-28,29,73,7,8,'75322b')
    rect(x,394,-33,22,64,5,5,'ac522b')
    rect(x,379,-37,36,25,5,4,'ffb039')
    rect(x,379,-40,23,14,3,4,'6c322b')
    box(x,384,-44,4,13,3,cream)
    for j in range(2):box(i*(89+j*16),468,3,9,5,7,cream)
# Caja de lápices con tres puntas de madera
for j,c in enumerate(['f5ad2c','168d96','365598']):
    origen(S@frame(132+j*3,446,-99-j*31)@rotation(-.13-j*.07,'Z'))
    drum(0,0,0,15,15,128,c,8)
    drum(0,75,0,15,6,22,'ffda96',8)
    drum(0,91,0,6,1,11,c,8)
origen(S@frame(135,391,-131,.10))
box(0,0,0,52,105,111,'992f31')
box(0,45,0,60,19,117,'ffb538')
box(26,0,0,8,64,92,'c33b38')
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
for o in bpy.context.scene.objects:
    if o.name=='Remolino':
        for poly in o.data.polygons:poly.use_smooth=True
bpy.ops.export_scene.gltf(filepath=str(root/'dibujante.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)

