// Categorías del lector, racha e insignias (v1.8.8). Sin jsdom:
// localStorage se simula con un objeto en memoria, como en
// progresoBiblia.test.ts.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  cargarFechasLectura,
  categoriaPorConteo,
  estadoDelLector,
  hoyISO,
  insigniasDe,
  mejorRacha,
  registrarFechaLectura,
  siguienteCategoria,
  calcularRacha,
} from './categoriasLector'
import { alternarLeido, claveCapitulo, reiniciarLeidos } from './progresoBiblia'

class AlmacenFalso {
  private datos = new Map<string, string>()
  getItem(k: string) {
    return this.datos.has(k) ? this.datos.get(k)! : null
  }
  setItem(k: string, v: string) {
    this.datos.set(k, String(v))
  }
  removeItem(k: string) {
    this.datos.delete(k)
  }
  clear() {
    this.datos.clear()
  }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', new AlmacenFalso())
})

describe('categorías del lector por capítulos leídos', () => {
  it('sin capítulos todavía no hay categoría', () => {
    expect(categoriaPorConteo(0)).toBeNull()
    expect(categoriaPorConteo(-3)).toBeNull()
  })

  it('respeta los seis umbrales acordados', () => {
    expect(categoriaPorConteo(1)?.nombre).toBe('Niño')
    expect(categoriaPorConteo(99)?.nombre).toBe('Niño')
    expect(categoriaPorConteo(100)?.nombre).toBe('Joven')
    expect(categoriaPorConteo(299)?.nombre).toBe('Joven')
    expect(categoriaPorConteo(300)?.nombre).toBe('Adulto')
    expect(categoriaPorConteo(599)?.nombre).toBe('Adulto')
    expect(categoriaPorConteo(600)?.nombre).toBe('Maduro')
    expect(categoriaPorConteo(899)?.nombre).toBe('Maduro')
    expect(categoriaPorConteo(900)?.nombre).toBe('Entendido')
    expect(categoriaPorConteo(1188)?.nombre).toBe('Entendido')
    expect(categoriaPorConteo(1189)?.nombre).toBe('Discípulo')
  })

  it('la siguiente categoría es la inmediata superior', () => {
    expect(siguienteCategoria(categoriaPorConteo(312))?.nombre).toBe('Maduro')
    expect(siguienteCategoria(categoriaPorConteo(1189))).toBeNull()
    expect(siguienteCategoria(null)).toBeNull()
  })
})

describe('fecha de lectura, racha e insignias', () => {
  it('al marcar leído se guarda la fecha; al desmarcar, se borra', () => {
    alternarLeido(claveCapitulo('gen', 1))
    expect(Object.values(cargarFechasLectura())).toEqual([hoyISO()])
    alternarLeido(claveCapitulo('gen', 1))
    expect(cargarFechasLectura()).toEqual({})
  })

  it('reiniciar el progreso también borra las fechas', () => {
    registrarFechaLectura('gen:1', true, '2026-01-05')
    reiniciarLeidos()
    expect(cargarFechasLectura()).toEqual({})
  })

  it('la racha cuenta días seguidos y no se pierde hasta pasar un día sin leer', () => {
    const fechas = {
      'gen:1': '2026-01-01',
      'gen:2': '2026-01-02',
      'gen:3': '2026-01-03',
    }
    expect(calcularRacha(fechas, '2026-01-03')).toBe(3)
    // Hoy aún sin leer: ayer sí, la racha sigue viva.
    expect(calcularRacha(fechas, '2026-01-04')).toBe(3)
    // Un día entero sin leer: la racha se corta.
    expect(calcularRacha(fechas, '2026-01-05')).toBe(0)
  })

  it('un hueco en el registro corta la racha', () => {
    const fechas = {
      'gen:1': '2026-01-01',
      'gen:2': '2026-01-03',
      'gen:3': '2026-01-04',
    }
    expect(calcularRacha(fechas, '2026-01-04')).toBe(2)
    expect(mejorRacha(fechas)).toBe(2)
  })

  it('las cuatro insignias se ganan al cumplir su condición', () => {
    const ninguna = insigniasDe({ totalLeidos: 10, rachaActual: 0, mejorRachaDias: 0, planesCompletados: 0 })
    expect(ninguna.map((i) => i.ganada)).toEqual([false, false, false, false])

    const bereano = insigniasDe({ totalLeidos: 10, rachaActual: 7, mejorRachaDias: 7, planesCompletados: 0 })
    expect(bereano.find((i) => i.id === 'bereano')?.ganada).toBe(true)

    const todas = insigniasDe({ totalLeidos: 1189, rachaActual: 30, mejorRachaDias: 30, planesCompletados: 1 })
    expect(todas.every((i) => i.ganada)).toBe(true)
  })

  it('el estado completo combina categoría, siguiente etapa, racha e insignias', () => {
    const fechas = { 'gen:1': '2026-01-01', 'gen:2': '2026-01-02' }
    const estado = estadoDelLector(312, fechas, 0, '2026-01-02')
    expect(estado.categoria?.nombre).toBe('Adulto')
    expect(estado.siguiente?.nombre).toBe('Maduro')
    expect(estado.racha).toBe(2)
    expect(estado.insignias).toHaveLength(4)
  })
})
