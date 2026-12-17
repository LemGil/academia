// Versículos Revelados (v1.8.0) — pasajes que el estudiante marca en
// la Biblia y guarda con su nota personal. Solo en el teléfono
// (localStorage), como el progreso de lectura: sin internet y sin
// cuenta. Se guarda la referencia con la versión en que se marcó
// —fiel a lo que leyó— y el texto se vuelve a leer de la Biblia
// incluida en la app, así el almacén queda liviano.
//
// Un guardado es un pasaje: uno o varios versículos seguidos del
// mismo capítulo (desde..hasta). La nota personal dice por qué ese
// pasaje le fue revelado; puede quedar vacía y editarse después.

import { VersionBiblia, VERSIONES_BIBLIA, nombreLibro } from './bibliaService'

export interface VersiculoRevelado {
  /** Identidad estable: versión + libro + capítulo + rango. */
  id: string
  version: VersionBiblia
  codigo: string
  capitulo: number
  /** Primer versículo del pasaje (1-based). */
  desde: number
  /** Último versículo del pasaje (1-based, >= desde). */
  hasta: number
  nota: string
  /** Fecha en que se guardó (ISO). */
  guardadoEl: string
}

const CLAVE_REVELADOS = 'academia_versiculos_revelados_v1'

export function idRevelado(
  version: VersionBiblia, codigo: string, capitulo: number,
  desde: number, hasta: number,
): string {
  return `${version}:${codigo}:${capitulo}:${desde}-${hasta}`
}

function leer(): VersiculoRevelado[] {
  try {
    const crudo = localStorage.getItem(CLAVE_REVELADOS)
    if (!crudo) return []
    const datos = JSON.parse(crudo) as VersiculoRevelado[]
    if (!Array.isArray(datos)) return []
    return datos.filter((r) =>
      r && typeof r.id === 'string' && typeof r.codigo === 'string'
      && typeof r.capitulo === 'number' && typeof r.desde === 'number'
      && typeof r.hasta === 'number')
  } catch {
    return []
  }
}

function guardar(lista: VersiculoRevelado[]) {
  localStorage.setItem(CLAVE_REVELADOS, JSON.stringify(lista))
}

/** Todos los guardados, el más reciente primero. */
export function cargarRevelados(): VersiculoRevelado[] {
  return leer().sort((a, b) => b.guardadoEl.localeCompare(a.guardadoEl))
}

export function estaGuardado(id: string): boolean {
  return leer().some((r) => r.id === id)
}

/** Guarda un pasaje. El pasaje es uno solo en todas las versiones
 *  (v1.8.4, pedido de LemGil): si ya existía guardado en cualquier
 *  versión, actualiza su nota y su versión a la actual y conserva
 *  la fecha original: nadie duplica su tesoro por marcarlo en otra
 *  versión. */
export function guardarRevelado(
  version: VersionBiblia, codigo: string, capitulo: number,
  desde: number, hasta: number, nota: string,
): VersiculoRevelado[] {
  const id = idRevelado(version, codigo, capitulo, desde, hasta)
  const lista = leer()
  const existente = lista.find((r) =>
    r.codigo === codigo && r.capitulo === capitulo &&
    r.desde === desde && r.hasta === hasta)
  if (existente) {
    existente.nota = nota
    existente.version = version
    existente.id = id
  } else {
    lista.push({
      id, version, codigo, capitulo, desde, hasta,
      nota, guardadoEl: new Date().toISOString(),
    })
  }
  guardar(lista)
  return cargarRevelados()
}

export function quitarRevelado(id: string): VersiculoRevelado[] {
  guardar(leer().filter((r) => r.id !== id))
  return cargarRevelados()
}

export function editarNota(id: string, nota: string): VersiculoRevelado[] {
  const lista = leer()
  const r = lista.find((x) => x.id === id)
  if (r) {
    r.nota = nota
    guardar(lista)
  }
  return cargarRevelados()
}

/** «Juan 3:16» o «Juan 3:16-18», con el nombre del libro en su versión. */
export function referenciaRevelado(r: VersiculoRevelado): string {
  const libro = nombreLibro(r.version, r.codigo)
  const rango = r.desde === r.hasta ? `${r.desde}` : `${r.desde}-${r.hasta}`
  return `${libro} ${r.capitulo}:${rango}`
}

export function versionCorta(version: VersionBiblia): string {
  return VERSIONES_BIBLIA.find((v) => v.id === version)?.corta ?? version
}

/** Texto listo para compartir (WhatsApp y demás):
 *  «…» — Juan 3:16-18 (RV1909)
 *  La nota personal NO viaja: es del estudiante, no del mensaje. */
export function textoParaCompartir(r: VersiculoRevelado, versiculos: string[]): string {
  const texto = versiculos
    .slice(r.desde - 1, r.hasta)
    .map((v) => v.trim())
    .join(' ')
  return `«${texto}» — ${referenciaRevelado(r)} (${versionCorta(r.version)})`
}

/** Rango seguido a partir de los versículos tocados: del menor al
 *  mayor. Marcar el 16 y el 18 guarda el pasaje 16-18 completo. */
export function rangoDeSeleccion(seleccion: Set<number>): { desde: number; hasta: number } | null {
  if (seleccion.size === 0) return null
  const nums = [...seleccion]
  return { desde: Math.min(...nums), hasta: Math.max(...nums) }
}
