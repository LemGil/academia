#!/usr/bin/env python3
# Genera los planes de lectura bíblica de la app (dentro de la APK, sin internet).
# Cada plan es una lista día -> pasajes; el progreso se calcula solo con los
# capítulos ya marcados como leídos.
#
# Uso: python3 scripts/generar-planes.py

import json
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent


def cargar_libros():
    indice = json.loads((BASE / "src/biblia/datos/rv1909/index.json").read_text(encoding="utf-8"))
    return indice["libros"]


def lista_caps(libros, testamento=None):
    caps = []
    for l in libros:
        if testamento and l["testamento"] != testamento:
            continue
        for c in range(1, l["capitulos"] + 1):
            caps.append((l["codigo"], l["nombre"], c))
    return caps


def caps_de_libros(libros, codigos):
    """Capítulos de una lista de libros, en el orden dado."""
    por_codigo = {l["codigo"]: l for l in libros}
    caps = []
    for cod in codigos:
        l = por_codigo[cod]
        for c in range(1, l["capitulos"] + 1):
            caps.append((l["codigo"], l["nombre"], c))
    return caps


def caps_rango(libros, codigo, ini, fin):
    l = next(x for x in libros if x["codigo"] == codigo)
    return [(l["codigo"], l["nombre"], c) for c in range(ini, fin + 1)]


def agrupar(trozo):
    lecturas = []
    for codigo, nombre, cap in trozo:
        if lecturas and lecturas[-1]["libro"] == codigo and lecturas[-1]["capFin"] == cap - 1:
            lecturas[-1]["capFin"] = cap
        else:
            lecturas.append({"libro": codigo, "nombreLibro": nombre, "capInicio": cap, "capFin": cap})
    return lecturas


