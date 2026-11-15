// Análisis del markdown que produce LemWriter (htmlToMarkdown), como
// lógica pura y probada — el componente Markdown.tsx solo dibuja.
//
// El conversor emite, y aquí se reconoce TODO:
//   # … ####            títulos (antes el lector solo conocía ## y ###)
//   <!-- alinear: X --> directiva al final de títulos y párrafos:
//                       se APLICA (text-align), nunca se muestra
//   > [!quote] Título   recuadros ministeriales: cada tipo con su
//   > …                 título y su color, como en LemWriter
//   ---                 separadores
//   1. / I. / A. …      listas numeradas con su estilo de numeración
//   <u>, <span style>, <mark>, [texto](url)   formato en línea

export type Alineacion = 'center' | 'right' | 'justify'
export type ClaseCallout = 'quote' | 'idea' | 'tip' | 'note'
export type EstiloLista =
  | 'vineta'
  | 'decimal'
  | 'upper-roman'
  | 'lower-roman'
  | 'upper-alpha'
  | 'lower-alpha'

export type BloqueMd =
  | { tipo: 'titulo'; nivel: 1 | 2 | 3 | 4; texto: string; alinear?: Alineacion }
  | { tipo: 'parrafo'; texto: string; alinear?: Alineacion }
  | { tipo: 'cita'; parrafos: string[] }
  | { tipo: 'callout'; clase: ClaseCallout; titulo: string; parrafos: string[] }
  | { tipo: 'lista'; estilo: EstiloLista; items: string[] }
  | { tipo: 'separador' }

/** La identidad de cada recuadro, igual que en LemWriter: título y color
 *  (el color lo aplica el CSS por clase: nota-quote, nota-idea…). */
export const CALLOUT_TITULO: Record<ClaseCallout, string> = {
  quote: 'Pasaje Bíblico',
  idea: 'Idea / Ilustración',
  tip: 'Aplicación Práctica',
  note: 'Nota Ministerial',
}
export const CALLOUT_ICONO: Record<ClaseCallout, string> = {
  quote: '📖',
  idea: '💡',
  tip: '🎯',
  note: '📌',
}

// ---------------------------------------------------------------------------
// Directiva de alineación
// ---------------------------------------------------------------------------

const RE_ALINEAR = /<!--\s*alinear:\s*(center|right|justify)\s*-->/

function extraerAlineacion(texto: string): { texto: string; alinear?: Alineacion } {
  const m = RE_ALINEAR.exec(texto)
  if (!m) return { texto: texto.trim() }
  return {
    texto: (texto.slice(0, m.index) + texto.slice(m.index + m[0].length)).trim(),
    alinear: m[1] as Alineacion,
  }
}

// ---------------------------------------------------------------------------
// Bloques
// ---------------------------------------------------------------------------

