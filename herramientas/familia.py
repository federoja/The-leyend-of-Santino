"""Accesorios de la familia. Coordenadas del modelo en reposo, en milímetros."""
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
# Mamá. Margaritas y cinta de frutilla.
lugar(186,1427,250,.58,-.15)
oval(0,-2,-8,57,27,24,'31784a',.7)
oval(-25,19,-7,43,19,19,'4c965e',-.53)
flor(-22,4,12,42,'fff4d6');flor(30,-22,13,26,'ff7882')
remate('mama','Head')
lugar()
cordon([(-169,772,121),(-108,768,190),(-46,764,212),(38,763,218),(115,764,192),(168,775,136)],16,'c43350')
lugar(-108,766,193,-.44,.17)
lazo(0,0,0,'e44455','9a2441')
lugar()
for j in [-1,1]:
    disk(2+j*78,939,221,12,15,'c97423')
    disk(2+j*78,939,230,6,8,cream)
remate('mama','Spine02')
# Papá. Bandolera de cuero cosida y pasador con estrella.
lugar()
p=[(-183,1158,118),(-138,1109,182),(-90,1050,228),(-46,991,248),(21,919,255),(84,850,247),(137,796,218)]
for j in [-1,0,1]:
    cordon([(x+j*14,y+j*11,z) for x,y,z in p],15 if not j else 11,'ad6332' if not j else '77381e')
for x,y,z in p[1:-1]:disk(x-14,y-11,z+10,4,5,cream,8)
lugar(-37,975,263,0,.68)
box(0,0,0,77,62,12,'603229')
box(0,1,8,70,54,10,gold);box(0,1,15,55,40,10,night)
extrude([(cos(i*pi/5)*(20 if i%2==0 else 10),sin(i*pi/5)*(20 if i%2==0 else 10)) for i in range(10)],6,0,1,23,cream)
remate('papa','Spine02')
# Abuelo. Binoculares con correas, puente, rueda de enfoque y lentes.
for j in (-1,1):
    cordon([(j*113,1110,125),(j*89,1021,205),(j*82,937,242),(j*62,876,270)],9,'693527')
    x=j*54
    for y,r,b,h,c in [(883,29,29,40,ink),(901,34,34,12,gold),(849,48,31,75,'1d646a'),(818,48,48,15,gold),(797,49,49,28,night),(780,42,42,8,'1bafbf')]:
        drum(x,y,278,r,b,h,c,16)
    disk(x,846,317,13,7,gold)
    disk(x,846,323,8,6,ink)
box(0,855,272,88,36,32,ink)
drum(0,866,291,19,19,42,'b16624',12)
remate('abuelo','Spine02')
# Abuela. Prendedor de flores y agujas que viajan en la canasta.
lugar(-193,1425,282,-.52,.35)
lazo(0,0,0,'843b76','5a2b62')
flor(0,0,45,30,'ff92ae')
remate('abuela','Head')
lugar()
for j in range(13):
    a=(j-6)/5
    oval(-9+142*sin(a),992-99*cos(a),156+88*cos(a),11,12,12,'fff7ea')
remate('abuela','Spine02')
for j in [-1,1]:
    x=150+j*29
    cordon([(123,666,323),(x,815,312)],6,'be7032')
    oval(x,815,312,12,13,12,'efb951')
remate('abuela','Hip')
# Tío. Antiparras de latón con vidrios turquesa y hebillas de la mochila.
lugar(7,1649,343,0,-.084)
for j in [-1,1]:
    x=j*81
    cordon([(j*120,0,-15),(j*180,0,-51),(j*209,0,-110),(j*213,0,-184)],19,'583022')
    for z,r,c in [(-27,80,'4b2630'),(-4,76,'a05024'),(10,69,gold),(19,59,ink),(26,51,'124e63'),(31,44,'1998a9')]:
        disk(x,0,z,r,23 if z<1 else 12,c,24)
    oval(x-12,16,39,21,9,4,'9cfaff',.54)
    disk(x+14,21,39,7,5,cream,8)
    for i in range(4):
        a=i*pi/2
        disk(x+64*sin(a),64*cos(a),18,5,7,cream,8)
box(0,4,9,35,17,20,gold)
remate('tio','Head')
for j in [-1,1]:tira(j*155,937,224 if j<0 else 237,49,87)
remate('tio','Spine02')
# Seño. Un moño de dos colores y un bolsillo de crayones.
lugar(-96,1540,209,-.35,.26)
lazo(0,0,0,'ef5481','b72159')
flor(0,0,39,18,cream)
remate('seno','Head')
for i,c in enumerate(['e54549','f69b20','2caaa5']):
    lugar(-121+i*34,855,198+i*12,-.2,.34-.28*i)
    drum(0,0,0,16,16,86,c,10)
    drum(0,55,0,14,6,24,c,10)
    drum(0,31,0,17,17,7,cream,10)
lugar(-87,812,214,-.39)
box(0,0,0,140,104,37,'a33563')
box(0,2,20,128,91,12,'ea5688')
box(0,43,29,143,14,9,cream)
flor(0,-3,32,26,cream)
remate('seno','Spine02')
for obj in bpy.context.scene.objects:
    for poly in obj.data.polygons:
        if len(poly.vertices)==4:poly.use_smooth=True
bpy.ops.export_scene.gltf(filepath=str(root/'familia.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)

