"""Blender 5.3 --background --factory-startup --python herramientas/bosque.py"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from taller import *
bpy.ops.wm.read_factory_settings(use_empty=True)
rng.seed(458)
azul='23385d';teal='138a99';menta='60ddbe';mor='653d8d';berry='be355a'
paleta=['fb5560','4396ea','20c894','ff9539','ae62ed']
cantos=[berry,'2763af','138371','d7562a','7642ab']
tinta='372a4b'
def bola(x,y,z,w,h,d,c,n=10):
    puntos=[]; caras=[]
    for j,(radio,alto) in enumerate([(.015,-1),(.70,-.78),(.97,-.32),(1,.16),(.78,.68),(.36,.94),(.015,1)]):
        for i in range(n):
            a=(i+j%2*.34)*2*pi/n; k=j*n+i;v=j*n+(i+1)%n
            puntos.append((w*radio*sin(a),h*alto,d*radio*cos(a)))
            if j:caras.extend([(k-n,v-n,k),(v-n,v,k)])
    push(puntos,caras,c,x,y,z)
def estrella(x,y,z,r,c):
    extrude([(r*(1 if i%2==0 else .51)*sin(-i*pi/5),r*(1 if i%2==0 else .51)*cos(i*pi/5)) for i in range(10)],.13,x,y,z,c)
def tomo(x,y,z,a,b,c):
    box(x,y+b/2,z,a,b,.42,c)
    for j in [.14,.81]:box(x,y+b*j,z+.217,a,.034,.025,gold)
    if b>.53:box(x,y+b/2,z+.219,a*.61,.105,.028,cream)
def libro(x,y,z,k):
    for s in [-1,1]:
        for altura,grosor,ancho,c in [(0,.175,1.02,berry),(.11,.038,1.024,gold),(.228,.21,.946,cream),(.32,.05,.93,chalk)]:
            box(x+s*k*.934,y+altura*k,z,ancho*1.945*k,grosor*k,1.67*k,c,s*.148)
        for j in range(3):box(x+s*k*.936,y+(.36+.046*j)*k,z+(.4-j*.34)*k,1.11*k,.018*k,.09*k,'d4ad79',s*.148)
        box(x+s*k*.95,y+.2*k,z+.79*k,1.69*k,.027*k,.034*k,sand,s*.148)
    disk(x,y-.04*k,z,.19*k,1.72*k,berry)
    star(x,y-.04*k,z+.875*k,.145*k,gold)
    box(x+.53*k,y+.086*k,z+.916*k,.185*k,.511*k,.042*k,teal)
def farol(x,y,z,k=1):
    drum(x,y,z,.23*k,.29*k,.63*k,'ffde62',6)
    for j in [-1,1]:
        drum(x,y+j*.33*k,z,.35*k,.35*k,.083*k,azul,6)
        for q in [-1,1]:box(x+j*.173*k,y,z+q*.163*k,.041*k,.62*k,.04*k,azul)
    drum(x,y+.51*k,z,.381*k,.062*k,.29*k,teal,6)
    bola(x,y-.47*k,z,.093*k,.135*k,.093*k,gold,6)
def pluma(x,z,h,r,c):
    drum(x,h/2-.35,z,r,r,h+.7,c,6)
    drum(x,h+1.04*r,z,r,.28*r,r*2.08,'ffe2a9',6)
    drum(x,h+2.49*r,z,r*.28,.005,r*.82,c,6)
    for dy,ancho in [(.62,.16),(.99,.06),(h-.39,.09)]:
        drum(x,dy,z,r+.023,r+.023,ancho,gold,6)
    box(x+r*.46,h*.5+.28,z+.87*r,r*.094,h-1.66,.04,cream)
# Biblioteca en el tronco. Dos galerías de lomos y vidrieras, con balcón.
drum(0,2.34,0,3.05,2.37,6.2,'814448',16)
drum(0,6.57,0,2.374,1.42,3.08,'824349',16)
for i in range(12):
    a=i*pi/6;origen(frame(turn=a))
    if i:
        drum(0,.64,2.64,.82,.37,2.49,'945042',7)
        bola(0,.05,2.99,.67,.53,1.11,'a65a45',7)
    origen(frame(turn=a)@frame(0,0,2.93))
    if i in (0,3,6,9):
        arch(0,.13,0,2.414,3.24,.39,'5d3544')
        arch(0,.19,.2,2.15,3.01,.18,honey)
        doorway(.36,.266,teal)
        for s in [-1,1]:
            lamp(s*1.21,2,.01)
            plant(1.52*s,.37,.78,.31,rose)
    elif i%3:
        box(0,1.82,.117,1.27,2.68,.57,tinta)
        for j in range(4):
            box(0,.65+j*.8,.24,1.36,.115,.68,wood)
            if j==3:break
            for k in range(5):tomo((k-2)*.233,.709+j*.8,.34,.215,rng.uniform(.456,.688),rng.choice(paleta+[teal]))
        for s in [-1,1]:box(s*.65,1.82,.26,.09,2.55,.61,honey)
    origen(frame(turn=a)@frame(0,0,2.3))
    if i%2==0:
        disk(0,4.703,.05,.827,.31,ink,20)
        disk(0,4.703,.23,.756,.17,gold,20)
        disk(0,4.703,.331,.64,.064,'136e86',20)
        for j in range(8):box(0,4.703,.377,1.29,.033,.046,cream,j*pi/4)
        disk(0,4.703,.423,.423,.06,teal)
        estrella(0,4.703,.498,.355,lit)
    else:
        for j in [-1,1]:box(.358*j,4.55,0,.225,2.417,.276,'a45643',j*.103)
    origen(frame(turn=a))
    for j in [0,pi/12]:
        origen(frame(turn=a+j))
        drum(0,6.29,3.23,.061,.062,.936,wood,6)
        bola(0,6.83,3.23,.097,.108,.097,lit,6)
origen()
for y,r,b,h,c in [(3.36,3.92,3.92,.16,ink),(3.51,3.94,3.31,.25,teal),(3.75,3.32,2.55,.24,'19acc0'),(3.89,2.69,2.69,.062,gold),(5.83,2.56,3.65,.39,wood),(6.03,3.65,3.65,.15,gold),(6.74,3.32,3.32,.107,wood)]:
    drum(0,y,0,r,b,h,c,24)
for i in range(8):
    a=i*pi/4;origen(frame(turn=a))
    beam(.22,6.36,4.76,9.57,0,1.161,1.164,'8d4a45')
    beam(3.12,8.26,4.45,8.57,0,.437,.45,wood)
    if i%2==0:
        box(4.3,7.2,0,.052,2.5,.052,honey);farol(4.3,5.85,0,1.28)
origen()
for j,(r,y,n,k) in enumerate([(5.35,9.58,11,2.79),(3.64,11.88,8,2.64),(1.63,13.85,4,2.35)]):
    for i in range(n):
        a=(i+j*.39)*2*pi/n
        x=sin(a)*r;z=cos(a)*r;h=y+rng.uniform(-.46,.52)
        bola(x,h,z,k,1.99,k,['117983','31b884','72c662','009b96','449b67'][(i+j*2)%5])
        if j==0:
            for u in range(3):
                X=x+sin(a+u*.385)*1.73;Z=z+cos(a+u*.385)*1.73;H=h-rng.uniform(1.24,2.45)
                bola(X,H,Z,.51,1.04,.48,['a1d33e','51bc76','06857d'][u],7)
                if u!=2:bola(X,H-1.05,Z,.17,.24,.17,'ffbd46',6)
drum(0,14.83,0,1.26,1.09,2.79,cream,10)
for j in range(8):
    origen(frame(turn=j*pi/4)@frame(0,15.19,1.13))
    arch(0,-.31,0,.537,.764,.09,teal)
origen()
drum(0,16.08,0,1.64,.6,1.12,berry);drum(0,17.4,0,.715,.01,1.9,'f36c58')
bola(0,18.45,0,.184,.184,.18,gold)
estrella(0,18.92,0,.49,gold)
finish("biblioteca")
# Portal de dos lápices con un libro desplegado sobre el arco.
for s in [-1,1]:
    pluma(s*2.63,0,5.31,.516,berry if s<0 else teal)
    drum(s*2.63,.08,0,.782,.69,.857,azul,8)
    drum(s*2.63,.57,0,.747,.742,.12,gold,8)
    beam(s*2.53,3.16,s*1.31,4.59,0,.26,.46,honey)
    box(s*1.94,3.855,.355,.04,1.28,.04,honey)
    farol(s*1.94,3.089,.347,.86)
    for j in range(4):plant(s*(2.639+.26*j),.35,.819-j*.21,.23,paleta[j])
for i in range(12):
    a,b=i*pi/12,(i+1)*pi/12
    for y,h,c in [(3.447,.412,azul),(3.708,.057,gold)]:
        beam(2.76*cos(a),y+1.47*sin(a),2.76*cos(b),y+1.47*sin(b),0,h,.641,c)
    star(2.74*cos(a),3.49+1.45*sin(a),.35,.107,lit)
libro(0,5.143,0,.963)
for j in [-1,0,1]:estrella(.834*j,6.19-.282*abs(j),.216,.58-.284*abs(j),gold)
finish("portico")
# Cinco esculturas sobre pilas de cuentos.
for i,l in enumerate("AEIOU"):
    c=paleta[i];b=cantos[i]
    for j in range(3):
        origen(frame(turn=[.08,-.29,.05][j]))
        y=.067+.475*j;w=3.3-.31*j;d=2.216-.167*j
        box(0,y,0,w-.14,.475,d-.108,'fff3c8')
        for s in [-1,1]:
            box(0,y+s*.196,0,w,.092,d,b if j!=1 else azul)
            box(s*w*.5,y,0,.141,.45,d,b)
            for yy in [-.073,.069]:box(0,y+yy,s*(d*.5-.047),w-.065,.016,.03,'cea87b')
        box(-.691+.512*j,y-.22,d/2+.02,.248,.374,.04,c)
    origen()
    drum(0,1.346,0,1.132,1.132,.154,azul,20)
    drum(0,1.46,0,1.16,1.117,.123,gold,20)
    if l=='A':
        drum(0,2.451,0,.325,.204,2.1,wood)
        for j in [-1,1]:
            beam(0,2.16,j*.84,2.88,0,.25,.25,oak)
            bola(j*.739,3.12,0,.863,.846,.736,'3eb875')
        bola(0,3.76,0,1.171,1.04,.984,'91ce45')
        for a,v in [(-.93,3.1),(-.36,3.78),(.54,3.48),(.341,4.17),(.357,2.985)]:
            bola(a,v,.788,.181,.196,.187,c)
            box(a+.074,v+.21,.793,.176,.069,.09,moss,.45)
    elif l=='E':
        drum(0,2.12,0,.1,.08,1.36,honey)
        for z,r,col in [(0,1.59,'e57b28'),(.129,1.465,'ffce27'),(.267,1.16,'ffe655')]:estrella(0,3.026,z,r,col)
        for s in [-1,1]:star(1.09*s,3.926+.19*s,.16,.27,cream)
    elif l=='I':
        for j in range(13):
            a=pi+j*pi/12
            box(.868*cos(a),2.683+.868*sin(a),0,.606,.311,.72,rose,a)
        for s in [-1,1]:
            box(.868*s,3.19,0,.606,1.12,.72,rose)
            box(.868*s,3.982,0,.608,.572,.724,'d4f1fa')
            box(.868*s,3.738,0,.631,.09,.754,azul)
            extrude([(-.096,.41),(-.21,-.032),(-.036,-.02),(-.08,-.427),(.231,.11),(.035,.1),(.15,.41)],.093,.264*s,4.38,.117,gold,rotation(-s*.54,'Z'))
    elif l=='O':
        bola(0,2.448,0,.917,.951,.726,wood)
        bola(0,2.329,.471,.715,.71,.357,'ffd693')
        for s in [-1,1]:
            bola(s*.749,4.211,0,.453,.46,.427,wood);bola(s*.762,4.221,.33,.289,.285,.17,'f29f7b')
            bola(s*.805,2.634,.161,.41,.572,.455,honey)
            bola(s*.651,1.864,.516,.49,.464,.527,wood)
            bola(s*.651,1.864,.961,.271,.261,.101,sand)
        bola(0,3.633,0,1.08,.93,.852,honey,14)
        bola(0,3.357,.696,.524,.39,.35,'ffe0a8')
        bola(0,3.511,1.016,.196,.141,.098,'492338')
        for s in [-1,1]:
            bola(s*.425,3.743,.787,.12,.167,.09,tinta)
            bola(s*.406,3.8,.863,.046,.055,.029,chalk,6)
            beam(0,3.268,.139*s,3.327,1.043,.024,.026,ink)
        drum(0,2.953,0,.904,.946,.234,berry)
    else:
        beam(0,3.71,.362,4.717,0,.148,.167,oak)
        for s in [-1,1]:
            origen(frame(.133,4.154,0)@rotation(-s*.318,'Z'))
            bola(s*.784,.162,0,.858,.392,.463,'70cd51')
        origen()
        for j in range(4):
            for k in range(j+1):
                bola((k-j/2)*.681,1.94+.581*j,.17*((j+k)%2),.444,.452,.46,['8f44c9','c176ec','a862fa'][(j+k)%3])
                bola((k-j/2)*.681-.113,2.106+.581*j,.373+.17*((j+k)%2),.087,.073,.053,'f5dfff',6)
    finish("cuento_"+l)
# Atril de Fran con un cuaderno abierto.
for s in [-1,1]:
    box(.63*s,.407,0,.136,1.452,.15,oak,.16*s)
box(0,1.10,0,1.948,.143,1.16,wood)
libro(0,1.355,0,.465)
for i,col in enumerate([teal,gold,rose]):tomo(.934+i*.217,0,.28,.193,.57+i*.124,col)
finish("atril")
# Setas para las orillas del camino y postes de lectura
for j in range(3):
    x,z,k=[(0,0,1),(.38,.1,.62),(-.22,.29,.449)][j]
    drum(x,.231*k,z,.134*k,.086*k,.56*k,cream,7)
    bola(x,.487*k,z,.319*k,.194*k,.319*k,[berry,'f2763f','ef4d69'][j],8)
    for i in range(4):
        bola(x+.168*k*sin(i*pi/2),.645*k,z+.168*k*cos(i*pi/2),.044*k,.044*k,.044*k,cream,5)
finish('setas')
drum(0,1.039,0,.082,.064,2.354,wood,7)
for y in [.225,1.68,1.92]:drum(0,y,0,.132,.132,.104,gold,7)
farol(0,2.237,0,.842)
finish("baliza")
bpy.ops.export_scene.gltf(filepath=str(root/'bosque.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)

