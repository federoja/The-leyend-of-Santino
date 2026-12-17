"""Accesorios de los amigos. Coordenadas del modelo en reposo, en milímetros."""
import sys,bpy
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from taller import *
bpy.ops.wm.read_factory_settings(use_empty=True)
S=Matrix.Scale(.001,4)
def lugar(x=0,y=0,z=0,ang=0,roll=0):
    origen(S@frame(x,y,z,ang)@rotation(roll,'Z'))
def oval(x,y,z,a,b,d,c,tilt=0):
    pts=[];fs=[];n=12
    for j in range(7):
        v=pi*(j/6-.5)
        for i in range(n):
            t=2*pi*i/n
            pts.append((a*cos(v)*sin(t),b*sin(v),d*cos(v)*cos(t)))
            k=j*n+i;l=j*n+(i+1)%n
            if j:fs.append((k-n,l-n,l,k))
    push(pts,fs,c,x,y,z,rotation(tilt,'Z'))
def cordon(ps,r,c):
    for a,b in zip(ps,ps[1:]):
        p=Vector(a);q=Vector(b);m=(p+q)*.5
        t=Vector((0,1,0)).rotation_difference(q-p).to_matrix().to_4x4()
        pts=[(r*cos(i*pi/4),k*((q-p).length*.5+1),r*sin(i*pi/4)) for k in (-1,1) for i in range(8)]
        push(pts,[(i,8+i,8+(i+1)%8,(i+1)%8) for i in range(8)],c,*m,t)
def flor(x,y,z,r,c):
    for j in range(7):
        a=j*pi*2/7
        oval(x+sin(a)*.62*r,y+cos(a)*.62*r,z,r*.26,r*.48,r*.22,c,-a)
    oval(x,y,z+.16*r,.41*r,.41*r,.25*r,'ffad22')
    oval(x-.14*r,y+.14*r,z+.36*r,.11*r,.10*r,.05*r,cream)
def lazo(x,y,z,c,c2):
    for j in [-1,1]:
        box(x+j*23,y-28,z,24,71,12,c2,j*.54)
        oval(x+j*32,y+4,z+10,38,28,17,c,.24*j)
        oval(x+j*26,y+1,z+23,22,10,5,c2,.23*j)
    oval(x,y,z+25,20,23,16,c)
def remate(id,bone):
    finish(id+'_'+bone)
    lugar()
def tira(x,y,z,w,h,color='884025'):
    box(x,y,z,w,h,21,color)
    box(x,y,z+12,w+10,31,10,gold)
    box(x,y,z+18,w-7,15,8,ink)
    box(x,y+6,z+24,5,17,7,cream)
def estrella(r,z,c,x=0,y=0):
    extrude([(r*(1 if i%2==0 else .5)*cos(pi/2+i*pi/5),r*(1 if i%2==0 else .5)*sin(pi/2+i*pi/5)) for i in range(10)],5,x,y,z,c)
def banda(x,y,z,r,a,b,c):
    pts=[]; fs=[]
    for i in range(48):
        t=2*pi*i/48
        for j in range(10):
            v=j*pi/5
            pts.append(((r+b*cos(v))*sin(t),b*sin(v)-9*(1-cos(t)),(a+b*cos(v))*cos(t)))
            m=i*10+j;n=i*10+(j+1)%10
            fs.append((m,(m+10)%480,(n+10)%480,n))
    push(pts,fs,c,x,y,z)
def rayo(x,y,z,r,c):
    extrude([(i*r,j*r) for i,j in [(-.5,-1),(-.09,-.09),(-.68,-.09),(.04,1),(.64,1),(.19,.27),(.73,.27)]],6,x,y,z,c)
# Martina. Mariposa de esmalte y una vocal del bosque.
lugar(181,962,256,.69,-.22)
for j in (-1,1):
    oval(j*29,17,4,23,39,14,'ad305f',-.72*j)
    oval(j*27,17,12,18,31,8,'ff6589',-.72*j)
    oval(j*37,27,19,8,11,4,cream,-.72*j)
    oval(j*20,-17,5,18,26,13,'d34485',.75*j)
    oval(j*23,-20,15,10,15,5,'ffac9f',.75*j)
    cordon([(0,12,17),(j*12,37,17)],3,ink)
    oval(j*12,37,17,5,5,5,gold)
oval(0,-2,19,10,28,10,gold)
remate('martina','Head')
lugar(37,505,143,0,-.12)
estrella(62,0,'d55277');estrella(56,6,cream);estrella(44,11,gold)
for j in (-1,1):beam(0,15,13*j,-15,16,7,5,'92354c')
box(0,-5,16,18,6,5,'92354c')
remate('martina','Spine02')
# Alena. Vincha de pradera y un bolsillo con cumbres nevadas.
lugar(-162,1004,290,-.52,.22)
oval(-35,-4,1,40,16,11,moss,.41)
oval(26,1,2,37,20,11,'369775',-.63)
flor(-8,1,17,45,chalk);flor(46,6,20,25,'ff9f55')
remate('alena','Head')
lugar(1,475,144)
extrude([(-56,24),(-54,-20),(0,-43),(54,-20),(56,24)],15,0,0,-5,'523774')
box(0,24,5,118,10,7,'c796cf')
disk(28,6,6,11,4,gold)
for x,y,r,c in [(13,-24,25,'4186ab'),(-15,-26,30,'3fb8b9')]:
    extrude([(-r,0),(r,0),(0,1.45*r)],4,x,y,10-x*.18,c)
    extrude([(-.52*r,.7*r),(0,.9*r),(.52*r,.7*r),(0,1.45*r)],4,x,y,15-x*.18,chalk)
