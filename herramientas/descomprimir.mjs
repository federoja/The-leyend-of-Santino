// Deja un GLB comprimido como un GLB común, para las herramientas que lo editan byte a byte
// (achicar_texturas, restaurar, brazos, limpiar-kira, etc.). Después: python herramientas/comprimir.py
// Uso: node herramientas/descomprimir.mjs juego/pueblo.glb [más archivos]
import fs from 'node:fs'
import { MeshoptDecoder } from '../vendor/three-r187/examples/jsm/libs/meshopt_decoder.module.js'
const EXT = 'EXT_meshopt_compression'
await MeshoptDecoder.ready
for (const ruta of process.argv.slice(2)) {
  const b = fs.readFileSync(ruta), n = b.readUInt32LE(12)
  const j = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(28 + n)
  if (!(j.extensionsUsed || []).includes(EXT)) { console.log('ya estaba sin comprimir:', ruta); continue }
  const partes = []
  let largo = 0
  for (const v of j.bufferViews) {
    const e = v.extensions?.[EXT]
    let datos
    if (e) {
      datos = Buffer.alloc(e.count * e.byteStride)
      MeshoptDecoder.decodeGltfBuffer(datos, e.count, e.byteStride, bin.subarray(e.byteOffset, e.byteOffset + e.byteLength), e.mode, e.filter)
      datos = datos.subarray(0, v.byteLength)
      delete v.extensions[EXT]
      if (!Object.keys(v.extensions).length) delete v.extensions
    } else datos = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)
    v.buffer = 0
    v.byteOffset = largo
    const relleno = Buffer.alloc((4 - (datos.length % 4)) % 4)
    partes.push(datos, relleno)
    largo += datos.length + relleno.length
  }
  j.buffers = [{ byteLength: largo }]
  for (const k of ['extensionsUsed', 'extensionsRequired']) {
    j[k] = (j[k] || []).filter((x) => x !== EXT)
    if (!j[k].length) delete j[k]
  }
  let texto = Buffer.from(JSON.stringify(j))
  texto = Buffer.concat([texto, Buffer.alloc((4 - (texto.length % 4)) % 4, ' ')])
  const cab = Buffer.alloc(12), cj = Buffer.alloc(8), cb = Buffer.alloc(8)
  cab.write('glTF'); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(28 + texto.length + largo, 8)
  cj.writeUInt32LE(texto.length, 0); cj.write('JSON', 4)
  cb.writeUInt32LE(largo, 0); cb.write('BIN\0', 4)
  fs.writeFileSync(ruta, Buffer.concat([cab, cj, texto, cb, ...partes]))
  console.log('descomprimido:', ruta)
}
