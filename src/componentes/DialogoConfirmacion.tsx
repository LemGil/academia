import React, { useEffect, useRef } from 'react'

interface Props {
  titulo: string
  mensaje: string
  textoCancelar?: string
  textoConfirmar?: string
  peligroso?: boolean
  onCancelar: () => void
  onConfirmar: () => void
}

/**
 * Diálogo de confirmación propio (sustituye a window.confirm).
 * Reutiliza los estilos .dialogo* ya existentes. Cierra con Escape
 * y con el toque en el fondo; el foco inicial va al botón Cancelar
 * para que un toque accidental no ejecute la acción.
 */
export const DialogoConfirmacion: React.FC<Props> = ({
  titulo,
  mensaje,
  textoCancelar = 'Cancelar',
  textoConfirmar = 'Confirmar',
  peligroso = false,
  onCancelar,
  onConfirmar,
}) => {
  const btnCancelarRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    btnCancelarRef.current?.focus()
    const alTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancelar()
    }
    window.addEventListener('keydown', alTeclar)
    return () => window.removeEventListener('keydown', alTeclar)
  }, [onCancelar])

  return (
    <div
      className="dialogo-fondo"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialogo-confirm-titulo"
      onClick={onCancelar}
    >
      <div className="dialogo" onClick={(e) => e.stopPropagation()}>
        <h3 id="dialogo-confirm-titulo">{titulo}</h3>
        <p className="dialogo-etiqueta">{mensaje}</p>
        <div className="dialogo-botones">
          <button ref={btnCancelarRef} className="btn-nav" onClick={onCancelar}>
            {textoCancelar}
          </button>
          <button
            className="btn-primario"
            style={peligroso ? { background: '#b3372f', color: '#fff' } : undefined}
            onClick={onConfirmar}
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  )
}
