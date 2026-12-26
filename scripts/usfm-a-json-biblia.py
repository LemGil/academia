#!/usr/bin/env python3
"""Convierte un ZIP USFM de eBible.org al formato de datos de la app.

Uso:
  python3 scripts/usfm-a-json-biblia.py <zip.usfm> <id-version> <nombre> <carpeta-destino>

Genera en la carpeta destino:
  index.json        {version, nombre, libros:[{codigo, nombre, testamento, capitulos}]}
  <CODIGO>.json     {codigo, nombre, capitulos: [[versiculo, ...], ...]}

El canon (orden, códigos, nombres y nº de capítulos) se toma del índice
de rv1909 ya incluido en la app, para que las versiones nuevas compartan
exactamente la misma estructura. Del USFM se retiran los códigos Strong
(\w ...\w*), las notas al pie (\f ...\f*) y el resto de marcas de formato.
"""
import json
import os
import re
import sys
import zipfile

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDICE_REF = os.path.join(RAIZ, "src", "biblia", "datos", "rv1909", "index.json")


def limpiar(texto: str) -> str:
    # Marcas anidadas: \+w, \+tl*, etc. se normalizan a \w, \tl*, ...
    texto = texto.replace("\\+", "\\")
    # Notas al pie y referencias cruzadas completas: \f ... \f*  /  \x ... \x*
    texto = re.sub(r"\\[fx]\s.*?\\[fx]\*", " ", texto, flags=re.S)
    # Palabras con código Strong: \w palabra|strong="G123"\w*
    texto = re.sub(r'\\w\s*([^\|\\]*)\|[^\\]*\\w\*', r"\1", texto)
    texto = re.sub(r"\\w\*", "", texto)
    # Marcas de formato que queden sueltas: \p, \s1 Título, \v 1, \add ... \add*, etc.
    texto = re.sub(r"\\[a-zA-Z]+\d*\*?\s*", " ", texto)
    texto = re.sub(r"\s+", " ", texto)
    return texto.strip()


def convertir_libro(texto_usfm: str):
    """Devuelve la lista de capítulos; cada capítulo es la lista de versículos."""
    caps: dict[int, list[str]] = {}
    cap = None
    actual: list[str] | None = None

    def cerrar():
        nonlocal actual
        if cap is not None and actual is not None:
            caps.setdefault(cap, []).append(actual)
        actual = None

    for linea in texto_usfm.splitlines():
        m = re.match(r"\\c\s+(\d+)", linea)
        if m:
            cerrar()
            cap = int(m.group(1))
            caps.setdefault(cap, [])
            continue
        m = re.match(r"\\v\s+(\d+)\s*(.*)", linea)
        if m and cap is not None:
            cerrar()
            actual = [m.group(2)]
            continue
        if actual is not None and linea.strip():
            actual.append(linea)
    cerrar()
    salida = []
    for n in sorted(caps):
        versiculos = [limpiar(" ".join(v)) for v in caps[n]]
        salida.append([v for v in versiculos if v])
    return salida


def main() -> int:
    if len(sys.argv) != 5:
        print(__doc__)
        return 2
    zip_path, version_id, nombre, destino = sys.argv[1:5]
    with open(INDICE_REF, encoding="utf-8") as f:
        canon = json.load(f)["libros"]

    z = zipfile.ZipFile(zip_path)
    por_codigo = {}
    for nombre_archivo in z.namelist():
        base = os.path.basename(nombre_archivo)
        m = re.match(r"(\d+)-([A-Z0-9]{3})[A-Za-z0-9]*\.usfm$", base)
        if m:
            por_codigo[m.group(2)] = nombre_archivo
    if not por_codigo:
        print(f"Sin archivos .usfm reconocibles en {zip_path}")
        return 1

    os.makedirs(destino, exist_ok=True)
    libros_meta = []
    for libro in canon:
        codigo = libro["codigo"]
        if codigo not in por_codigo:
            print(f"FALTA en el USFM: {codigo} ({libro['nombre']})")
            return 1
        texto = z.read(por_codigo[codigo]).decode("utf-8", "replace")
        capitulos = convertir_libro(texto)
        if len(capitulos) != libro["capitulos"]:
            print(f"AVISO {codigo}: USFM trae {len(capitulos)} capítulos, el canon espera {libro['capitulos']}")
        vacios = [i + 1 for i, c in enumerate(capitulos) if not c]
        if vacios:
            print(f"AVISO {codigo}: capítulos sin versículos: {vacios}")
        datos = {"codigo": codigo, "nombre": libro["nombre"], "capitulos": capitulos}
        with open(os.path.join(destino, f"{codigo}.json"), "w", encoding="utf-8") as f:
            json.dump(datos, f, ensure_ascii=False, separators=(",", ":"))
        libros_meta.append(libro)

    indice = {"version": version_id, "nombre": nombre, "libros": libros_meta}
    with open(os.path.join(destino, "index.json"), "w", encoding="utf-8") as f:
        json.dump(indice, f, ensure_ascii=False, indent=1)
    total = sum(os.path.getsize(os.path.join(destino, a)) for a in os.listdir(destino))
    print(f"OK {version_id}: {len(libros_meta)} libros en {destino} ({total / 1024 / 1024:.2f} MB sin comprimir)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
