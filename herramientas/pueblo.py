"""Pueblo del Guardapolvo. Ejecutar en Blender. Frente en +Z, altura en Y."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from taller import *
bpy.ops.wm.read_factory_settings(use_empty=True)
rng.seed(267)
azul='29559c';mar='12777c';teja='c54338';frutilla='cf3457';rosa='ff8a91';celeste='50c5ed'
blanco='fffcef';malva='9265d4';piedra='cb9e7f';lima='6fb352';trigo='ffcb58'
def esfera(x,y,z,r,col,h=1,d=1,n=8):
    ps=[(x+r*cos(a*pi/6)*cos(2*i*pi/n),y+r*h*sin(a*pi/6),z+r*d*cos(a*pi/6)*sin(2*i*pi/n)) for a in range(-2,3) for i in range(n)]
    ps.extend([(x,y-r*h,z),(x,y+r*h,z)])
    fs=[]
    for i in range(n):
        k=(i+1)%n;fs.extend([(5*n,i,k),(5*n+1,4*n+k,4*n+i)])
        for j in range(4):
            m=j*n;fs.append((m+i,m+i+n,m+k+n,m+k))
    push(ps,fs,col,0,0,0)
def techo(w,h,d,pend,c):
    for s in [-1,1]:
        for i in range(7):
            z=(d/2)*(1-i/7)
            box(0,h+pend*i/7,s*(z-d/28),w,.27,d/7*.79,teja if i%2 else c)
        box(0,h-.18,s*(d/2),w+.12,.33,.29,oak)
    box(0,h+pend,0,w+.33,.31,.53,c)
def fachada(w,h,d,c):
    box(0,h/2-.1,0,w,h+.2,d,c)
    for y,col in [(.34,piedra),(.75,cream),(h-.31,cream)]:
        box(0,y,0,w+.23,.16 if y>.4 else .63,d+.23,col)
    for s in [-1,1]:
        for k in [-1,1]:
            box(s*(w/2-.18),h/2,k*(d/2-.12),.55,h,.47,cream)
            for y in [.64,h-.45]:box(s*(w/2-.18),y,k*(d/2-.12),.71,.41,.54,blanco)
def casa(i,c,acento):
    h=[4.48,7.36,4.84,7.08][i]
    fachada(8,h,6,c)
    techo(9.18,h+.22,7.1,1.87,'dc6442')
    for s in [-1,1]:
        origen(frame(turn=s*pi/2))
        extrude([(-3.21,0),(3.21,0),(0,1.95)],.24,0,h,3.97,cream)
        disk(0,h+.65,4.14,.48,.2,oak);disk(0,h+.65,4.27,.37,.16,acento)
        for k in [-1,1]:
            window(1.34*k,1.44,4,1.27,acento)
            if h>6:window(1.34*k,4.57,4,1.27,acento)
    for s in [0,pi]:
        origen(frame(turn=s))
        doorway(.35,3,acento)
        for k in [-1,1]:
            window(k*2.51,1.42,3.02,1.36,acento)
            planter(k*2.51,1.42,3,1.45)
        lamp(-1.22,2.59,3)
        if h>6:
            for x in [-2.5,0,2.5]:window(x,4.67,3,1.3,acento)
            box(0,4.22,3.46,7.46,.23,1.18,oak)
            for k in range(18):box(k*.412-3.5,4.81,4,.08,.96,.09,night)
            box(0,5.31,4,7.35,.14,.16,acento)
        else:box(0,3.48,3.39,2.68,.26,1.39,acento)
    origen()
    box(2.77,h+1.36,-1,.88,2.9,.86,piedra);box(2.77,h+2.87,-1,1.13,.26,1.05,oak)
    finish("casa"+str(i))
for i,(c,a) in enumerate([('fbbc66',mar),('fa9982',azul),('93d7ca',teja),('efcf8a',frutilla)]):casa(i,c,a)
# Tres locales inspirados en los almacenes de esquina.
for i,(tono,acento,tela) in enumerate([('ffc792',frutilla,rosa),('9cdbdb',azul,celeste),('ffd753',mar,trigo)]):
    fachada(11,6.6,7,tono)
    box(0,6.64,0,11.56,.42,7.7,acento)
    box(0,6.98,0,11.89,.23,7.93,cream)
    box(0,7.23,0,10.86,.38,6.93,teja)
    for s in [-1,1]:
        origen(frame(turn=s*pi/2))
        for x in [-1.68,1.68]:window(x,1.63,5.53,1.72,acento)
        origen()
        x=s*3.23
        box(x,2.34,3.62,3.8,3.17,.28,oak)
        box(x,2.37,3.81,3.52,2.86,.23,night)
        for y in [1.06,2.19,3.4]:
            box(x,y,4.09,3.84,.107,.74,sand)
        for k in range(2):
            y=k*1.16+1.62
            if i==0:
                for j in range(4):
                    u=x-1.23+j*.814
                    if k==0:
                        esfera(u,y-.11,4.13,.37,'de8834',.74,.85)
                        for p in [-1,0,1]:box(u+p*.156,y-.06,4.414,.042,.29,.051,cream,-.32)
                    else:
                        drum(u,y-.19,4.12,.22,.32,.49,teja,9)
                        esfera(u,y+.07,4.12,.31,cream,.78);esfera(u,y+.29,4.12,.102,frutilla)
            elif i==1:
                for j in range(11):
                    u=x-1.49+j*.292;h=.56+rng.random()*.38
                    box(u,y-.46+h/2,4.13,.261,h,.45,[gold,azul,rose,mar,lilac][(j+k)%5])
                    for a in [-.31,-.16]:box(u,y+a,4.38,.193,.061,.051,cream)
            else:
                for j in range(5):
                    u=x-1.25+j*.62;col=[gold,celeste,frutilla,lilac,lima][(j+k)%5]
                    if k:
                        disk(u,y-.07,4.1,.291,.37,col,10);star(u,y-.07,4.31,.212,cream)
                    else:
                        box(u,y-.075,4.1,.547,.62,.6,col);box(u,y-.07,4.44,.11,.62,.06,blanco)
        box(x,.69,4.12,4,.38,.91,acento)
        lamp(s*1.21,2.94,3.65)
        for k in range(3):disk(s*(3.68+k*.57),5.72,3.65,.133,.28,acento)
    doorway(.35,3.59,acento)
    for k in range(19):
        x=(k-9)*.565;col=cream if k%2 else acento
        for j in range(4):box(x,4.91-.18*j,3.82+.49*j,.57,.22,.63,col)
        disk(x,4.14,5.32,.282,.21,col,10)
    box(0,5.81,3.72,6.93,1.56,.36,acento)
    for y in [5.02,6.6]:box(0,y,3.83,7.24,.105,.42,cream)
    for r,z,c in [(2.02,2.85,acento),(1.84,3.08,cream),(1.63,3.23,tela)]:
        disk(0,8.41,z,r,.31,c,32)
    if i==0:
        esfera(0,8.36,3.61,1.28,'d77829',.68,.48,12)
        for x in [-.6,0,.6]:box(x,8.64,4.14,.17,.64,.13,cream,-.47)
    elif i==1:
        for s in [-1,1]:
            box(s*.65,8.42,3.52,1.31,1.79,.23,azul,s*.12)
            box(s*.63,8.43,3.71,1.18,1.59,.26,blanco,s*.12)
            for j in range(4):box(s*.61,8.87-j*.31,3.88,.85,.068,.1,wood,s*.12)
    else:
        for s in [-1,1]:disk(s*.67,7.91,3.95,.46,.32,ink);disk(s*.67,7.91,4.17,.24,.24,cream)
        box(0,8.39,3.68,2.58,.73,.66,teja)
        box(-.28,9,3.67,1.47,.69,.65,frutilla)
        box(-.28,9.03,4.02,1.24,.48,.15,aqua)
    finish(["panaderia","libreria","jugueteria"][i])

# Escuela con galería, reloj y fachada de ladrillo
fachada(23.2,7.84,8.4,'df7960')
techo(24.18,8.1,9.41,2.44,'ce5736')
for s in [-1,1]:
    for k in range(3):
        x=s*(5.32+2.31*k)
        window(x,1.46,4.22,1.38,mar)
        window(x,5.11,4.22,1.42,mar)
        box(x,3.66,4.7,2.53,.32,1.92,azul)
        box(x,3.26,5.52,2.47,.18,.19,cream)
        box(x+1.14*s,1.65,5.53,.21,3.37,.25,mar)
        box(x+1.14*s,.44,5.53,.45,.94,.53,cream)
    for j in range(6):
        box(s*3.96,1.23+j*1.43,5.2,.82,1.31,.75,cream)
    origen(frame(turn=s*pi/2))
    for x in [-1.88,1.88]:
        for y in [1.53,5.13]:window(x,y,11.61,1.63,mar)
    origen()
box(0,5.6,3.17,7.68,11.3,4.06,'ffdf99')
for r,c,z in [(5.24,mar,5.3),(4.72,cream,5.49),(4.18,oak,5.64),(3.71,azul,5.83)]:arch(0,.27,z,r,r+1,.36,c)
for s in [-1,1]:
    for k in range(3):box(s*(.33+k*.57),2.08,6.04,.051,3.42,.13,night)
    disk(s*.38,2.19,6.18,.184,.2,gold);lamp(3.17*s,3.62,5.31)
for j in range(3):box(0,.36-.12*j,6.14+j*.39,5.02+j*.74,.36,.62,piedra)
box(0,7.08,5.42,7.57,1.74,.28,mar)
for y in [6.19,8.05]:box(0,y,5.41,8.66,.26,.71,cream)
for r,z,c in [(2.29,5.11,mar),(2.13,5.43,trigo),(1.92,5.65,ink),(1.8,5.81,blanco)]:disk(0,10.47,z,r,.38,c,32)
for j in range(12):
    a=j*pi/6
    box(1.53*sin(a),10.47+1.53*cos(a),6.07,.122,.296,.13,night,-a)
for j in [-1,1]:
    beam(j*4.46,9.62,0,13.64,3.39,.49,5.63,mar)
    beam(j*4.46,9.89,0,13.91,3.39,.2,5.76,cream)
    beam(j*3.85,9.63,0,13.12,2.64,1.01,4.9,teja)
    disk(j*3.3,8.91,5.31,.35,.39,teja)
drum(0,15.68,2.74,.091,.073,4.92,night)
for i in range(3):box(2.35,17.84-.83*i,2.74,4.72,.844,.117,celeste if i!=1 else blanco)
disk(2.35,17.01,2.74,.36,.25,gold)
finish('primaria')
# Fuente del Sol
for y,r,r2,h,c in [(.15,4.26,4.2,.32,piedra),(.54,4,4,.49,mar),(.87,4.17,4.22,.25,cream),(1,3.8,3.78,.028,celeste),(1.63,.82,.38,1.31,mar),(2.47,.84,2.15,.63,mar),(2.84,2.16,2.22,.14,cream),(2.93,2,2,.04,aqua),(3.5,.53,.29,1.2,mar)]:
    drum(0,y,0,r,r2,h,c,32)
for j in range(24):
    a=pi*j/12
    origen(frame(4.025*sin(a),.55,4.025*cos(a),a));box(0,0,0,.29,.29,.085,gold if j%2 else blanco,pi/4)
origen();finish("fuente")
for j in range(12):
    a=j*pi/6
    box(1.27*cos(a),1.27*sin(a),0,.52,.52,.25,gold,pi/4+a)
esfera(0,0,0,1.2,trigo,1,.47,16)
for j in [-1,1]:
    for k in [-1,1]:
        disk(j*.42,.11,.57*k,.118,.13,night)
        disk(j*.72,-.13,.48*k,.14,.13,rosa)
    beam(-.31,-.26,0,-.43,j*.58,.078,.065,oak)
    beam(.31,-.26,0,-.43,j*.58,.078,.065,oak)
finish("sol")
# Un jacarandá por conjunto de copas
drum(0,1.73,0,.53,.29,3.76,oak,8)
for i in range(6):
    a=i*pi/3; origen(frame(turn=a))
    y=4.22+rng.random()*1.64
    beam(0,2,1.81,y,0,.35,.41,oak)
    esfera(1.87,y,0,1.96,[malva,'a987ee','bb8fe8'][i%3],.81,1,7)
    esfera(2.68,y+.66,.21,1.03,'d5abf5',.71,1,7)
origen();esfera(0,6.26,0,2.49,'c49bff',.72,1,8)
finish("jacaranda")
for s in [-1,1]:
    for x in [-1.1,1.1]:box(x,.34,.33*s,.151,.67,.13,night)
    box(s*1.11,1.02,-.31,.16,1.09,.15,night)
for y in [.98,1.34]:box(0,y,-.38,2.99,.27,.21,honey)
for z in [-.28,.04,.36]:box(0,.64,z,3.12,.15,.28,wood)
finish("banco")
for y,r,r2,h,c in [(.33,.33,.24,.66,night),(2.14,.12,.082,3.18,mar),(3.63,.23,.39,.26,night),(4.14,.32,.43,.78,'fff19a'),(4.61,.57,.11,.25,night),(4.86,.107,.07,.28,gold)]:drum(0,y,0,r,r2,h,c,6)
finish("farol")
# Tren del pueblo, en una vía por detrás de los comercios
def baseTren(c):
    box(0,1.02,0,6.3,.44,2.82,night)
    box(0,1.37,0,6.04,.3,2.91,c)
    for s in [-1,1]:
        for x in [-1.91,0,1.91]:
            disk(x,.78,1.41*s,.76,.32,ink)
            disk(x,.78,1.58*s,.58,.18,coral)
            disk(x,.78,1.68*s,.23,.12,cream)
        box(0,.71,s*1.78,4.11,.18,.12,mar)
        box(3.24*s,1.21,0,.88,.2,.47,night)
coral='db4636'
baseTren(teja)
box(-1.75,2.91,0,2.44,3.02,2.61,mar)
for s in [-1,1]:
    window(-1.75,2.52,s*1.31,1.2,gold)
    box(-1.75,4.55,0,3.07,.32,3.41,coral)
    box(1,2.49,s*.97,3.62,1.72,.48,azul)
    for k in range(3):box(k*1.21,2.52,s*1.25,.12,1.77,.1,gold)
box(1.17,2.38,0,3.62,1.75,1.99,azul)
drum(2.06,4.14,0,.46,.72,1.95,ink);drum(2.06,5.08,0,.82,.82,.26,gold)
drum(.26,3.64,0,.43,.37,.88,gold)
origen(frame(3.05,2.48,0,pi/2))
disk(0,0,0,1.12,.23,night);disk(0,0,.2,.92,.28,coral);star(0,0,.38,.83,gold)
origen();finish("locomotora")
for i,c in enumerate([teja,mar,gold]):
    baseTren(c);box(0,2.87,0,5.96,2.76,2.59,c)
    for s in [-1,1]:
        for k in [-2,-1,0,1,2]:
            box(k*1.11,3.19,1.32*s,.93,1.37,.11,cream)
            box(k*1.11,3.19,1.43*s,.77,1.21,.12,glass)
        box(0,2.11,s*1.36,5.94,.16,.13,cream)
    box(0,4.28,0,6.23,.38,3.13,night)
    box(0,4.53,0,5.83,.17,2.62,azul)
    finish("vagon"+str(i))
bpy.ops.export_scene.gltf(filepath=str(root/'pueblo.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)

