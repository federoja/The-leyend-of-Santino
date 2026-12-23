"""El kiosco por dentro y todo lo que se vende. Color por vértice, un objeto por pieza.

    blender -b --factory-startup -P herramientas/kiosco.py     ->  juego/kiosco.glb
Después: python herramientas/comprimir.py juego/kiosco.glb

- Local: mostrador, estantes y toldo, en metros.
- Gorra, Lentes, Flores: en milímetros sobre el cuerpo de Santino en reposo, como los sombreros de trajes.py.
- Esp*: la mano está en el origen y la hoja va para arriba, con las medidas de la espada de papá.
- Panuelo, Collar: un aro de radio 1 (X costado, Y hacia la nuca, Z hacia la cabeza). Mono, Gorrito: apoyan en y=0.
- El resto se centra y se agranda solo en el juego (juego/src/27q-kiosco.js).
"""
import bpy,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from taller import *
bpy.ops.wm.read_factory_settings(use_empty=True)
T=lambda x=0,y=0,z=0:Matrix.Translation((x,y,z))
R=rotation
negro='26202c';oro='ffb52e';orocl='ffdc6a';blanco='fff8ea';rojo='e0383a';azul='3f7fe0';verde='46b04c';cuero='7a4526';cuerocl='b4713c'
ARCO=['ff4d5e','ff9a35','ffdf43','55cc62','42a8f5','9a63e0']

def torno(perfil,col,n=24,onda=None,alto=None):
    # vuelta de un perfil (radio, altura); col puede ser una lista, un color por tramo
    if isinstance(col,list):
        for j in range(len(perfil)-1):torno(perfil[j:j+2],col[j],n)
        return
    pts=[];fs=[]
    for j,(r,y) in enumerate(perfil):
        for i in range(n):
            a=i*2*pi/n;k=onda(a,j) if onda else 1;h=alto(a,j) if alto else 0
            pts.append((r*k*sin(a),y+h,r*k*cos(a)))
            if j:fs.append(((j-1)*n+i,(j-1)*n+(i+1)%n,j*n+(i+1)%n,j*n+i))
    push(pts,fs,col,0,0,0)
def bola(x,y,z,r,col,n=12,sx=1,sy=1,sz=1,giro=None):
    m=n//2
    pts=[(sx*r*sin(pi*j/m)*sin(2*pi*i/n),-r*sy*cos(pi*j/m),sz*r*sin(pi*j/m)*cos(2*pi*i/n)) for j in range(m+1) for i in range(n)]
    push(pts,[((j-1)*n+i,(j-1)*n+(i+1)%n,j*n+(i+1)%n,j*n+i) for j in range(1,m+1) for i in range(n)],col,x,y,z,giro)
def cono(a,b,r,col,n=8,r2=.002):
    a,b=Vector(a),Vector(b);M=(b-a).normalized().to_track_quat('Y','Z').to_matrix().to_4x4()
    L=(b-a).length;pts=[(q*sin(2*pi*i/n),y,q*cos(2*pi*i/n)) for q,y in [(r,0),(r2,L)] for i in range(n)]
    push(pts,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],col,*a,M)
def tubo(pts,r,col,n=8,cerrado=False):
    # caño que sigue puntos; r: número o lista
    pts=[Vector(p) for p in pts];N=len(pts);P=[];fs=[];ref=None
    for i,p in enumerate(pts):
        a=pts[i-1] if i or cerrado else p;b=pts[(i+1)%N] if i<N-1 or cerrado else p
        t=(b-a).normalized()
        l=t.cross(Vector((0,0,1)) if ref is None else ref.cross(t)).normalized() if ref is None else (ref-t*ref.dot(t)).normalized()
        if ref is None and l.length<.5:l=t.cross(Vector((0,1,0))).normalized()
        ref=l;h=l.cross(t);q=r[i] if isinstance(r,list) else r
        P+=[p+l*q*cos(k*2*pi/n)+h*q*sin(k*2*pi/n) for k in range(n)]
        if i<N-1 or cerrado:
            j=(i+1)%N;fs+=[(i*n+k,i*n+(k+1)%n,j*n+(k+1)%n,j*n+k) for k in range(n)]
    if not cerrado:fs+=[tuple(range(n)),tuple(reversed(range((N-1)*n,N*n)))]
    push([tuple(p) for p in P],fs,col,0,0,0)
