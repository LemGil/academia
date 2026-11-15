import { describe, expect, it } from 'vitest'
import { idsQueFaltan } from './biblioteca'

describe('idsQueFaltan — la biblioteca al conectar', () => {
  it('pide solo las que el alumno no tiene', () => {
    expect(idsQueFaltan(['lemgil-1', 'lemgil-2', 'lemgil-14'], ['lemgil-2'])).toEqual([
      'lemgil-1',
      'lemgil-14',
    ])
  })

  it('un teléfono vacío las pide todas', () => {
    expect(idsQueFaltan(['lemgil-1', 'lemgil-2'], [])).toEqual(['lemgil-1', 'lemgil-2'])
  })

  it('si ya las tiene todas, no pide nada', () => {
    expect(idsQueFaltan(['lemgil-1'], ['lemgil-1', 'lemgil-2'])).toEqual([])
  })

  it('la oferta con duplicados no duplica el pedido', () => {
    expect(idsQueFaltan(['lemgil-1', 'lemgil-1'], [])).toEqual(['lemgil-1'])
  })
})
