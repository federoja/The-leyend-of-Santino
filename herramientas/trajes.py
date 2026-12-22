"""Trajes de Santino. Sombreros, cola y prendedor, en milímetros sobre el cuerpo en reposo.

    blender -b --factory-startup -P herramientas/trajes.py     ->  juego/trajes.glb
Después: python herramientas/comprimir.py juego/trajes.glb

La ropa no se modela: el juego tiñe la campera del cuerpo (acabadoPersonaje, elenco.js).
El pelo mide 260 de radio y llega a 1200 de alto; el centro de la cabeza está en z=43.
Si cambia el modelo de Santino hay que volver a mirar cómo calza cada pieza.
"""
import bpy,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from taller import *
bpy.ops.wm.read_factory_settings(use_empty=True)
S=Matrix.Scale(.001,4)
CABEZA=S@Matrix.Translation((0,0,43))

def torno(perfil,col,n=28,onda=None,alto=None):
    # Vuelta de un perfil (radio, altura). onda: varía el radio; alto: varía la altura según el ángulo.
    pts=[];fs=[]
    for j,(r,y) in enumerate(perfil):
        for i in range(n):
            a=i*2*pi/n;k=onda(a,j) if onda else 1;h=alto(a,j) if alto else 0
            pts.append((r*k*sin(a),y+h,r*k*cos(a)))
            if j:fs.append(((j-1)*n+i,(j-1)*n+(i+1)%n,j*n+(i+1)%n,j*n+i))
    push(pts,fs,col,0,0,0)
def bola(x,y,z,r,col,n=12,aplasta=1):
    m=n//2
    pts=[(r*sin(pi*j/m)*sin(2*pi*i/n),-r*aplasta*cos(pi*j/m),r*sin(pi*j/m)*cos(2*pi*i/n)) for j in range(m+1) for i in range(n)]
    push(pts,[((j-1)*n+i,(j-1)*n+(i+1)%n,j*n+(i+1)%n,j*n+i) for j in range(1,m+1) for i in range(n)],col,x,y,z)
def cono(a,b,r,col,n=8,r2=.6):
    a,b=Vector(a),Vector(b);R=(b-a).normalized().to_track_quat('Y','Z').to_matrix().to_4x4()
    L=(b-a).length;pts=[(q*sin(2*pi*i/n),y,q*cos(2*pi*i/n)) for q,y in [(r,0),(r2,L)] for i in range(n)]
    push(pts,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],col,*a,R)
def casco(r,cy,col,corte,eje,abre,grueso=14,n=36,m=22):
    # Cáscara redonda con una abertura para la cara. Devuelve el borde, para el ribete.
    e=Vector(eje).normalized();lim=cos(abre)
    def dentro(p):return Vector(p).normalized().dot(e)<lim and p[1]*r>corte-cy
    for q,inv in [(r,False),(r-grueso,True)]:
        P=[(sin(pi*j/m)*sin(2*pi*i/n),cos(pi*j/m),sin(pi*j/m)*cos(2*pi*i/n)) for j in range(m+1) for i in range(n)]
        fs=[]
        for j in range(1,m+1):
            for i in range(n):
                f=((j-1)*n+i,j*n+i,j*n+(i+1)%n,(j-1)*n+(i+1)%n)
                if dentro(tuple(sum(P[k][c] for k in f)/4 for c in range(3))):fs.append(f[::-1] if inv else f)
        push([(q*a,cy+q*b,q*c) for a,b,c in P],fs,col,0,0,0)
    u=e.cross(Vector((1,0,0))).normalized();w=e.cross(u)
    return [e*r*cos(abre)+(u*cos(t)+w*sin(t))*r*sin(abre)+Vector((0,cy,0)) for t in [i*2*pi/40 for i in range(40)]]
def aro(pts,g,col,desde=-9e9):
    N=len(pts);P=[];fs=[]
    for i,p in enumerate(pts):
        t=(pts[(i+1)%N]-pts[i-1]).normalized();l=t.cross(Vector((0,0,1))).normalized();h=l.cross(t)
        for k in range(6):P.append(p+l*g*cos(k*pi/3)+h*g*sin(k*pi/3))
        j=(i+1)%N
        if min(p.y,pts[j].y)>desde:fs+=[(i*6+k,i*6+(k+1)%6,j*6+(k+1)%6,j*6+k) for k in range(6)]
    push(P,fs,col,0,0,0)
fin=finish

negro='26202c';oro='ffb52e';orocl='ffdc6a';blanco='fff8ea';rojo='d8343a'

