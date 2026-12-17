"""Montañas de los Números. Ejecutar en Blender sin abrir una escena de trabajo."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from taller import *
bpy.ops.wm.read_factory_settings(use_empty=True)
rng.seed(34)
snow='f5fcff'; ice='b9e1ed'; petrol='11606a'; spruce='168579'; tile='bf3944'
# Refugio de Alena
box(0,.42,0,7.6,1,5.7,rock)
box(0,2.4,0,7.35,3.55,5.42,'ffd081')
extrude([(-3.7,0),(3.7,0),(0,3.4)],5.42,0,4.12,0,wood)
for s in [-1,1]:
    origen(frame(turn=0 if s==1 else pi))
    for x in [-3.59,-1.31,1.31,3.59]:
        box(x,2.38,2.73,.24,3.77,.23,oak)
        for y in [1,3.6]:box(x,y,2.73,.31,.13,.32,honey)
    for y in [.78,3.74,4.17]:box(0,y,2.74,7.6,.22,.26,oak)
    for x in [-2.46,2.46]:
        window(x,1.45,2.77,1.18,petrol);planter(x,1.43,2.78,1.33)
        lamp(x*.65,2.6,2.81)
    doorway(.35,2.8,petrol)
    for j in range(-4,5):
        x=j*.65
        box(x,4.02,2.9,.22,.22,.09,cream,pi/4)
    for r,z,c in [(1.22,2.77,ink),(1.12,2.88,gold),(1,2.99,night),(.9,3.07,cream)]:
        disk(0,5.57,z,r,.16,c,24)
    for i in range(12):
        a=i*pi/6
        box(.77*sin(a),5.57+.77*cos(a),3.17,.066,.165,.06,oak,-a)
    beam(0,5.57,.48,5.98,3.19,.10,.06,rose)
    beam(0,5.57,-.37,5.79,3.2,.11,.07,night)
    disk(0,5.57,3.26,.102,.09,gold)
    origen(frame(turn=s*pi/2))
    for x in [-1.35,1.35]:window(x,1.34,3.69,1.25,petrol)
    for y in [.78,3.74]:box(0,y,3.7,5.47,.21,.25,oak)
    origen()
    for z in [3.45,-3.45]:
        beam(0,7.67,s*4.57,3.49,z,.55,.37,oak)
        beam(0,7.7,s*4.57,3.52,z*1.052,.19,.08,gold)
        beam(3.59*s,2.91,4.32*s,3.9,z*.82,.19,.25,oak)
    beam(0,7.7,s*4.59,3.5,0,.42,6.92,tile)
    beam(0,7.96,s*4.59,3.76,0,.22,6.96,snow)
    for j in range(16):
        z=-3.21+j*.427
        drum(s*4.49,3.42,z,.023,.17,rng.uniform(.45,1.28),ice,6)
box(0,7.98,0,.46,.32,7.4,tile)
box(-2.39,6.81,-1.35,.95,2.6,.94,oak)
for y,c in [(7.74,honey),(8.13,tile),(8.32,snow)]:box(-2.39,y,-1.35,1.22,.19,1.2,c)
drum(0,8.43,0,1.1,.94,.66,petrol,8)
for i in [-.61,.61]:
    for j in [-.61,.61]:box(i,9.48,j,.16,1.62,.16,wood)
drum(0,9.47,0,.59,.26,.85,gold);drum(0,9.06,0,.65,.62,.12,sand);drum(0,8.94,0,.17,.17,.22,ink)
drum(0,11,0,1.36,.12,1.78,tile,8);drum(0,11.32,0,1.02,.09,1.48,snow,8)
drum(0,12.43,0,.066,.066,1.64,gold)
extrude([(0,0),(1.71,.45),(0,.93)],.073,0,12.18,0,rose)
star(.5,12.66,.05,.27,cream)
finish('refugio')
# Rueda hidráulica de paletas
for z in [-.64,.64]:
    for i in range(12):
        a=i*pi/6;b=a+pi/6
        beam(2.68*cos(a),2.68*sin(a),2.68*cos(b),2.68*sin(b),z,.29,.23,oak)
        beam(0,0,2.71*cos(a),2.71*sin(a),z,.18,.22,honey)
        disk(2.68*cos(a),2.68*sin(a),z+.15,.112,.09,gold,6)
        if z<0:box(2.88*cos(a),2.88*sin(a),0,.18,.64,1.8,tile,a)
disk(0,0,0,.65,1.76,petrol);disk(0,0,1,.53,.29,gold);star(0,0,1.17,.46,cream)
finish('rueda')
# Salto de agua entre columnas de basalto
for i in range(19):
    x=(-1 if i%2 else 1)*(2.42+i//2*.83)
    y=12.7-.95*abs(x)+rng.uniform(-1.8,1.8)
    z=rng.uniform(-4,-1.82)
    drum(x,(y-17)/2,z,2.92,1.99,y+17,rng.choice(['566086','686694','7890ad']),7)
    drum(x,y,z,2.12,1.83,.83,ice,7);drum(x,y+.41,z,2,1.75,.46,snow,7)
    if i%3:
        for j in range(3):
            drum(x,y+1+j*1.26,z,1.55-.34*j,0,3,petrol,8)
            drum(x,y+1.54+j*1.26,z,1.3-.34*j,0,2.21,snow,8)
box(0,-3.63,-5.08,6.7,27.14,6.94,night)
for i in range(23):
    x=-3.52+i*.32
    drum(x,.32,1.2+.19*sin(x*3),.66,.39,rng.uniform(.4,1.35),ice if i%2 else snow,7)
finish('salto')
# Paso de montaña. Coordenada z sobre el eje del tablero, nivelado en Three.
L=hypot(27,55)
for j in range(96):
    z=L*(j+.5)/96
    box(0,-.154,z,4.24,.30,L/96-.012,[wood,'cc8049','b96236',honey][j%4])
    if j%6==2:
        for s in [-1,1]:box(s*.36,.004,z,.84,.012,.188,cream,turn=.58*s)
for s in [-1,1]:
    for y,c in [(-.41,night),(.57,tile),(1.06,sand)]:box(s*1.919,y,L/2,.16,.158,L,c)
    for j in range(17):
        z=j*L/16
        box(s*1.914,.39,z,.29,1.55,.29,petrol)
        box(s*1.914,1.24,z,.37,.2,.37,gold)
        drum(s*1.914,1.49,z,.33,.015,.36,tile,4)
        if j%2==1:
            box(s*1.56,-8.68,z,.51,17,.56,oak)
            for k in [-1,1]:
                origen(frame(s*1.56,0,z,pi/2))
                beam(0,-3.66,3.26*k,-.48,0,.39,.37,wood)
                origen()
            box(0,-.71,z,4.34,.41,.59,petrol)
    for j in range(32):
        z=(j+.5)*L/32
        origen(frame(s*1.94,0,z,pi/2))
        extrude([(0,-.97),(.73,0),(-.73,0)],.045,0,-.12,0,[gold,rose,aqua,cream][j%4]);origen()
for z in [2,L-5.5]:
    for s in [-1,1]:
        box(s*2,2.44,z,.38,5.42,.42,petrol)
        for y in [1.82,4.16,4.73]:box(s*2,y,z,.5,.17,.55,gold)
        beam(s*1.99,3.52,s*1.11,4.41,z,.24,.32,wood)
        beam(0,6.03,s*2.96,4.55,z,.32,1.86,tile)
        beam(0,6.23,s*2.96,4.75,z,.18,1.87,snow)
        lamp(s*2,3,z+.23)
    box(0,4.59,z,5.12,.4,.5,oak)
    for side in [-1,1]:
        disk(0,5,z+.27*side,.91,.31,gold);disk(0,5,z+.47*side,.77,.12,night);star(0,5,z+.57*side,.65,cream)
finish('pasarela')

# Anillo de roca y sendero de los diez números
for i in range(50):
    a=i*2*pi/50
    origen(frame(24*sin(a),0,24*cos(a),a))
    y=rng.uniform(-3,-1.5)
    drum(0,(y-17)/2,0,2.87,1.96,y+17,rng.choice(['6e729b','6289a5','727ba4']),7)
    drum(0,y-.1,0,2,1.87,.62,ice,7)
    if i not in [46,47,48,12,13]:
        box(0,.43,-.52,.22,1.12,.22,oak)
        box(0,1.01,-.52,.33,.17,.32,snow)
        for j in [.31,.82]:box(1.46,j,-.7,3.06,.14,.15,honey,turn=.063)
    if i in [1,4,8,10,15,17,21,24,26,34,36,38,41,43,45]:
        r=rng.uniform(1.5,3.1)
        drum(0,-1,1.27,.5,.24,6,oak,8)
        for j in range(3):
            h=1.03+r*.78*j
            drum(0,h,1.27,r*(1-j*.19),.04,1.8*r,petrol if j!=1 else spruce,9)
            drum(0,h+.41*r,1.27,r*(.82-j*.16),.03,1.33*r,snow,9)
    for k in range(3):
        x=rng.uniform(-1.24,1.24);z=rng.uniform(-2.5,-1)
        drum(x,.02,z,.48,.31,.2,snow,7)
        if k==1:plant(x,.24,z,.22,[rose,gold,lilac][i%3])
origen()
finish('cornisa')
# Cumbres con nieve irregular y laderas facetadas
for x,z,r,h in [(-42,-68,39,54),(-1,-90,58,93),(38,-75,46,63),(100,-53,54,79),(134,2,59,53),(-6,-51,28,36),(24,-44,20,32)]:
    n=13
    ring=[(sin(i*2*pi/n),cos(i*2*pi/n),rng.uniform(.78,1.11),rng.uniform(.56,.8)) for i in range(n)]
    def point(i,k):
        u,v,q,t=ring[i%n];f=[0,.4,t,.93,1][k]
        return (f*r*.12+u*q*r*(1-f)**.79,h*f,v*q*r*(1-f)**.79)
    for i in range(n):
        for j in range(4):
            c=rng.choice(['657daa','59769c','738abd'] if j<2 else [ice,snow,'e5ecfa'])
            push([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],[(0,1,2),(0,2,3)] if j<3 else [(0,1,2)],c,x,-14,z)
finish('cumbres')
bpy.ops.export_scene.gltf(filepath=str(root/'montes.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)
