import React from 'react'
import { Icono, type NombreIcono } from '../componentes/Icono'
import {
  parsearEnLinea,
  parsearMarkdown,
  type BloqueMd,
  type Segmento,
} from './markdown'

// Dibuja el markdown de LemWriter ya analizado por markdown.ts:
// títulos # … #### con su alineación aplicada, recuadros ministeriales
// con el título y el color de cada tipo, listas con su numeración,
// separadores, enlaces, subrayado, color y resaltado.

function dibujarSegmentos(segs: Segmento[], keyBase: string): React.ReactNode[] {
  return segs.map((s, j) => {
    let nodo: React.ReactNode = s.texto
    if (s.fondo || s.resaltado) {
      nodo = <mark style={s.fondo ? { background: s.fondo } : undefined}>{nodo}</mark>
    }
    if (s.color) {
      nodo = <span style={{ color: s.color }}>{nodo}</span>
    }
    if (s.subrayado) nodo = <u>{nodo}</u>
    if (s.cursiva) nodo = <em>{nodo}</em>
    if (s.negrita) nodo = <strong>{nodo}</strong>
    if (s.href) {
      nodo = (
        <a href={s.href} target="_blank" rel="noreferrer">
          {nodo}
        </a>
      )
    }
    return <React.Fragment key={`${keyBase}-${j}`}>{nodo}</React.Fragment>
  })
}

const enLinea = (texto: string, keyBase: string): React.ReactNode[] =>
  dibujarSegmentos(parsearEnLinea(texto), keyBase)

const CALLOUT_ICONO_SVG: Record<BloqueMd extends { clase: infer C } ? C : never, NombreIcono> = {
  quote: 'biblia',
  idea: 'idea',
  tip: 'aplicar',
  note: 'nota',
}

function dibujarBloque(b: BloqueMd, k: number): React.ReactNode {
  switch (b.tipo) {
    case 'titulo': {
      const estilo = b.alinear ? { textAlign: b.alinear } : undefined
      const hijos = enLinea(b.texto, `h-${k}`)
      if (b.nivel === 1) return <h1 key={k} style={estilo}>{hijos}</h1>
      if (b.nivel === 2) return <h2 key={k} style={estilo}>{hijos}</h2>
      if (b.nivel === 3) return <h3 key={k} style={estilo}>{hijos}</h3>
      return <h4 key={k} style={estilo}>{hijos}</h4>
    }
    case 'parrafo':
      return (
        <p key={k} style={b.alinear ? { textAlign: b.alinear } : undefined}>
          {enLinea(b.texto, `p-${k}`)}
        </p>
      )
    case 'separador':
      return <hr key={k} />
    case 'cita':
      return (
        <blockquote key={k}>
          {b.parrafos.map((p, j) => (
            <p key={j}>{enLinea(p, `q-${k}-${j}`)}</p>
          ))}
        </blockquote>
      )
    case 'callout':
      return (
        <div key={k} className={`nota-bloque nota-${b.clase}`}>
          <div className="nota-titulo">
            <Icono nombre={CALLOUT_ICONO_SVG[b.clase]} tamano={17} /> {b.titulo}
          </div>
          {b.parrafos.map((p, j) => (
            <p key={j}>{enLinea(p, `n-${k}-${j}`)}</p>
          ))}
        </div>
      )
    case 'lista':
      if (b.estilo === 'vineta') {
        return (
          <ul key={k}>
            {b.items.map((it, j) => (
              <li key={j}>{enLinea(it, `li-${k}-${j}`)}</li>
            ))}
          </ul>
        )
      }
      return (
        <ol key={k} style={{ listStyleType: b.estilo }}>
          {b.items.map((it, j) => (
            <li key={j}>{enLinea(it, `li-${k}-${j}`)}</li>
          ))}
        </ol>
      )
  }
}

export const Markdown: React.FC<{ texto: string }> = ({ texto }) => {
  const bloques = parsearMarkdown(texto)
  return <>{bloques.map((b, k) => dibujarBloque(b, k))}</>
}
