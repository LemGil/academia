// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@capacitor/filesystem', () => ({
  Directory: { Data: 'DATA' },
  Encoding: { UTF8: 'utf8' },
  Filesystem: {
    readdir: vi.fn(),
    readFile: vi.fn(),
    writeFile: vi.fn(),
    deleteFile: vi.fn(),
  },
}))

import type { Academia } from './contenido'
import { PantallaAcademias } from './PantallaAcademias'

const academia: Academia = {
  id: 'academia-prueba-borrar',
  numero: 'Nº 14',
  titulo: 'Academia de prueba',
  codigos: [{ id: 'codigo-prueba', titulo: 'Código 1', subtitulo: '', cuerpo: 'Texto.' }],
  cierre: '',
}

describe('confirmación de borrado en el detalle de Academia', () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    await act(async () => {
      root.render(
        <PantallaAcademias
          academias={[academia]}
          importadas={new Set([academia.id])}
          alRefrescarCatalogo={async () => {}}
          verificarSello={async () => null}
        />,
      )
    })
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
  })

  it('muestra Cancelar/Eliminar inmediatamente al pulsar el botón, sin volver atrás', async () => {
    const tarjeta = Array.from(container.querySelectorAll('button')).find((boton) =>
      boton.textContent?.includes(academia.titulo),
    )
    expect(tarjeta).toBeDefined()
    await act(async () => tarjeta?.click())

    const botonBorrar = Array.from(container.querySelectorAll('button')).find((boton) =>
      boton.textContent?.includes('Eliminar academia'),
    )
    expect(botonBorrar).toBeDefined()
    await act(async () => botonBorrar?.click())

    expect(container.querySelector('[role="dialog"]')).not.toBeNull()
    expect(container.textContent).toContain('Cancelar')
    expect(container.textContent).toContain('Eliminar')
    expect(container.textContent).toContain('‹ Academias')
  })
})
