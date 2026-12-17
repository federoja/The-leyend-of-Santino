"""La escuela y la feria de Santino. Modelos con color por vértice para Three.js."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from taller import *
bpy.ops.wm.read_factory_settings(use_empty=True)
rng.seed(152)
mar='127f84';cielo='54bfe9';nube='fffceb';azul='275b92';coral='de4944';bordo='a82f45';menta='6acdaa'
paleta=[coral,gold,mar,cielo,rose,lilac]
def remate(x,y,z,r,c):
    drum(x,y,z,r,r*.7,r*.58,c,8);drum(x,y+r*.4,z,r*.72,r*.21,r*.42,c,8)
# Escuela de dos plantas, zócalo de ladrillos, aleros y campanario
box(0,-4,0,29,8.35,10,rock)
box(0,.23,0,29.2,.32,10.18,mar)
box(0,4.44,0,26.4,8.1,6.8,'ffcd77')
for s in [-1,1]:
    origen(frame(turn=0 if s==1 else pi))
    for y in [.79,4.21,8.14]:
        box(0,y,3.44,26.88,.42,.42,coral)
        box(0,y+.27,3.49,26.88,.16,.54,cream)
    for x in [-12.8,-9.58,-6.38,6.38,9.58,12.8]:
        box(x,4.7,3.5,.34,6.77,.38,nube)
        for y in [1.4,7.57]:box(x,y,3.53,.62,.37,.5,sand)
    for x in [-11.23,-8,-4.89,4.89,8,11.23]:
        for y in [2,5.34]:
            window(x,y,3.51,1.56,mar)
            if y>4:planter(x,y,3.46,1.52)
    box(0,4.86,3.48,6.7,9.04,1.31,cream)
    for x in [-3.13,3.13]:
        box(x,4.68,4.18,.51,8.8,.65,mar)
        box(x,1.15,4.18,.76,1.8,.8,azul)
        box(x,8.61,4.18,.86,.58,.82,gold)
    arch(0,.37,4.21,4.6,4.88,.34,oak)
    arch(0,.37,4.47,4.1,4.65,.26,mar)
    for x in [-.93,.93]:
        box(x,2.63,4.67,1.36,1.52,.18,night)
        for a in [-.32,.32]:box(x+a,2.63,4.8,.53,1.23,.1,aqua)
        disk(x*.22,1.59,4.92,.13,.15,gold)
    box(0,2.45,4.77,.1,4.15,.11,ink)
    disk(0,4.05,4.77,.56,.14,night);star(0,4.05,4.94,.5,gold)
    box(0,6.46,4.25,5.71,1.59,.33,azul)
    for y in [5.62,7.3]:box(0,y,4.37,5.96,.18,.39,gold)
    extrude([(-3.75,0),(3.75,0),(0,3.02)],1.44,0,9,3.55,coral)
    for k in [-1,1]:beam(0,12.21,4.02*k,8.91,4.04,.44,1.54,bordo)
    disk(0,10.01,4.43,.94,.32,cream);disk(0,10.01,4.67,.76,.25,mar);star(0,10.01,4.87,.64,gold)
    origen()
    for i in range(7):box(0,8.66+i*.29,s*(3.93-i*.62),27.2,.43,.96,coral if i%2==0 else 'e9603c')
    box(0,8.19,s*3.82,27.6,.45,.64,bordo)
box(0,10.84,0,4.6,3.74,4.22,mar)
for x in [-1.68,1.68]:
    for z in [-1.53,1.53]:box(x,14,z,.37,3.66,.37,cream)
for y in [12.35,15.62]:box(0,y,0,5.13,.41,4.94,gold)
drum(0,14,0,1.04,.57,1.7,gold)
drum(0,13.31,0,1.25,1.17,.36,sand);drum(0,13,0,.24,.24,.42,oak)
drum(0,17.49,0,4.29,.18,3.6,coral,4)
drum(0,20.63,0,.105,.08,3.91,ink)
for k in range(3):box(1.81,22.24-k*.71,0,3.6,.72,.1,cielo if k!=1 else nube)
disk(1.81,21.53,0,.29,.17,gold)
finish("escuela")
# Rueda de la fortuna y cabinas suspendidas
for s in [-1,1]:
    for k in [-1,1]:
        beam(k*5.32,-3,0,10.3,s*1.99,.75,.75,mar)
        box(k*4.17,-3.48,s*1.99,2.33,8.51,2.61,azul)
    beam(-3.13,3.29,3.13,3.29,s*2,.54,.86,gold)
disk(0,10.3,0,.53,5.33,night)
finish("soportes")
for i in range(12):
    a=i*pi/6;b=a+pi/6
    for r,w,z,c in [(8,.48,0,coral),(7.41,.21,.4,gold),(3.8,.28,0,mar)]:
        beam(r*cos(a),r*sin(a),r*cos(b),r*sin(b),z,w,.7,c)
    beam(0,0,8*cos(a),8*sin(a),0,.21,.24,cream)
    disk(8*cos(a),8*sin(a),0,.35,1.4,gold,9)
    for j in range(1,4):
        t=j/4
        disk(8*((1-t)*cos(a)+t*cos(b)),8*((1-t)*sin(a)+t*sin(b)),.41,.115,.16,lit,7)
for r,d,c in [(2.5,2.8,mar),(2.17,4.45,gold),(1.89,5.66,coral)]:disk(0,0,0,r,d,c,24)
star(0,0,2.9,1.63,cream)
finish("ruedaFeria")
for i,c in enumerate([mar,coral,gold,cielo]):
    for s in [-1,1]:
        beam(0,0,s*.81,-1.72,0,.091,.092,night)
        box(s*.86,-1.38,0,.095,1.42,1.42,cream)
    box(0,-1.92,0,2.05,.91,1.83,c)
    box(0,-1.52,0,2.22,.18,1.98,cream)
    drum(0,-.64,0,1.52,.79,.62,c,4)
    star(0,-1.97,.93,.35,nube)
    finish("cabina"+str(i))
# Tobogán ondulado con dos carriles y torre de lápices
for x in [-2.3,2.3]:
    for z in [-2.21,2.21]:
        drum(x,3.45,z,.28,.28,13.61,mar,8)
        drum(x,10.84,z,.32,.012,1.28,sand)
box(0,6,0,5.38,.52,5.06,coral)
for j in range(11):
    box(0,6.31-j*.62,-2.38-j*.47,2.41,.29,.58,gold)
    for s in [-1,1]:box(s*1.17,7-j*.62,-2.38-j*.47,.096,1.4,.11,mar)
for s in [-1,1]:
    for j in range(9):box(s*2.29,7,j*.51-2,.14,1.74,.14,cream)
    box(s*2.29,7.91,0,.27,.31,4.92,coral)
drum(0,10.72,0,4.35,.31,3.15,coral,4);drum(0,9.14,0,4.42,4.29,.22,gold,4)
star(0,10.48,2.05,1.17,cream)
for i in range(19):
    def linea(k):
        t=k/19
        return 6.32*(1-t*t*(3-2*t))+.13,2.21+t*10.38
    y,z=linea(i);v,u=linea(i+1)
    for x,c in [(-1.04,'f9a229'),(1.04,'ffc342')]:
        origen(frame(x,0,0,-pi/2))
        beam(z,y,u,v,0,.23,2.09,c)
    for x in [-2.08,0,2.08]:
        origen(frame(x,0,0,-pi/2))
        beam(z,y+.19,u,v+.19,0,.57,.22,coral)
origen()
finish("tobogan")

# Puerta del recreo con bisagras independientes
for s in [-1,1]:
    x=3.42*s
    box(x,2.61,0,.93,5.63,1.23,mar)
    for y,c in [(.4,azul),(1.17,gold),(4.92,cream),(5.38,coral)]:
        box(x,y,0,1.18,.43,1.55,c)
    drum(x,6.25,0,.99,.05,1.52,coral,4);remate(x,7.07,0,.21,gold)
    for f in [-1,1]:star(x,3.15,.65*f,.39,cream)
box(0,5.31,0,6.47,1.84,.89,azul)
for y in [4.32,6.28]:box(0,y,0,6.68,.23,1.03,gold)
for j in range(6):
    r=3.15-j*.24
    for i in range(18):
        a=i*pi/18;b=a+pi/18
        beam(r*cos(a),6.31+r*sin(a),r*cos(b),6.31+r*sin(b),0,.26,.48,paleta[j])
for j in range(12):disk(-2.69+j*.49,4.35,.56,.074,.15,lit,8)
finish("arcada")
for s in [-1,1]:
    for i in range(8):
        x=s*(.21+i*.37);h=2.92+sin(i/7*pi/2)*.86
        box(x,h/2+.06,0,.32,h,.22,coral if i%2 else 'ec613d')
        remate(x,h+.05,0,.18,gold)
    for y in [.57,2.52]:box(s*1.52,y,0,3.06,.18,.38,oak)
    disk(s*2.68,1.64,.18,.22,.29,gold,8)
    finish("alaI" if s>0 else "alaD")
# Valla de colores y guirnaldas
for i in range(80):
    a=pi/6+(i+.5)*pi/40
    if i<2 or i>=78:continue
    origen(frame(19.82*sin(a),0,19.82*cos(a),a))
    box(0,.23,0,1.61,.61,.46,'b0503d')
    box(0,.55,0,1.62,.14,.53,cream)
    for x in [-.52,0,.52]:
        box(x,1.22,0,.309,1.28,.19,mar if i%4 else cielo)
    box(0,1.92,0,1.59,.19,.32,mar)
    if i%5==2:
        box(0,2.91,0,.235,5.87,.23,oak)
        remate(0,5.96,0,.38,gold)
        if i!=77:
            for j in range(9):
                a0=j*.393/9;a1=(j+1)*.393/9
                h=lambda b:5.77-.83*sin(pi*b/.393)
                origen(frame(19.82*sin(a+a0),h(a0),19.82*cos(a+a0),a+a0+.022))
                beam(0,0,.87,h(a1)-h(a0),0,.053,.053,ink)
                extrude([(.08,-.05),(.46,-.76),(.8,-.05)],.043,0,(h(a1)-h(a0))*.52,0,paleta[(j+i)%6])
origen();finish("cerco")
# Once puestos intercambiables con toldos de lona y premios
for i,c in enumerate([coral,mar,azul,lilac]):
    box(0,.54,0,3.71,1.09,1.71,wood)
    for k in range(9):
        x=(k-4)*.42
        box(x,.58,.91,.418,1.06,.08,c if k%2==0 else cream)
        box(x,3.21,0,.43,.21,2.66,c if k%2==0 else cream)
        disk(x,3.04,1.28,.21,.16,c if k%2==0 else cream,9)
    for x in [-1.74,1.74]:
        box(x,2.14,0,.18,2.16,1.85,oak)
        for y in [1.52,2.11,2.7]:disk(x,y,.96,.096,.14,lit,7)
    box(0,2.09,-.76,3.54,2.03,.18,night)
    for j in range(2):
        box(0,1.13+j*.89,0,3.98,.16,2.12,sand)
        for k in range(5):
            x=(k-2)*.61;y=1.52+j*.89
            co=paleta[(k+i+j)%6]
            if (i+j)%2==0:
                box(x,y,.2,.5,.5,.48,co)
                box(x,y,.45,.1,.49,.03,cream)
                box(x,y,.45,.5,.1,.04,cream)
            else:
                disk(x,y,.18,.25,.37,co,9)
                star(x,y,.4,.22,cream)
    drum(0,3.82,0,2.74,.09,1.04,c,4)
    box(0,3.92,1.12,3.91,1.13,.22,gold)
    box(0,3.92,1.26,3.72,.95,.13,night)
    drum(0,4.87,0,.051,.051,1.53,oak)
    extrude([(0,0),(1.19,.31),(0,.67)],.085,0,4.91,0,c)
    star(.3,5.24,.07,.21,cream)
    finish("puesto"+str(i))
bpy.ops.export_scene.gltf(filepath=str(root/'recreo.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)