def estrella5(x,y,z,r,d,col,giro=0,M=None):
    extrude([(r*(1 if i%2==0 else .48)*sin(i*pi/5+giro),r*(1 if i%2==0 else .48)*cos(i*pi/5+giro)) for i in range(10)],d,x,y,z,col,M)
def estrellagorda(x,y,z,r,col,giro=0,h=.32):
    # estrella con volumen: el centro sale para adelante y para atrás
    p=[(r*(1 if i%2==0 else .52)*sin(i*pi/5+giro),r*(1 if i%2==0 else .52)*cos(i*pi/5+giro),0) for i in range(10)]+[(0,0,r*h),(0,0,-r*h)]
    push(p,[(10,(i+1)%10,i) for i in range(10)]+[(11,i,(i+1)%10) for i in range(10)],col,x,y,z)
def corazon(r,h,col,x=0,y=0,z=0,n=26):
    c=[]
    for i in range(n):
        a=2*pi*i/n;c.append((r*.94*sin(a)**3,r*(.80*cos(a)-.30*cos(2*a)-.12*cos(3*a)-.05*cos(4*a))+.1*r))
    P=[];fs=[]
    niv=[(.0,1.),(.62,.8),(.98,.36)]
    for s in (1,-1):
        b=len(P)
        for q,k in niv:P+=[(u*k,v*k+.02*r,s*h*q) for u,v in c]
        P.append((0,.02*r,s*h))
        for j in range(2):
            for i in range(n):
                f=(b+j*n+i,b+j*n+(i+1)%n,b+(j+1)*n+(i+1)%n,b+(j+1)*n+i);fs.append(f if s<0 else f[::-1])
        for i in range(n):
            f=(b+2*n+i,b+2*n+(i+1)%n,b+3*n);fs.append(f if s<0 else f[::-1])
    push(P,fs,col,x,y,z)
def fin(nombre):origen();finish(nombre)

# ================= poderes =================
# alfajor: dos tapas bañadas, dulce de leche y un mordisco de luz
choco='5b3020'
torno([(.02,-.30),(.44,-.30),(.52,-.25),(.54,-.16),(.50,-.08)],choco);torno([(.50,-.08),(.545,-.05),(.55,.03),(.50,.07)],'d98a34')
torno([(.50,.07),(.545,.13),(.53,.23),(.45,.30),(.25,.33),(.02,.335)],choco)
for i in range(16):
    a=i*2.4;r=.11+.022*i;origen(T(r*sin(a),.322-.05*(r/.45)**3,r*cos(a))@R(a*1.7,'Y'));bola(0,0,0,.032,'ffe2a8',6,1.5,.6,.8)
fin('Alfajor')

# corazón con aro dorado
corazon(.5,.25,'ef2f4c');bola(-.2,.21,.19,.075,'ffc3cc',8,1.2,1,.5,R(.6,'Z'))
fin('Corazon')

# imán
arcoI=[(.3*cos(pi+i*pi/12),.3*sin(pi+i*pi/12)-.05) for i in range(13)]
def tramo(p,col,w=.105,d=.24):
    for (a,b),(c,e) in zip(p,p[1:]):box((a+c)/2,(b+e)/2,0,hypot(c-a,e-b)+.03,2*w,d,col,atan2(e-b,c-a))
tramo(arcoI,rojo)
for s in (-1,1):
    box(s*.3,.08,0,.21,.28,.24,rojo);box(s*.3,.32,0,.215,.2,.245,'dfe6ee')
    for k in range(3):box(s*.3+(k-1)*.12,.53+.04*(k==1),0,.035,.12,.035,orocl,(1-k)*.35)
fin('Iman')

