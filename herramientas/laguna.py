"""Laguna de los Colores. Ejecutar desde Blender. Arriba +Y, frente +Z."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from taller import *
bpy.ops.wm.read_factory_settings(use_empty=True)
rng.seed(531)
azul='254d80';tur='168e95';mel='ff9153';rojo='ec494d';rosa='fb6194';uva='9059cf';verde='50b37c';mar='154768'
def oval(x,y,z,a,b,c,color,n=10,R=None):
    puntos=[(a*cos(i*2*pi/n)*cos(j*pi/6),b*sin(j*pi/6),c*sin(i*2*pi/n)*cos(j*pi/6)) for j in range(-3,4) for i in range(n)]
    fs=[]
    for j in range(6):
        for i in range(n):
            k=(i+1)%n
            fs.append((j*n+i,(j+1)*n+i,(j+1)*n+k,j*n+k))
    push(puntos,fs,color,x,y,z,R)
def flor(x,y,z,r,col):
    for i in range(8):
        a=i*pi/4
        oval(x+.45*r*sin(a),y+.27*r,z+.45*r*cos(a),.22*r,.17*r,.57*r,col if i%2 else chalk,6,rotation(a,'Y')@rotation(-.49,'X'))
    oval(x,y+.35*r,z,.39*r,.36*r,.39*r,gold,8)
def palma(s):
    for i in range(8):
        drum(.048*s*i*i,.36+s*i*.72,0,.66*s-.032*s*i,.56*s-.03*s*i,s*.86,honey if i%2 else wood,9)
    for i in range(12):
        a=i*pi/6; h=(i%2)*1.25
        ps=[]
        for j in range(7):
            k=j/6;w=.99*sin(k*pi)**.66
            for l in [-1,0,1]:
                ps.append((w*l*s,(sin(k*pi)*1.04+(h-1.71)*k-.35*w*abs(l))*s,(5.25-h)*s*k))
        push(ps,[(j+l,j+l+3,j+l+4,j+l+1) for j in range(0,18,3) for l in [0,1]],['1c9879','64bc51','a3cf42'][i%3],2.4*s,5.96*s,0,rotation(a,'Y'))
    for i in range(4):oval((2.37+.63*sin(i*1.57))*s,5.33*s,.65*cos(i*1.57)*s,.51*s,.65*s,.53*s,mel,7)
palma(1)
finish('palma')
for i in range(9):
    a=i*2.4
    box(sin(a)*.48,.49,cos(a)*.48,.19,1.31,.09,leaves if i%2 else verde,.49*sin(a),a)
for i in range(3):
    x=i*.45-.54;y=[1.49,1.94,1.67][i]
    drum(x,y*.5,.11,.041,.036,y,moss,5);oval(x,y,.11,.125,.34,.13,honey,6)
flor(1,.42,.1,.66,rosa)
finish('junco')
# Faro de franjas, mirador y linterna de cristal
for i,c in enumerate([mar,cream,rojo,cream,rojo,cream]):
    drum(0,.77+i*1.54,0,1.75-i*.117,1.75-(i+1)*.117,1.54,c,24)
for i in range(6):
    origen(frame(0,0,0,i*pi/3))
    for y,z in [(4.01,1.42),(7.08,1.19)]:
        disk(0,y,z,.396,.17,azul);disk(0,y,z+.12,.313,.12,gold)
        disk(0,y,z+.19,.239,.06,glass);disk(-.058,y+.09,z+.222,.073,.02,chalk)
origen();arch(0,0,1.61,1.59,2.65,.27,cream);arch(0,.01,1.8,1.31,2.49,.14,mar)
arch(0,.05,1.92,1.06,2.32,.14,tur);disk(.32,1,2.07,.09,.14,gold);disk(0,1.82,2,.31,.12,cream);star(0,1.82,2.1,.22,gold)
for y,r,b,h,c in [(0.1,1.93,1.87,.25,mar),(8.86,1.24,1.88,.63,mar),(9.22,2.11,2.12,.19,mel),(9.46,1.17,1.17,.3,mar),(10.4,.96,.96,1.74,lit),(11.38,1.63,1.57,.25,mar),(12.05,1.55,.29,1.17,rojo),(12.84,.17,.17,.68,gold)]:
    drum(0,y,0,r,b,h,c,20)
for i in range(16):
    a=i*pi/8
    origen(frame(0,0,0,a));box(0,9.78,1.91,.077,1,.077,mar);box(0,10.25,1.91,.8,.106,.1,mar)
    if not i%2:box(0,10.35,1.03,.113,2,.124,mar)
origen()
oval(0,13.28,0,.36,.36,.36,gold)
finish('faro')
# Muelle con aros salvavidas, balizas y cabos
for j in range(16):
    box(-3.75+j*.5,.68,0,.48,.28,4.76,[sand,honey,'d7955a'][j%3])
for s in [-1,1]:
    box(0,.46,2.14*s,8,.29,.28,oak)
    for i in range(4):
        x=i*2.4-3.6
        drum(x,.13,2.29*s,.23,.21,2.9,oak)
        for y in [1.1,1.21,1.32]:drum(x,y,2.29*s,.24,.24,.084,cream)
        drum(x,1.58,2.29*s,.28,.26,.14,tur)
        if i in [0,3]:
            drum(x,1.93,2.29*s,.17,.18,.53,lit);drum(x,2.24,2.29*s,.32,.09,.19,mar)
        if i:
            beam(x-2.4,1.19,x-1.2,.95,2.29*s,.08,.09,cream);beam(x-1.2,.95,x,1.19,2.29*s,.08,.09,cream)
finish('muelle')
# Nenúfar con nervaduras, borde enrollado y flor
for j in range(26):
    a=.14+j*(2*pi-.28)/26;b=.14+(j+1)*(2*pi-.28)/26
    def pt(u,r,h):return (r*cos(u),h,r*sin(u))
    push([(0,0,0),pt(b,1.73,.019),pt(a,1.73,.019),pt(a,1.88,.106),pt(b,1.88,.106),pt(a,1.88,-.139),pt(b,1.88,-.139)],[(0,1,2),(2,1,4,3),(3,4,6,5)],['46af66','54c772','6cc85d'][j%3],0,0,0)
    if j%3==0:box(.9*cos(a),.035,.9*sin(a),1.53,.027,.052,'bdda60',0,-a)
drum(0,-.136,0,1.78,1.88,.1,'1b896e',26)
flor(-.17,.09,-1.47,.56,rosa)
finish('hoja')
# Baúl y tapa articulada con bisagra en la parte trasera
box(0,.42,0,1.97,.83,1.34,oak)
for j in range(3):box(0,.19+.24*j,0,2,.204,1.4,'c24455')
for x in [-.81,.81]:
    box(x,.41,0,.21,.89,1.48,gold)
    for y in [.19,.67]:disk(x,y,.756,.058,.041,cream)
box(0,.1,0,2.14,.17,1.47,mar)
box(0,.85,0,2.14,.12,1.48,gold)
box(0,.924,0,1.82,.04,1.19,night)
for i in range(26):oval(rng.uniform(-.82,.82),.94,rng.uniform(-.52,.52),.135,.079,.131,rng.choice([gold,lit,mel]),6)
finish('baul')
for x,w,c in [(0,2.03,rojo),(-.81,.22,gold),(.81,.22,gold)]:
    r=.714 if not x else .756
    extrude([(r*cos(i*pi/12),r*.8*sin(i*pi/12)) for i in range(13)],w,x,0,.706,c,rotation(pi/2,'Y'))
box(0,.05,.71,2.12,.146,1.5,gold)
disk(0,0,1.51,.34,.143,mar);heart(0,.015,1.6,.26,rosa)
finish('tapa')
# Peces de colores, cola separada
for j,c in enumerate([mel,rosa,'44bceb']):
    oval(0,0,0,.81,.48,.39,c,12)
    for s in [-1,1]:
        oval(.38,.08,.3*s,.153,.173,.094,chalk)
        oval(.416,.08,.383*s,.083,.105,.039,night)
        oval(-.14,-.13,.39*s,.29,.132,.16,gold,7,rotation(.32,'Z'))
    oval(-.19,.416,0,.33,.186,.075,gold)
    oval(-.43,0,0,.095,.425,.34,cream)
    finish('pez'+str(j))
extrude([(0,0),(-.59,.43),(-.46,.01),(-.59,-.43)],.13,0,0,0,gold)
finish('cola')
# Rocas escalonadas con helechos
for j in range(19):
    x=(j-9)*1.53
    y=(9.4 if abs(x)<5 else 6.65+3.71*cos(x*.72))+rng.random()*1.9
    z=-.046*x*x
    drum(x,y*.45-1,z,2.91,1.98,y*1.1+2.1,rng.choice(['645990','78669e','5e699a']),7)
    drum(x,y-.12,z,2.01,1.84,.68,verde,7)
    for i in range(3):oval(x+rng.random()*2-1,y+.33,z,1.05,.58+rng.random(),1.06,rng.choice([leaves,moss,verde]),6)
for x in [-10,-7,7,10]:
    drum(x,1.41,2.65,2.58,2.11,5.3,'8973aa',7)
    drum(x,4.16,2.65,2.27,2.04,.52,leaves,7)
    origen(frame(x,4.36,2.65,-1.65 if x<0 else 1.65));palma(.82);origen()
finish('rocas')
# Arco de bienvenida, boyas de los extremos
for s in [-1,1]:
    drum(0,2.31,s*3.22,.24,.21,4.89,tur)
    for j in range(4):drum(0,.48+j*.22,s*3.22,.278,.278,.106,gold)
    oval(0,4.84,s*3.22,.39,.41,.39,gold)
origen(frame(0,0,0,-pi/2))
box(0,4.38,0,7.72,1.36,.46,mar);box(0,5.06,0,7.9,.12,.56,sand);box(0,3.7,0,7.9,.12,.56,sand)
for s in [-1,1]:
    star(3.42*s,4.38,.29,.34,gold)
    for i in range(3):oval((i*.56+2.31)*s,5.26,0,.69,.56,.61,chalk)
for j,c in enumerate([rosa,mel,gold,verde,'55caff',uva]):
    for i in range(22):
        a=(i+.5)*pi/22;r=3.27-.22*j
        box(r*cos(a),5.04+r*sin(a),0,.253,.5,.46,c,a)
origen();finish('entrada')
bpy.ops.export_scene.gltf(filepath=str(root/'laguna.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)
