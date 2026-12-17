"""Blender --background --factory-startup --python herramientas/accesorios.py
Paneles de esmalte y costura. Coordenadas del pivote en metros, frente +Z en Three.js.
Cada insignia se hornea en una sola malla con color por vértice, sin texturas externas.
"""
import bpy, math
from math import sin,cos,pi
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
oro='fbb23a';luz='fff1af';lapis='14345c';pino='125460';turq='37dcca';vino='892d4c';rosa='ff5f82';blanco='fff8dc';cobre='a25229'
def color(h,f=1):
    return tuple(min(1,f*(int(h[i:i+2],16)/255)**2.2) for i in (0,2,4))+(1,)
v=[];c=[];caras=[]
def hornear(nombre):
    m=bpy.data.meshes.new(nombre);m.from_pydata(v,[],caras);m.update()
    a=m.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
    for i,t in enumerate(c):a.data[i].color=t
    obj=bpy.data.objects.new(nombre,m);bpy.context.collection.objects.link(obj)
    v.clear();c.clear();caras.clear()
def relieve(x,h,z,p,col,d,ang=0,filo=.14,frente=1):
    # Reborde oscuro, bisel y luz del canto superior
    off=len(v);n=len(p)
    for s,l,b in [(1,-.72,.56),(1,.22,.87),(1-filo,.50,1)]:
        for u,w in p:
            X=(u*cos(ang)-w*sin(ang))*s;Y=(w*cos(ang)+u*sin(ang))*s
            v.append((x+X,-z-frente*d*l,h+Y))
            c.append(color(col,b*(1.12 if Y>0 else .91)))
    def face(*a):caras.append(tuple(a if frente==1 else reversed(a)))
    face(*reversed(range(off,off+n)))
    for k in [off,off+n]:
        for j in range(n):
            a=k+j;b=k+(j+1)%n
            face(a,b,b+n,a+n)
    face(*range(off+2*n,off+3*n))
def el(x,h,z,r,col,d=.008,ry=None,ang=0,n=14,frente=1):
    relieve(x,h,z,[(r*cos(i*2*pi/n),(ry or r)*sin(i*2*pi/n)) for i in range(n)],col,d,ang,frente=frente)
def bar(x,h,z,w,t,col,ang=0,d=.009):
    a=w/2;b=t/2;s=.43*min(a,b)
    relieve(x,h,z,[(a,b-s),(a-s,b),(-a+s,b),(-a,b-s),(-a,-b+s),(-a+s,-b),(a-s,-b),(a,-b+s)],col,d,ang)
def estrella(x,h,z,r,col,n=4,d=.008,frente=1):
    pts=[]
    for j in range(n*2):
        a=pi/2+j*pi/n;R=r*(.39 if j%2 else 1)
        pts.append((R*cos(a),R*sin(a)))
    relieve(x,h,z,pts,col,d,frente=frente)
def pin(x,h,z,r,col=lapis):
    for i,(k,t) in enumerate([(1.07,cobre),(1,oro),(.79,col)]):
        el(x,h,z+r*.13*i,k*r,t,r*.26,n=20)
def flor(x,h,z,r,col):
    for i in range(6):
        a=pi*i/3
        el(x+cos(a)*r*.60,h+sin(a)*r*.6,z,.45*r,col,.28*r,.26*r,a,n=8)
    el(x,h,z+.15*r,r*.41,oro,.36*r,n=12)
    el(x-.06*r,h+.08*r,z+.32*r,.16*r,luz,.08*r,n=8)
def corazon(x,h,z,r,col,d):
    relieve(x,h,z,[(r*a,r*b) for a,b in [(0,-1),(.90,-.08),(1,.42),(.76,.82),(.32,.86),(0,.55),(-.32,.86),(-.76,.82),(-1,.42),(-.90,-.08)]],col,d)
# Santino. Brújula a juego con el broche y los tiradores.
for i,(r,col) in enumerate([(.077,vino),(.071,oro),(.061,lapis),(.054,pino)]):
    el(-.035,.495,-.237-i*.006,r,col,.016,n=24,frente=-1)
for j in range(8):
    a=pi/4*j
    el(-.035+.047*cos(a),.495+.047*sin(a),-.258,.0038,luz,.007,n=6,frente=-1)
estrella(-.035,.495,-.260,.056,luz,4,.008,-1)
estrella(-.035,.495,-.264,.040,oro,4,.007,-1)
el(-.035,.495,-.269,.014,turq,.009,n=8,frente=-1)
# Remaches y pasador
for sign in [-1,1]:
    el(-.035+sign*.101,.474,-.232,.011,oro,.014,n=8,frente=-1)
    bar(.009+.036*sign,.524,.133,.012,.05,oro,sign*.07,.012)
pin(-.106,.56,.122,.032)
estrella(-.106,.56,.135,.022,luz,4,.007)
hornear('santino')
# Kira conserva su collar rojo. Medalla de huella.
pin(.009,.147,.173,.022,pino)
el(.009,.143,.182,.008,blanco,.004,.006)
for dx in [-1,0,1]:
    el(.009+.008*dx,.155-.003*abs(dx),.182,.0033,luz,.004,.0045,n=8)
hornear('kira')
# Lola. Flor de esmalte en el centro del moño y corazón sobre el pecho.
flor(-.007,.308,.169,.018,blanco)
corazon(-.006,.117,.189,.023,vino,.008)
corazon(-.006,.118,.196,.019,oro,.007)
corazon(-.006,.119,.200,.013,rosa,.006)
hornear('lola')
# Papá. Escudo de montañas al amanecer.
pin(.13,1.038,.222,.055,lapis)
el(.145,1.055,.241,.012,oro,.008)
for x,h,s in [(.149,1.036,.021),(.117,1.046,.025)]:
    relieve(x,h,.244, [(-s,-s),(0.98*s,-s),(0,.63*s)],blanco if x<.13 else turq,.009)
bar(.13,1.013,.246,.061,.009,turq)
hornear('papa')
# Mamá. Bolsillo bordado del delantal.
bar(.002,.878,.217,.145,.123,vino,0,.024)
bar(.002,.88,.225,.132,.105,rosa)
bar(.002,.93,.231,.144,.017,blanco)
corazon(.002,.878,.233,.039,blanco,.009)
hornear('mama')
# Seño. Girasol con dos hojas.
for i in [-1,1]:el(.111+.032*i,.882,.202,.032,pino,.012,.016,i*.65,n=8)
flor(.111,.922,.214,.056,blanco)
hornear('seno')
# Abuelo. Estuche de brújula.
pin(.137,1.013,.184,.058,pino)
for i in [-1,1]:
    relieve(.137,1.013,.205,[(-.016,0),(.016,0),(0,.043)],rosa if i==1 else blanco,.009,.52+(pi if i<0 else 0))
el(.137,1.013,.21,.009,oro,.007)
hornear('abuelo')
# Abuela. Broche de lana en forma de flor.
flor(-.009,.894,.250,.052,rosa)
hornear('abuela')
# Tío. Reloj de latón con rueda dentada y esfera turquesa.
pin(.149,1.032,.227,.066,lapis)
for j in range(10):
    a=2*pi*j/10
    bar(.149+.045*cos(a),1.032+.045*sin(a),.25,.022,.017,oro,a)
el(.149,1.032,.255,.042,oro,.01,n=20)
el(.149,1.032,.261,.034,pino,.008,n=18)
bar(.15,1.044,.267,.009,.031,blanco)
bar(.16,1.027,.267,.027,.008,turq,-.5)
el(.15,1.032,.271,.007,luz,.006)
hornear('tio')
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'juego'/'insignias.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)

