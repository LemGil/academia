// Categorías del lector, insignias y ruta sugerida (v1.8.8).
//
// La categoría se calcula con los capítulos marcados como leídos
// (1.189 en total) y se muestra como un logro de lectura, no como un
// rango ni como un título de iglesia. Las insignias se ganan solas al
// cumplir su condición; la ruta es solo una sugerencia según la etapa.
//
// Para la racha y las insignias de constancia hace falta saber QUÉ DÍA
// se leyó: desde esta versión, al marcar un capítulo como leído se
// guarda también la fecha (clave por capítulo). Lo ya leído antes de
// esta versión no tiene fecha y simplemente no cuenta para la racha:
// nadie pierde su categoría, que sale del conteo de capítulos.

export const TOTAL_CAPITULOS = 1189

export interface CategoriaLector {
  id: string
  nombre: string
  desde: number
  hasta: number
  rasgo: string
  baseBiblica: string
  /** Id del plan sugerido para esta etapa (null = el lector elige). */
  rutaPlanId: string | null
  /** Texto corto de la ruta para mostrar en la app. */
  rutaTexto: string
}

export const CATEGORIAS_LECTOR: CategoriaLector[] = [
  {
    id: 'nino',
    nombre: 'Niño',
    desde: 1,
    hasta: 99,
    rasgo: 'Empieza; necesita lo básico, «leche»',
    baseBiblica: '1 Juan 2:12 · Hebreos 5:13',
    rutaPlanId: null,
    rutaTexto: 'Empieza con los Salmos y lectura libre',
  },
  {
    id: 'joven',
    nombre: 'Joven',
    desde: 100,
    hasta: 299,
    rasgo: 'Fuerte; la Palabra permanece en él',
    baseBiblica: '1 Juan 2:14',
    rutaPlanId: '90-dias',
    rutaTexto: 'La Biblia en 90 días',
  },
  {
    id: 'adulto',
    nombre: 'Adulto',
    desde: 300,
    hasta: 599,
    rasgo: 'Constante; ya no es inestable',
    baseBiblica: 'Efesios 4:14',
    rutaPlanId: 'canonico',
    rutaTexto: 'La Biblia en un año (cronológico)',
  },
  {
    id: 'maduro',
    nombre: 'Maduro',
    desde: 600,
    hasta: 899,
    rasgo: 'Sentidos ejercitados para discernir',
    baseBiblica: 'Hebreos 5:14',
    rutaPlanId: 'paralelo',
    rutaTexto: 'Antiguo y Nuevo cada día',
  },
  {
    id: 'entendido',
    nombre: 'Entendido',
    desde: 900,
    hasta: 1188,
    rasgo: 'Entiende los libros y los tiempos',
    baseBiblica: 'Daniel 9:2 · 1 Cr. 12:32',
    rutaPlanId: 'nt-ano',
    rutaTexto: 'El Nuevo Testamento en un año',
  },
  {
    id: 'discipulo',
    nombre: 'Discípulo',
    desde: 1189,
    hasta: 1189,
    rasgo: 'Leyó toda la Biblia y vive lo leído',
    baseBiblica: 'Juan 15:8 · Mateo 28:19',
    rutaPlanId: 'canonico',
    rutaTexto: 'Una vuelta a la Biblia cada año',
  },
]

/** Categoría que corresponde a un conteo de capítulos leídos.
 *  Con 0 capítulos aún no hay categoría: devuelve null. */
export function categoriaPorConteo(n: number): CategoriaLector | null {
  if (!Number.isFinite(n) || n < 1) return null
  const acotado = Math.min(Math.floor(n), TOTAL_CAPITULOS)
  return (
    CATEGORIAS_LECTOR.find((c) => acotado >= c.desde && acotado <= c.hasta) ??
    CATEGORIAS_LECTOR[CATEGORIAS_LECTOR.length - 1]
  )
}

/** Siguiente categoría tras la actual (null si ya es Discípulo o si
 *  todavía no hay categoría). */
export function siguienteCategoria(actual: CategoriaLector | null): CategoriaLector | null {
  if (!actual) return null
  const i = CATEGORIAS_LECTOR.indexOf(actual)
  return i >= 0 && i < CATEGORIAS_LECTOR.length - 1 ? CATEGORIAS_LECTOR[i + 1] : null
}

// ---------- Fechas de lectura (racha e insignias) ----------

const CLAVE_FECHAS = 'academia_biblia_fechas_v1'

/** Fecha de hoy en formato local «aaaa-mm-dd» (para comparar días). */
export function hoyISO(ahora: Date = new Date()): string {
  const a = ahora.getFullYear()
  const m = String(ahora.getMonth() + 1).padStart(2, '0')
  const d = String(ahora.getDate()).padStart(2, '0')
  return `${a}-${m}-${d}`
}

