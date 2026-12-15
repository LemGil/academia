// Tarjeta con imagen del Versículo Revelado (v1.8.1): el pasaje y la
// nota personal juntos — panel oscuro redondeado, títulos en dorado
// serif, cuerpo en blanco y el logo solo abajo. Se dibuja en el
// teléfono (canvas), sin internet, a 1080×1350, el tamaño que
// WhatsApp muestra completo.
//
// El color del fondo se puede variar (v1.8.2, pedido de LemGil):
// verde petróleo —su preferido—, tierra-semilla, azul noche y vino.
// La app recuerda el último color usado.
//
// La letra se ajusta sola: pasaje o nota largos bajan de tamaño
// hasta que todo cabe en el panel.

import { VersiculoRevelado, referenciaRevelado } from './versiculosRevelados'
import { VERSIONES_BIBLIA } from './bibliaService'
import logoUrl from '../assets/logo-lemgil.png'

const ANCHO = 1080
const ALTO = 1350
const MARGEN = 56
const ANCHO_TEXTO = 840
const ALTO_LOGO = 190

const DORADO = '#c9a227'
const DORADO_CLARO = '#e8c95a'
const BLANCO = '#f7f2e4'
const CREMA = '#e3d5b8'

export type TemaTarjeta = 'verde' | 'tierra' | 'azul' | 'vino'

export const TEMAS_TARJETA: {
  id: TemaTarjeta
  nombre: string
  /** Degradado del fondo: arriba, centro y abajo. */
  fondo: [string, string, string]
  panel: string
  /** Color de la muestra en el selector. */
  muestra: string
}[] = [
  {
    id: 'verde', nombre: 'Verde',
    fondo: ['#155e5f', '#0f3d3e', '#082526'],
    panel: 'rgba(8, 34, 35, 0.92)', muestra: '#0f3d3e',
  },
  {
    id: 'tierra', nombre: 'Tierra',
    fondo: ['#4a2e16', '#33200f', '#1e1208'],
    panel: 'rgba(23, 13, 5, 0.92)', muestra: '#4a2e16',
  },
  {
    id: 'azul', nombre: 'Azul noche',
    fondo: ['#1d3357', '#14243f', '#0a1526'],
    panel: 'rgba(9, 18, 34, 0.92)', muestra: '#1d3357',
  },
  {
    id: 'vino', nombre: 'Vino',
    fondo: ['#5a1f2b', '#421622', '#260c13'],
    panel: 'rgba(32, 10, 16, 0.92)', muestra: '#5a1f2b',
  },
]

export function temaTarjeta(id: string | null | undefined) {
  return TEMAS_TARJETA.find((t) => t.id === id) ?? TEMAS_TARJETA[0]
}

type Medidor = (texto: string, fuente: string) => number

/** Parte un texto en líneas que caben en el ancho dado. */
export function envolverTexto(
  texto: string, fuente: string, anchoMax: number, medir: Medidor,
): string[] {
  const lineas: string[] = []
  let actual = ''
  for (const palabra of texto.split(/\s+/).filter(Boolean)) {
    const prueba = actual ? `${actual} ${palabra}` : palabra
    if (medir(prueba, fuente) <= anchoMax || !actual) {
      actual = prueba
    } else {
      lineas.push(actual)
      actual = palabra
    }
  }
  if (actual) lineas.push(actual)
  return lineas
}

const fuente = (estilo: string, tam: number) =>
  `${estilo} ${tam}px Georgia, 'Noto Serif', serif`

interface Bloque {
  lineas: string[]
  tam: number
  estilo: string
  color: string
  interlinea: number
  espacioAntes: number
}

function altoBloque(b: Bloque): number {
  return b.espacioAntes + b.lineas.length * b.tam * b.interlinea
}

/** Arma los bloques de la tarjeta a un tamaño de letra dado y dice
 *  cuánto miden en total, para bajar la letra hasta que quepan. */
function armarBloques(
  referencia: string, textoVerso: string, nombreVersion: string,
  nota: string, tamVerso: number, tamNota: number, medir: Medidor,
): Bloque[] {
  const bloques: Bloque[] = [
    {
      lineas: ['VERSÍCULO REVELADO'], tam: 34, estilo: 'bold',
      color: DORADO, interlinea: 1.2, espacioAntes: 0,
    },
    {
      lineas: envolverTexto(referencia, fuente('bold', 76), ANCHO_TEXTO, medir),
      tam: 76, estilo: 'bold', color: DORADO_CLARO, interlinea: 1.15, espacioAntes: 24,
    },
    {
      lineas: envolverTexto(`«${textoVerso}»`, fuente('', tamVerso), ANCHO_TEXTO, medir),
      tam: tamVerso, estilo: '', color: BLANCO, interlinea: 1.45, espacioAntes: 30,
    },
    {
      lineas: [nombreVersion], tam: 30, estilo: 'italic',
      color: CREMA, interlinea: 1.2, espacioAntes: 14,
    },
  ]
  if (nota.trim()) {
    bloques.push(
      {
        lineas: ['—'], tam: 30, estilo: '', color: DORADO,
        interlinea: 1, espacioAntes: 34,
      },
      {
        lineas: ['LO QUE DIOS ME REVELÓ'], tam: 30, estilo: 'bold',
        color: DORADO, interlinea: 1.2, espacioAntes: 30,
      },
      {
        lineas: envolverTexto(nota.trim(), fuente('italic', tamNota), ANCHO_TEXTO - 20, medir),
        tam: tamNota, estilo: 'italic', color: CREMA, interlinea: 1.45, espacioAntes: 18,
      },
    )
  }
  return bloques
}

