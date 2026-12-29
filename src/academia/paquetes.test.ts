import { beforeEach, describe, expect, it, vi } from 'vitest'

const { filesystem } = vi.hoisted(() => ({
  filesystem: {
    readdir: vi.fn(),
    readFile: vi.fn(),
    deleteFile: vi.fn(),
  },
}))

vi.mock('@capacitor/filesystem', () => ({
  Directory: { Data: 'DATA' },
  Encoding: { UTF8: 'utf8' },
  Filesystem: filesystem,
}))

import { borrarPaqueteImportado } from './paquetes'

const paquete = JSON.stringify({
  tipo: 'paquete-academia',
  formato: 1,
  academia: {
    id: 'lemgil-14',
    numero: 'Nº 14',
    titulo: 'Academia de prueba',
    codigos: [{ id: 'lemgil-14-c1', titulo: 'Código 1', cuerpo: 'Texto.' }],
    cierre: '',
  },
})

describe('borrarPaqueteImportado', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('encuentra y borra el archivo aunque tenga un nombre antiguo distinto al id', async () => {
    filesystem.readdir.mockResolvedValue({ files: [{ name: 'paquete-recibido.json' }] })
    filesystem.readFile.mockResolvedValue({ data: paquete })
    filesystem.deleteFile.mockResolvedValue(undefined)

    const resultado = await borrarPaqueteImportado('lemgil-14')

    expect(resultado.eliminados).toBe(1)
    expect(filesystem.deleteFile).toHaveBeenCalledWith({
      path: 'paquetes/paquete-recibido.json',
      directory: 'DATA',
    })
  })

  it('propaga el error real de Filesystem en vez de informar éxito', async () => {
    filesystem.readdir.mockResolvedValue({ files: [{ name: 'lemgil-14.json' }] })
    filesystem.deleteFile.mockRejectedValue(new Error('permission denied'))

    await expect(borrarPaqueteImportado('lemgil-14')).rejects.toThrow(
      'No se pudo borrar «lemgil-14.json»: permission denied',
    )
  })

  it('no oculta errores al buscar una copia antigua con otro nombre', async () => {
    filesystem.readdir.mockResolvedValue({ files: [{ name: 'importado.json' }] })
    filesystem.readFile.mockRejectedValue(new Error('storage unavailable'))

    await expect(borrarPaqueteImportado('lemgil-14')).rejects.toThrow(
      'No se pudo revisar «importado.json»: storage unavailable',
    )
  })

  it('rechaza identificadores no válidos antes de acceder al almacenamiento', async () => {
    await expect(borrarPaqueteImportado('../lemgil-14')).rejects.toThrow(
      'El identificador de la Academia no es válido.',
    )
    expect(filesystem.readdir).not.toHaveBeenCalled()
  })
})
