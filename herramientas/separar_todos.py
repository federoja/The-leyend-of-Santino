# Paso 1: separa los personajes de todos.glb (una sola malla de 5 millones de caras) por partes conectadas.
# Uso: python herramientas/separar_todos.py   y despues armar_personajes.py en Blender
import struct, json, numpy as np
import os, tempfile; DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vista-previa", "modelos"); R = os.path.join(DIR, "todos.glb"); T = os.path.join(tempfile.gettempdir(), "santino_todos"); os.makedirs(T, exist_ok=True); os.chdir(T)
b=open(R,"rb").read(); n=struct.unpack("<I",b[12:16])[0]; j=json.loads(b[20:20+n]); o=28+n
pr=j["meshes"][0]["primitives"][0]
def leer(i,t,k): a=j["accessors"][i]; v=j["bufferViews"][a["bufferView"]]; return np.frombuffer(b,t,a["count"]*k,o+v["byteOffset"]+a.get("byteOffset",0))
P=leer(pr["attributes"]["POSITION"],np.float32,3).reshape(-1,3); UV=leer(pr["attributes"]["TEXCOORD_0"],np.float32,2).reshape(-1,2); F=leer(pr["indices"],np.uint32,1).reshape(-1,3).astype(np.int64)
for i,im in enumerate(j["images"]): v=j["bufferViews"][im["bufferView"]]; open(f"todos_{i}."+im["mimeType"].split("/")[1],"wb").write(b[o+v["byteOffset"]:o+v["byteOffset"]+v["byteLength"]])
print(j["materials"],[j["textures"]])
q=np.round(P*1e6).astype(np.int64); q-=q.min(0); _,inv=np.unique(q[:,0]+(q[:,1]<<21)+(q[:,2]<<42),return_inverse=True); f=inv[F]; N=inv.max()+1
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
e=np.concatenate([f[:,:2],f[:,1:]]); k,L=connected_components(coo_matrix((np.ones(len(e),bool),(e[:,0],e[:,1])),shape=(N,N)),directed=False)
comp=L[f[:,0]]; cnt=np.bincount(comp); print("partes",k)
np.savez("todos_comp.npz",P=P,UV=UV,F=F,comp=comp)
for c in np.argsort(-cnt)[:90]:
    p=P[F[comp==c].ravel()]; print(c,cnt[c],p.min(0).round(3),p.max(0).round(3))