/** Elige el tamaño de letra más grande con que todo cabe en el alto
 *  disponible. Devuelve los bloques listos para dibujar. */
export function ajustarTarjeta(
  referencia: string, textoVerso: string, nombreVersion: string,
  nota: string, altoDisponible: number, medir: Medidor,
): Bloque[] {
  let tamVerso = 46
  let tamNota = 40
  let bloques = armarBloques(referencia, textoVerso, nombreVersion, nota, tamVerso, tamNota, medir)
  while (
    bloques.reduce((s, b) => s + altoBloque(b), 0) > altoDisponible
    && tamVerso > 24
  ) {
    tamVerso -= 2
    tamNota = Math.max(22, tamNota - 2)
    bloques = armarBloques(referencia, textoVerso, nombreVersion, nota, tamVerso, tamNota, medir)
  }
  return bloques
}

function cargarLogo(): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = logoUrl
  })
}

/** Dibuja la tarjeta y devuelve el PNG como Blob, listo para
 *  compartir. La nota viaja en la tarjeta porque LemGil lo pidió
 *  así (2026-12-15): versículo y nota juntos. */
export async function dibujarTarjeta(
  r: VersiculoRevelado, versiculos: string[],
  temaId: TemaTarjeta = 'verde',
): Promise<Blob> {
  const tema = temaTarjeta(temaId)
  const textoVerso = versiculos
    .slice(r.desde - 1, r.hasta)
    .map((v) => v.trim())
    .join(' ')
  const nombreVersion = VERSIONES_BIBLIA.find((v) => v.id === r.version)?.nombre ?? r.version

  const canvas = document.createElement('canvas')
  canvas.width = ANCHO
  canvas.height = ALTO
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas no disponible')

  // Fondo del color elegido: degradado con un resplandor dorado.
  const fondo = ctx.createLinearGradient(0, 0, 0, ALTO)
  fondo.addColorStop(0, tema.fondo[0])
  fondo.addColorStop(0.55, tema.fondo[1])
  fondo.addColorStop(1, tema.fondo[2])
  ctx.fillStyle = fondo
  ctx.fillRect(0, 0, ANCHO, ALTO)
  const resplandor = ctx.createRadialGradient(
    ANCHO / 2, ALTO * 0.38, 60, ANCHO / 2, ALTO * 0.38, 640)
  resplandor.addColorStop(0, 'rgba(201, 162, 39, 0.16)')
  resplandor.addColorStop(1, 'rgba(201, 162, 39, 0)')
  ctx.fillStyle = resplandor
  ctx.fillRect(0, 0, ANCHO, ALTO)

  // Panel oscuro redondeado con borde dorado.
  ctx.beginPath()
  ctx.roundRect(MARGEN, MARGEN, ANCHO - MARGEN * 2, ALTO - MARGEN * 2, 36)
  ctx.fillStyle = tema.panel
  ctx.fill()
  ctx.strokeStyle = DORADO
  ctx.lineWidth = 3
  ctx.stroke()

  const medir: Medidor = (texto, f) => {
    ctx.font = f
    return ctx.measureText(texto).width
  }

  const altoUtil = ALTO - MARGEN * 2 - ALTO_LOGO - 110
  const bloques = ajustarTarjeta(
    referenciaRevelado(r), textoVerso, nombreVersion, r.nota, altoUtil, medir)
  const altoTotal = bloques.reduce((s, b) => s + altoBloque(b), 0)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  let y = MARGEN + 64 + Math.max(0, (altoUtil - altoTotal) / 2)
  for (const b of bloques) {
    y += b.espacioAntes
    ctx.font = fuente(b.estilo, b.tam)
    ctx.fillStyle = b.color
    for (const linea of b.lineas) {
      if (linea === '—') {
        // Separador dorado en vez del guion.
        ctx.fillRect(ANCHO / 2 - 120, y + b.tam / 2, 240, 3)
      } else {
        ctx.fillText(linea, ANCHO / 2, y)
      }
      y += b.tam * b.interlinea
    }
  }

  const logo = await cargarLogo()
  if (logo) {
    const w = (logo.width * ALTO_LOGO) / logo.height
    ctx.drawImage(logo, (ANCHO - w) / 2, ALTO - MARGEN - ALTO_LOGO - 30, w, ALTO_LOGO)
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('no se pudo crear la imagen'))),
      'image/png',
    )
  })
}
