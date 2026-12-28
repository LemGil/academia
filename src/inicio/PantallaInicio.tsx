import React, { useEffect, useState } from 'react'
import { VERSIONES_BIBLIA, type VersionBiblia } from '../biblia/bibliaService'
import { obtenerVersiculoDelDia, type VersiculoDelDiaCompleto } from './versiculoDelDia'
import { planActivo, planPorId, diaDeHoy, diaCompletado, resumenLecturas } from '../planes/planes'
import { cargarLeidos } from '../biblia/progresoBiblia'
import { cargarRevelados } from '../biblia/versiculosRevelados'
import { cargarDatosProgreso } from '../academia/progreso'
import { Icono } from '../componentes/Icono'
import { TarjetaLector } from '../biblia/TarjetaLector'

interface Props {
  /** Ir a la pestaña Biblia en un capítulo dado. */
  alIrACapitulo: (codigo: string, cap: number) => void
  /** Ir a una pestaña interna: 'biblia' | 'plan' | 'progreso' | 'revelados'. */
  alIrASeccion: (seccion: 'biblia' | 'plan' | 'progreso' | 'revelados') => void
  /** Abrir Información desde Inicio. */
  alAbrirInformacion: () => void
}

function versionGuardada(): VersionBiblia {
  const v = localStorage.getItem('academia_biblia_version') as VersionBiblia | null
  return v && VERSIONES_BIBLIA.some((x) => x.id === v) ? v : 'rv1909'
}

export const PantallaInicio: React.FC<Props> = ({
  alIrACapitulo,
  alIrASeccion,
  alAbrirInformacion,
}) => {
  const [version] = useState<VersionBiblia>(versionGuardada)
  const [versiculo, setVersiculo] = useState<VersiculoDelDiaCompleto | null>(null)
  const [leidosBiblia] = useState<Set<string>>(() => cargarLeidos())
  const [nRevelados] = useState(() => cargarRevelados().length)
  const [datos] = useState(() => cargarDatosProgreso())

  useEffect(() => {
    let vivo = true
    obtenerVersiculoDelDia(version)
      .then((v) => { if (vivo) setVersiculo(v) })
      .catch(() => { if (vivo) setVersiculo(null) })
    return () => { vivo = false }
  }, [version])

  const nombreVersion = VERSIONES_BIBLIA.find((v) => v.id === version)?.nombre ?? version

  // Lectura de hoy del plan activo (si hay uno elegido).
  const idPlan = planActivo()
  const plan = idPlan ? planPorId(idPlan) : null
  const hoy = plan ? diaDeHoy(plan) : 0
  const diaHoy = plan ? plan.dias[hoy - 1] : null
  const completados = plan ? plan.dias.filter((d) => diaCompletado(d, leidosBiblia)).length : 0
  const pctPlan = plan ? Math.round((completados / plan.dias.length) * 100) : 0

  return (
    <div className="lista">
      <h2>Inicio</h2>
      <p style={{ color: '#cfc4a8', fontSize: 14, marginTop: -8 }}>
        Que la paz del Señor sea contigo. Aquí tienes tu día en un vistazo.
      </p>

      {versiculo && versiculo.texto ? (
        <button
          type="button"
          className="tarjeta versiculo-dia"
          style={{ cursor: 'pointer', textAlign: 'left', width: '100%' }}
          onClick={() => alIrACapitulo(versiculo.codigo, versiculo.capitulo)}
          aria-label={`Leer el capítulo de ${versiculo.referencia}`}
        >
          <span className="num">Versículo del día · Toca para leer el capítulo ›</span>
          <p className="cita-dia">«{versiculo.texto}»</p>
          <p style={{ color: '#cfc4a8', fontSize: 13, margin: '4px 0 0' }}>
            {versiculo.referencia} · {nombreVersion}
          </p>
        </button>
      ) : (
        <div className="tarjeta versiculo-dia" style={{ cursor: 'default' }}>
          <span className="num">Versículo del día</span>
          <p style={{ color: '#cfc4a8', fontSize: 14 }}>Cargando el versículo de hoy…</p>
        </div>
      )}

      {plan && diaHoy && (
        <div className="tarjeta" style={{ cursor: 'default' }}>
          <span className="num">Lectura de hoy · {plan.nombre}</span>
          <h3 style={{ margin: '4px 0' }}>{resumenLecturas(diaHoy)}</h3>
          <p style={{ color: '#cfc4a8', fontSize: 13, margin: '2px 0 0' }}>
            Día {hoy} de {plan.dias.length} · {pctPlan}% del plan completado
          </p>
          <div className="barra-progreso" style={{ marginTop: 8 }}>
            <i style={{ width: `${pctPlan}%` }} />
          </div>
          <button className="btn-primario" style={{ marginTop: 10 }} onClick={() => alIrASeccion('plan')}>
            Ir al plan de hoy ›
          </button>
        </div>
      )}

      {/* Categoría del lector, racha e insignias (v1.8.8). Las rutas
          solo se muestran al elegir plan: en el resto saturan. */}
      <TarjetaLector leidos={leidosBiblia} conInsignias />

      <div className="progreso-resumen">
        <div className="progreso-caja">
          <div className="grande">{leidosBiblia.size}</div>
          <div className="et">capítulos bíblicos leídos</div>
        </div>
        <div className="progreso-caja">
          <div className="grande">{datos.concluidas.size}</div>
          <div className="et">academias concluidas</div>
        </div>
        <div className="progreso-caja">
          <div className="grande">{nRevelados}</div>
          <div className="et">versículos revelados</div>
        </div>
      </div>

      <button className="btn-secundario" style={{ marginTop: 14 }} onClick={alAbrirInformacion}>
        <Icono nombre="idea" tamano={16} /> Información · Acerca de la aplicación ›
      </button>
    </div>
  )
}