function leerFechas(): Record<string, string> {
  try {
    const crudo = localStorage.getItem(CLAVE_FECHAS)
    if (!crudo) return {}
    const obj = JSON.parse(crudo) as Record<string, unknown>
    const limpio: Record<string, string> = {}
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) limpio[k] = v
    }
    return limpio
  } catch {
    return {}
  }
}

function guardarFechas(fechas: Record<string, string>) {
  try {
    localStorage.setItem(CLAVE_FECHAS, JSON.stringify(fechas))
  } catch {
    // Sin almacenamiento la lectura sigue funcionando; solo no habrá racha.
  }
}

/** Guarda (o borra, al desmarcar) la fecha en que se leyó un capítulo. */
export function registrarFechaLectura(clave: string, leido: boolean, fecha: string = hoyISO()) {
  const fechas = leerFechas()
  if (leido) fechas[clave] = fecha
  else delete fechas[clave]
  guardarFechas(fechas)
}

export function cargarFechasLectura(): Record<string, string> {
  return leerFechas()
}

export function reiniciarFechasLectura() {
  localStorage.removeItem(CLAVE_FECHAS)
}

function sumarDias(fechaISO: string, dias: number): string {
  const f = new Date(`${fechaISO}T00:00:00`)
  f.setDate(f.getDate() + dias)
  return hoyISO(f)
}

/** Días seguidos con lectura, contando desde hoy (o desde ayer si hoy
 *  aún no se ha leído nada: la racha no se pierde hasta que pasa un
 *  día entero sin leer). */
export function calcularRacha(fechas: Record<string, string>, hoy: string = hoyISO()): number {
  const dias = new Set(Object.values(fechas))
  let cursor = dias.has(hoy) ? hoy : sumarDias(hoy, -1)
  if (!dias.has(cursor)) return 0
  let racha = 0
  while (dias.has(cursor)) {
    racha++
    cursor = sumarDias(cursor, -1)
  }
  return racha
}

/** La mejor racha que aparece en el registro de fechas. */
export function mejorRacha(fechas: Record<string, string>): number {
  const dias = [...new Set(Object.values(fechas))].sort()
  let mejor = 0
  let actual = 0
  let anterior: string | null = null
  for (const d of dias) {
    actual = anterior !== null && sumarDias(anterior, 1) === d ? actual + 1 : 1
    if (actual > mejor) mejor = actual
    anterior = d
  }
  return mejor
}

// ---------- Insignias ----------

export interface Insignia {
  id: string
  nombre: string
  descripcion: string
  ganada: boolean
}

export interface EstadoLector {
  totalLeidos: number
  categoria: CategoriaLector | null
  siguiente: CategoriaLector | null
  racha: number
  insignias: Insignia[]
}

interface DatosInsignias {
  totalLeidos: number
  rachaActual: number
  mejorRachaDias: number
  planesCompletados: number
}

/** Las cuatro insignias del plan, evaluadas con los datos actuales. */
export function insigniasDe(datos: DatosInsignias): Insignia[] {
  return [
    {
      id: 'bereano',
      nombre: 'Bereano',
      descripcion: '7 días seguidos de lectura',
      ganada: datos.mejorRachaDias >= 7,
    },
    {
      id: 'constancia',
      nombre: 'Constancia',
      descripcion: '30 días seguidos de lectura',
      ganada: datos.mejorRachaDias >= 30,
    },
    {
      id: 'primera-vuelta',
      nombre: 'Primera vuelta',
      descripcion: 'Primer plan de lectura completo',
      ganada: datos.planesCompletados >= 1,
    },
    {
      id: 'biblia-completa',
      nombre: 'Biblia completa',
      descripcion: 'Los 1.189 capítulos leídos',
      ganada: datos.totalLeidos >= TOTAL_CAPITULOS,
    },
  ]
}

/** Arma el estado completo del lector para mostrar en las pantallas. */
export function estadoDelLector(
  totalLeidos: number,
  fechas: Record<string, string>,
  planesCompletados: number,
  hoy: string = hoyISO(),
): EstadoLector {
  const categoria = categoriaPorConteo(totalLeidos)
  return {
    totalLeidos,
    categoria,
    siguiente: siguienteCategoria(categoria),
    racha: calcularRacha(fechas, hoy),
    insignias: insigniasDe({
      totalLeidos,
      rachaActual: calcularRacha(fechas, hoy),
      mejorRachaDias: mejorRacha(fechas),
      planesCompletados,
    }),
  }
}