# zapatillas con alitas
def calzado(x,suela,cuerpo,detalle,bota=False):
    M=base.copy();origen(M@T(x,0,0))
    for y,g,c in [(-.02,1.06,suela),(.05,1.03,blanco if not bota else suela)]:
        extrude([(g*.15*sin(i*2*pi/18)*(1-.16*max(0,-cos(i*2*pi/18))),g*(.36*cos(i*2*pi/18)) ) for i in range(18)],.07,0,y,0,c,R(pi/2,'X'))
    bola(0,.13,.17,.145,cuerpo,14,1,.9,1.25);bola(0,.15,-.15,.15,cuerpo,14,1,1.1,1.2);bola(0,.2,0,.13,cuerpo,12,1,1,1.3)
    torno([(.112,.18),(.13,.3),(.14,.5 if bota else .34),(.125,.52 if bota else .36),(.09,.48 if bota else .3)],cuerpo,14) if False else None
    origen(M@T(x,0,-.15));h=.5 if bota else .3
    torno([(.13,.14),(.135,h-.06),(.152,h-.05),(.152,h),(.11,h),(.1,h-.1),(.01,h-.1)],[cuerpo,detalle,detalle,detalle,negro,negro],14)
    origen(M@T(x,0,0))
    if bota:
        for k in range(3):box(0,.21+.1*k,-.02+.01*k,.19-.02*k,.035,.05,detalle)
        for k in range(3):torno([(.05+.03,-.12-.075*k),(.085+.02,-.10-.075*k),(.05+.03,-.08-.075*k)],'cfd8e2',12)
    else:
        for k in range(3):box(0,.24-.028*k,.05+.062*k,.17,.024,.03,blanco)
        for s in (-1,1):
            for k in range(3):
                origen(M@T(x+s*.14,.17+.055*k,-.17)@R(-s*.35,'Y')@R(s*0,'Z'));cono((0,0,0),(s*.035,.07+.045*k,-.24-.02*k),.034,[blanco,'d9f1ff',blanco][k],6)
    origen(M)
for s in (-1,1):calzado(s*.2,'ff8a2b',azul if s<0 else azul,orocl)
fin('Zapas')
for s in (-1,1):calzado(s*.2,cuero,'d9443c' if s<0 else 'd9443c',orocl,True)
fin('Botas')

# brújula, parada
origen(R(pi/2,'X'))
torno([(.02,-.1),(.44,-.1),(.5,-.05),(.5,.06),(.45,.1),(.41,.1),(.40,.05)],oro,32);torno([(.40,.05),(.02,.05)],blanco,32)
origen()
for i in range(8):
    a=i*pi/4;box(.34*sin(a),.34*cos(a),.055,.03,.09 if i%2==0 else .05,.015,cuero,-a)
for s,c in [(1,rojo),(-1,azul)]:
    M=R(-.5,'Z');push([(-.075,0,.0),(.075,0,0),(0,s*.29,.0),(0,0,.045)],[(0,1,3),(1,2,3),(2,0,3)] if s>0 else [(1,0,3),(0,2,3),(2,1,3)],c,0,0,.07,M)
disk(0,0,.1,.045,.05,oro,12);torno([(.09,.5),(.09,.58),(.05,.6)],oro,12);tubo([(.1*sin(i*pi/6),.68+.1*cos(i*pi/6),0) for i in range(12)],.025,oro,6,True)
fin('Brujula')

# --- espadas (mano en el origen, hoja para arriba)
def mango(guarda,puno,gema=None):
    torno([(.001,-.075),(.03,-.07),(.034,-.05),(.022,-.035)],guarda,10);torno([(.024,-.04),(.021,0),(.025,.085)],puno,10)
    for k in range(4):torno([(.0255,-.028+.028*k),(.0275,-.021+.028*k),(.0255,-.014+.028*k)],guarda,10)
    origen(T(0,.1,0));extrude([(-.125,-.028),(-.06,-.02),(.06,-.02),(.125,-.028),(.145,.022),(.06,.028),(-.06,.028),(-.145,.022)],.055,0,0,0,guarda)
    if gema:bola(0,.003,.03,.027,gema,10);bola(0,.003,-.03,.027,gema,10)
    origen()
def filo(y0,y1,w,c,d=.022,punta=.09):
    # hoja con lomo: más gruesa en el medio
    for a,b,wa,wb in [(y0,y1-punta,w,w),(y1-punta,y1,w,0.002)]:
        P=[(-wa,a,0),(0,a,d),(wa,a,0),(0,a,-d),(-wb,b,0),(0,b,d*(wb/w)),(wb,b,0),(0,b,-d*(wb/w))]
        push(P,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c,0,0,0)
# crayón
mango('e9a23a',cuero,'49c6e8')
torno([(.046,.125),(.05,.14),(.05,.17)],'c22a2a',14);torno([(.05,.17),(.05,.5)],'ff5a3c',14);torno([(.05,.5),(.05,.53),(.046,.54)],'c22a2a',14)
torno([(.046,.54),(.017,.63),(.001,.637)],'ff7f63',14)
for y in (.2,.235,.45,.475):torno([(.0505,y),(.0525,y+.006),(.0505,y+.012)],'ffd9a0',14)
fin('EspCrayon')
# madera pintada: listones de colores
mango('8a5a2b','5f3b22','ffdf43')
cols=['3a9be0','ffd23a','e0483e','3a9be0','ffd23a']
for k in range(5):
    y=.125+k*.085;filo(y,y+.086 if k<4 else .62,.043,cols[k],.02,.0001 if k<4 else .1)