# ---------- pirata ----------
origen(CABEZA)
torno([(284,952),(300,962),(292,1060),(262,1160),(180,1222),(60,1240),(1,1242)],negro)
ala=lambda a,j:(95*cos(a)**2-34*sin(a)**2)*[0,.35,1,1,.35,0][j]
torno([(292,962),(342,985),(372,1072),(360,1078),(330,994),(290,975)],negro,32,None,ala)
borde=[Vector((367*sin(a),1077+ala(a,2),367*cos(a))) for a in [i*2*pi/40 for i in range(40)]]
aro(borde,9,oro)
origen(CABEZA@Matrix.Translation((0,1082,366))@rotation(-.32,'X'))
bola(0,8,0,46,blanco,14,.92);box(0,-34,8,48,30,40,blanco)
for s in (-1,1):bola(s*17,6,36,13,negro,8);box(s*12,-40,30,5,18,6,negro)
bola(0,-13,42,6,negro,6)
for s in (-1,1):
    box(0,-14,-14,190,15,10,blanco,s*.42)
    for q in (-1,1):bola(q*90*cos(.42),-14+q*s*90*sin(.42),-14,12,blanco,8)
fin('Pirata')

# ---------- chef ----------
origen(CABEZA)
torno([(278,948),(292,950),(296,1075),(286,1085)],'f3ead9')
onda=lambda a,j:1+[0,.05,.075,.07,.05,.03,0][j]*cos(9*a)
torno([(284,1070),(352,1130),(376,1200),(352,1275),(270,1330),(130,1356),(1,1360)],blanco,54,onda)
torno([(297,985),(301,988),(301,1008),(297,1011)],rojo)
fin('Chef')

# ---------- campeón ----------
origen(CABEZA)
torno([(277,962),(298,960),(302,1040),(281,1042),(277,962)],oro,32)
torno([(300,955),(311,962),(311,978),(300,985)],orocl,32);torno([(302,1022),(312,1028),(312,1040),(302,1046)],orocl,32)
for i in range(8):
    origen(CABEZA@rotation(i*pi/4,'Y'))
    extrude([(-78,0),(78,0),(0,112 if i%2 else 138)],20,0,1038,284,oro);bola(0,1040+(116 if i%2 else 142),284,19,orocl,10)
    bola(0,1000,303,22 if i%2==0 else 15,['e23b4e','35c4b8','4b8df0','35c4b8'][i%4],10)
fin('Corona')

# ---------- mago ----------
origen(CABEZA)
ondeo=lambda a,j:[0,14,22,22,14,0][j]*cos(2*a)
torno([(280,952),(380,950),(452,962),(448,974),(380,966),(284,985)],'473096',36,None,ondeo)
def anillo(y,r,x,z):return (y,r,x,z)
sec=[(955,302,0,0),(1080,284,0,-4),(1200,226,6,-14),(1330,146,20,-34),(1440,92,48,-62),(1515,52,92,-84),(1550,22,140,-92),(1556,2,162,-92)]
n=24;pts=[(x+r*sin(2*pi*i/n),y,z+r*cos(2*pi*i/n)) for y,r,x,z in sec for i in range(n)]
push(pts,[((j-1)*n+i,(j-1)*n+(i+1)%n,j*n+(i+1)%n,j*n+i) for j in range(1,len(sec)) for i in range(n)],'5a3db8',0,0,0)
torno([(300,972),(310,978),(305,1038),(290,1042)],oro)
def lucero(a,y,r,t,c=orocl):
    inc=-.30
    origen(CABEZA@rotation(a,'Y')@Matrix.Translation((0,y,r))@rotation(inc,'X'))
    extrude([(t*(1 if i%2==0 else .45)*sin(i*pi/5),t*(1 if i%2==0 else .45)*cos(i*pi/5)) for i in range(10)],10,0,0,0,c)
lucero(0,1130,266,50);lucero(1.15,1205,228,32,'8ff0ff');lucero(-1.2,1110,274,34,'ffd0f0');lucero(2.3,1120,270,40);lucero(-2.3,1230,216,34,'8ff0ff');lucero(3.14,1140,274,30,'ffd0f0');lucero(-.45,1290,172,26,'8ff0ff')
origen(CABEZA);bola(166,1552,-92,26,orocl,10)
fin('Mago')

# ---------- dino ----------
origen(CABEZA)
verde='4faf46';claro='c9e66b';pua='ff9a3a'
rim=casco(322,922,verde,722,(0,-.42,1),1.02)
aro(rim,13,claro,715)
arriba=[p for p in rim if p.y>rim[0].y-1e9 and p.y>1010]
for p in arriba:
    if abs(p.x)<225:cono(p+Vector((0,2,2)),p+Vector((0,-40,10)),15,blanco,6)
for s in (-1,1):
    bola(s*118,1222,122,62,verde,14);bola(s*122,1236,150,44,blanco,12);bola(s*124,1240,184,21,negro,10);bola(s*117,1250,201,7,blanco,6)
    bola(s*36,1172,262,11,'2f7a34',8)
for j in range(6):
    a=.05+j*.36;d=Vector((0,cos(a),-sin(a)));c0=Vector((0,922,0))+d*314
    cono(c0,c0+d*(92-abs(j-2)*9)+Vector((0,14,0)),46-3*abs(j-2),pua,4)
