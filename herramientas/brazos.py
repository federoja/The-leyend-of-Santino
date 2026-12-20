"""Blender 5.3 -b --factory-startup -P herramientas/brazos.py
Usar las mallas originales del atlas de 73de8d2. Solo se reemplazan pesos de piel.
Después de -- se pueden indicar los nombres de los modelos que se van a procesar.
"""
import hashlib
import json
import struct
import sys
from pathlib import Path
import bpy

MODELOS = Path(__file__).resolve().parents[1] / 'vista-previa' / 'modelos'
ORIGINALES = {
    'abuelo': 'c5f942cf839ac52a33d70fe3b73f60149ab6d0ddafb32b416602f773a4f9208e',
    'abuela': 'b81506b07e5cd4922ba72c8c00249fb7ae29268d167b0ff7544b68b6d12fca99',
    'tio': '16844630cb9ab2e070075df0c5f425c64710b144f939ad82fb380c09e0fd738d',
    'seno': '7e10539d6604ddbe9552c5012d61f9f231318d179ccca734c41620f5d125a02a',
    'alena': 'c824cfadb9e8b7cb1826afc7dd0d6c82d73e21d2c30a605d1bddec57a3349c76',
    'tobias': '3ebe2ab35f7ef3149f476ff0a80ee4591a14a2320efd89aafddfafb917a95ca9',
    'santino': 'dcca02efd902f43d4ed477fd3f9f42e3116116a89ad99e4e6b52873c38ea721a',
    'papa': '3596a676bc24aae678fbbe035b16735d9f2b0fc6c5487b90c0f535102e4f736f',
    'mama': '8afb011b9f74054efe3e0dfe7a3bba0963e37aed0216c17598b7f9aa8019f737',
}


def suave(t):
    t = max(0, min(1, t))
    return t*t*(3-2*t)


def ajustar(nombre):
    ruta = MODELOS / (nombre + '_r.glb')
    datos = bytearray(ruta.read_bytes())
    if hashlib.sha256(datos).hexdigest() != ORIGINALES[nombre]:
        raise ValueError(f'{ruta.name} no es la malla base. Evitar aplicar la corrección dos veces.')
    largo = struct.unpack_from('<I', datos, 12)[0]
    gltf = json.loads(datos[20:20+largo])
    atributos = gltf['meshes'][0]['primitives'][0]['attributes']
    huesos = [gltf['nodes'][i]['name'] for i in gltf['skins'][0]['joints']]

    def offset(key, tipo, ancho):
        a = gltf['accessors'][atributos[key]]
        v = gltf['bufferViews'][a['bufferView']]
        assert a['componentType'] == tipo and v.get('byteStride', ancho) == ancho
        return 28 + largo + v['byteOffset'] + a.get('byteOffset', 0)

    pos = offset('POSITION', 5126, 12)
    ids = offset('JOINTS_0', 5121, 4)
    pesos = offset('WEIGHTS_0', 5121, 4)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ruta), merge_vertices=False)
    cuerpo = next(o for o in bpy.context.scene.objects if o.type == 'MESH')
    esqueleto = cuerpo.find_armature()
    assert len(cuerpo.data.vertices) == gltf['accessors'][atributos['POSITION']]['count']
    cambios = 0
    for v in cuerpo.data.vertices:
        i = v.index
        x, z, menos_y = struct.unpack_from('<3f', datos, pos + i*12)
        # Verificar el orden de los vértices antes de escribir sobre el GLB.
        assert max(abs(a-b) for a,b in zip(v.co, (x,-menos_y,z))) < 1e-5
        lado = 'L_' if v.co.y > 0 else 'R_'
        if nombre in ('tio','abuela') and lado == 'L_':
            continue  # reloj apoyado en la cintura y canasta de ovillos
        hombro, codo, mano = [esqueleto.data.bones[lado+k].head_local
                               for k in ('Upperarm', 'Forearm', 'Hand')]
        eje = codo - hombro
        t = (v.co - hombro).dot(eje)/eje.length_squared
        if t < .05 or z > hombro.z + .01:
            continue
        j = ids + 4*i
        k = pesos + 4*i
        grupos = [huesos[g] for g in datos[j:j+4]]
        w = list(datos[k:k+4])
        brazo = [g in (lado+'Upperarm', lado+'Forearm', lado+'Hand') for g in grupos]
        propio = sum(q for q,b in zip(w,brazo) if b)
        if propio == 255 or propio < 60:
            continue
        # En la axila mantener una transición continua con el torso.
        # Desde el puño los dedos siguen exclusivamente a la mano y al antebrazo.
        lateral = (abs(v.co.y)-abs(hombro.y))/(abs(mano.y)-abs(hombro.y))
        factor = suave((t-.05)/.93)*suave((lateral+.06)/.56)*suave((propio-60)/75)
        if nombre == 'mama':
            factor *= suave((x+.012)/.051)  # conservar el pelo largo
        elif nombre in ('abuelo','abuela','tio','seno','alena','tobias'):
            # Conservar la mochila, la trenza y el guardapolvo. Atenuar el
            # arrastre del torso dentro de la manga, sin despegar el hombro.
            d = (v.co - hombro - eje*min(1,t)).length
            factor *= suave((.08-d)/.035)*suave((x+.025)/.04)
        nuevos = [round(q*(1+factor*(255-propio)/propio if b else 1-factor)) for q,b in zip(w,brazo)]
        nuevos[nuevos.index(max(nuevos))] += 255-sum(nuevos)
        assert sum(nuevos)==255 and min(nuevos)>=0
        if nuevos != w:
            datos[k:k+4] = bytes(nuevos)
            cambios += 1
    print(nombre, cambios, 'vértices ajustados')
    ruta.write_bytes(datos)


if __name__ == '__main__':
    actores = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    for actor in actores or ORIGINALES:
        ajustar(actor)