fin('EspMadera')
# bastón de caramelo
mango('4cba6a','fff2ee','ff5d86')
n=15;P=[];cfs={0:[],1:[]};N=22
for j in range(N+1):
    y=.125+.47*j/N;r=.036 if j<N-2 else .036*[.9,.62,.02][j-N+2]
    for i in range(n):a=i*2*pi/n+j*.32;P.append((r*sin(a),y,r*cos(a)))
for j in range(N):
    for i in range(n):cfs[int(i%5>2)].append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
push(P,cfs[0],'fff7f2',0,0,0);push(P,cfs[1],'ef3350',0,0,0)
for s in (-1,1):
    bola(s*.05,.133,.034,.026,'ff5d86',8,1.5,.9,.7,R(s*.4,'Z'))
fin('EspCaramelo')
# estrellas
mango(orocl,'2c3a86','ffffff');filo(.125,.6,.04,'3552c9',.02,.09)
for y,r in [(.19,.026),(.27,.02),(.345,.028),(.42,.02),(.485,.018)]:
    for s in (-1,1):estrella5(0,y,s*.021,r,.012,orocl,.2*y*40)
estrellagorda(0,.655,0,.082,'ffe14a')
for s in (-1,1):estrellagorda(s*.15,.105,0,.04,'ffe14a')
fin('EspEstrellas')
# arcoíris
mango('fff3f8','ff7fc0','42d8f5')
for k in range(6):
    y=.125+k*.076;filo(y,y+.077 if k<5 else .62,.046-.001*k,ARCO[k],.024,.0001 if k<5 else .11)
for s in (-1,1):
    for q,c in [(.05,'ffffff'),(.09,'e9f6ff')]:bola(s*(.09+q*.6),.12+q*.2,0,.032,c,8)
fin('EspArco')

# diez estrellas en una bolsa
torno([(.02,-.4),(.26,-.4),(.36,-.28),(.38,-.1),(.3,.06),(.22,.1)],'9c5fc9',18);torno([(.22,.1),(.245,.13),(.22,.16)],orocl,18);torno([(.22,.16),(.32,.25),(.3,.26),(.2,.18)],'9c5fc9',18,lambda a,j:1+.07*cos(6*a)*(j in(1,2)))
estrellagorda(0,.36,.05,.24,'ffd23a',.1);estrellagorda(-.27,.3,0,.15,'ffe681',-.4);estrellagorda(.27,.31,.02,.15,'ffe681',.5);estrella5(0,-.17,.385,.13,.03,orocl)
fin('Bolsa')

# ================= ropa =================
# dinosaurio de peluche
v='4faf46';vc='c9e66b'
bola(0,.13,0,.36,v,18,1,.95,.95);bola(0,.02,.2,.23,vc,14,1.15,.72,.8)
for s in (-1,1):
    bola(s*.17,.42,.13,.105,v,12);bola(s*.175,.435,.18,.075,blanco,10);bola(s*.18,.44,.235,.036,negro,8);bola(s*.05,.14,.38,.014,'2f7a34',6)
    bola(s*.16,-.42,.09,.09,vc,10,1,.6,1.3);bola(s*.23,-.2,.1,.07,v,10,1,.7,1.5)
bola(0,-.25,-.02,.22,v,14,1,1.05,.95);bola(0,-.25,.07,.17,vc,12,.9,1.1,.95)
for k in range(5):
    a=-.35+k*.42;d=Vector((0,cos(a),-sin(a)));c=Vector((0,.13,0))+d*.33;cono(c,c+d*.15,.07,'ff9a3a',4)
for k in range(5):cono((-.13+k*.065,.025,.365-abs(k-2)*.02),(-.13+k*.065,-.03,.37-abs(k-2)*.02),.022,blanco,5)
tubo([(0,-.33,-.15),(0,-.36,-.3),(0,-.3,-.42)],[.12,.07,.012],v,10)
fin('Dino')

