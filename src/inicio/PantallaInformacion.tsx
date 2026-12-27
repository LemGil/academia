import React from 'react'
import { VERSIONES_BIBLIA } from '../biblia/bibliaService'
import { Icono } from '../componentes/Icono'

const LICENCIAS: Record<string, string> = {
  rv1909: 'Dominio público · eBible.org (spaRV1909)',
  vbl: 'CC BY-SA 4.0 · eBible.org / Free Bible Ministry (spavbl)',
  rvg: 'CC BY-NC-ND 4.0 · © Dr. Humberto Gómez Caballero (sparvg)',
  blt: 'CC BY-SA 4.0 · © Asociación Bíblica Latinoamericana (spapddpt)',
  bes: 'Dominio público · AudioBiblia.org, trad. Irma Flores (spabes)',
  onbv: 'CC BY-SA 4.0 · © Biblica, Inc. (spaonbv)',
}

export const PantallaInformacion: React.FC<{ alVolver: () => void }> = ({ alVolver }) => (
  <div className="lista">
    <button className="btn-nav" onClick={alVolver}>‹ Volver</button>
    <h2 style={{ marginTop: 12 }}><Icono nombre="idea" tamano={20} /> Información</h2>

    <div className="tarjeta" style={{ cursor: 'default' }}>
      <h3 style={{ marginTop: 0 }}>Academia del Espíritu</h3>
      <p style={{ color: '#cfc4a8', fontSize: 14, margin: '4px 0 0' }}>
        Aplicación de estudio bíblico para usar sin internet. Tu progreso,
        tus notas y tus versículos guardados se quedan en este teléfono.
      </p>
    </div>

    <h3 style={{ color: 'var(--dorado)', margin: '18px 4px 10px' }}>Versiones de la Biblia incluidas</h3>
    {VERSIONES_BIBLIA.map((v) => (
      <div key={v.id} className="fila-info">
        <div>
          <div style={{ fontSize: 15 }}>{v.nombre}</div>
          <div style={{ color: '#8f8468', fontSize: 12 }}>{LICENCIAS[v.id] ?? v.licencia ?? ''}</div>
        </div>
        <span style={{ color: 'var(--dorado-claro)', fontWeight: 'bold', whiteSpace: 'nowrap' }}>{v.corta}</span>
      </div>
    ))}
    <p className="sincronizar-nota">
      BES y ONBV se agregaron en la v1.8.5: BES en dominio público y ONBV
      bajo CC BY-SA 4.0 con atribución a Biblica, Inc. El texto de ambas se
      adaptó al formato interno de la app (JSON por libro).
    </p>

    <h3 style={{ color: 'var(--dorado)', margin: '18px 4px 10px' }}>Ayuda rápida</h3>
    <div className="tarjeta" style={{ cursor: 'default' }}>
      <p style={{ color: '#cfc4a8', fontSize: 14, margin: 0, lineHeight: 1.55 }}>
        • Cambia de versión con las píldoras (RV1909, VBL, RVG, BLT, BES,
        ONBV) en la página Biblia.<br />
        • El versículo del día está en Inicio y cambia cada día, en la
        versión que tengas seleccionada.<br />
        • En Progreso ves tu avance por niveles y, al final, tu historial
        con fechas.<br />
        • Las academias llegan por paquetes (.json): impórtalos en la
        pestaña Academias, sin internet.
      </p>
    </div>

    <p className="nota-version">Información se abre desde Inicio, que aparece solo al iniciar la aplicación.</p>
  </div>
)
