"""Arma juego/index.html uniendo las partes de juego/src.

El juego se edita en juego/src (un archivo por sistema) y este script los junta
en un solo index.html, que es lo que carga el navegador y el iPhone.
Todas las partes .js comparten el mismo <script type="module">, así que
el orden de src/orden.txt importa: lo que se usa al cargar tiene que estar antes.

Uso:  python herramientas/armar.py          (arma el juego)
      python herramientas/armar.py --ver    (solo avisa si index.html está desactualizado)
"""
import sys
from pathlib import Path

import sinred

JUEGO = Path(__file__).resolve().parent.parent / "juego"
SRC = JUEGO / "src"


def armar() -> tuple[bytes, bytes]:
    orden = [l.strip() for l in (SRC / "orden.txt").read_text(encoding="utf-8").splitlines()]
    orden = [l for l in orden if l and not l.startswith("#")]
    return sinred.aplicar(b"".join((SRC / nombre).read_bytes() for nombre in orden))


def main() -> None:
    nuevo, lista = armar()
    destino_lista = JUEGO / "archivos.json"
    lista_vieja = destino_lista.read_bytes() if destino_lista.exists() else b""
    destino = JUEGO / "index.html"
    viejo = destino.read_bytes() if destino.exists() else b""
    if "--ver" in sys.argv:
        igual = nuevo == viejo and lista == lista_vieja
        print("al día" if igual else "DESACTUALIZADO: corré herramientas/armar.py")
        sys.exit(0 if igual else 1)
    destino_lista.write_bytes(lista)
    if nuevo == viejo:
        print("index.html ya estaba al día")
        return
    destino.write_bytes(nuevo)
    print(f"index.html armado: {len(nuevo):,} bytes")


if __name__ == "__main__":
    main()
