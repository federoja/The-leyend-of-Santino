"""Lee y escribe un GLB sin comprimir, dato por dato (lo usa sin_mochila.py)."""
import struct,json,io,numpy as np
from PIL import Image
T={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32,5122:np.int16,5120:np.int8}; N={"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4,"MAT4":16}
class Glb:
    def __init__(s,f):
        b=open(f,"rb").read(); n=struct.unpack("<I",b[12:16])[0]; s.j=json.loads(b[20:20+n]); s.b=bytearray(b[28+n:])
    def lugar(s,i):
        a=s.j["accessors"][i]; v=s.j["bufferViews"][a["bufferView"]]; t=np.dtype(T[a["componentType"]]); k=N[a["type"]]
        st=v.get("byteStride") or t.itemsize*k; return a,t,k,v.get("byteOffset",0)+a.get("byteOffset",0)+np.arange(a["count"])[:,None]*st+np.arange(t.itemsize*k)
    def acc(s,i):
        a,t,k,ix=s.lugar(i); return np.frombuffer(bytes(s.b),np.uint8)[ix].copy().view(t).reshape(-1,k).copy(),a
    def poner(s,i,x):
        a,t,k,ix=s.lugar(i); b=np.frombuffer(bytes(s.b),np.uint8).copy(); b[ix]=np.ascontiguousarray(x.astype(t)).view(np.uint8).reshape(len(x),-1); s.b=bytearray(b.tobytes())
    def img(s,i=0):
        v=s.j["bufferViews"][s.j["images"][i]["bufferView"]]; o=v.get("byteOffset",0); return Image.open(io.BytesIO(bytes(s.b[o:o+v["byteLength"]])))
    def ponerimg(s,i,d):
        v=s.j["bufferViews"][s.j["images"][i]["bufferView"]]
        v["byteOffset"]=len(s.b); v["byteLength"]=len(d); s.b=s.b+bytearray(d); s.compactar()
    def compactar(s):
        nb=bytearray()
        for v in s.j["bufferViews"]:
            o=v.get("byteOffset",0); d=s.b[o:o+v["byteLength"]]
            while len(nb)%4: nb+=b"\0"
            v["byteOffset"]=len(nb); nb+=d
        while len(nb)%4: nb+=b"\0"
        s.b=nb; s.j["buffers"][0]["byteLength"]=len(nb)
    def guardar(s,f):
        js=json.dumps(s.j,separators=(",",":")).encode(); js+=b" "*(-len(js)%4); b=bytes(s.b)+b"\0"*(-len(s.b)%4)
        open(f,"wb").write(b"glTF"+struct.pack("<II",2,28+len(js)+len(b))+struct.pack("<I4s",len(js),b"JSON")+js+struct.pack("<I4s",len(b),b"BIN\0")+b)
