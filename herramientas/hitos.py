"""Blender 5.3 --background --factory-startup --python herramientas/hitos.py"""
import bpy, math
from pathlib import Path
from mathutils import Vector, Matrix
root=Path(__file__).resolve().parents[1]/'juego'
bpy.ops.wm.read_factory_settings(use_empty=True)
cream='fff1c0'
wood='60343a'
gold='ffb637'
sea='134451'
green='438d59'
red='d34e44'
blue='4782c2'
def rgb(h):
    return tuple((int(h[j:j+2],16)/255)**2.2 for j in (0,2,4))+(1,)
def take(col,loc,angle=0,bevel=0):
    obj=bpy.context.object
    obj.location=loc
    obj.rotation_euler[1]=angle
    if bevel:
        m=obj.modifiers.new(name='Canto',type='BEVEL')
        m.width=bevel
        m.segments=2
    dg=bpy.context.evaluated_depsgraph_get()
    ev=obj.evaluated_get(dg)
    mesh=ev.to_mesh()
    mat=ev.matrix_world
    off=len(v)
    for point in mesh.vertices:
        q=mat@point.co
        v.append(q[:])
        colors.append(rgb(col))
    for p in mesh.polygons:
        faces.append(tuple(i+off for i in p.vertices))
    ev.to_mesh_clear()
    bpy.data.objects.remove(obj,do_unlink=True)
def box(x,z,w,h,col,y=0,d=.14,angle=0,b=.03):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj=bpy.context.object
    for p in obj.data.vertices:
        p.co.x*=w;p.co.y*=d;p.co.z*=h
    take(col,(x,y,z),angle,b)
def dot(x,z,r,col,y=-.24,d=.08):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=d,rotation=(math.pi/2,0,0))
    take(col,(x,y,z),bevel=.012)
def label(s,z,size,col=cream,y=-.31,x=0):
    bpy.ops.object.text_add()
    t=bpy.context.object.data
    t.body=s;t.size=size;t.align_x='CENTER';t.align_y='CENTER'
    t.extrude=.008;t.resolution_u=3
    bpy.context.object.rotation_euler.x=math.pi/2
    take(col,(x,y,z))
def roof(x,z,s,col):
    for f in (-1,1):box(x+f*.10*s,z,.31*s,.068*s,col,-.46,.05,f*.70,.012)
def star(x,z,s,y):
    for a in (0,math.pi/2): box(x,z,.04*s,.17*s,cream,y,.024,a,.012)
catalog=[('pradera','PRADERA','269477'),('bosque','BOSQUE','357346'),('montes','MONTAÑAS','3a79ac'),('valle','RECREO','b54362'),('pueblo','PUEBLO','ad5a2c'),('laguna','LAGUNA','17859b'),('torre','TORRE','674d9b')]
for n,(id,title,c) in enumerate(catalog):
    v=[];colors=[];faces=[]
    for sign in (-1,1):
        x=sign*.71
        box(x,.73,.17,1.9,wood,0,.2)
        box(x,.36,.23,.13,gold,-.01,.23)
        box(x,.18,.30,.32,sea,0,.29)
        box(x,1.49,.24,.62,c,.13,.08)
        box(x,1.18,.19,.19,c,.13,.08,math.pi/4)
    box(0,1.38,2.38,.72,wood,-.04,.26,b=.105)
    box(0,1.40,2.26,.60,gold,-.14,.13,b=.056)
    box(0,1.40,2.17,.50,c,-.20,.07)
    label(title,1.40,min(.342,2.61/len(title)),y=-.25)
    for f in (-1,1):
        dot(.98*f,1.40,.042,gold,-.255,.023)
        box(.80*f,1.80,.53,.19,wood,0,.09,-f*.16)
        box(.73*f,1.90,.50,.12,gold,-.02,.12,-f*.16)
        box(.66*f,1.79,.40,.105,cream,-.03,.11,-f*.16)
        star(.79*f,2.10,.80,-.02)
    for i,(radius,col) in enumerate([(.54,wood),(.49,gold),(.43,sea)]):dot(0,2.13,radius,col,-.15-i*.079,.095)
    if n in (0,4):
        box(0,2.09,.38,.32,cream,-.39,.066)
        box(0,2.01,.111,.18,wood,-.44,.04)
        roof(0,2.26,1.22,red)
        if n==4: dot(0,2.21,.055,gold,-.49)
    if n==1:
        for j,cl in enumerate([red,green,blue]):box((j-1)*.151,2.11,.155,.32,cl,-.397,.08)
        label('A',2.12,.24,y=-.453,x=-.15);label('B',2.12,.24,y=-.453);label('C',2.12,.24,y=-.453,x=.15)
    if n==2:
        for j in (-1,1):
            box(j*.12,2.08,.274,.274,blue,-.4+.04*j,.05,math.pi/4)
            box(j*.12,2.18,.13,.13,cream,-.43+.04*j,.047,math.pi/4)
    if n==3:
        for j in range(5):box((j-2)*.084,2.05,.084,.24,cream if j%2 else red,-.4,.05,b=.009)
        roof(0,2.25,1.26,red);star(0,2.38,.75,-.48)
    if n==5:
        dot(-.09,2.23,.122,gold,-.41)
        for i in range(3):
            box(.045*(-1)**i,2.123-i*.097,.41,.047,['5de3de',blue,cream][i],-.46,.031,b=.012)
    if n==6:
        box(0,2.09,.23,.36,cream,-.4,.06);roof(0,2.29,.88,red)
        dot(0,2.15,.087,wood,-.46);dot(0,2.15,.060,gold,-.51)
    mesh=bpy.data.meshes.new(id);mesh.from_pydata(v,[],faces);mesh.update()
    attr=mesh.color_attributes.new(name="Color",type="BYTE_COLOR",domain="POINT")
    for i,rgba in enumerate(colors):attr.data[i].color=rgba
    obj=bpy.data.objects.new(id,mesh);bpy.context.collection.objects.link(obj)
bpy.ops.export_scene.gltf(filepath=str(root/'hitos.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_normals=True,export_yup=True)

