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

JUEGO = Path(__file__).resolve().parent.parent / "juego"
SRC = JUEGO / "src"


def armar() -> bytes:
    orden = [l.strip() for l in (SRC / "orden.txt").read_text(encoding="utf-8").splitlines()]
    orden = [l for l in orden if l and not l.startswith("#")]
    return b"".join((SRC / nombre).read_bytes() for nombre in orden)


def main() -> None:
    nuevo = armar()
    destino = JUEGO / "index.html"
    viejo = destino.read_bytes() if destino.exists() else b""
    if "--ver" in sys.argv:
        print("al día" if nuevo == viejo else "DESACTUALIZADO: corré herramientas/armar.py")
        sys.exit(0 if nuevo == viejo else 1)
    if nuevo == viejo:
        print("index.html ya estaba al día")
        return
    destino.write_bytes(nuevo)
    print(f"index.html armado: {len(nuevo):,} bytes")


if __name__ == "__main__":
    main()