const RE_TITULO = /^(#{1,4})\s+(.+)$/
const RE_SEPARADOR = /^(---+|\*\*\*+)$/
const RE_VINETA = /^[-*]\s+(.+)$/
const RE_NUMERO = /^(\d{1,3}|[IVXLCDM]{1,6}|[ivxlcdm]{1,6}|[A-Za-z])\.\s+(.+)$/
const RE_CALLOUT = /^\[!(quote|idea|tip|note)\]\s*(.*)$/

/** El estilo se decide por el PRIMER marcador: el conversor numera
 *  desde el primer ítem (1., I., i., A., a.), sin ambigüedad. */
function estiloDeMarcador(marcador: string): EstiloLista {
  if (/^\d+$/.test(marcador)) return 'decimal'
  if (/^[A-Z]+$/.test(marcador)) {
    return /^[IVXLCDM]+$/.test(marcador) ? 'upper-roman' : 'upper-alpha'
  }
  return /^[ivxlcdm]+$/.test(marcador) ? 'lower-roman' : 'lower-alpha'
}

const esInicioDeBloque = (s: string): boolean =>
  RE_TITULO.test(s) ||
  RE_SEPARADOR.test(s) ||
  s.startsWith('>') ||
  RE_VINETA.test(s) ||
  RE_NUMERO.test(s)

export function parsearMarkdown(texto: string): BloqueMd[] {
  const bloques: BloqueMd[] = []
  const lineas = texto.split('\n')
  let i = 0
  while (i < lineas.length) {
    const s = lineas[i].trim()
    if (!s) {
      i++
      continue
    }
    const mt = RE_TITULO.exec(s)
    if (mt) {
      const { texto: t, alinear } = extraerAlineacion(mt[2])
      bloques.push({ tipo: 'titulo', nivel: mt[1].length as 1 | 2 | 3 | 4, texto: t, alinear })
      i++
      continue
    }
    if (RE_SEPARADOR.test(s)) {
      bloques.push({ tipo: 'separador' })
      i++
      continue
    }
    if (s.startsWith('>')) {
      const contenido: string[] = []
      while (i < lineas.length && lineas[i].trim().startsWith('>')) {
        contenido.push(lineas[i].trim().replace(/^>\s?/, ''))
        i++
      }
      // La primera línea puede ser la cabecera del recuadro:
      // «[!idea] Idea / Ilustración» — el tipo manda; el título sale
      // del mapa canónico, igual que en LemWriter.
      const mc = contenido.length ? RE_CALLOUT.exec(contenido[0]) : null
      const clase = mc ? (mc[1] as ClaseCallout) : null
      const cuerpo = clase ? contenido.slice(1) : contenido
      // Párrafos dentro de la cita: las líneas vacías de la cita separan.
      const parrafos: string[] = []
      let actual: string[] = []
      for (const l of cuerpo) {
        // La directiva dentro de la cita se descarta: el recuadro manda.
        const limpia = extraerAlineacion(l).texto
        if (!limpia) {
          if (actual.length) parrafos.push(actual.join(' '))
          actual = []
        } else {
          actual.push(limpia)
        }
      }
      if (actual.length) parrafos.push(actual.join(' '))
      if (clase) {
        bloques.push({ tipo: 'callout', clase, titulo: CALLOUT_TITULO[clase], parrafos })
      } else {
        bloques.push({ tipo: 'cita', parrafos })
      }
      continue
    }
    if (RE_VINETA.test(s)) {
      const items: string[] = []
      while (i < lineas.length) {
        const m = RE_VINETA.exec(lineas[i].trim())
        if (!m) break
        items.push(m[1].trim())
        i++
      }
      bloques.push({ tipo: 'lista', estilo: 'vineta', items })
      continue
    }
    const mn = RE_NUMERO.exec(s)
    if (mn) {
      const estilo = estiloDeMarcador(mn[1])
      const items: string[] = []
      while (i < lineas.length) {
        const m = RE_NUMERO.exec(lineas[i].trim())
        if (!m) break
        items.push(m[2].trim())
        i++
      }
      bloques.push({ tipo: 'lista', estilo, items })
      continue
    }
    // Párrafo: junta las líneas continuas que no abren otro bloque.
    const partes: string[] = [s]
    i++
    while (i < lineas.length) {
      const nx = lineas[i].trim()
      if (!nx || esInicioDeBloque(nx)) break
      partes.push(nx)
      i++
    }
    const { texto: t, alinear } = extraerAlineacion(partes.join(' '))
    if (t) bloques.push({ tipo: 'parrafo', texto: t, alinear })
  }
  return bloques
}

// ---------------------------------------------------------------------------
// En línea: **negrita**, *cursiva*, <u>, <span style>, <mark>, [t](url)
// ---------------------------------------------------------------------------

export interface Segmento {
  texto: string
  negrita?: boolean
  cursiva?: boolean
  subrayado?: boolean
  href?: string
  color?: string
  fondo?: string
  /** Era un <mark> sin color propio: lo pinta el CSS de mark. */
  resaltado?: boolean
}

// OJO: la expresión se instancia por llamada (parsearEnLinea es
// recursiva; compartir una /g haría que las llamadas internas muevan
// el lastIndex de la externa y el bucle no termine nunca).
const FUENTE_EN_LINEA =
  /(?:\*\*[^*]+?\*\*|\*[^*]+?\*|<u>[\s\S]*?<\/u>|<span\s[^>]*>[\s\S]*?<\/span>|<mark(?:\s[^>]*)?>[\s\S]*?<\/mark>|\[[^\]]+?\]\((?:[^()\s]|\([^()\s]*\))+\))/

