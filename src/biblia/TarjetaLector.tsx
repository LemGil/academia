import React from 'react'
import {
  CATEGORIAS_LECTOR,
  TOTAL_CAPITULOS,
  cargarFechasLectura,
  estadoDelLector,
} from './categoriasLector'
import { PLANES, diaCompletado } from '../planes/planes'
import { Icono } from '../componentes/Icono'

interface Props {
  leidos: Set<string>
  /** Mostrar también la ruta sugerida según la etapa. */
  conRuta?: boolean
  /** Mostrar también las insignias. */
  conInsignias?: boolean
}

/** Planes ya completados del todo (para la insignia «Primera vuelta»). */
export function planesCompletados(leidos: Set<string>): number {
  return PLANES.filter((p) => p.dias.every((d) => diaCompletado(d, leidos))).length
}

/**
 * Tarjeta del lector (v1.8.8): categoría actual con su avance hacia la
 * siguiente etapa, la escala de las seis categorías, la racha, las
 * insignias ganadas y la ruta sugerida. Se usa en Inicio, Mi progreso
 * y Plan, según lo presentado.
 */
export const TarjetaLector: React.FC<Props> = ({ leidos, conRuta = false, conInsignias = false }) => {
  const estado = estadoDelLector(leidos.size, cargarFechasLectura(), planesCompletados(leidos))
  const cat = estado.categoria
  const idxActual = cat ? CATEGORIAS_LECTOR.indexOf(cat) : -1
  const pctTotal = Math.round((Math.min(estado.totalLeidos, TOTAL_CAPITULOS) / TOTAL_CAPITULOS) * 100)
  const ganadas = estado.insignias.filter((i) => i.ganada).length

  return (
    <div className="tarjeta" style={{ cursor: 'default' }}>
      <span className="num">Categoría del lector{estado.racha > 0 ? ` · racha de ${estado.racha} días` : ''}</span>
      {cat ? (
        <>
          <h3 style={{ margin: '4px 0' }}>{cat.nombre}</h3>
          <p style={{ color: '#cfc4a8', fontSize: 13, margin: '2px 0 0' }}>
            {estado.totalLeidos.toLocaleString('es')} de {TOTAL_CAPITULOS.toLocaleString('es')} capítulos · {pctTotal}%
            {estado.siguiente
              ? ` · Próxima etapa: ${estado.siguiente.nombre} (${estado.siguiente.desde.toLocaleString('es')})`
              : ' · ¡Biblia completa!'}
          </p>
          <div className="barra-progreso" style={{ marginTop: 8 }}>
            <i style={{ width: `${pctTotal}%` }} />
          </div>
          <p style={{ color: '#cfc4a8', fontSize: 12.5, margin: '6px 0 0' }}>
            {cat.rasgo} · {cat.baseBiblica}
          </p>
        </>
      ) : (
        <p style={{ color: '#cfc4a8', fontSize: 14, margin: '6px 0 0' }}>
          Todavía no hay capítulos marcados como leídos. Al leer el primero, tu categoría será Niño.
        </p>
      )}

      <div className="escala-categorias" aria-hidden="true">
        {CATEGORIAS_LECTOR.map((c, i) => (
          <i
            key={c.id}
            className={i === idxActual ? 'actual' : i < idxActual ? 'ganada' : ''}
          />
        ))}
      </div>
      <div className="etiquetas-categorias">
        {CATEGORIAS_LECTOR.map((c, i) => (
          <span key={c.id} className={i === idxActual ? 'actual' : ''}>{c.nombre}</span>
        ))}
      </div>

      {conInsignias && (
        <>
          <p style={{ color: '#cfc4a8', fontSize: 13, margin: '8px 0 0' }}>
            Insignias: {ganadas} de {estado.insignias.length} ganadas
          </p>
          <div className="rejilla-insignias">
            {estado.insignias.map((ins) => (
              <div key={ins.id} className={`insignia${ins.ganada ? ' ganada' : ''}`}>
                <Icono nombre="insignia" tamano={20} />
                <span>
                  <span className="in-nombre">{ins.nombre}{ins.ganada ? ' ✓' : ''}</span>
                  <span className="in-desc">{ins.descripcion}</span>
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {conRuta && cat && (
        <p style={{ color: '#cfc4a8', fontSize: 13, margin: '10px 0 0' }}>
          Ruta sugerida en esta etapa: <strong style={{ color: 'var(--dorado-claro)' }}>{cat.rutaTexto}</strong>
          {' '}— tú eliges libremente.
        </p>
      )}

      {conRuta && (
        <div style={{ marginTop: 12 }}>
          <p style={{ color: '#cfc4a8', fontSize: 13, margin: '0 0 6px' }}>
            <strong style={{ color: 'var(--dorado-claro)' }}>Ruta sugerida por etapa</strong>
            {' '}— elige libremente:
          </p>
          {CATEGORIAS_LECTOR.map((c, i) => (
            <p key={c.id} style={{ color: '#cfc4a8', fontSize: 12.5, margin: '2px 0', lineHeight: 1.4 }}>
              <strong style={{ color: i === idxActual ? 'var(--dorado-claro)' : '#f0e8d2' }}>
                {c.nombre}
                {i === idxActual ? ' (tu etapa)' : ''}:
              </strong>{' '}
              {c.rutaTexto}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