# --- sobre la cabeza de Santino (milímetros)
S=Matrix.Scale(.001,4);CABEZA=S@T(0,0,43)
# un poco más grande que la cabeza: si no, los mechones de adelante atraviesan la gorra
GORRA=CABEZA@T(0,958,0)@Matrix.Scale(1.075,4)@T(0,-958,0)
origen(GORRA)
torno([(281,942),(292,946),(294,1010),(274,1100),(222,1172),(130,1216),(40,1230),(1,1231)],[ '274f9e','2f6fd6','2f6fd6','2f6fd6','2f6fd6','2f6fd6','2f6fd6'],30)
bola(0,1232,0,24,orocl,10,1,.6,1)
# visera
P=[];n=14
for r,dy in [(284,0),(372,-6),(430,-34)]:
    for i in range(n+1):
        a=-.98+1.96*i/n;k=1-(.30 if r>300 else 0)*abs(sin(a))**2.2*(r-284)/146;P.append((r*k*sin(a),958+dy-34*abs(sin(a))**2,r*k*cos(a)))
F=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(2) for i in range(n)]
push(P,F,'e0383a',0,0,0);push([(x,y-13,z) for x,y,z in P],[f[::-1] for f in F],'a92a31',0,0,0)
b=[2*(n+1)+i for i in range(n+1)];push([P[i] for i in b]+[(P[i][0],P[i][1]-13,P[i][2]) for i in b],[(i,i+1,n+2+i,n+1+i)[::-1] for i in range(n)],'c93136',0,0,0)
origen(GORRA@T(0,1052,290)@R(-.3,'X'));disk(0,0,0,58,14,blanco,20);estrella5(0,0,9,46,10,orocl)
fin('Gorra')
# anteojos: dos lentes con forma de estrella redondeada y patillas
origen(S)
OY=846;OZ=246
for s in (-1,1):
    origen(S@T(s*98,OY,OZ-8)@R(s*.27,'Y'))
    def forma(r):return [(r*(1.08 if i%2==0 else .80)*sin(i*pi/5),r*(1.08 if i%2==0 else .80)*cos(i*pi/5)) for i in range(10)]
    extrude(forma(80),16,0,0,0,'ff4f7d');extrude(forma(60),8,0,0,7,'33294f');box(-18,22,12,34,10,3,'a99be0',.6)
    origen(S);tubo([(s*178,OY+4,OZ-42),(s*252,OY+6,150),(s*272,OY+8,20)],9,'ff4f7d',6)
box(0,OY+8,OZ+4,44,14,14,'ff4f7d')
fin('Lentes')
# corona de flores
origen(CABEZA)
aroF=[(286*sin(i*2*pi/28),985+9*sin(3*i*2*pi/28),286*cos(i*2*pi/28)) for i in range(28)]
tubo(aroF,13,'4f9a3a',6,True)
for i in range(11):
    a=i*2*pi/11;c=['ff6f91','fff4e6','ffcf3f','b57be8','ff8a4a'][i%5];g=1.12 if i%2==0 else .86
    origen(CABEZA@R(a,'Y')@T(0,985+9*sin(3*a),297)@Matrix.Scale(g,4))
    for k in range(5):
        q=k*2*pi/5;bola(31*cos(q),31*sin(q),4,24,c,7,1,1,.5)
    bola(0,0,14,17,'ffb52e' if i%5!=2 else 'fff4e6',8,1,1,.7)
    for s in (-1,1):bola(s*54,-24,-6,24,'6cbf4a',6,1.3,.6,.35,R(s*.5,'Z'))
fin('Flores')

# --- capitas en una percha
def capa(nom,cols,borde,dib):
    N=16;filas=len(cols)
    def p(u,k,z=0):
        a=(k/N-.5);w=.2+.27*u**.8;f=.035*cos(k*pi*2/4)*u
        return (2*a*w,.3-.78*u,.13*cos(a*pi)*(1-.2*u)+f+z)
    for j in range(filas):
        for q in range(2):
            u0=(j+q/2)/filas;u1=(j+(q+1)/2)/filas
            P=[p(u,k) for u in (u0,u1) for k in range(N+1)];F=[(k,N+1+k,N+2+k,k+1) for k in range(N)]
            push(P,F,cols[j],0,0,0);push([(x,y,z-.018) for x,y,z in P],[f[::-1] for f in F],'6a4a78',0,0,0)
    tubo([p(1,k) for k in range(N+1)],.016,borde,6)
    for k in (0,N):tubo([p(u/8,k) for u in range(9)],.016,borde,6)
    tubo([p(0,k) for k in range(N+1)],.03,borde,6)
    bola(0,.29,.16,.05,orocl,10);dib()
    tubo([(-.2,.27,.02),(0,.4,.02),(.2,.27,.02)],.018,cuero,6);tubo([(0,.4,.02),(0,.47,.02),(.05,.5,.02),(.045,.55,.02),(0,.565,.02),(-.045,.545,.02)],.013,'cfd8e2',6)
    fin(nom)
