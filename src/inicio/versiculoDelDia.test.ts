import { describe, expect, it } from 'vitest'
import { VERSICULOS_DEL_DIA, diaDelAnio, versiculoDelDia } from './versiculoDelDia'
import { construirHistorial, etiquetaFecha } from './historial'
import { guardarRevelado } from '../biblia/versiculosRevelados'

// localStorage mínimo para las pruebas (entorno node), como en
// versiculosRevelados.test.ts.
const almacen = new Map<string, string>()
globalThis.localStorage = {
  getItem: (k: string) => almacen.get(k) ?? null,
  setItem: (k: string, v: string) => { almacen.set(k, v) },
  removeItem: (k: string) => { almacen.delete(k) },
  clear: () => almacen.clear(),
  key: () => null,
  length: 0,
} as Storage

describe('versículo del día', () => {
  it('tiene un versículo para cada día del año bisiesto', () => {
    expect(VERSICULOS_DEL_DIA.length).toBe(366)
  })

  it('no repite referencias exactas', () => {
    const claves = VERSICULOS_DEL_DIA.map((v) => `${v.codigo}:${v.capitulo}:${v.versiculo}`)
    expect(new Set(claves).size).toBe(claves.length)
  })

  it('día del año: 1 de enero es 1 y 31 de diciembre es 365/366', () => {
    expect(diaDelAnio(new Date(2026, 0, 1))).toBe(1)
    expect(diaDelAnio(new Date(2026, 11, 31))).toBe(365)
    expect(diaDelAnio(new Date(2024, 11, 31))).toBe(366)
  })

  it('es determinista: la misma fecha siempre da el mismo versículo', () => {
    const f = new Date(2026, 11, 26)
    expect(versiculoDelDia(f)).toEqual(versiculoDelDia(f))
    expect(versiculoDelDia(f)).toBe(VERSICULOS_DEL_DIA[(diaDelAnio(f) - 1) % 366])
  })

  it('cambia de un día para otro (al menos en la primera semana)', () => {
    const refs = Array.from({ length: 7 }, (_, i) =>
      versiculoDelDia(new Date(2026, 0, 1 + i)).codigo + versiculoDelDia(new Date(2026, 0, 1 + i)).capitulo,
    )
    expect(new Set(refs).size).toBe(7)
  })
})

describe('historial', () => {
  it('incluye versículos revelados guardados con su fecha', () => {
    guardarRevelado('bes', 'JHN', 3, 16, 16, 'nota de prueba')
    const eventos = construirHistorial([])
    const ev = eventos.find((e) => e.tipo === 'revelado')
    expect(ev).toBeTruthy()
    expect(ev!.titulo).toContain('Juan 3:16')
    expect(ev!.detalle).toContain('BES')
    expect(ev!.fecha).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })

  it('etiqueta Hoy/Ayer/fecha según corresponda', () => {
    const ahora = new Date(2026, 11, 26, 15, 0)
    expect(etiquetaFecha('2026-12-26T10:30:00', ahora)).toBe('Hoy · 10:30')
    expect(etiquetaFecha('2026-12-25T10:30:00', ahora)).toBe('Ayer')
    expect(etiquetaFecha('2026-01-05T10:30:00', ahora)).toContain('2026')
  })
})
