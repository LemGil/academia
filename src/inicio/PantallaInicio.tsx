import React, { useEffect, useState } from 'react'
import { VERSIONES_BIBLIA, type VersionBiblia } from '../biblia/bibliaService'
import { obtenerVersiculoDelDia, type VersiculoDelDiaCompleto } from './versiculoDelDia'
import { planActivo, planPorId, diaDeHoy, diaCompletado, resumenLecturas } from '../planes/planes'
import { cargarLeidos } from '../biblia/progresoBiblia'
import { cargarRevelados } from '../biblia/versiculosRevelados'
import { cargarDatosProgreso } from '../academia/progreso'
import { Icono } from '../componentes/Icono'

interface Props {
  /** Ir a la pestaña Biblia en un capítulo dado. */
  alIrACapitulo: (codigo: string, cap: number) => void
  /** Ir a una pestaña interna: 'biblia' | 'plan' | 'progreso' | 'revelados'. */
  alIrASeccion: (seccion: 'biblia' | 'plan' | 'progreso' | 'revelados') => void
  /** Volver a la lista de Academias (la pestaña se mantiene intacta). */
  alVolverAcademias: () => void
  /** Abrir la sección de Información (vive dentro de Academias). */
  alAbrirInformacion: () => void
}

function versionGuardada(): VersionBiblia {
  const v = localStorage.getItem('academia_biblia_version') as VersionBiblia | null
  return v && VERSIONES_BIBLIA.some((x) => x.id === v) ? v : 'rv1909'
}

export const PantallaInicio: React.FC<Props> = ({
  alIrACapitulo,
  alIrASeccion,
  alVolverAcademias,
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
      <button className="btn-nav" onClick={alVolverAcademias}>‹ Academias</button>
      <h2 style={{ marginTop: 12 }}>Inicio</h2>
      <p style={{ color: '#cfc4a8', fontSize: 14, marginTop: -8 }}>
        Que la paz del Señor sea contigo. Aquí tienes tu día en un vistazo.
      </p>

      <div className="tarjeta versiculo-dia" style={{ cursor: 'default' }}>
        <span className="num">Versículo del día</span>
        {versiculo && versiculo.texto ? (
          <>
            <p className="cita-dia">«{versiculo.texto}»</p>
            <p style={{ color: '#cfc4a8', fontSize: 13, margin: '4px 0 0' }}>
              {versiculo.referencia} · {nombreVersion}
            </p>
            <button
              className="btn-secundario"
              style={{ marginTop: 10 }}
              onClick={() => alIrACapitulo(versiculo.codigo, versiculo.capitulo)}
            >
              Leer el capítulo ›
            </button>
          </>
        ) : (
          <p style={{ color: '#cfc4a8', fontSize: 14 }}>Cargando el versículo de hoy…</p>
        )}
      </div>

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

      <h3 style={{ color: 'var(--dorado)', margin: '18px 4px 10px' }}>Accesos rápidos</h3>
      <div className="rejilla-accesos">
        <button className="tarjeta acceso-inicio" onClick={() => alIrASeccion('biblia')}>
          <Icono nombre="biblia" tamano={22} />
          <span>Biblia</span>
        </button>
        <button className="tarjeta acceso-inicio" onClick={() => alIrASeccion('revelados')}>
          <Icono nombre="guardar" tamano={22} />
          <span>Versículos revelados</span>
        </button>
        <button className="tarjeta acceso-inicio" onClick={() => alIrASeccion('plan')}>
          <Icono nombre="plan" tamano={22} />
          <span>Plan de hoy</span>
        </button>
        <button className="tarjeta acceso-inicio" onClick={() => alIrASeccion('progreso')}>
          <Icono nombre="progreso" tamano={22} />
          <span>Progreso e historial</span>
        </button>
      </div>

      <button className="btn-secundario" style={{ marginTop: 14 }} onClick={alAbrirInformacion}>
        <Icono nombre="idea" tamano={16} /> Información de la app ›
      </button>
      <p className="nota-version">Inicio es una sección interna: la pestaña Academias se mantiene tal cual.</p>
    </div>
  )
}