def hoja():
    for g in (-.6,0,.6):origen(T(0,-.12,.175)@R(g,'Z'));bola(0,.09,0,.1,'d9f27a',10,.5,1,.18)
    origen()
capa('CapaVerde',['2f9a4a']*4,'d9f27a',hoja)
def luna():
    M=T(0,-.05,.18);origen(M);extrude([(.13*cos(a),.13*sin(a)) for a in [.7+i*4.9/12 for i in range(13)]]+[(.05+.1*cos(a),.03+.1*sin(a)) for a in [5.35-i*4.5/10 for i in range(11)]],.03,0,0,0,orocl);origen()
    for x,y in [(-.2,-.25),(.21,-.27),(.02,-.33),(.2,.06)]:estrella5(x,y,.15,.035,.03,orocl)
capa('CapaAzul',['2b459f']*4,'9fd4ff',luna)
def solcito():
    disk(0,-.08,.175,.09,.03,blanco,18);estrella5(0,-.08,.2,.07,.02,orocl)
capa('CapaArco',ARCO,'ffffff',solcito)

# ================= Kira y Lola =================
origen(R(.7,'Z'))
tubo([(-.3,0,0),(-.15,0,0),(.15,0,0),(.3,0,0)],[.105,.085,.085,.105],'fff1d6',10)
for s in (-1,1):
    for q in (-1,1):bola(s*.34,q*.095,0,.125,'fff1d6',12)
fin('Hueso')
# Aro del cuello: radio 1. La punta del pañuelo cae hacia adelante y abajo.
aroP=lambda r,z=0:[(r*sin(i*2*pi/20),r*cos(i*2*pi/20),z) for i in range(20)]
tubo(aroP(1),.12,'e0383a',8,True)
n=10;P=[]
for j in range(6):
    u=j/5
    for i in range(n+1):
        a=(i/n-.5)*1.9*(1-u);P.append((1.06*sin(a)*(1-u*.2),-1.06*cos(a)-.62*u,.02-.78*u))
F=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(5) for i in range(n)]
push(P,F,'e0383a',0,0,0);push([(x,y+.05,z+.05) for x,y,z in P],[f[::-1] for f in F],'b52c33',0,0,0)
for x,u in [(-.42,.14),(.42,.14),(0,.2),(-.2,.42),(.2,.42),(0,.62)]:
    bola(x,-1.08*cos(x)-.62*u-.02,.02-.78*u-.02,.075,blanco,8,1,.7,.7)
for s in (-1,1):bola(s*.16,1.12,0,.15,'e0383a',8,1.3,.8,.8)
fin('Panuelo')
tubo(aroP(1),.1,'2f6fd6',8,True)
for i in range(12):
    a=(i+.5)*2*pi/12;bola(1.09*sin(a),1.09*cos(a),0,.065,['fff27a','8ff0ff','ff9ad5'][i%3],8)
bola(0,-1.24,-.1,.2,'ffd23a',12);bola(0,-1.4,-.1,.05,negro,6)
fin('Collar')
for s in (-1,1):
    bola(s*.052,.03,0,.04,'ff5d9a',10,1.2,.95,.55,R(s*.35,'Z'));bola(s*.054,.03,.012,.02,'d93b7c',8,1.2,.8,.5,R(s*.35,'Z'))
    cono((s*.012,.022,-.004),(s*.045,-.02,.012),.012,'ff5d9a',6,.016)
bola(0,.03,.01,.02,'ffd0e4',10)
fin('Mono')
torno([(.058,0),(.066,.004),(.066,.02),(.058,.024)],blanco,16)
torno([(.056,.02),(.037,.062)],'42a8f5',16);torno([(.037,.062),(.0185,.104)],'ffdf43',16);torno([(.0185,.104),(.001,.146)],'ff5d86',16)
bola(0,.148,0,.017,blanco,8)
for k,(a,y) in enumerate([(0,.042),(2.1,.04),(4.2,.045),(1,.083),(3.6,.083)]):
    r=.0565-(y-.02)*.45;bola(r*sin(a),y,r*cos(a),.0085,['ff5d86',blanco,'ffdf43'][k%3],6)
fin('Gorrito')