remate('alena','Spine02')
# Ramiro. Cinta de capitán, tres estrellas y escudo de fútbol.
lugar()
banda(10,960,39,236,238,20,'1063ad')
banda(10,960,39,244,246,15,'40bdf4')
banda(10,960,39,256,258,5,chalk)
lugar(0,961,304)
for j in [-1,0,1]:
    estrella(19,0,'a96222',j*37,4-abs(j)*6);estrella(15,4,'ffcb39',j*37,4-abs(j)*6)
remate('ramiro','Head')
lugar(65,560,133,.36)
for w,z,c in [(28,0,'af671c'),(24,5,gold),(21,10,night)]:
    extrude([(0,-w*1.24),(w,-w*.56),(w,w*.85),(-w,w*.85),(-w,-w*.56)],6,0,0,z,c)
disk(0,0,15,16,4,chalk);disk(0,0,18,7,3,night,5)
for j in range(5):
    a=j*2*pi/5
    beam(0,0,16*cos(a),16*sin(a),18,2.3,2,night)
remate('ramiro','Spine02')
# Neytan. Antiparras de piloto, bandera a cuadros y rayo.
lugar()
banda(15,998,-37,181,200,14,night)
box(4,992,186,64,18,17,'c53b22')
for j in [-1,1]:
    lugar(6+j*83,1004,157,j*.44,j*.08)
    for z,r,c in [(0,70,night),(12,64,'ec5920'),(21,55,gold),(26,48,'124065')]:
        oval(0,0,z,r,r*.78,28,c)
    oval(-11,10,50,24,10,5,'49b5d8',.59)
    oval(-21,15,54,12,6,4,chalk,.59)
    oval(20,-11,51,5,5,4,aqua)
remate('neytan','Head')
lugar(-4,610,54)
for j in [-1,1]:
    lugar(j*48,606,51,j*.44,-.075*j)
    for u in range(4):
        for v in range(2):
            box((u-1.5)*13,(v-.5)*13,2,13,13,17,[chalk,night][(u+v)%2])
lugar(0,613,62)
rayo(0,0,0,38,night);rayo(0,0,6,30,'ffcd24')
remate('neytan','Spine02')
# Lennon. Auriculares acolchados y parche con un mando de juego.
lugar()
for y,r,c in [(0,25,night),(10,20,'168c9a'),(18,15,'44d6c7')]:
    cordon([(264*sin(t*pi/22),825+y+320*cos(t*pi/22),65) for t in range(-11,12)],r,c)
for j in [-1,1]:
    lugar(247*j,810,81,1.34*j)
    oval(0,0,0,85,94,44,night)
    oval(0,0,29,76,84,37,'107d8d')
    oval(0,0,45,65,73,29,'4bdacf')
    disk(0,0,73,43,9,night)
    rayo(0,0,80,33,'fed238')
remate('lennon','Head')
lugar(5,468,137)
oval(0,0,-4,93,70,15,'216847')
oval(0,0,4,83,61,14,'1c4353')
for j in [-1,1]:
    oval(j*41,-5,20,24,36,10,chalk,j*.37)
box(0,7,19,76,36,16,chalk)
box(-36,6,30,30,9,4,night);box(-36,6,30,9,30,5,night)
disk(28,0,31,8,4,'e74954');disk(45,13,31,8,4,'f5a518')
remate('lennon','Spine02')
# Tobías. Lentes redondos y escarapela de sexto.
lugar()
cordon([(-7,875,241),(12,883,243),(31,875,241)],6,'213755')
for j in [-1,1]:
    lugar()
    cordon([(13+j*133,887,211),(10+j*169,887,138),(10+j*180,885,48)],6,'213755')
    lugar(12+j*72,875,226,j*.26)
    pts=[(63*sin(i*pi/12),55*cos(i*pi/12),0) for i in range(25)]
    cordon(pts,6,'203653')
    box(j*60,12,5,13,9,9,gold)
remate('tobias','Head')
lugar(76,540,143,.36,-.12)
for j in (-1,1):box(j*14,-30,2,20,63,10,'1b84ce',j*.25)
for z,r,c in [(5,36,'1460ac'),(10,31,'70d8ff'),(15,23,chalk),(20,13,gold)]:disk(0,0,z,r,7,c)
remate('tobias','Spine02')
# Kiosquero. Caramelo en la gorra, bolsillo y chupetines.
lugar(0,1061,144,0,.18)
for j in (-1,1):
    extrude([(j*26,0),(j*61,-26),(j*61,26)],15,0,0,7,'f59922')
disk(0,0,15,37,16,'b62042');disk(0,0,24,30,8,'ff5870')
cordon([(cos(i*.44)*i*1.08,sin(i*.44)*i*1.08,31) for i in range(25)],3.6,chalk)
remate('kiosquero','Head')
lugar(0,425,154)
for x,a,c in [(-45,.38,'4dd9bd'),(15,-.08,'ffbb32'),(49,-.33,'ff7498')]:
    beam(x*.72,0,x,71,4,8,7,chalk)
    disk(x,71,8,21,14,c)
    oval(x-7,78,15,6,4,3,chalk,.55)
box(0,0,14,164,92,19,'b61939')
box(0,40,26,168,14,9,cream)
estrella(29,27,gold)
remate('kiosquero','Spine02')
for obj in bpy.context.scene.objects:
    for poly in obj.data.polygons:
        if len(poly.vertices)==4:poly.use_smooth=True
bpy.ops.export_scene.gltf(filepath=str(root/'compas.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)