fin('Dino')
origen(S)
cola=[(0,318,-88,74),(0,268,-170,64),(0,214,-252,50),(4,178,-332,35),(12,176,-404,20),(20,198,-458,4)]
n=12;pts=[]
for x,y,z,r in cola:
    for i in range(n):a=i*2*pi/n;pts.append((x+r*cos(a),y+r*sin(a)*.95,z+r*sin(a)*.35))
push(pts,[((j-1)*n+i,(j-1)*n+(i+1)%n,j*n+(i+1)%n,j*n+i) for j in range(1,len(cola)) for i in range(n)],verde,0,0,0)
for j in range(5):
    x,y,z,r=cola[j];cono((x,y+r*.8,z+4),(x,y+r*.8+46-5*j,z-18),24-3*j,pua,4)
fin('Cola')

# ---------- astronauta ----------
origen(CABEZA)
rim=casco(338,918,blanco,700,(0,-.16,1),1.04)
aro(rim,17,oro,698);aro([p*1.0+Vector((0,0,-16)) for p in rim],15,'c9d3e0',698)
for s in (-1,1):
    origen(CABEZA@Matrix.Translation((s*334,905,-20))@rotation(s*pi/2,'Y'))
    disk(0,0,0,72,34,'c9d3e0',18);disk(0,0,14,52,30,rojo,18);disk(0,0,28,22,16,blanco,12)
origen(CABEZA)
cono((-150,1200,-60),(-168,1370,-80),9,'9aa7ba',8,7);bola(-169,1384,-81,24,rojo,10)
for a in (-.32,.32):
    origen(CABEZA@Matrix.Translation((0,918,0))@rotation(a,'Z'))
    pts=[];fs=[]
    for j in range(13):
        t=-.28+j*.19
        for x in (-19,19):pts.append((x,342*cos(t),-342*sin(t)))
        if j:fs.append((2*j-2,2*j-1,2*j+1,2*j))
    push(pts,fs,rojo if a<0 else '2f6fd6',0,0,0)
fin('Astronauta')

# ---------- leyenda ----------
origen(CABEZA)
torno([(284,948),(300,955),(298,1050),(268,1150),(190,1222),(80,1250),(1,1254)],oro,32)
torno([(298,945),(318,955),(318,1000),(298,1010)],orocl,32)
extrude([(-46,0),(46,0),(30,92),(0,142),(-30,92)],22,0,952,318,orocl);bola(0,1022,330,27,'35d6cc',12)
for s in (-1,1):
    for j in range(5):
        origen(CABEZA@Matrix.Translation((s*304,1000+j*9,-14*j))@rotation(s*(-1.02+j*.25),'Z')@rotation(s*.35,'Y'))
        L=265-j*30
        extrude([(-23,0),(23,0),(29,L*.55),(15,L*.9),(0,L),(-15,L*.9),(-29,L*.55)],12,0,0,0,[blanco,'eaf4ff'][j%2])
    origen(CABEZA);bola(s*306,1000,0,38,orocl,12)
cres=[]
origen(CABEZA)
for j in range(11):
    a=-.62+j*.205;d=Vector((0,cos(a),-sin(a)));p=Vector((0,955,0))+Vector((0,d.y*292,d.z*296))
    L=92+66*sin(pi*(j+1)/12);cono(p,p+d*L+Vector((0,0,-36)),33,[rojo,'f0563f'][j%2],6,9)
fin('Leyenda')

# ---------- primaria ----------
origen(S@Matrix.Translation((-266,902,30))@rotation(1.32,'X')@rotation(.12,'Z'))
drum(0,0,0,15,15,250,'ffc52e',6);drum(0,140,0,15,4,34,'ffe0ae',6);drum(0,160,0,5,1,10,negro,6);drum(0,-131,0,16,16,16,'c3ccd8',8);drum(0,-148,0,15,15,22,'ff8fa3',8)
fin('Lapiz')
origen(S@Matrix.Translation((84,556,139))@rotation(.22,'Y'))
for i in range(10):
    a=i*pi/5;box(31*cos(a),31*sin(a),0,20,20,6,'6cc4f2',a)
disk(0,0,2,33,7,'6cc4f2',20);disk(0,0,5,22,7,blanco,18);disk(0,0,9,11,6,'6cc4f2',14)
for s in (-1,1):box(s*13,-46,-2,16,46,4,['6cc4f2',blanco][s>0],s*.22)
fin('Escarapela')

for o in bpy.context.scene.objects:
    for p in o.data.polygons:p.use_smooth=True
    o.data.set_sharp_from_angle(angle=math.radians(38))
bpy.ops.export_scene.gltf(filepath=str(root/'trajes.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)
for o in bpy.context.scene.objects:print('PIEZA',o.name,len(o.data.polygons))