# ================= juguetes =================
# pelota de gajos
n=18;m=10;gaj={}
P=[(.42*sin(pi*j/m)*sin(2*pi*i/n),-.42*cos(pi*j/m),.42*sin(pi*j/m)*cos(2*pi*i/n)) for j in range(m+1) for i in range(n)]
for j in range(1,m+1):
    for i in range(n):gaj.setdefault([rojo,blanco,azul,blanco,'ffd23a',blanco][i//3],[]).append(((j-1)*n+i,(j-1)*n+(i+1)%n,j*n+(i+1)%n,j*n+i))
for c,f in gaj.items():push(P,f,c,0,0,0)
for s in (-1,1):bola(0,s*.41,0,.07,'ffd23a',10,1,.35,1)
fin('Pelota')
# burbujero: frasquito y varita
torno([(.02,-.38),(.17,-.38),(.19,-.34),(.19,.0),(.13,.08),(.13,.12)],'ff7fc0',18);torno([(.145,.1),(.15,.19),(.145,.2),(.02,.2)],blanco,18);torno([(.192,-.28),(.196,-.26),(.196,-.06),(.192,-.04)],'8fe4ff',18)
bola(0,-.16,.19,.06,blanco,10,1,1,.3)
tubo([(.1,.15,0),(.2,.42,0)],.018,orocl,6);tubo([(.25+.1*sin(i*pi/8),.52+.1*cos(i*pi/8),0) for i in range(16)],.02,orocl,6,True)
for x,y,r,c in [(-.24,.36,.12,'bff0ff'),(-.06,.52,.08,'ffd4f2'),(-.33,.1,.07,'d8ffd9'),(.02,.33,.05,'fff6c0')]:bola(x,y,.02,r,c,12);bola(x-.3*r,y+.35*r,.02+.75*r,.17*r,'ffffff',6)
fin('Burbujero')
# chasquibum: papelitos retorcidos
for x,y,z,c,g in [(-.2,-.2,.05,'ffd23a',.35),(.2,-.18,0,'ff5d86',-.4),(0,.12,.06,'42a8f5',.1)]:
    origen(T(x,y,z)@R(g,'Z'));bola(0,0,0,.17,c,12);bola(0,.03,.155,.05,blanco,6,1.2,1,.3)
    cono((0,.13,0),(0,.36,0),.05,c,8,.1);torno([(.055,.15),(.065,.165),(.055,.18)],blanco,8)
origen()
for i in range(6):
    a=i*pi/3+.3;estrellagorda(.42*cos(a),.05+.42*sin(a),-.08,.055,'fff27a',a)
fin('Chasqui')
# barrilete: mira al frente, el hilo sale de atrás
q=[(0,.5),(.34,.12),(0,-.42),(-.34,.12)]
for k,c in enumerate(['ff5a5a','ffd23a','42a8f5','55cc62']):
    a,b=q[k],q[(k+1)%4];push([(0,.12,.05),(*a,0),(*b,0),(0,.12,-.012)],[(0,2,1),(3,1,2)],c,0,0,0)
box(0,.04,-.012,.022,.93,.02,cuero);box(0,.12,-.012,.68,.022,.02,cuero)
tubo([(0,-.42,0),(.06,-.52,0),(-.04,-.64,0),(.05,-.76,0)],.01,blanco,5)
for x,y,c in [(.05,-.53,'ff5a5a'),(-.03,-.64,'ffd23a'),(.045,-.75,'42a8f5')]:
    for s in (-1,1):bola(x+s*.045,y,0,.035,c,6,1.3,.8,.4,R(s*.3,'Z'))
for s in (-1,1):bola(s*.1,.17,.04,.03,negro,8,1,1.2,.5)
tubo([(.1*sin(a),.06-.05*cos(a),.045) for a in [-1.1+i*.22 for i in range(11)]],.012,negro,5)
fin('Barrilete')
# estela: un arcoíris con nubes
for k,c in enumerate(ARCO):
    r=.48-k*.055;tubo([(r*cos(i*pi/16),r*sin(i*pi/16)-.16,0) for i in range(17)],.03,c,8)
for s in (-1,1):
    for x,y,r in [(0,0,.14),(-.13,-.02,.1),(.13,-.02,.1),(.02,.09,.09)]:bola(s*.34+x,-.2+y,.03,r,'ffffff',10,1,.85,.8)
estrellagorda(0,-.02,.05,.13,'ffe14a')
fin('Estela')

# ================= el local por dentro =================
origen()
piso=['b9783f','c98a4c']
for k in range(14):box(-4.6+k*.72,-.04,.6,.715,.08,6,piso[k%2])
pared=['ffdf9e','ffd488']
for k in range(20):box(-4.75+k*.5,1.9,-1.95,.5,3.9,.1,pared[k%2])
box(0,.2,-1.88,10,.4,.08,'a85a36');box(0,.42,-1.85,10,.06,.12,'824237')
# estantes a la derecha, con fondo azul para que se destaquen los objetos
box(2.38,1.66,-1.84,3.5,2.1,.08,'2b6a86');
for k in range(7):box(.78+k*.535,1.66,-1.79,.03,2.04,.02,'245c75')
for y in (.68,1.58):
    box(2.38,y,-1.42,3.62,.09,.82,'b56a38');box(2.38,y+.0,-1.0,3.66,.13,.05,'d98f4e')
    for k in range(9):extrude([(0,0),(.2,0),(.1,-.12)],.02,.62+k*.4,y-.06,-.97,[rojo,'ffd23a','55cc62'][k%3])
for x in (.58,4.18):box(x,1.62,-1.42,.12,2.2,.86,'a85a36');bola(x,2.78,-1.05,.1,oro,10)
box(2.38,2.74,-1.42,3.72,.1,.9,'b56a38')
# mostrador
for k in range(15):box(-2.0+k*.42,.4,.02,.42,.8,.1,[rojo,'fff1d8'][k%2])
box(.94,.83,-.12,6.5,.1,.72,'b56a38');box(.94,.8,.25,6.56,.14,.06,'d98f4e');box(.94,.05,.05,6.4,.12,.14,'824237')
# pedestal del objeto elegido
origen(T(-.05,.88,-.05));torno([(.42,0),(.44,.03),(.4,.06),(.36,.07)],oro,28);torno([(.36,.07),(.34,.11),(.02,.115)],'fff4d6',28)
# caramelera y caja
origen(T(-2.75,.88,-.2));torno([(.02,0),(.16,0),(.19,.06),(.19,.26),(.13,.34)],'cdeef7',14);torno([(.14,.34),(.15,.4),(.02,.44)],rojo,14);bola(0,.46,0,.035,oro,8)
for k in range(13):
    a=k*2.4;bola(.165*sin(a),.06+.022*k,.165*cos(a),.062,ARCO[k%6],8)
origen()
# banquito para llegar al mostrador
box(-1.78,.36,.95,.86,.08,.6,'d98f4e')
for s in (-1,1):box(-1.78+s*.34,.16,.95,.08,.34,.5,'a85a36')
box(-1.78,.15,1.2,.7,.07,.05,'824237')
# toldo de adelante, con ondas
for k in range(24):
    x=-4.6+k*.4;c=[rojo,'fff6e4'][k%2]
    push([(x,3.5,-.2),(x+.4,3.5,-.2),(x+.4,3.05,.75),(x,3.05,.75)],[(0,3,2,1),(0,1,2,3)],c,0,0,0)
    extrude([(0,0),(0,-.16)]+[(.2-.2*cos(i*pi/6),-.16-.12*sin(i*pi/6)) for i in range(7)]+[(.4,-.16),(.4,0)],.03,x,3.05,.75,c)
# guirnalda de lamparitas en la pared
for k in range(9):
    x=-4.2+k*.52;y=2.78-.16*sin(pi*((k%4)/4 if k%4 else 0));bola(x,y-.07,-1.8,.055,['fff27a','ff9ad5','8ff0ff'][k%3],8)
tubo([(-4.2+k*.26,2.8-.16*abs(sin(pi*k/8)),-1.84) for k in range(17)],.012,'824237',4)
# cartel con estrella y cuadrito
box(-1.1,2.2,-1.86,1.0,.62,.05,'a85a36');box(-1.1,2.2,-1.83,.88,.5,.04,'fff1d8');estrellagorda(-1.1,2.2,-1.8,.2,'ffc233')
fin('Local')

suaves=0
for o in bpy.context.scene.objects:
    for p in o.data.polygons:p.use_smooth=True
    o.data.set_sharp_from_angle(angle=math.radians(38));suaves+=len(o.data.polygons)
bpy.ops.export_scene.gltf(filepath=str(root/'kiosco.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)
print('PIEZAS',len(bpy.context.scene.objects),'CARAS',suaves,[(o.name,len(o.data.polygons)) for o in bpy.context.scene.objects])
