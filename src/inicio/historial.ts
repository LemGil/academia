// Historial — hechos con fecha real guardada en el teléfono.
// Solo se listan eventos cuya fecha ya existe en los datos actuales:
//  - Academias concluidas (sello del encuentro, con su fecha).
//  - Versículos Revelados guardados (con su fecha de guardado).
// El progreso anterior sin fecha (capítulos leídos, códigos) se sigue
// mostrando como estado actual en la pestaña Progreso; aquí no se
// inventan días. Los eventos nuevos con fecha se irán sumando solos.
import { cargarRevelados, referenciaRevelado, versionCorta } from '../biblia/versiculosRevelados'
import { conclusiones } from '../academia/progreso'
import type { Academia } from '../academia/contenido'

export type TipoEventoHistorial = 'conclusion' | 'revelado'

export interface EventoHistorial {
  /** Fecha ISO (yyyy-mm-dd o ISO completo) del hecho. */
  fecha: string
  tipo: TipoEventoHistorial
  titulo: string
  detalle: string
}

export function construirHistorial(academias: Academia[]): EventoHistorial[] {
  const eventos: EventoHistorial[] = []

  for (const [id, c] of conclusiones()) {
    const a = academias.find((x) => x.id === id)
    eventos.push({
      fecha: c.fecha,
      tipo: 'conclusion',
      titulo: a ? `${a.numero} · ${a.titulo} concluida` : 'Academia concluida',
      detalle: c.encuentro ? `Sellada en el encuentro presencial · ${c.encuentro}` : 'Sellada en el encuentro presencial',
    })
  }

  for (const r of cargarRevelados()) {
    eventos.push({
      fecha: r.guardadoEl,
      tipo: 'revelado',
      titulo: `${referenciaRevelado(r)} guardado`,
      detalle: `Versículo Revelado · ${versionCorta(r.version)}${r.nota ? ` · «${r.nota}»` : ''}`,
    })
  }

  return eventos.sort((a, b) => b.fecha.localeCompare(a.fecha))
}

/** «Hoy · 15:32», «Ayer» o «26 dic 2026» a partir de una fecha ISO. */
export function etiquetaFecha(fechaIso: string, ahora: Date = new Date()): string {
  const f = new Date(fechaIso)
  if (isNaN(f.getTime())) return fechaIso
  const dia = (d: Date) => d.toISOString().slice(0, 10)
  const hoy = dia(ahora)
  const ayer = dia(new Date(ahora.getTime() - 86400000))
  const hora = `${String(f.getHours()).padStart(2, '0')}:${String(f.getMinutes()).padStart(2, '0')}`
  if (dia(f) === hoy) return f.getTime() === f.getTime() && fechaIso.includes('T') ? `Hoy · ${hora}` : 'Hoy'
  if (dia(f) === ayer) return 'Ayer'
  return f.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })
}
