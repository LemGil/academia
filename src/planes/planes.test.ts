// Cobertura de los planes de lectura (v1.8.9): cada plan nuevo cubre
// exactamente los capítulos que promete, sin perder ninguno.
import { describe, expect, it } from 'vitest'
import { PLANES, planPorId } from './planes'

function capsUnicos(planId: string): Set<string> {
  const plan = planPorId(planId)
  const s = new Set<string>()
  for (const d of plan.dias) {
    for (const l of d.lecturas) {
      for (let c = l.capInicio; c <= l.capFin; c++) s.add(`${l.libro}:${c}`)
    }
  }
  return s
}

function capsConRepeticion(planId: string): number {
  const plan = planPorId(planId)
  let n = 0
  for (const d of plan.dias) {
    for (const l of d.lecturas) n += l.capFin - l.capInicio + 1
  }
  return n
}

describe('planes de lectura: cobertura', () => {
  it('hay nueve planes en la lista', () => {
    expect(PLANES.map((p) => p.id)).toEqual([
      'canonico',
      'nt-ano',
      'paralelo',
      '90-dias',
      'nt-90-dias',
      'salmos-proverbios',
      'lucas-hechos',
      'cronologico',
      'mcheyne',
    ])
  })

  it('los planes de Biblia completa cubren los 1.189 capítulos', () => {
    expect(capsUnicos('canonico').size).toBe(1189)
    expect(capsUnicos('paralelo').size).toBe(1189)
    expect(capsUnicos('90-dias').size).toBe(1189)
    expect(capsUnicos('cronologico').size).toBe(1189)
  })

  it('los planes del Nuevo Testamento cubren sus 260 capítulos', () => {
    expect(capsUnicos('nt-ano').size).toBe(260)
    expect(capsUnicos('nt-90-dias').size).toBe(260)
  })

  it('Salmos y Proverbios cubre 181 capítulos en 181 días', () => {
    expect(capsUnicos('salmos-proverbios').size).toBe(181)
    expect(planPorId('salmos-proverbios').dias).toHaveLength(181)
  })

  it('Lucas y Hechos cubre 52 capítulos en 40 días', () => {
    expect(capsUnicos('lucas-hechos').size).toBe(52)
    expect(planPorId('lucas-hechos').dias).toHaveLength(40)
  })

  it('M\'Cheyne repite el NT y los Salmos: 1.599 lecturas-capítulo', () => {
    expect(capsConRepeticion('mcheyne')).toBe(1599)
    expect(planPorId('mcheyne').dias).toHaveLength(365)
  })

  it('ningún día queda vacío en los planes nuevos', () => {
    for (const id of ['nt-90-dias', 'salmos-proverbios', 'lucas-hechos', 'cronologico']) {
      const vacios = planPorId(id).dias.filter((d) => d.lecturas.length === 0)
      expect(vacios, id).toHaveLength(0)
    }
  })
})
