"""Le saca a Santino la mochila roja que venía pegada al cuerpo.

    python herramientas/sin_mochila.py <entrada sin comprimir.glb> <salida.glb>

El cuerpo es una sola malla cerrada: recortar la mochila dejaría un agujero. Por eso los puntos
se llevan hasta la espalda y se repinta la campera. No cambian la cantidad ni el orden de los
vértices, los huesos, las UV ni la cara. Antes: descomprimir.mjs. Después: comprimir.py.
"""
import io, sys
import numpy as np
from glb_crudo import Glb
from PIL import Image

g = Glb(sys.argv[1])
P = g.acc(0)[0]; NOR = g.acc(1)[0]; uv = g.acc(2)[0] / 65535.0; J = g.acc(3)[0]; W = g.acc(4)[0]; I = g.acc(5)[0].reshape(-1, 3).astype(int)
im = np.array(g.img().convert("RGB")).astype(float) / 255; L = im.shape[0]
tx = np.clip((uv * L).astype(int), 0, L - 1); c = im[tx[:, 1], tx[:, 0]]
es_rojo = lambda c: (c[..., 0] > .3) & (c[..., 0] > 1.75 * c[..., 1]) & (c[..., 0] > 1.5 * c[..., 2])
paso = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
rojo = es_rojo(c); brazo = (W / 255.0 * np.isin(J, [9, 10, 11, 12, 17, 18, 19, 20])).sum(1)

# vértices repetidos en las costuras de la textura: se mueven juntos
_, uno, w = np.unique(np.round(P, 5), axis=0, return_index=True, return_inverse=True); w = w.ravel(); n = len(uno)
Q = P[uno].astype(float); O = Q.copy(); rj = np.zeros(n, bool); np.logical_or.at(rj, w, rojo); br = brazo[uno]
E = np.unique(np.sort(np.concatenate([w[I[:, [0, 1]]], w[I[:, [1, 2]]], w[I[:, [2, 0]]]]), 1), axis=0)

# contorno de la espalda: altura, fondo (x) y medio ancho (z)
T = np.array([[.225, -.070, .116], [.250, -.074, .120], [.262, -.104, .147], [.285, -.099, .144], [.31, -.086, .129], [.345, -.076, .113], [.38, -.077, .113], [.43, -.080, .122],
              [.48, -.079, .124], [.52, -.074, .120], [.55, -.067, .106], [.58, -.066, .088], [.60, -.066, .084]]); CX = .02
def meta(q):
    a = CX - np.interp(q[:, 1], T[:, 0], T[:, 1]); b = np.interp(q[:, 1], T[:, 0], T[:, 2]); dx, z = q[:, 0] - CX, q[:, 2]
    return (np.abs(dx / a) ** 2.5 + np.abs(z / b) ** 2.5 + 1e-9) ** (1 / 2.5)   # >1: sobresale
zona = (Q[:, 1] > .232) & (Q[:, 1] < .59) & (Q[:, 0] < CX - .005)
fuerza = np.where(rj, 1, 1 - paso(br, .15, .45)) * zona
k = meta(Q); mueve = (k > 1.0) & (fuerza > .02)
def llevar(q, m):
    k = meta(q[m]); f = (1 + (1 / k - 1) * fuerza[m])[:, None]; r = q[m].copy(); r[:, [0, 2]] = np.array([CX, 0]) + (r[:, [0, 2]] - [CX, 0]) * f; q[m] = r
# lo que era el fondo de la mochila queda como el revés del ribete, entre la campera y el pantalón
abajo = mueve & (Q[:, 1] < .264); pq = Q[abajo].copy(); pq[:, 1] = .245; kp = meta(pq); t = np.clip((kp - 1) / 1.1, 0, 1); hq = pq.copy(); hq[:, 1] = .262
f0 = 1 / kp; f1 = 1 / meta(hq); fz = (f0 + (f1 - f0) * paso(t, 0, .8))[:, None]
Q[abajo] = np.stack([CX + (pq[:, 0] - CX) * fz[:, 0], .2585 + .002 * t, pq[:, 2] * fz[:, 0]], 1)
llevar(Q, mueve & ~abajo)
# emparejar la malla sobre la espalda
grado = np.bincount(E.ravel(), minlength=n)[:, None]
suave = mueve & ~abajo & (fuerza > .9)
def vecinos(m, veces):
    m = m.copy()
    for _ in range(veces): m[E[m[E].any(1)].ravel()] = True
    return m
