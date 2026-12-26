import React, { useEffect, useMemo, useState } from 'react'
import {
  VersionBiblia, VERSIONES_BIBLIA, librosDe, nombreLibro,
  totalCapitulos, obtenerCapitulo, etiquetaReferencia, parsearReferencia,
} from '../biblia/bibliaService'
import {
  cargarLeidos, alternarLeido, claveCapitulo, conteoPorLibro,
} from '../biblia/progresoBiblia'
import {
  VersiculoRevelado, cargarRevelados, guardarRevelado, quitarRevelado,
  editarNota, idRevelado, referenciaRevelado, textoParaCompartir,
  rangoDeSeleccion, versionCorta,
} from '../biblia/versiculosRevelados'
import { compartirTexto, copiarTexto, compartirImagen } from '../compartir'
import { dibujarTarjeta, TEMAS_TARJETA, TemaTarjeta, temaTarjeta } from '../biblia/tarjetaRevelado'
import { Lector } from './Lector'
import { irAlInicio } from './scroll'
import type { DestinoBiblia } from '../App'
import { Icono } from '../componentes/Icono'

type VistaBiblia =
  | { tipo: 'libros' }
  | { tipo: 'caps'; codigo: string }
  | { tipo: 'lectura'; codigo: string; cap: number }
  | { tipo: 'revelados' }

/** Las píldoras de versión, iguales en las tres vistas (v1.7.1): se
 *  puede cambiar de versión sin salir de donde se está leyendo. */
const SelectorVersion: React.FC<{
  actual: VersionBiblia
  alCambiar: (v: VersionBiblia) => void
}> = ({ actual, alCambiar }) => (
  <div className="selector-version">
    {VERSIONES_BIBLIA.map((v) => (
      <button key={v.id} className={actual === v.id ? 'activo' : ''} onClick={() => alCambiar(v.id)}>
        {v.corta}
      </button>
    ))}
  </div>
)

