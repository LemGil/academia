import React from 'react'

export type NombreIcono =
  | 'academias' | 'biblia' | 'chat' | 'plan' | 'progreso' | 'inicio' | 'historial'
  | 'bloqueada' | 'concluida' | 'encuentro' | 'importar' | 'eliminar'
  | 'guardar' | 'copiar' | 'escanear' | 'ajustes' | 'tarjeta' | 'nivel' | 'insignia'
  | 'abierto' | 'vacio' | 'compartir' | 'nota' | 'persona' | 'aviso' | 'idea' | 'aplicar'

interface Props {
  nombre: NombreIcono
  /** Tamaño en px. Por defecto hereda el tamaño de la pestaña (24px en CSS). */
  tamano?: number
  /** Estrella rellena (versículo guardado) frente a solo contorno. */
  relleno?: boolean
  className?: string
}

/**
 * Set de iconos SVG propio (línea fina, currentColor).
 * Decorativos: aria-hidden, porque el botón/título ya lleva texto.
 */
export const Icono: React.FC<Props> = ({ nombre, tamano, relleno = false, className = '' }) => {
  const estilo: React.CSSProperties = tamano ? { width: tamano, height: tamano } : {}
  const comun = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
    className: `icono-svg ${className}`,
    style: estilo,
  }
  switch (nombre) {
    case 'academias':
      return (<svg {...comun}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19a2 2 0 0 1 2-2h13" /></svg>)
    case 'biblia':
      return (<svg {...comun}><path d="M12 6c-2-1.4-4.5-2-8-2v14c3.5 0 6 .6 8 2 2-1.4 4.5-2 8-2V4c-3.5 0-6 .6-8 2z" /><path d="M12 6v14" /></svg>)
    case 'chat':
      return (<svg {...comun}><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z" /></svg>)
    case 'plan':
      return (<svg {...comun}><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="m9 15.5 2 2 4-4.2" /></svg>)
    case 'progreso':
      return (<svg {...comun}><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></svg>)
    case 'inicio':
      return (<svg {...comun}><path d="m4 11 8-7 8 7" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-5h4v5" /></svg>)
    case 'historial':
      return (<svg {...comun}><path d="M3.5 12a8.5 8.5 0 1 1 2.5 6" /><path d="M3.5 12H7M3.5 12V8.5" /><path d="M12 8v4.5l3 2" /></svg>)
    case 'bloqueada':
      return (<svg {...comun}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /><circle cx="12" cy="15.5" r="1.4" /></svg>)
    case 'abierto':
      return (<svg {...comun}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 7.8-1.2" /><circle cx="12" cy="15.5" r="1.4" /></svg>)
    case 'concluida':
      return (<svg {...comun}><circle cx="12" cy="10" r="6" /><path d="M9.5 15 8 21l4-2.2L16 21l-1.5-6" /><path d="m9.8 10 1.6 1.6 3-3.2" /></svg>)
    case 'encuentro':
      return (<svg {...comun}><circle cx="10" cy="8" r="3.5" /><path d="M3.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5" /><path d="m15.5 11.5 2 2 3.5-3.8" /></svg>)
    case 'importar':
      return (<svg {...comun}><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></svg>)
    case 'eliminar':
      return (<svg {...comun}><path d="M4 6h16" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /><path d="M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" /><path d="M10 11v6M14 11v6" /></svg>)
    case 'guardar':
      return relleno
        ? (<svg {...comun} fill="currentColor" stroke="none"><path d="M12 3.6l2.5 5.2 5.7.7-4.2 3.9 1.1 5.6L12 16.3 6.9 19 8 13.4 3.8 9.5l5.7-.7z" /></svg>)
        : (<svg {...comun}><path d="M12 3.6l2.5 5.2 5.7.7-4.2 3.9 1.1 5.6L12 16.3 6.9 19 8 13.4 3.8 9.5l5.7-.7z" /></svg>)
    case 'copiar':
      return (<svg {...comun}><rect x="5" y="3" width="14" height="18" rx="2" /><rect x="9" y="1.8" width="6" height="4" rx="1" /><path d="M9 10h6M9 14h6" /></svg>)
    case 'escanear':
      return (<svg {...comun}><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" /><path d="M4 12h16" /></svg>)
    case 'ajustes':
      return (<svg {...comun}><path d="M4 8h10M18 8h2M4 16h4M12 16h8" /><circle cx="16" cy="8" r="2.2" /><circle cx="10" cy="16" r="2.2" /></svg>)
    case 'tarjeta':
      return (<svg {...comun}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="10" r="1.6" /><path d="m5 19 4.5-4.5 3 3L16 14l3 3" /></svg>)
    case 'nivel':
      return (<svg {...comun}><path d="M12 3l9 5-9 5-9-5z" /><path d="m3 13 9 5 9-5" /></svg>)
    case 'vacio':
      return (<svg {...comun}><path d="M3 13h5l2 3h4l2-3h5" /><path d="M5.5 6h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z" /></svg>)
    case 'compartir':
      return (<svg {...comun}><path d="M12 3v13" /><path d="m7 7 5-4 5 4" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>)
    case 'nota':
      return (<svg {...comun}><path d="M6 3h9l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" /><path d="M14 3v6h6" /><path d="M9 13h6M9 17h6" /></svg>)
    case 'persona':
      return (<svg {...comun}><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c1-3.6 4-5.4 7.5-5.4s6.5 1.8 7.5 5.4" /></svg>)
    case 'aviso':
      return (<svg {...comun}><path d="m3 11 18-6v14L3 13z" /><path d="M7 13v4a2 2 0 0 0 2 2h1v-5.5" /></svg>)
    case 'idea':
      return (<svg {...comun}><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-4 10.5c.8.6 1 1.3 1 2.5h6c0-1.2.2-1.9 1-2.5A6 6 0 0 0 12 3z" /></svg>)
    case 'aplicar':
      return (<svg {...comun}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></svg>)
    case 'insignia':
      return (<svg {...comun}><circle cx="12" cy="9" r="5" /><path d="m9.5 13-1.5 7 4-2.4L16 20l-1.5-7" /><path d="m9.8 9 1.6 1.6 3-3.2" /></svg>)
  }
}
