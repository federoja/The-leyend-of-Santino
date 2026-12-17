"""Blender 5.3 --background --factory-startup --python herramientas/aldea.py
La pradera: casas de cuento en metros, origen en el suelo y frente hacia +Z en el juego.
Estructura, detalles y piezas móviles se exportan por separado para recortar por distancia.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from taller import *
bpy.ops.wm.read_factory_settings(use_empty=True)
def seal(id,y,z):
    disk(0,y,z,.804,.187,oak,24);disk(0,y,z+.103,.727,.091,gold,24)
    disk(0,y,z+.169,.636,.088,night,24)
    if id=='mama':heart(0,y,z+.254,.478,rose);heart(-.14,y+.14,z+.303,.111,chalk)
    if id=='abuela':
        disk(0,y,z+.23,.432,.11,'f683a1')
        for k in [-1,0,1]:box(.141*k,y,z+.307,.061,.706,.045,'c74776',.42)
        for k in [-1,1]:
            box(.198*k,y+.1,z+.345,.047,1.05,.056,cream,-k*.48)
            disk(.432*k,y+.554,z+.35,.075,.067,cream,8)
    if id=='papa':
        disk(.18,y+.235,z+.249,.152,.094,gold)
        for x,r,c in [(.212,.312,aqua),(-.17,.37,cream)]:
            extrude([(-r,-.27),(r,-.27),(0,r)],.058,x,y,z+(.356 if x<0 else .29),c)
        box(0,y-.297,z+.372,.85,.064,.035,gold)
def casita(id,w,d,h,H,clay,roof,trim,door,brick):
    a=w/2;b=d/2;rise=H-h
    box(0,-.43,0,w+.19,1.96,d+.19,rock);box(0,.48,0,w+.31,.25,d+.31,brick)
    box(0,h/2+.17,0,w,h-.34,d,clay)
    extrude([(-a,0),(a,0),(0,rise)],d,0,h-.02,0,cream)
    for x in [-a,a]:
        for z in [-b,b]:box(x,h/2+.19,z,.27,h-.16,.27,oak)
    for k in [-1,1]:
        origen(frame(0,0,b*k,pi if k==-1 else 0))
        box(0,h-.14,.073,w+.18,.233,.242,wood)
        for s in [-1,1]:
            beam(s*(a-.04),h-1.34,s*(a-1.18),h-.18,.123,.16,.17,oak)
            x=s*a*.646
            window(x,1.51,0,1.16,trim)
            beam(0,H-.26,s*(a-.09),h,.101,.153,.176,oak)
        if k==1:
            doorway(.36,0,door)
            for s in [-1,1]:lamp(s*1.09,2.48,0)
            seal(id,h+.85,.155)
        else:
            window(0,1.45,0,1.14,trim)
            disk(0,h+.84,.12,.55,.16,oak);disk(0,h+.84,.218,.445,.12,glass)
            for j in range(2):box(0,h+.84,.304,.91,.071,.066,sand,j*pi/2)
        origen(frame(k*a,0,0,k*pi/2))
        for s in [-1,1]:window(s*b*.51,1.44,0,1.14,trim)
        box(0,h-.1,0,d+.23,.3,.36,oak)
    origen(Matrix.Identity(4))
    # Aleros anchos y doble borde de madera.
    edge=a+.58;level=h-.31
    for s in [-1,1]:
        beam(0,H,s*edge,level,0,.35,d+1.2,roof)
        for k in [-1,1]:
            beam(0,H,s*edge,level,k*(b+.6),.346,.24,oak)
            beam(0,H+.094,s*edge,level+.094,k*(b+.73),.127,.068,sand)
        box(edge*s,level,0,.22,.295,d+1.5,trim)
    box(0,H+.12,0,.387,.291,d+1.71,trim)
    box(-a*.66,H-.465,-b*.48,.86,2.57,.86,brick)
    for k,col in [(.76,oak),(.94,brick)]:
        box(-a*.66,H-.465+k,-b*.48,1.09,.19,1.08,col)
    finish(id)
    # Tejas superpuestas, macetas y mampostería visible de cerca.
    for s in [-1,1]:
        for j in range(7):
            x=edge*(j+.5)/7;y=H+(level-H)*(j+.5)/7
            for k in range(7):
                z=(k-3)*(d+1.04)/7
                L=hypot(edge,H-level)/7
                box(s*x,y+.21,z,L+.026,.164,(d+1.025)/7,rng.choice([trim,roof,roof,roof]),s*atan2(level-H,edge))
    for k in [-1,1]:
        origen(frame(0,0,b*k,pi if k==-1 else 0))
        for s in [-1,1]:planter(s*a*.646,1.49,0,1.16)
        for j in range(10):
            box((j-4.5)*w/10,.18,.109,w/10-.046,.291,.19,rng.choice([brick,rock,'ac8a79']))
        origen(frame(k*a,0,0,k*pi/2))
        for s in [-1,1]:planter(s*b*.51,1.43,0,1.14)
    origen(Matrix.Identity(4))
    if id=='papa':
        # Pórtico del taller, con vigas cruzadas y techo azul.
        for x in [-1.59,1.59]:
            box(x,1.37,b+1.037,.234,3.35,.233,oak)
            box(x,.38,b+1.037,.33,.65,.34,wood)
            beam(x,2.39,x*.655,2.94,b+1.037,.127,.173,honey)
        box(0,3.109,b+.667,3.8,.191,1.67,night)
        box(0,3.24,b+.667,3.97,.104,1.85,trim)
        box(0,3.08,b+1.523,3.99,.185,.155,sand)
    finish(id+'_detalle')
casita('papa',7.2,5.4,4,7.05,'ffd58b','215277','337999','137375','9e6554')
casita('mama',7.78,5.64,4.31,7.72,'ffe7ba','a93635','ed6345','167c76','b57959')
casita('abuela',6.2,4.86,3.88,6.62,'ffdfbc','6c497d','ad5d88','37846a','ad7560')


def tower(id,w,h,col,roof,edge):
    a=w/2
    # Cuerpo octogonal, basamento de piedra y linterna superior.
    drum(0,.025,0,a+.41,a+.34,2.14,rock,8)
    drum(0,h/2+.41,0,a+.23,a-.026,h-.66,col,8)
    for y,r,c in [(1.07,a+.41,wood),(3.72,a+.31,oak),(h-.21,a+.29,honey),(h+.124,a+.59,oak)]:
        drum(0,y,0,r,r,.23,c,8)
    for j in range(8):
        theta=j*pi/4
        origen(frame(0,0,0,theta)@frame(0,0,(a+.109)*cos(pi/8)))
        if not j:doorway(.327,.12,roof)
        else:
            arch(0,1.775,.072,.95,1.46,.193,wood)
            arch(0,1.92,.183,.686,1.187,.062,glass)
            box(0,2.5,.23,.074,1.19,.08,cream)
        box(0,h-1.94,.102,.737,1.6,.124,oak)
        box(0,h-1.94,.189,.54,1.37,.081,glass)
        box(0,h-1.94,.255,.091,1.39,.044,cream)
        box(0,h-1.92,.251,.66,.08,.051,cream)
        origen(frame(0,0,0,theta+pi/8)@frame(0,0,a+.126))
        box(0,h*.49,0,.16,h,.22,oak)
        box(0,h+1.65,-.094,.146,3.1,.157,wood)
    origen(Matrix.Identity(4))
    drum(0,h+1.61,0,a-.116,a-.116,2.93,cream,8)
    drum(0,h+3.109,0,a+.65,a+.65,.23,wood,8)
    for j in range(4):
        q=j/4
        drum(0,h+3.65+j*1.013,0,(a+.87)*(1-q)+.17,(a+.87)*(1-q-.25),1.05,roof if j%2 else edge,8)
    drum(0,h+7.221,0,.241,.154,.5,gold)
    drum(0,h+7.84,0,.075,.054,1.13,oak)
    extrude([(0,-.42),(1.37,0),(0,.42)],.061,0,h+8.156,0,edge if id!='tio' else rose)
    for j in range(4):
        origen(frame(0,0,0,j*pi/2)@frame(0,h+1.631,(a-.076)*cos(pi/8)))
        disk(0,0,0,1.303,.26,oak,24)
        disk(0,0,.152,1.216,.22,gold,24)
        disk(0,0,.297,1.072,.13,cream if id=='tio' else night,24)
        if id=='tio':
            for k in range(12):
                angle=k*pi/6
                box(.919*sin(angle),.919*cos(angle),.392,.076,.19,.076,wood,-angle)
            if j:
                beam(0,0,.485,.39,.486,.11,.11,night);beam(0,0,-.18,.818,.501,.094,.08,night)
        else:
            star(0,0,.38,.967,aqua)
            star(0,0,.44,.704,cream)
            disk(0,0,.485,.148,.05,gold)
    origen(Matrix.Identity(4))
    finish(id)
    for j in range(16):
        origen(frame(0,0,0,j*pi/8)@frame(0,h+.701,a+.41))
        box(0,0,0,.108,1.04,.115,oak)
        for k in [-.265,.385]:box(0,k,0,(a+.42)*.43,.112,.107,sand,0,pi/16)
    origen(Matrix.Identity(4))
    finish(id+'_detalle')
tower('tio',4.39,7.42,'ffcc86','204075','327592')
tower('abuelo',4.2,6.15,'ffdb99','137171','388a6e')
for id,length,c in [('minuto',.82,night),('hora',.6,rose)]:
    box(0,length*.42,0,.126,length*1.19,.101,c)
    disk(0,0,.055,.145,.119,c)
    finish(id)
# Molino de harina junto a la huerta.
drum(0,3,0,2.72,1.83,7.7,cream,12)
for y,r,c in [(.46,2.84,rock),(1,2.67,oak),(5.77,2.212,wood),(6.82,2.28,oak)]:
    drum(0,y,0,r,r,.318,c,12)
drum(0,8.03,0,2.56,.154,2.31,'bf473a',12)
drum(0,9.244,0,.197,.151,.4,gold)
doorway(.31,2.48,'387959')
for i in range(1,8):
    origen(frame(0,0,0,i*pi/4)@frame(0,0,2.31))
    arch(0,2.25,0,.898,1.483,.24,oak)
    arch(0,2.354,.135,.674,1.204,.15,glass)
    box(0,2.946,.226,.064,1.2,.071,cream)
origen(Matrix.Identity(4))
disk(0,5.733,1.889,.46,1.98,wood)
finish('molino')
for j in range(4):
    origen(rotation(j*pi/2,'Z'))
    box(0,2.3,0,.15,4.75,.144,oak)
    box(.558,2.873,0,1.024,3.385,.079,cream)
    box(1.079,2.873,0,.08,3.385,.111,wood)
    for i in range(5):box(.54,1.25+.814*i,.046,1.19,.086,.121,wood)
    box(.54,4.028,.054,.96,.52,.045,rose)
origen(Matrix.Identity(4))
disk(0,0,.062,.556,.358,oak)
disk(0,0,.309,.43,.238,gold)
disk(0,0,.511,.224,.202,rose)
finish('aspas')
# Puerta de la cueva. Las piezas quedan fuera del ancho que usa Santino.
origen(Matrix.Identity(4))
for s in [-1,1]:
    box(1.85*s,1.03,.03,.582,2.22,.49,'4a4168')
    box(1.637*s,1.03,.34,.097,2.24,.112,gold)
    for y in [.15,.412,1.914]:
        box(1.84*s,y,.198,.82,.183,.616,'9a84ac')
        box(1.84*s,y+.105,.249,.84,.062,.594,sand)
    for j in range(3):
        x=1.876*s;y=.719+.414*j
        disk(x,y,.342,.17,.088,night,8)
        star(x,y,.4,.128,[aqua,lit,'ff8ab2'][j])
    for j in range(3):
        x=(2.295+.494*j)*s;h=[.89,1.38,.67][j]
        origen(frame(x,0,.456)@rotation(-s*(.14+.11*j),'Z'))
        drum(0,h*.5,0,.213,.228,h,['3bc8d1','956ad1','3671ba'][j],5)
        drum(0,h+.17,0,.23,.009,.37,['8afff9','f8a9ff','68d6ff'][j],5)
        origen(Matrix.Identity(4))
# El arco se arma con dovelas individuales.
for j in range(15):
    theta=pi*(j+.5)/15
    def sector(r0,r1,z,d,color):
        pts=[]
        for a,r in [(-.099,r0),(-.099,r1),(.099,r1),(.099,r0)]:
            pts.append((r*cos(theta+a),r*sin(theta+a)))
        extrude(pts,d,0,1.852,z,color)
    sector(1.48,2.214,.155,.427,'69598b' if j%2 else '8f7aac')
    sector(1.455,1.592,.405,.138,gold)
    sector(2.113,2.243,.406,.135,sand)
    if j!=7:
        disk(1.85*cos(theta),1.852+1.85*sin(theta),.44,.138,.09,night,8)
        disk(1.85*cos(theta),1.852+1.85*sin(theta),.51,.079,.07,aqua if j%2 else lit,6)
disk(0,3.74,.471,.561,.197,gold,20)
disk(0,3.74,.597,.49,.094,night,20)
star(0,3.74,.704,.56,cream)
star(0,3.74,.761,.351,gold)
disk(0,3.74,.81,.105,.071,aqua,8)
finish('umbral')
# Cantería y apliques a los lados de los desafíos. Misma malla para los tres.
for s in [-1,1]:
    x=1.427*s
    box(x,.797,0,.628,1.65,1.164,'62537c')
    box(x,.201,0,.711,.351,1.235,'9081a1')
    box(x,1.637,0,.755,.218,1.26,'b3a3cc')
    box(x,1.505,0,.721,.105,1.226,sand)
    disk(x,.94,.607,.275,.08,night,12)
    disk(x,.94,.658,.224,.054,wood,12)
    star(x,.94,.711,.234,lit)
    drum(x,1.88,0,.203,.244,.354,'52476b',6)
    drum(x,2.19,0,.209,.209,.365,'76e4e3',6)
    drum(x,2.472,0,.247,.002,.242,'fff7aa',6)
finish('pilares')


# Banco de dibujo y carpintería de Papá. Soporte en madera y planos.
for s in [-1,1]:
    for t in [-1,1]:
        box(.751*s,.341,.327*t,.126,.967,.137,oak)
        box(.751*s,.072,.327*t,.148,.14,.159,night)
    box(0,.274,s*.327,1.49,.136,.094,wood)
    box(s*.75,1.36,-.401,.108,1.137,.097,honey)
box(0,.756,0,1.785,.144,.862,wood)
for i in [-1,0,1]:box(0,.843,i*.293,1.868,.077,.278,'d58749')
for i in range(6):box(0,.914+i*.163,-.438,1.658,.153,.074,wood if i%2 else oak)
box(0,1.9,-.435,1.846,.117,.174,honey)
for x in [-.747,.747]:
    for y in [.947,1.746]:disk(x,y,-.384,.022,.058,night,8)
# Escuadra, planos de casita y regla
beam(-.624,1.069,-.624,1.638,-.343,.065,.086,sand)
beam(-.624,1.069,-.269,1.069,-.343,.065,.086,sand)
beam(-.574,1.627,-.229,1.107,-.339,.062,.062,sand)
box(.232,1.411,-.367,.656,.572,.026,'d3e9e4',-.061)
box(.23,1.351,-.339,.344,.248,.033,'56909a')
for s in [-1,1]:
    beam(.222,1.594,.222+.188*s,1.444,-.3,.04,.053,rose)
    box(.231+.111*s,1.364,-.301,.062,.078,.028,cream)
    disk(.22+s*.238,1.651,-.311,.032,.046,rose,7)
box(0,.898,.054,.646,.017,.405,cream,0,.13)
box(-.564,.967,.068,.272,.164,.246,night)
for i,c in enumerate([rose,leaves,gold]):
    x=-.637+.072*i
    drum(x,1.147,.052,.028,.028,.24,c,6);drum(x,1.294,.052,.028,.003,.062,sand,6)
for j,c in enumerate([rose,night,gold]):box(.565,.922+.061*j,.171,.379,.06,.266,c,0,.126*(-1)**j)
finish('mesa')


bpy.ops.export_scene.gltf(filepath=str(root/'aldea.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)