export const Biblia: React.FC<{ destino?: DestinoBiblia | null }> = ({ destino }) => {
  const [version, setVersion] = useState<VersionBiblia>(() =>
    (localStorage.getItem('academia_biblia_version') as VersionBiblia) || 'rv1909')
  const [vista, setVista] = useState<VistaBiblia>({ tipo: 'libros' })
  const [leidos, setLeidos] = useState<Set<string>>(() => cargarLeidos())
  const [versiculos, setVersiculos] = useState<string[] | null>(null)
  const [busqueda, setBusqueda] = useState('')
  // Pestaña de testamento (v1.7.2): se recuerda la última usada.
  const [testamento, setTestamento] = useState<'AT' | 'NT'>(() =>
    localStorage.getItem('academia_biblia_testamento') === 'NT' ? 'NT' : 'AT')
  // Versículos Revelados (v1.8.0): guardados, selección en la lectura,
  // diálogo de nota y aviso breve.
  const [revelados, setRevelados] = useState<VersiculoRevelado[]>(() => cargarRevelados())
  const [seleccion, setSeleccion] = useState<Set<number>>(new Set())
  const [dialogoNota, setDialogoNota] = useState<
    | { modo: 'guardar' }
    | { modo: 'editar'; id: string; referencia: string; texto: string }
    | null>(null)
  const [notaTexto, setNotaTexto] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)
  const [textosRevelados, setTextosRevelados] = useState<Record<string, string>>({})
  // Tarjeta con imagen (v1.8.2): vista previa con selector de color;
  // se recuerda el último color usado (verde de entrada, su preferido).
  const [dialogoTarjeta, setDialogoTarjeta] = useState<
    { r: VersiculoRevelado; versos: string[] } | null>(null)
  const [colorTarjeta, setColorTarjeta] = useState<TemaTarjeta>(() =>
    temaTarjeta(localStorage.getItem('academia_tarjeta_color')).id)
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null)
  const [blobTarjeta, setBlobTarjeta] = useState<Blob | null>(null)

  const cambiarTestamento = (t: 'AT' | 'NT') => {
    setTestamento(t)
    localStorage.setItem('academia_biblia_testamento', t)
  }

  const libros = useMemo(() => librosDe(version), [version])

  useEffect(() => {
    if (vista.tipo === 'lectura') {
      setVersiculos(null)
      obtenerCapitulo(version, vista.codigo, vista.cap)
        .then(setVersiculos)
        .catch(() => setVersiculos([]))
    }
  }, [vista, version])

  // Salto directo desde el plan de lectura
  useEffect(() => {
    if (destino) {
      setSeleccion(new Set())
      setVista({ tipo: 'lectura', codigo: destino.codigo, cap: destino.cap })
    }
  }, [destino])

  // Todo cambio de vista (libros → capítulos → lectura, y de un capítulo
  // a otro) empieza desde arriba.
  useEffect(() => {
    irAlInicio()
  }, [vista])

  // El aviso breve se va solo.
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 2600)
    return () => clearTimeout(t)
  }, [aviso])

  // Textos de los guardados, leídos de la Biblia incluida (v1.8.0).
  useEffect(() => {
    if (vista.tipo !== 'revelados') return
    let vivo = true
    Promise.all(revelados.map(async (r) => {
      try {
        const vs = await obtenerCapitulo(r.version, r.codigo, r.capitulo)
        return [r.id, vs.slice(r.desde - 1, r.hasta).map((v) => v.trim()).join(' ')] as const
      } catch {
        return [r.id, ''] as const
      }
    })).then((pares) => {
      if (vivo) setTextosRevelados(Object.fromEntries(pares))
    })
    return () => { vivo = false }
  }, [vista, revelados])

  // Cambiar de versión NO saca de donde estás (v1.7.1): si estás leyendo
  // un capítulo, el efecto de arriba lo recarga en la versión nueva; si
  // estás en capítulos o en libros, la pantalla se queda donde está.
  const cambiarVersion = (v: VersionBiblia) => {
    setVersion(v)
    localStorage.setItem('academia_biblia_version', v)
  }

  const irReferencia = () => {
    const r = parsearReferencia(busqueda)
    if (r) {
      setSeleccion(new Set())
      setVista({ tipo: 'lectura', codigo: r.codigo, cap: r.capitulo })
      setBusqueda('')
    }
  }

  // ---- Versículos Revelados (v1.8.0) ----
  const alternarSeleccion = (n: number) => {
    setSeleccion((prev) => {
      const s = new Set(prev)
      if (s.has(n)) s.delete(n)
      else s.add(n)
      return s
    })
  }

  /** El pasaje seleccionado como guardado (aún sin guardar), para
   *  compartir, copiar y rotular la barra de acciones. */
  const pasajeSeleccionado = (): VersiculoRevelado | null => {
    if (vista.tipo !== 'lectura') return null
    const rango = rangoDeSeleccion(seleccion)
    if (!rango) return null
    return {
      id: idRevelado(version, vista.codigo, vista.cap, rango.desde, rango.hasta),
      version, codigo: vista.codigo, capitulo: vista.cap,
      desde: rango.desde, hasta: rango.hasta, nota: '', guardadoEl: '',
    }
  }

  const abrirGuardar = () => {
    const p = pasajeSeleccionado()
    if (!p) return
    // Si el pasaje ya estaba guardado (en cualquier versión), la
    // nota viene puesta para editarla.
    setNotaTexto(revelados.find((r) =>
      r.codigo === p.codigo && r.capitulo === p.capitulo &&
      r.desde === p.desde && r.hasta === p.hasta)?.nota ?? '')
    setDialogoNota({ modo: 'guardar' })
  }

  const confirmarNota = () => {
    if (!dialogoNota) return
    if (dialogoNota.modo === 'guardar') {
      const p = pasajeSeleccionado()
      if (p) {
        setRevelados(guardarRevelado(p.version, p.codigo, p.capitulo, p.desde, p.hasta, notaTexto.trim()))
        setSeleccion(new Set())
        setAviso('Guardado en Versículos Revelados')
      }
    } else {
      setRevelados(editarNota(dialogoNota.id, notaTexto.trim()))
      setAviso('Nota guardada')
    }
    setDialogoNota(null)
  }

  const compartirPasaje = async (r: VersiculoRevelado, versos: string[]) => {
    const ok = await compartirTexto(textoParaCompartir(r, versos), referenciaRevelado(r))
    if (!ok && await copiarTexto(textoParaCompartir(r, versos))) {
      setAviso('Copiado: pégalo donde quieras')
    }
  }

  const copiarPasaje = async (r: VersiculoRevelado, versos: string[]) => {
    if (await copiarTexto(textoParaCompartir(r, versos))) {
      setAviso('Copiado')
    }
  }

  /** Tarjeta con imagen (v1.8.1): versículo y nota juntos. Si el
   *  pasaje marcado ya estaba guardado, su nota va en la tarjeta.
   *  Antes de compartir se ve la vista previa y se puede variar el
   *  color (v1.8.2). */
  const abrirTarjeta = (r: VersiculoRevelado, versos: string[]) => {
    const conNota = { ...r, nota: r.nota || revelados.find((x) =>
      x.codigo === r.codigo && x.capitulo === r.capitulo &&
      x.desde === r.desde && x.hasta === r.hasta)?.nota || '' }
    setVistaPrevia(null)
    setBlobTarjeta(null)
    setDialogoTarjeta({ r: conNota, versos })
  }

  // La vista previa se redibuja al abrir y al cambiar de color.
  useEffect(() => {
    if (!dialogoTarjeta) return
    let vivo = true
    dibujarTarjeta(dialogoTarjeta.r, dialogoTarjeta.versos, colorTarjeta)
      .then((blob) => {
        if (!vivo) return
        setBlobTarjeta(blob)
        setVistaPrevia(URL.createObjectURL(blob))
      })
      .catch(() => { if (vivo) setAviso('No se pudo crear la tarjeta') })
    return () => { vivo = false }
  }, [dialogoTarjeta, colorTarjeta])

  const cambiarColorTarjeta = (id: TemaTarjeta) => {
    setColorTarjeta(id)
    localStorage.setItem('academia_tarjeta_color', id)
  }

  const compartirTarjeta = async () => {
    if (!dialogoTarjeta || !blobTarjeta) return
    const { r } = dialogoTarjeta
    const nombre = `versiculo-revelado-${r.codigo}-${r.capitulo}-${r.desde}-${r.hasta}.png`
    setDialogoTarjeta(null)
    if (!await compartirImagen(blobTarjeta, nombre, referenciaRevelado(r))) {
      setAviso('No se pudo compartir la tarjeta')
    }
  }

  /** Desde la lista: ir al capítulo con el pasaje ya marcado. */
  const irARevelado = (r: VersiculoRevelado) => {
    cambiarVersion(r.version)
    setSeleccion(new Set(
      Array.from({ length: r.hasta - r.desde + 1 }, (_, i) => r.desde + i)))
    setVista({ tipo: 'lectura', codigo: r.codigo, cap: r.capitulo })
  }

  // El versículo a la vista mientras se escribe la nota (v1.8.4,
  // pedido de LemGil: sin verlo, se le olvida lo que marcó).
  const textoDialogoNota = !dialogoNota
    ? ''
    : dialogoNota.modo === 'editar'
      ? dialogoNota.texto
      : (() => {
          const p = pasajeSeleccionado()
          return p && versiculos
            ? versiculos.slice(p.desde - 1, p.hasta).map((v) => v.trim()).join(' ')
            : ''
        })()

  const dialogo = dialogoNota && (
    <div className="dialogo-fondo" onClick={() => setDialogoNota(null)}>
      <div className="dialogo" onClick={(e) => e.stopPropagation()}>
        <h3>
          <Icono nombre="guardar" relleno tamano={18} /> {dialogoNota.modo === 'guardar'
            ? referenciaRevelado(pasajeSeleccionado()!)
            : dialogoNota.referencia}
        </h3>
        {textoDialogoNota && (
          <blockquote className="versiculo-dialogo">«{textoDialogoNota}»</blockquote>
        )}
        <label className="dialogo-etiqueta" htmlFor="nota-revelado">
          ¿Por qué te fue revelado? (tu nota personal)
        </label>
        <textarea
          id="nota-revelado"
          value={notaTexto}
          onChange={(e) => setNotaTexto(e.target.value)}
          placeholder="Lo que Dios te mostró en este pasaje…"
          rows={4}
          autoFocus
        />
        <div className="dialogo-botones">
          <button className="btn-nav" onClick={() => setDialogoNota(null)}>Cancelar</button>
          <button className="btn-primario" onClick={confirmarNota}><Icono nombre="guardar" relleno tamano={16} /> Guardar</button>
        </div>
      </div>
    </div>
  )

  const avisoFlotante = aviso && <div className="aviso-flotante">{aviso}</div>

  const dialogoTarjetaJsx = dialogoTarjeta && (
    <div className="dialogo-fondo" onClick={() => setDialogoTarjeta(null)}>
      <div className="dialogo tarjeta-dialogo" onClick={(e) => e.stopPropagation()}>
        <h3><Icono nombre="tarjeta" tamano={18} /> {referenciaRevelado(dialogoTarjeta.r)}</h3>
        {vistaPrevia
          ? <img className="tarjeta-previa" src={vistaPrevia} alt="Vista previa de la tarjeta" />
          : <p className="nota-version">Creando la tarjeta…</p>}
        <div className="selector-color" role="radiogroup" aria-label="Color de la tarjeta">
          {TEMAS_TARJETA.map((t) => (
            <button
              key={t.id}
              role="radio"
              aria-checked={colorTarjeta === t.id}
              className={colorTarjeta === t.id ? 'activo' : ''}
              onClick={() => cambiarColorTarjeta(t.id)}
            >
              <span className="muestra" style={{ background: t.muestra }} />
              {t.nombre}
            </button>
          ))}
        </div>
        <div className="dialogo-botones">
          <button className="btn-nav" onClick={() => setDialogoTarjeta(null)}>Cancelar</button>
          <button className="btn-primario" disabled={!blobTarjeta} onClick={compartirTarjeta}>
            <Icono nombre="compartir" tamano={16} /> Compartir
          </button>
        </div>
      </div>
    </div>
  )

  // ---- Lectura de capítulo ----
  if (vista.tipo === 'lectura') {
    const total = totalCapitulos(version, vista.codigo)
    const clave = claveCapitulo(vista.codigo, vista.cap)
    const esLeido = leidos.has(clave)
    const ant = vista.cap > 1 ? vista.cap - 1 : null
    const sig = vista.cap < total ? vista.cap + 1 : null
    const pasaje = pasajeSeleccionado()
    // Versículos ya guardados en este capítulo: llevan su estrella en
    // todas las versiones (v1.8.4): el pasaje marcado es uno solo,
    // se haya guardado en la versión que se haya guardado.
    const guardadosAqui = new Set<number>()
    for (const r of revelados) {
      if (r.codigo === vista.codigo && r.capitulo === vista.cap) {
        for (let n = r.desde; n <= r.hasta; n++) guardadosAqui.add(n)
      }
    }
    const irACapitulo = (cap: number) => {
      setSeleccion(new Set())
      setVista({ tipo: 'lectura', codigo: vista.codigo, cap })
    }
    return (
      <>
        <Lector
          titulo={etiquetaReferencia(version, vista.codigo, vista.cap)}
          subtitulo={VERSIONES_BIBLIA.find((v) => v.id === version)?.nombre}
          onAtras={() => { setSeleccion(new Set()); setVista({ tipo: 'caps', codigo: vista.codigo }) }}
          leido={esLeido}
          onAlternarLeido={() => setLeidos(new Set(alternarLeido(clave)))}
          onAnterior={ant ? () => irACapitulo(ant) : undefined}
          onSiguiente={sig ? () => irACapitulo(sig) : undefined}
          etiquetaAnterior={`Cap. ${ant}`}
          etiquetaSiguiente={`Cap. ${sig}`}
          extraControles={<SelectorVersion actual={version} alCambiar={cambiarVersion} />}
        >
          {versiculos === null && <p>Cargando…</p>}
          {versiculos !== null && versiculos.map((v, i) => {
            const n = i + 1
            const clases = [
              'versiculo',
              seleccion.has(n) ? 'seleccionado' : '',
              guardadosAqui.has(n) ? 'guardado' : '',
            ].join(' ').trim()
            return (
              <p key={i} className={clases} onClick={() => alternarSeleccion(n)}>
                <span className="n">{n}</span>{v}
                {guardadosAqui.has(n) && <span className="estrella"> <Icono nombre="guardar" relleno /></span>}
              </p>
            )
          })}
          {versiculos !== null && seleccion.size === 0 && (
            <p className="pista-seleccion">Toca un versículo para marcarlo <Icono nombre="guardar" relleno tamano={13} /></p>
          )}
        </Lector>
        {pasaje && versiculos !== null && (
          <div className="barra-seleccion">
            <span className="barra-ref">{referenciaRevelado(pasaje)}</span>
            <button onClick={abrirGuardar}><Icono nombre="guardar" tamano={16} /> Guardar</button>
            <button onClick={() => abrirTarjeta(pasaje, versiculos)}><Icono nombre="tarjeta" tamano={16} /> Tarjeta</button>
            <button onClick={() => compartirPasaje(pasaje, versiculos)} aria-label="Compartir pasaje"><Icono nombre="compartir" tamano={16} /></button>
            <button onClick={() => copiarPasaje(pasaje, versiculos)} aria-label="Copiar pasaje"><Icono nombre="copiar" tamano={16} /></button>
            <button aria-label="Cerrar selección" onClick={() => setSeleccion(new Set())}>✕</button>
          </div>
        )}
        {dialogo}
        {dialogoTarjetaJsx}
        {avisoFlotante}
      </>
    )
  }

  // ---- Versículos Revelados (v1.8.0) ----
  if (vista.tipo === 'revelados') {
    return (
      <div className="lista">
        <button className="btn-nav" onClick={() => setVista({ tipo: 'libros' })}>‹ Biblia</button>
        <h2 style={{ marginTop: 12 }}><Icono nombre="guardar" relleno tamano={20} /> Versículos Revelados</h2>
        {revelados.length === 0 && (
          <p className="nota-version">
            Todavía no tienes ninguno. Lee un capítulo, toca el versículo
            que Dios te revele y guárdalo aquí con tu nota.
          </p>
        )}
        {revelados.map((r) => (
          <div key={r.id} className="tarjeta revelado">
            <button className="revelado-ir" onClick={() => irARevelado(r)}>
              <span className="revelado-ref">
                {referenciaRevelado(r)} <span className="revelado-version">({versionCorta(r.version)})</span>
              </span>
              <span className="revelado-texto">«{textosRevelados[r.id] ?? '…'}»</span>
              {r.nota
                ? <span className="revelado-nota"><Icono nombre="nota" tamano={14} /> {r.nota}</span>
                : <span className="revelado-nota vacia">Sin nota todavía</span>}
            </button>
            <div className="revelado-acciones">
              <button onClick={async () => {
                const vs = await obtenerCapitulo(r.version, r.codigo, r.capitulo).catch(() => [])
                abrirTarjeta(r, vs)
              }}><Icono nombre="tarjeta" tamano={16} /> Tarjeta</button>
              <button onClick={async () => {
                const vs = await obtenerCapitulo(r.version, r.codigo, r.capitulo).catch(() => [])
                compartirPasaje(r, vs)
              }}><Icono nombre="compartir" tamano={16} /> Texto</button>
              <button onClick={() => {
                setNotaTexto(r.nota)
                setDialogoNota({ modo: 'editar', id: r.id, referencia: referenciaRevelado(r), texto: textosRevelados[r.id] ?? '' })
              }}><Icono nombre="nota" tamano={16} /> Nota</button>
              <button onClick={() => {
                setRevelados(quitarRevelado(r.id))
                setAviso('Quitado de Versículos Revelados')
              }}><Icono nombre="eliminar" tamano={16} /> Quitar</button>
            </div>
          </div>
        ))}
        {dialogo}
        {dialogoTarjetaJsx}
        {avisoFlotante}
      </div>
    )
  }

  // ---- Capítulos de un libro ----
  if (vista.tipo === 'caps') {
    const total = totalCapitulos(version, vista.codigo)
    return (
      <div className="lista">
        <button className="btn-nav" onClick={() => setVista({ tipo: 'libros' })}>‹ Libros</button>
        <h2 style={{ marginTop: 12 }}>{nombreLibro(version, vista.codigo)}</h2>
        <SelectorVersion actual={version} alCambiar={cambiarVersion} />
        <div className="rejilla-caps">
          {Array.from({ length: total }, (_, i) => i + 1).map((c) => {
            const leido = leidos.has(claveCapitulo(vista.codigo, c))
            return (
              <button
                key={c}
                className={leido ? 'leido' : ''}
                onClick={() => { setSeleccion(new Set()); setVista({ tipo: 'lectura', codigo: vista.codigo, cap: c }) }}
              >
                {c}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  // ---- Libros (v1.7.2: pestañas AT | NT, una al lado de la otra) ----
  const at = libros.filter((l) => l.testamento === 'AT')
  const nt = libros.filter((l) => l.testamento === 'NT')
  const visibles = testamento === 'AT' ? at : nt
  return (
    <div>
      <div className="lista" style={{ paddingTop: 16 }}>
        <h2><Icono nombre="biblia" tamano={20} /> Biblia</h2>
        <SelectorVersion actual={version} alCambiar={cambiarVersion} />
        <div className="buscador">
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && irReferencia()}
            placeholder="Ir a: Juan 3:16"
            enterKeyHint="go"
          />
        </div>
        <button className="btn-revelados" onClick={() => setVista({ tipo: 'revelados' })}>
          <><Icono nombre="guardar" relleno tamano={17} /> Versículos Revelados{revelados.length > 0 ? ` (${revelados.length})` : ''}</>
        </button>
        <div className="pestanas-testamento" role="tablist">
          <button
            role="tab"
            aria-selected={testamento === 'AT'}
            className={testamento === 'AT' ? 'activo' : ''}
            onClick={() => cambiarTestamento('AT')}
          >
            <span className="largo">Antiguo Testamento</span>
            <span className="corto">AT</span>
          </button>
          <button
            role="tab"
            aria-selected={testamento === 'NT'}
            className={testamento === 'NT' ? 'activo' : ''}
            onClick={() => cambiarTestamento('NT')}
          >
            <span className="largo">Nuevo Testamento</span>
            <span className="corto">NT</span>
          </button>
        </div>
        <div className="rejilla-libros" style={{ padding: 0 }}>
          {visibles.map((l) => {
            const n = conteoPorLibro(leidos, l.codigo)
            const pct = Math.round((n / l.capitulos) * 100)
            // v1.7.2: el color dice el estado — dorado leyéndose, verde terminado.
            const claseLibro = n === 0 ? '' : pct === 100 ? 'terminado' : 'en-curso'
            return (
              <button
                key={l.codigo}
                className={claseLibro}
                onClick={() => setVista({ tipo: 'caps', codigo: l.codigo })}
              >
                {l.nombre}
                <span className="pct">{n}/{l.capitulos}{pct === 100 ? ' ✓' : ''}</span>
              </button>
            )
          })}
        </div>
        <p className="nota-version">
          {VERSIONES_BIBLIA.find((v) => v.id === version)?.nombre} · incluida en la app, sin internet
          {VERSIONES_BIBLIA.find((v) => v.id === version)?.licencia
            ? ` · ${VERSIONES_BIBLIA.find((v) => v.id === version)?.licencia}`
            : ''}
        </p>
      </div>
      {avisoFlotante}
    </div>
  )
}
