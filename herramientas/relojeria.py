"""Torre del Timbre. Blender en segundo plano, eje vertical Y en el GLB."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from taller import *
bpy.ops.wm.read_factory_settings(use_empty=True)
rng.seed(121)
nav='222a56'; azul='285581'; tur='169c9e'; uva='73388d'; bronce='ad512c'; coral='ed4842'; sol='ffd864'
def aro(r,b,y,c,n=64):
    ps=[(q*sin(i*2*pi/n),y,q*cos(i*2*pi/n)) for q in [r,b] for i in range(n)]
    push(ps,[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],c,0,0,0)
def campana():
    for y,r,b,h,c in [(0,.21,.19,.36,bronce),(-.27,.65,.21,.36,sol),(-.86,.81,.64,.9,gold),(-1.38,1.06,.81,.22,sol),(-1.56,1.11,1.09,.16,bronce),(-1.67,1.07,1.12,.09,sol),(-1.82,.19,.2,.36,honey)]:
        drum(0,y,0,r,b,h,c,24)
    drum(0,-1.16,0,.84,.82,.088,cream,24)
    for k in range(10):
        origen(frame(0,0,0,k*pi/5));star(0,-.83,.75,.2,cream)
    origen()
campana();finish('timbre')
# Carátula esmaltada y piezas con pivote en el centro del eje.
for r,z,c in [(2.36,0,nav),(2.21,.14,gold),(2.04,.27,bronce),(1.97,.32,cream),(1.48,.36,azul),(1.43,.38,nav)]:
    disk(0,0,z,r,.19,c,48)
for j in range(60):
    a=j*pi/30
    box(1.74*sin(a),1.74*cos(a),.45,.115 if j%5==0 else .046,.352 if j%5==0 else .13,.06,nav,-a)
    if j%5==0:star(1.19*sin(a),1.19*cos(a),.5,.148,sol)
finish('esfera')
box(0,.55,0,.11,1.77,.096,sol);box(0,1.43,0,.33,.33,.12,sol,pi/4)
disk(0,0,0,.19,.19,coral)
finish('aguja')
for j in range(16):
    a=j*pi/8;box(sin(a),cos(a),0,.233,.329,.24,gold,-a)
for r,z,c in [(1.015,0,bronce),(.92,.07,sol),(.81,.13,nav),(.39,.16,bronce),(.32,.2,gold),(.18,.25,tur)]:disk(0,0,z,r,.136,c,32)
for j in range(8):
    a=j*pi/4;box(.58*sin(a),.58*cos(a),.22,.113,.493,.1,gold,-a)
finish('rueda')
# Plataforma de cuerda. Los dientes giran bajo la superficie horizontal.
for i in range(18):
    origen(frame(0,0,0,i*pi/9))
    box(0,-.39,1.93,.41,.51,.51,gold)
    box(0,-.123,1.91,.38,.036,.44,sol)
origen()
for y,r,b,h,c in [(-.89,1.04,1.65,.55,nav),(-.59,1.9,1.87,.22,bronce),(-.36,1.86,1.86,.25,nav),(-.185,1.9,1.9,.15,sol),(-.055,1.74,1.74,.11,tur)]:drum(0,y,0,r,b,h,c,36)
aro(1.36,1.28,.01,cream)
for i in range(8):
    a=i*pi/4;origen(frame(0,0,0,a));box(0,.015,1.52,.14,.025,.14,sol,0,pi/4)
origen();finish('salto')
# Terraza de marquetería con una rosa de los vientos en el centro.
for j,color in enumerate([coral,tur,uva]):
    for y,r,b,h,c in [(-1.83,10.8,12.78,1.49,nav),(-1.03,13,13,.21,sol),(-.57,12.88,12.88,.74,color),(-.15,13.13,13.13,.23,gold),(-.068,13,13,.136,nav)]:drum(0,y,0,r,b,h,c,72)
    for i in range(36):
        a=i*pi/18
        def sector(r,q,h,c):
            push([(t*sin(u),h,t*cos(u)) for u,t in [(a,r),(a,q),(a+pi/18,q),(a+pi/18,r)]],[(0,1,2,3)],c,0,0,0)
        sector(2.35,10.65,.005,[['df9460','eaa268'],['9acbd3','a6d7da'],['cf99c6','e0accd']][j][i%2])
        sector(11.35,12.73,.005,cream if i%2 else sand)
        origen(frame(0,0,0,a))
        box(0,.012,10.99,.34,.016,.34,sol,0,pi/4)
        if i%3==0:
            for y,r,b,h,c in [(.36,.48,.44,.72,cream),(.77,.5,.5,.15,gold),(.94,.45,.25,.18,nav),(1.15,.22,.03,.26,sol)]:drum(0,y,12.83,r,b,h,c,8)
        box(0,.32,12.86,2.32,.59,.35,azul,0,0)
        box(0,.62,12.86,2.34,.09,.41,sol)
        origen()
    for r,q,c in [(2.36,2.22,sol),(10.66,10.53,sol),(11.43,11.32,sol),(8.35,8.26,cream),(6.6,6.54,cream)]:aro(r,q,.012,c,72)
    for i in range(8):
        origen(frame(0,0,0,i*pi/4)@rotation(-pi/2,'X'))
        for s,c in [(-1,sol),(1,cream)]:extrude([(0,0),(.45*s,.54),(0,2 if not i%2 else 1.32)],.014,0,0,.013,c)
    origen()
    # Arco del reloj y campanarios laterales
    arch(0,0,-8.48,4.86,5.4,1.1,nav);arch(0,0,-7.91,4.42,5.18,.23,color)
    for s in [-1,1]:
        x=s*2.15
        for y,w,h,c in [(2.07,.72,4.14,azul),(.44,.99,.88,nav),(.94,.96,.16,gold),(3.57,.88,.28,gold),(4.12,1,.3,nav)]:box(x,y,-7.6,w,h,.97,c)
        for i in range(3):box(x+(i-1)*.19,2.28,-7.091,.061,2.22,.07,sol)
        for a in [.5,1.02,1.54]:
            origen(frame(0,0,0,-s*a));z=-12.86
            for y,r,b,h,c in [(2.35,.89,.78,4.7,cream),(4.71,1.15,1.15,.31,nav),(4.97,1.21,1.21,.19,gold),(7.61,1.41,1.26,.32,nav),(8.83,1.57,.19,2.21,color),(9.96,.23,.18,.33,sol)]:
                drum(0,y,z,r,b,h,c,12)
            for d in [-1,1]:drum(d*.85,6.21,z,.165,.165,2.49,azul,8)
            arch(0,1.67,z+.76,.91,2.36,.19,azul);arch(0,1.84,z+.86,.68,1.96,.13,color)
            star(0,2.96,z+.97,.32,sol)
        origen()
    finish('sala'+str(j))
# Fachada de la torre sobre el arcoíris.
for y,r,b,h,c in [(4.3,13.99,12.5,8.6,azul),(8.9,13,13,.78,gold),(37.4,11.5,8.8,56.4,cream),(66,11.8,12.1,2.1,nav),(67.54,12.16,12.16,.95,sol),(77.8,13.2,12.4,1.64,nav),(82.5,13.32,6,8.24,coral),(90.45,7.76,.51,8,coral),(95.2,.56,.46,3.6,gold)]:
    drum(0,y,0,r,b,h,c,40)
for j in range(10):
    origen(frame(0,0,0,j*pi/5))
    for y,z in [(18,11.34),(36.2,10.46),(54.4,9.56)]:
        arch(0,y-6,z,4.61,12,.55,nav);arch(0,y-5.7,z+.34,3.71,11.02,.42,tur)
        box(0,y-.79,z+.58,.31,9.82,.29,nav);box(0,y+.45,z+.61,3.82,.36,.29,nav)
    drum(0,72.6,10.28,.96,.82,9.53,cream,12)
    drum(0,77.14,10.28,1.48,1.52,1.04,gold,12)
origen()
for y,r in [(27,11.74),(45,10.85),(63,9.99)]:
    drum(0,y,0,r,r,1.88,nav,40);drum(0,y+.96,0,r+.16,r+.16,.59,gold,40)
finish('fachada')
bpy.ops.export_scene.gltf(filepath=str(root/'relojeria.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)

