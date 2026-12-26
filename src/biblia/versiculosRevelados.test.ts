import { describe, it, expect, beforeEach } from 'vitest'
import {
  cargarRevelados, guardarRevelado, quitarRevelado, editarNota,
  estaGuardado, idRevelado, referenciaRevelado, textoParaCompartir,
  rangoDeSeleccion,
} from './versiculosRevelados'

// localStorage mínimo para las pruebas (entorno node).
const almacen = new Map<string, string>()
globalThis.localStorage = {
  getItem: (k: string) => almacen.get(k) ?? null,
  setItem: (k: string, v: string) => { almacen.set(k, v) },
  removeItem: (k: string) => { almacen.delete(k) },
  clear: () => almacen.clear(),
  key: () => null,
  length: 0,
} as Storage

beforeEach(() => almacen.clear())

describe('Versículos Revelados', () => {
  it('guarda un pasaje con su nota y lo carga', () => {
    guardarRevelado('rv1909', 'JHN', 3, 16, 18, 'El amor de Dios')
    const lista = cargarRevelados()
    expect(lista).toHaveLength(1)
    expect(lista[0].nota).toBe('El amor de Dios')
    expect(estaGuardado(idRevelado('rv1909', 'JHN', 3, 16, 18))).toBe(true)
  })

  // Regla v1.8.4 (pedido de LemGil): el pasaje es uno solo en todas
  // las versiones. Guardarlo en otra versión NO lo duplica: actualiza
  // su versión y su nota, y conserva la fecha original.
  it('el mismo pasaje en otra versión es el mismo guardado', () => {
    guardarRevelado('rv1909', 'JHN', 3, 16, 16, '')
    guardarRevelado('vbl', 'JHN', 3, 16, 16, 'mi nota')
    const lista = cargarRevelados()
    expect(lista).toHaveLength(1)
    expect(lista[0].version).toBe('vbl')
    expect(lista[0].nota).toBe('mi nota')
    expect(lista[0].id).toBe(idRevelado('vbl', 'JHN', 3, 16, 16))
    expect(estaGuardado(idRevelado('vbl', 'JHN', 3, 16, 16))).toBe(true)
    expect(estaGuardado(idRevelado('rv1909', 'JHN', 3, 16, 16))).toBe(false)
  })

  it('guardar dos veces el mismo pasaje actualiza la nota, no duplica', () => {
    guardarRevelado('rv1909', 'JHN', 3, 16, 16, 'primera')
    guardarRevelado('rv1909', 'JHN', 3, 16, 16, 'segunda')
    const lista = cargarRevelados()
    expect(lista).toHaveLength(1)
    expect(lista[0].nota).toBe('segunda')
  })

  it('quita y edita la nota', () => {
    guardarRevelado('rv1909', 'PSA', 23, 1, 1, '')
    const id = idRevelado('rv1909', 'PSA', 23, 1, 1)
    editarNota(id, 'Mi pastor')
    expect(cargarRevelados()[0].nota).toBe('Mi pastor')
    quitarRevelado(id)
    expect(cargarRevelados()).toHaveLength(0)
  })

  it('referencia de uno y de pasaje', () => {
    guardarRevelado('rv1909', 'JHN', 3, 16, 16, '')
    guardarRevelado('rv1909', 'JHN', 3, 16, 18, '')
    const refs = cargarRevelados().map(referenciaRevelado)
    expect(refs).toContain('Juan 3:16')
    expect(refs).toContain('Juan 3:16-18')
  })

  it('texto para compartir: cita, referencia y versión, sin la nota', () => {
    guardarRevelado('rv1909', 'JHN', 3, 16, 17, 'nota privada')
    const r = cargarRevelados()[0]
    const versiculos = Array.from({ length: 20 }, (_, i) => `verso ${i + 1}`)
    const texto = textoParaCompartir(r, versiculos)
    expect(texto).toBe('«verso 16 verso 17» — Juan 3:16-17 (RV1909)')
    expect(texto).not.toContain('nota privada')
  })

  it('rango de selección: del menor al mayor, vacío es null', () => {
    expect(rangoDeSeleccion(new Set())).toBeNull()
    expect(rangoDeSeleccion(new Set([18, 16]))).toEqual({ desde: 16, hasta: 18 })
    expect(rangoDeSeleccion(new Set([5]))).toEqual({ desde: 5, hasta: 5 })
  })

  it('almacén dañado no rompe: devuelve lista vacía', () => {
    almacen.set('academia_versiculos_revelados_v1', 'esto no es json')
    expect(cargarRevelados()).toEqual([])
  })
})
