import { describe, expect, it } from 'vitest'
import { parsearEnLinea, parsearMarkdown, type BloqueMd } from './markdown'

// El markdown real que produce el conversor de LemWriter (verificado
// contra htmlToMarkdown): títulos con directiva, recuadros con su
// cabecera, listas con el marcador del estilo, <u>, spans y enlaces.

const EJEMPLO = [
  '# CÓDIGO 1 <!-- alinear: center -->',
  '',
  '# EL EVANGELIO DE DIOS <!-- alinear: center -->',
  '',
  'Texto justificado del párrafo. <!-- alinear: justify -->',
  '',
  '> [!idea] Idea / Ilustración',
  '> Una idea con **fuerza** para el alumno.',
  '',
  '> [!quote] Pasaje Bíblico',
  '> «Separados por el evangelio» (Ro 1:1).',
  '',
  '---',
  '',
  'I. Primero lo primero',
  'II. Después lo segundo',
  '',
  '1. Paso uno',
  '2. Paso dos',
  '',
  'A. Letra A',
  'B. Letra B',
  '',
  '#### Llave 9: ¿Para qué?',
  '',
  'Con <u>subrayado</u>, <span style="color: #c0392b">color</span> y [un enlace](https://ejemplo.org).',
].join('\n')

describe('parsearMarkdown — el formato de LemWriter', () => {
  const bloques = parsearMarkdown(EJEMPLO)
  const deTipo = <T extends BloqueMd['tipo']>(t: T) =>
    bloques.filter((b): b is Extract<BloqueMd, { tipo: T }> => b.tipo === t)

  it('reconoce el H1 y aplica su alineación sin mostrar la directiva', () => {
    const titulos = deTipo('titulo')
    expect(titulos[0]).toMatchObject({ nivel: 1, texto: 'CÓDIGO 1', alinear: 'center' })
    expect(titulos[1]).toMatchObject({ nivel: 1, texto: 'EL EVANGELIO DE DIOS', alinear: 'center' })
  })

  it('el párrafo pierde la directiva y conserva la alineación', () => {
    const p = deTipo('parrafo')[0]
    expect(p.texto).toBe('Texto justificado del párrafo.')
    expect(p.alinear).toBe('justify')
  })

  it('cada recuadro sale con su tipo y su título canónico', () => {
    const notas = deTipo('callout')
    expect(notas).toHaveLength(2)
    expect(notas[0]).toMatchObject({ clase: 'idea', titulo: 'Idea / Ilustración' })
    expect(notas[0].parrafos[0]).toContain('Una idea con **fuerza**')
    expect(notas[1]).toMatchObject({ clase: 'quote', titulo: 'Pasaje Bíblico' })
  })

  it('el separador es su propio bloque', () => {
    expect(deTipo('separador')).toHaveLength(1)
  })

  it('las listas numeradas conservan su estilo de numeración', () => {
    const listas = deTipo('lista')
    expect(listas.map((l) => l.estilo)).toEqual(['upper-roman', 'decimal', 'upper-alpha'])
    expect(listas[0].items).toEqual(['Primero lo primero', 'Después lo segundo'])
  })

  it('reconoce el H4 de las llaves', () => {
    const t = deTipo('titulo').find((x) => x.nivel === 4)
    expect(t?.texto).toBe('Llave 9: ¿Para qué?')
  })

  it('ningún bloque deja ver la directiva cruda', () => {
    for (const b of bloques) {
      expect(JSON.stringify(b)).not.toContain('<!--')
      expect(JSON.stringify(b)).not.toContain('[!')
    }
  })
})

describe('parsearEnLinea', () => {
  it('negrita, subrayado, color y enlace conviven en una línea', () => {
    const segs = parsearEnLinea(
      'Con <u>subrayado</u>, <span style="color: #c0392b">color</span> y [un enlace](https://ejemplo.org).',
    )
    expect(segs.find((s) => s.subrayado)?.texto).toBe('subrayado')
    expect(segs.find((s) => s.color)?.texto).toBe('color')
    expect(segs.find((s) => s.href)?.texto).toBe('un enlace')
  })

  it('el resaltado <mark> con fondo propio conserva el fondo', () => {
    const segs = parsearEnLinea('esto <mark style="background-color: #f7dc6f">brilla</mark> aquí')
    const m = segs.find((s) => s.texto === 'brilla')
    expect(m?.fondo).toBe('#f7dc6f')
  })

  it('un estilo peligroso no pasa: solo color y fondo saneados', () => {
    const segs = parsearEnLinea(
      '<span style="color: red; position: fixed; background-image: url(x)">ojo</span>',
    )
    const m = segs.find((s) => s.texto === 'ojo')
    expect(m?.color).toBe('red')
    expect(m?.fondo).toBeUndefined()
  })

  it('un enlace con destino no seguro pierde el href, no el texto', () => {
    const segs = parsearEnLinea('[clic](javascript:alert(1))')
    expect(segs.map((s) => s.texto).join('')).toBe('clic')
    expect(segs.some((s) => s.href)).toBe(false)
  })
})