costado = vecinos(mueve, 3) & ~mueve & (Q[:, 1] > .262) & (Q[:, 1] < .585) & (Q[:, 0] < .05) & (br < .75)  # une la espalda con lo que ya estaba
for _ in range(14):
    s = np.zeros_like(Q); np.add.at(s, E[:, 0], Q[E[:, 1]]); np.add.at(s, E[:, 1], Q[E[:, 0]])
    Q[suave] += .5 * (s / grado - Q)[suave]
    Q[costado] += .28 * (s / grado - Q)[costado]
    kk = meta(Q); m = suave & (kk > 0); r = Q[m]; f = (1 / kk[m])[:, None]; r[:, [0, 2]] = np.array([CX, 0]) + (r[:, [0, 2]] - [CX, 0]) * f; Q[m] = r
# desenredar: un triángulo dado vuelta deja ver el contorno negro del juego como una rayita
tri = w[I]; tri = tri[(tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])]; zonaT = (mueve | costado)[tri].any(1)
def dados_vuelta():
    a, b, d = Q[tri[:, 0]], Q[tri[:, 1]], Q[tri[:, 2]]; m = (a + b + d) / 3; nor = np.cross(b - a, d - a); af = np.stack([(m[:, 0] - CX), 0 * m[:, 0], m[:, 2]], 1)
    return zonaT & (m[:, 0] < CX - .01) & (m[:, 1] > .27) & (m[:, 1] < .585) & (meta(m) > .9) & ((nor * af).sum(1) < .15 * np.linalg.norm(nor, axis=1) * np.linalg.norm(af, axis=1))
