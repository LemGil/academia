import { describe, it, expect } from 'vitest'
import { envolverTexto, ajustarTarjeta } from './tarjetaRevelado'

// Medidor falso: cada carácter mide la mitad del tamaño de letra.
const medir = (texto: string, fuente: string) => {
  const tam = Number(/(\d+)px/.exec(fuente)?.[1] ?? 16)
  return texto.length * tam * 0.5
}

describe('Tarjeta del Versículo Revelado', () => {
  it('envuelve el texto en líneas que caben', () => {
    const lineas = envolverTexto('uno dos tres cuatro cinco', '40px serif', 200, medir)
    for (const l of lineas) expect(medir(l, '40px serif')).toBeLessThanOrEqual(200)
    expect(lineas.join(' ')).toBe('uno dos tres cuatro cinco')
  })

  it('una palabra más ancha que la línea no se pierde', () => {
    const lineas = envolverTexto('supercalifragilisticoespialidoso', '40px serif', 100, medir)
    expect(lineas).toEqual(['supercalifragilisticoespialidoso'])
  })

  it('con nota, la tarjeta lleva la sección «LO QUE DIOS ME REVELÓ»', () => {
    const bloques = ajustarTarjeta(
      'Juan 3:16', 'Porque de tal manera amó Dios al mundo',
      'Reina-Valera 1909', 'El amor del Padre buscándome', 1000, medir)
    const textos = bloques.flatMap((b) => b.lineas)
    expect(textos).toContain('LO QUE DIOS ME REVELÓ')
    expect(textos.join(' ')).toContain('El amor del Padre')
  })

  it('sin nota, no hay sección de nota', () => {
    const bloques = ajustarTarjeta(
      'Juan 3:16', 'Porque de tal manera amó Dios al mundo',
      'Reina-Valera 1909', '   ', 1000, medir)
    expect(bloques.flatMap((b) => b.lineas)).not.toContain('LO QUE DIOS ME REVELÓ')
  })

  it('pasaje y nota largos bajan la letra hasta caber', () => {
    const versoLargo = 'palabra '.repeat(120).trim()
    const notaLarga = 'revelación '.repeat(60).trim()
    const altoDisponible = 1028
    const bloques = ajustarTarjeta(
      'Salmos 119:105-112', versoLargo, 'Reina-Valera 1909',
      notaLarga, altoDisponible, medir)
    const alto = bloques.reduce(
      (s, b) => s + b.espacioAntes + b.lineas.length * b.tam * b.interlinea, 0)
    // Cabe, o llegó al tamaño mínimo (24) haciendo lo posible.
    const tamVerso = bloques[2].tam
    expect(alto <= altoDisponible || tamVerso === 24).toBe(true)
    expect(tamVerso).toBeLessThan(46)
  })
})