def repartir(caps, dias, suave=False):
    """Reparte capítulos en N días.
    suave=False: bloques parejos (algunos días pueden quedar vacíos al inicio).
    suave=True:  los descansos se reparten y el día 1 siempre tiene lectura."""
    if suave:
        dias_list: list = [[] for _ in range(dias)]
        total = len(caps)
        for i, c in enumerate(caps):
            dias_list[i * dias // total].append(c)
        return [{"dia": d + 1, "lecturas": agrupar(trozo)} for d, trozo in enumerate(dias_list)]
    total = len(caps)
    out = []
    for dia in range(1, dias + 1):
        ini = (dia - 1) * total // dias
        fin = dia * total // dias
        out.append({"dia": dia, "lecturas": agrupar(caps[ini:fin])})
    return out


def guardar(plan_id, nombre, descripcion, carga, dias):
    plan = {"id": plan_id, "nombre": nombre, "descripcion": descripcion,
            "carga": carga, "dias": dias}
    destino = BASE / f"src/planes/{plan_id}.json"
    destino.write_text(json.dumps(plan, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"  {nombre}: {len(dias)} días -> {plan_id}.json ({destino.stat().st_size // 1024} KB)")


def main():
    print("Generando planes de lectura...")
    libros = cargar_libros()
    todos = lista_caps(libros)
    at = lista_caps(libros, "AT")
    nt = lista_caps(libros, "NT")
    assert len(todos) == 1189 and len(at) == 929 and len(nt) == 260

    # 1. Canónico: la Biblia en un año (Génesis -> Apocalipsis)
    guardar("canonico", "La Biblia en un año",
            "Plan canónico: de Génesis a Apocalipsis en 365 días.",
            "~3–4 capítulos diarios", repartir(todos, 365))

    # 2. Nuevo Testamento en un año (un capítulo al día, con descansos repartidos)
    guardar("nt-ano", "El Nuevo Testamento en un año",
            "Los 27 libros del Nuevo Testamento en 365 días, a ritmo suave.",
            "~1 capítulo diario", repartir(nt, 365, suave=True))

    # 3. Paralelo: Antiguo y Nuevo Testamento cada día
    dias_par = []
    nt_suave = repartir(nt, 365, suave=True)
    for dia in range(1, 366):
        ini_at, fin_at = (dia - 1) * len(at) // 365, dia * len(at) // 365
        lecturas = agrupar(at[ini_at:fin_at]) + nt_suave[dia - 1]["lecturas"]
        dias_par.append({"dia": dia, "lecturas": lecturas})
    guardar("paralelo", "Antiguo y Nuevo cada día",
            "Los dos testamentos en un año, leyendo de ambos cada día.",
            "~3–4 capítulos diarios", dias_par)

    # 4. Intensivo: la Biblia en 90 días
    guardar("90-dias", "La Biblia en 90 días",
            "Plan intensivo: toda la Biblia en tres meses.",
            "~13 capítulos diarios", repartir(todos, 90))

    # ---- Planes nuevos (v1.8.9, presentación de planes) ----

    # 5. Nuevo Testamento en 90 días: escalón intermedio de carga
    guardar("nt-90-dias", "Nuevo Testamento en 90 días",
            "Los 260 capítulos del Nuevo Testamento en tres meses.",
            "~3 capítulos diarios", repartir(nt, 90))

    # 6. Salmos y Proverbios: un salmo por día y Proverbios al final
    salmos_prov = caps_de_libros(libros, ["PSA", "PRO"])
    guardar("salmos-proverbios", "Salmos y Proverbios",
            "Un salmo por día durante 150 días, y Proverbios en 31 días.",
            "1 capítulo diario", repartir(salmos_prov, 181))

    # 7. Lucas y Hechos en 40 días: un libro a la vez, corto
    lucas_hechos = caps_de_libros(libros, ["LUK", "ACT"])
    guardar("lucas-hechos", "Lucas y Hechos en 40 días",
            "El viaje de Jesús y el nacimiento de la iglesia, en 40 días.",
            "~2 capítulos diarios", repartir(lucas_hechos, 40))

    # 8. Cronológico en un año: los hechos en su orden, no el de los libros
    guardar("cronologico", "La Biblia cronológica en un año",
            "Los pasajes en el orden en que ocurrieron: la vida de David con sus salmos y las cartas de Pablo junto a Hechos.",
            "~3–4 capítulos diarios", repartir(cronologico(libros), 365))

    # 9. M'Cheyne: cuatro lecturas diarias; el NT y los Salmos dos veces
    guardar("mcheyne", "Plan de M'Cheyne",
            "El clásico de Robert Murray M'Cheyne: cuatro lecturas diarias; Antiguo Testamento una vez y Nuevo Testamento y Salmos dos veces en un año.",
            "4 lecturas diarias", plan_mcheyne(libros, at, nt))

    print("OK")


def cronologico(libros):
    """La Biblia en orden de hechos (adaptación simplificada de las tablas
    cronológicas públicas): Génesis, Job temprano, el Éxodo y la conquista,
    Jueces, Rut, Samuel y Reyes con los salmos de David intercalados,
    Crónicas como columna de hechos, los profetas en su sitio, el regreso
    del exilio, y el Nuevo Testamento con las cartas de Pablo junto a Hechos."""
    orden = []
    def libro(cod, ini=1, fin=None):
        l = next(x for x in libros if x["codigo"] == cod)
        orden.extend(caps_rango(libros, cod, ini, fin or l["capitulos"]))

    libro("GEN")
    libro("JOB", 1, 31)
    libro("EXO"); libro("LEV"); libro("NUM"); libro("DEU")
    libro("JOS"); libro("JDG"); libro("RUT")
    libro("1SA"); libro("2SA", 1, 7)
    libro("PSA", 3, 41)
    libro("2SA", 8, 24)
    libro("1KI", 1, 11)
    libro("PSA", 42, 72)
    libro("1KI", 12, 22); libro("2KI", 1, 17)
    libro("PSA", 73, 89)
    libro("JOL"); libro("JON"); libro("AMO"); libro("HOS"); libro("MIC"); libro("ISA")
    libro("2KI", 18, 25)
    libro("PSA", 90, 106)
    libro("ZEP"); libro("HAB"); libro("JER"); libro("LAM"); libro("EZK"); libro("DAN")
    libro("1CH"); libro("2CH")
    libro("EZR"); libro("HAG"); libro("ZEC"); libro("EST"); libro("NEH")
    libro("OBA"); libro("MAL")
    libro("JOB", 32, 42)
    libro("PSA", 1, 2); libro("PSA", 107, 150)
    libro("PRO"); libro("ECC"); libro("SNG")
    libro("NAM")
    # Nuevo Testamento: las cartas de Pablo junto a los hechos de Hechos
    libro("MAT"); libro("MRK"); libro("LUK")
    libro("JHN"); libro("ACT", 1, 8)
    libro("GAL"); libro("ACT", 9, 15)
    libro("1TH"); libro("2TH")
    libro("ACT", 16, 18)
    libro("1CO"); libro("2CO")
    libro("ACT", 19, 20)
    libro("ROM")
    libro("ACT", 21, 28)
    libro("COL"); libro("PHM"); libro("EPH"); libro("PHP")
    libro("1TI"); libro("TIT"); libro("2TI")
    libro("HEB"); libro("JAS"); libro("1PE"); libro("2PE")
    libro("1JN"); libro("2JN"); libro("3JN"); libro("JUD")
    libro("REV")
    # Verificación: ni un capítulo repetido ni uno perdido (1.189 en total)
    assert len(orden) == 1189, len(orden)
    assert len(set(orden)) == 1189
    return orden


def plan_mcheyne(libros, at, nt):
    """M'Cheyne: 4 lecturas diarias. AT una vez (929 caps en 365 días),
    NT dos veces y Salmos una vez extra como bloque propio (en total los
    Salmos se leen 2 veces: dentro del AT y en su bloque; 779+520+300 =
    1.599 lecturas-capítulo). Cada lista repartida en bloques
    parejos de 365 días; el reparto «suave» perdería capítulos cuando
    hay menos capítulos que días, como el NT de 260 en 365)."""
    salmos = caps_de_libros(libros, ["PSA"])
    at_bloques = repartir(at, 365)
    nt_bloques = repartir(nt, 365)
    psa_bloques = repartir(salmos, 365)
    dias = []
    for d in range(365):
        lecturas = (at_bloques[d]["lecturas"] + nt_bloques[d]["lecturas"]
                    + psa_bloques[d]["lecturas"] + nt_bloques[d]["lecturas"])
        dias.append({"dia": d + 1, "lecturas": lecturas})
    return dias


if __name__ == "__main__":
    main()