print("triángulos dados vuelta:", int(dados_vuelta().sum()), end=" ")
for vuelta in range(160):
    malos = dados_vuelta()
    if not malos.any(): break
    m = np.zeros(n, bool); m[tri[malos].ravel()] = True; m = vecinos(m, 1 + vuelta // 60) & (Q[:, 1] > .262) & (br < .8) & ~abajo & (O[:, 0] < .06)
    s = np.zeros_like(Q); np.add.at(s, E[:, 0], Q[E[:, 1]]); np.add.at(s, E[:, 1], Q[E[:, 0]]); Q[m] += .6 * (s / grado - Q)[m]
    kk = meta(Q); h = m & (kk < 1) & mueve; q = Q[h]; q[:, [0, 2]] = np.array([CX, 0]) + (q[:, [0, 2]] - [CX, 0]) * (1 / kk[h])[:, None]; Q[h] = q
print("->", int(dados_vuelta().sum()))
sube = mueve & (Q[:, 1] < .335)  # el ribete de atrás, a la misma altura que el de los costados
Q[sube, 1] = .335 - (.335 - Q[sube, 1]) * (.335 - .286) / (.335 - .2585)
print("vértices movidos:", int(mueve.sum()), "corrimiento máximo: %.3f" % np.linalg.norm(Q - O, axis=1).max())
P[:] = Q[w]

# la espalda se dobla como el pecho: pesos de los puntos del frente que están a la misma altura
fr = np.where((P[:, 0] > .02) & (brazo < .5) & (P[:, 1] > .2) & (P[:, 1] < .6) & ~rojo & (abs(P[:, 2]) < .13) & (np.isin(J, [12, 20]) * W).sum(1).__eq__(0))[0]
mv = np.where((mueve & rj)[w])[0]; Jv, Wv = J.copy(), W.astype(float)
for i in mv:
    d = (P[fr, 1] - P[i, 1]) ** 2 + (P[fr, 2] - P[i, 2]) ** 2; cer = fr[np.argsort(d)[:8]]; s = {}
    for v in cer:
        for a in range(4): s[int(Jv[v, a])] = s.get(int(Jv[v, a]), 0) + Wv[v, a]
    s = sorted(s.items(), key=lambda t: -t[1])[:4]; s += [(0, 0)] * (4 - len(s)); tot = sum(t[1] for t in s); e = [int(round(255 * t[1] / tot)) for t in s]; e[0] += 255 - sum(e)
    J[i] = [t[0] for t in s]; W[i] = e

# el ribete de atrás sigue a la cadera y al pantalón, para que no se separen al correr
pant = np.where((P[:, 0] < .01) & (P[:, 1] > .2) & (P[:, 1] < .29) & ~mueve[w] & (abs(P[:, 2]) < .125))[0]; J0, W0 = J.copy(), W.astype(float)
for i in np.where((mueve & (Q[:, 1] < .345))[w])[0]:
    m = 1 - float(paso(P[i, 1], .283, .345)) * 1.0
    if m <= .02: continue
    d = (P[pant] - P[i]); cer = pant[np.argsort((d * d).sum(1))[:10]]; s = {}
    for a in range(4): s[int(J0[i, a])] = s.get(int(J0[i, a]), 0) + W0[i, a] / 255 * (1 - m)
    for v in cer:
        for a in range(4): s[int(J0[v, a])] = s.get(int(J0[v, a]), 0) + W0[v, a] / 2550 * m
    s = sorted(s.items(), key=lambda t: -t[1])[:4]; s += [(0, 0)] * (4 - len(s)); tot = sum(t[1] for t in s); e = [int(round(255 * t[1] / tot)) for t in s]; e[0] += 255 - sum(e)
    J[i] = [t[0] for t in s]; W[i] = e

# pesos parejos entre vecinos: sin saltos, la tela no se quiebra al correr
B = np.zeros((n, int(J.max()) + 1)); 
for a in range(4): np.add.at(B, (w, J[:, a].astype(int)), W[:, a] / 255.0)
B /= B.sum(1)[:, None]; z0 = vecinos(mueve, 3) & (Q[:, 1] > .262) & (Q[:, 1] < .6) & (O[:, 0] < .05)
for _ in range(10):
    s = np.zeros_like(B); np.add.at(s, E[:, 0], B[E[:, 1]]); np.add.at(s, E[:, 1], B[E[:, 0]]); B[z0] = .5 * B[z0] + .5 * (s / grado)[z0]
for i in np.where(z0[w])[0]:
    o = np.argsort(-B[w[i]])[:4]; v = B[w[i]][o]; e = np.round(255 * v / v.sum()).astype(int); e[0] += 255 - e.sum(); J[i] = o; W[i] = e

# normales nuevas donde cambió la forma
cara = np.cross(Q[w[I[:, 1]]] - Q[w[I[:, 0]]], Q[w[I[:, 2]]] - Q[w[I[:, 0]]]); nn = np.zeros((n, 3))
for a in range(3): np.add.at(nn, w[I[:, a]], cara)
nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-12; toc = np.zeros(n, bool); toc[vecinos(mueve | costado, 1)] = True
for _ in range(3):  # sombra pareja
    s = nn.copy(); np.add.at(s, E[:, 0], nn[E[:, 1]]); np.add.at(s, E[:, 1], nn[E[:, 0]]); s /= np.linalg.norm(s, axis=1)[:, None] + 1e-12; nn[toc] = s[toc]
NOR[toc[w]] = np.round(nn[w][toc[w]] * 127)

# --- pintura: posición 3D de cada punto de la textura
pos = np.full((L, L, 3), np.nan); nueva = np.zeros((L, L), bool); mvw = mueve[w]
for t in I:
    a = uv[t] * L; x0, y0 = np.floor(a.min(0)).astype(int) - 1; x1, y1 = np.ceil(a.max(0)).astype(int) + 1
    X, Y = np.meshgrid(np.arange(max(x0, 0), min(x1, L)), np.arange(max(y0, 0), min(y1, L)))
    d = (a[1, 0] - a[0, 0]) * (a[2, 1] - a[0, 1]) - (a[2, 0] - a[0, 0]) * (a[1, 1] - a[0, 1])
    if abs(d) < 1e-9 or not X.size: continue
    m0 = min(1.5, 3.2 / (abs(d) ** .5))  # unos 3 puntos de margen
    px, py = X + .5, Y + .5
    u = ((px - a[0, 0]) * (a[2, 1] - a[0, 1]) - (a[2, 0] - a[0, 0]) * (py - a[0, 1])) / d; v = ((a[1, 0] - a[0, 0]) * (py - a[0, 1]) - (px - a[0, 0]) * (a[1, 1] - a[0, 1])) / d
    m = (u > -m0) & (v > -m0) & (u + v < 1 + m0)
    m &= np.isnan(pos[Y, X, 0]) | ((u >= 0) & (v >= 0) & (u + v <= 1))
    if not m.any(): continue
    pos[Y[m], X[m]] = P[t[0]] + u[m][:, None] * (P[t[1]] - P[t[0]]) + v[m][:, None] * (P[t[2]] - P[t[0]])
    if mvw[t].any() or (rojo[t].any() and P[t[0], 0] < .03): nueva[Y[m], X[m]] = True
y = pos[..., 1]; torso = np.nan_to_num(y, nan=9) < .6; torso &= np.nan_to_num(y, nan=-1) > .225
azul = (c[:, 2] > 1.35 * c[:, 0]) & (c[:, 2] > .4) & (P[:, 0] > .04)
hs = np.linspace(.26, .56, 7); tono = np.array([np.median(c[azul & (abs(P[:, 1] - h) < .03)], 0) for h in hs])
tela = np.stack([np.interp(np.nan_to_num(y), hs, tono[:, a]) for a in range(3)], -1)
# tirantes del frente y manchas violetas: a tela, con su propia sombra
viol = torso & ~nueva & (im[..., 0] > 1.25 * im[..., 1]) & (im[..., 0] > .62 * im[..., 2]) & (im[..., 1] < .42) & ~((im[..., 0] < .5) & (im[..., 2] < .72 * im[..., 1])) & (np.nan_to_num(y) > .385)
franja = torso & nueva
base = tela.copy(); z = np.nan_to_num(pos[..., 2]); yy = np.nan_to_num(y); xx = np.nan_to_num(pos[..., 0])
luz = 1 + .05 * np.sin(yy * 95 + z * 9) * np.exp(-((yy - .42) / .07) ** 2)
base *= luz[..., None]
afuera = meta(np.stack([xx, np.where(yy < .335, .335 - (.335 - np.maximum(yy, .286)) * 1.56, yy), z], -1).reshape(-1, 3)).reshape(L, L) > .93
cuero = np.median(c[(P[:, 0] > .06) & (abs(P[:, 1] - .352) < .012) & (c[:, 0] > c[:, 2] * 1.25) & (c[:, 0] < .5)], 0); ribete = np.array([.80, .66, .47])
print("cuero", cuero.round(2), "tela", tono[3].round(2), "tirantes repintados", int(viol.sum()), "espalda", int(franja.sum()))
def banda(centro, medio, col):
    k = paso(medio + .0016 - abs(yy - centro), 0, .0032)[..., None]; base[:] = base * (1 - k) + col * k
    base[:] = base * (1 - .4 * np.exp(-((abs(yy - centro) - medio) / .0017) ** 2))[..., None]
banda(.352, .0175, cuero); banda(.2935, .0068, ribete)
base[yy < .2872] = ribete * .6; base[(yy < .2845) | (~afuera & (yy < .315))] = np.array([.25, .24, .29])
franja |= torso & (xx < .05) & (abs(z) < .15) & ((afuera & (yy > .304) & (yy < .415)) | ((yy > .328) & (yy < .376)))  # costados que venían manchados
im[franja] = base[franja]
im[viol] = tela[viol]
resto = es_rojo(im) & (torso | np.isnan(y)); im[resto] = tono[3]  # puntos rojos sueltos entre las piezas de la textura
for i, x in ((0, P), (1, NOR), (3, J), (4, W)): g.poner(i, x)
g.ponerimg(0, (lambda b: (Image.fromarray((np.clip(im, 0, 1) * 255).round().astype(np.uint8)).save(b, "JPEG", quality=88, subsampling=0), b.getvalue())[1])(io.BytesIO()))
a = g.j["accessors"][0]; a["min"] = P.min(0).tolist(); a["max"] = P.max(0).tolist()
g.guardar(sys.argv[2])