function esColorSeguro(v: string): boolean {
  return (
    /^#[0-9a-f]{3,8}$/i.test(v) ||
    /^rgba?\(\s*[\d.,\s%]+\)$/i.test(v) ||
    /^[a-z]{3,20}$/i.test(v)
  )
}

/** De un style="…" solo sobreviven color y fondo, con valores saneados:
 *  el paquete es contenido firmado del maestro, pero el lector no
 *  ejecuta estilos arbitrarios. */
function estiloSeguro(attrs: string): { color?: string; fondo?: string } {
  const out: { color?: string; fondo?: string } = {}
  const ms = /style\s*=\s*"([^"]*)"/i.exec(attrs) || /style\s*=\s*'([^']*)'/i.exec(attrs)
  if (!ms) return out
  for (const decl of ms[1].split(';')) {
    const idx = decl.indexOf(':')
    if (idx < 0) continue
    const prop = decl.slice(0, idx).trim().toLowerCase()
    const val = decl.slice(idx + 1).trim()
    if (!esColorSeguro(val)) continue
    if (prop === 'color') out.color = val
    if (prop === 'background-color' || prop === 'background') out.fondo = val
  }
  return out
}

function hrefSeguro(href: string): string | undefined {
  return /^(https?:\/\/|mailto:|#)/i.test(href) ? href : undefined
}

function conMarca(segs: Segmento[], marca: Partial<Segmento>): Segmento[] {
  return segs.map((s) => ({ ...marca, ...s, texto: s.texto }))
}

export function parsearEnLinea(texto: string): Segmento[] {
  const segs: Segmento[] = []
  const re = new RegExp(FUENTE_EN_LINEA.source, 'g')
  let ultimo = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(texto)) !== null) {
    if (m.index > ultimo) segs.push({ texto: texto.slice(ultimo, m.index) })
    const t = m[0]
    if (t.startsWith('**')) {
      segs.push(...conMarca(parsearEnLinea(t.slice(2, -2)), { negrita: true }))
    } else if (t.startsWith('*')) {
      segs.push(...conMarca(parsearEnLinea(t.slice(1, -1)), { cursiva: true }))
    } else if (t.startsWith('<u>')) {
      segs.push(...conMarca(parsearEnLinea(t.slice(3, -4)), { subrayado: true }))
    } else if (t.startsWith('<span')) {
      const cierre = t.lastIndexOf('</span>')
      const apertura = t.indexOf('>') + 1
      const est = estiloSeguro(t.slice(0, apertura))
      segs.push(
        ...conMarca(parsearEnLinea(t.slice(apertura, cierre)), {
          color: est.color,
          fondo: est.fondo,
        }),
      )
    } else if (t.startsWith('<mark')) {
      const cierre = t.lastIndexOf('</mark>')
      const apertura = t.indexOf('>') + 1
      const est = estiloSeguro(t.slice(0, apertura))
      segs.push(
        ...conMarca(parsearEnLinea(t.slice(apertura, cierre)), {
          fondo: est.fondo,
          resaltado: !est.fondo,
        }),
      )
    } else {
      // [texto](href)
      const mm = /^\[([^\]]+?)\]\(((?:[^()\s]|\([^()\s]*\))+)\)$/.exec(t)
      if (mm) {
        const href = hrefSeguro(mm[2])
        segs.push(...conMarca(parsearEnLinea(mm[1]), href ? { href } : {}))
      } else {
        segs.push({ texto: t })
      }
    }
    ultimo = m.index + t.length
  }
  if (ultimo < texto.length) segs.push({ texto: texto.slice(ultimo) })
  return segs
}
