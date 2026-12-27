// Pantalla CHAT (Fase B). Se carga SOLO cuando el estudiante abre la
// pestaña (carga perezosa + frontera de error en App): si algo de aquí
// falla, el lector ni se entera.
//
// Bloques, en el orden del diseño (§2): estado de la vía, canal del
// maestro fijado, conversaciones personales, cercanos con «visto hace»
// y ajustes con el interruptor general. La Fase D suma los grupos por
// academia (difusión del maestro), el compositor del canal en el
// teléfono del maestro y la importación de su llave en Ajustes.

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { version } from '../../package.json'
import type { Academia } from '../academia/contenido'
import { leerTextosPaquetes } from '../academia/paquetes'
import { CodigoQR } from './CodigoQR'
import { escanearCodigoConCamara } from './escaneo'
import { codigoDeContacto } from './identidad'
import { obtenerServicio, type ServicioChat } from './servicio'
import { CONVERSACION_CANAL, conversacionDeGrupo, type Mensaje } from './tipos'
import { haceCuanto } from './util'
import { Icono } from '../componentes/Icono'

interface Props {
  /** Archiva en la biblioteca un paquete ya verificado (lo pasa App). */
  alArchivarPaquete: (textoPaquete: string) => Promise<Academia>
  /** Salta a una academia ya archivada (patrón de Progreso). */
  alAbrirAcademia: (id: string) => void
  /** Catálogo actual (para elegir la academia del sello del encuentro). */
  academias?: Academia[]
}

type Vista =
  | { tipo: 'lista' }
  | { tipo: 'conversacion'; clave: string }
  | { tipo: 'canal' }
  | { tipo: 'agregar' }
  | { tipo: 'ajustes' }
  | { tipo: 'crear-grupo' }
  | { tipo: 'grupo'; id: string }

const ICONO_ESTADO: Record<Mensaje['estado'], string> = {
  cola: 'en cola',
  enviado: 'enviado',
  entregado: '✓ entregado',
}

export const PantallaChat: React.FC<Props> = ({ alArchivarPaquete, alAbrirAcademia, academias }) => {
  // Biblioteca al conectar (v1.7.3): el servicio se crea una vez, así
  // que el catálogo se lee por una referencia siempre al día.
  const academiasRef = useRef<Academia[]>([])
  academiasRef.current = academias ?? []
  const servicioRef = useRef<ServicioChat | null>(null)
  if (!servicioRef.current) {
    servicioRef.current = obtenerServicio({
      alArchivarPaquete,
      alListarIdsBiblioteca: () => academiasRef.current.map((a) => a.id),
      alListarPaquetesBiblioteca: () => leerTextosPaquetes(),
      alCambiar: () => setRepintar((n) => n + 1),
    })
  }
  const servicio = servicioRef.current
  const [, setRepintar] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [vista, setVista] = useState<Vista>({ tipo: 'lista' })
  const [ahora, setAhora] = useState(Date.now())

  useEffect(() => {
    let vivo = true
    ;(async () => {
      try {
        const estado = await servicio.cargar()
        if (estado.activado && estado.identidad) {
          // v1.7.2: sincronizar aplica la política de vías (la cercanía
          // solo se enciende si internet no responde).
          await servicio.sincronizar()
        }
      } catch {
        // El chat degrada solo; la pantalla muestra lo que haya en local.
      }
      if (vivo) setCargando(false)
    })()
    const t = setInterval(() => {
      setAhora(Date.now())
      if (servicio.datos().activado) void servicio.sincronizar()
    }, 30_000)
    return () => {
      vivo = false
      clearInterval(t)
      // v1.7.2: al salir del CHAT, la cercanía se apaga de verdad —
      // ningún radio queda girando por detrás.
      void servicio.detenerCercania()
    }
    // Solo al montar la pantalla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const estado = servicio.datos()

  if (cargando) {
    return (
      <div className="lista">
        <h2><Icono nombre="chat" tamano={20} /> Chat</h2>
        <p>Abriendo…</p>
      </div>
    )
  }

  if (!estado.identidad) {
    return <Activacion servicio={servicio} />
  }

  if (!estado.activado) {
    return (
      <div className="lista">
        <h2><Icono nombre="chat" tamano={20} /> Chat</h2>
        <div className="tarjeta">
          <h3>Chat está apagado</h3>
          <p>
            Tu identidad se conserva en este teléfono. Al reactivar, la cercanía y el buzón
            vuelven a funcionar como estaban.
          </p>
        </div>
        <button className="btn-primario" onClick={() => void servicio.reactivar()}>
          Reactivar chat
        </button>
      </div>
    )
  }

  if (vista.tipo === 'conversacion') {
    return (
      <Conversacion
        servicio={servicio}
        clave={vista.clave}
        alVolver={() => setVista({ tipo: 'lista' })}
      />
    )
  }
  if (vista.tipo === 'canal') {
    return (
      <Canal
        servicio={servicio}
        alVolver={() => setVista({ tipo: 'lista' })}
        alAbrirAcademia={alAbrirAcademia}
        academias={academias ?? []}
      />
    )
  }
  if (vista.tipo === 'agregar') {
    return <AgregarContacto servicio={servicio} alVolver={() => setVista({ tipo: 'lista' })} />
  }
  if (vista.tipo === 'ajustes') {
    return <Ajustes servicio={servicio} alVolver={() => setVista({ tipo: 'lista' })} />
  }
  if (vista.tipo === 'crear-grupo') {
    return <CrearGrupo servicio={servicio} alVolver={() => setVista({ tipo: 'lista' })} />
  }
  if (vista.tipo === 'grupo') {
    return (
      <HiloGrupo
        servicio={servicio}
        grupoId={vista.id}
        alVolver={() => setVista({ tipo: 'lista' })}
        alAbrirConversacion={(clave) => setVista({ tipo: 'conversacion', clave })}
      />
    )
  }

  const noLeidosCanal = servicio.noLeidosDe(CONVERSACION_CANAL)
  const vias = servicio.estadoVias()
  const entrantes = servicio.solicitudesEntrantes()
  const salientes = (estado.solicitudes ?? []).filter((s) => s.direccion === 'saliente')

  return (
    <div className="lista">
      <h2>
        <Icono nombre="chat" tamano={20} /> Chat
        {entrantes.length > 0 && <span className="chat-contador">{entrantes.length}</span>}
      </h2>
      <p className="chat-yo">
        <Icono nombre="persona" tamano={16} /> Tú eres: <strong>{estado.identidad?.nombre}</strong>
      </p>
      <p className="chat-estado-via">{servicio.textoEstadoVias()}</p>

      {entrantes.length > 0 && (
        <>
          <h3 className="chat-seccion">
            Solicitudes de contacto{' '}
            <span className="chat-contador">{entrantes.length}</span>
          </h3>
          <p className="chat-nota">
            Alguien cercano quiere agregarte como contacto. Solo se agregará si aceptas; si
            rechazas, no queda nada guardado.
          </p>
          {entrantes.map((s) => (
            <div key={s.clavePublica} className="tarjeta solicitud-contacto">
              <h3>
                <Icono nombre="persona" tamano={16} /> {s.nombre}
              </h3>
              <p>Te envió una solicitud de contacto.</p>
              <div className="solicitud-acciones">
                <button
                  className="btn-primario"
                  onClick={() => void servicio.responderSolicitud(s.clavePublica, true)}
                >
                  Aceptar
                </button>{' '}
                <button
                  className="btn-secundario solicitud-rechazar"
                  onClick={() => void servicio.responderSolicitud(s.clavePublica, false)}
                >
                  Rechazar
                </button>
              </div>
            </div>
          ))}
        </>
      )}
      {salientes.length > 0 && (
        <>
          <h3 className="chat-seccion">Solicitudes enviadas</h3>
          {salientes.map((s) => (
            <div key={s.clavePublica} className="tarjeta">
              <h3>
                <Icono nombre="persona" tamano={16} /> {s.nombre}
              </h3>
              <p>
                {s.enviada
                  ? 'Solicitud enviada · esperando su respuesta…'
                  : 'Solicitud en espera de vía · saldrá al sincronizar…'}
              </p>
            </div>
          ))}
        </>
      )}

      <button className="tarjeta chat-fijada" onClick={() => setVista({ tipo: 'canal' })}>
        <div className="num"><Icono nombre="aviso" tamano={15} /> Canal del maestro</div>
        <h3>
          TEMAS APOSTÓLICOS
          {noLeidosCanal > 0 && <span className="chat-contador">{noLeidosCanal}</span>}
        </h3>
        <p>Avisos y enseñanzas de LemGil. Solo él publica; las enseñanzas firmadas se archivan solas en tus Academias.</p>
      </button>

      <h3 className="chat-seccion">Conversaciones</h3>
      {estado.contactos.length === 0 && (
        <p className="chat-nota">
          Todavía no tienes contactos. Agrega al maestro y a tus hermanos con su código o su QR,
          en persona: así sabes que son ellos de verdad.
        </p>
      )}
      {estado.contactos.map((c) => {
        const mensajes = servicio.mensajesDe(c.clavePublica)
        const ultimo = mensajes[mensajes.length - 1]
        const noLeidos = servicio.noLeidosDe(c.clavePublica)
        return (
          <button
            key={c.clavePublica}
            className="tarjeta"
            onClick={() => setVista({ tipo: 'conversacion', clave: c.clavePublica })}
          >
            <h3>
              {c.esMaestro ? <><Icono nombre="aviso" tamano={15} /> </> : <><Icono nombre="persona" tamano={15} /> </>}
              {c.nombre}
              {noLeidos > 0 && <span className="chat-contador">{noLeidos}</span>}
            </h3>
            <p>
              {ultimo
                ? `${ultimo.mio ? 'Tú: ' : ''}${ultimo.cuerpo.slice(0, 80)}`
                : 'Sin mensajes todavía'}
            </p>
          </button>
        )
      })}
      <button className="btn-secundario" onClick={() => setVista({ tipo: 'agregar' })}>
        <Icono nombre="persona" tamano={16} /> Agregar contacto
      </button>

      {(estado.grupos.length > 0 || estado.soyMaestro) && (
        <>
          <h3 className="chat-seccion">Grupos por academia</h3>
          {estado.grupos.length === 0 && (
            <p className="chat-nota">
              Aún no creas ningún grupo. Un grupo reúne a los estudiantes de una academia:
              tú escribes y ellos reciben, por internet o por cercanía.
            </p>
          )}
          {estado.grupos.map((g) => {
            const conv = conversacionDeGrupo(g.id)
            const mensajes = servicio.mensajesDe(conv)
            const ultimo = mensajes[mensajes.length - 1]
            const noLeidos = servicio.noLeidosDe(conv)
            return (
              <button
                key={g.id}
                className="tarjeta"
                onClick={() => setVista({ tipo: 'grupo', id: g.id })}
              >
                <h3>
                  <Icono nombre="academias" tamano={16} /> {g.nombre}
                  {noLeidos > 0 && <span className="chat-contador">{noLeidos}</span>}
                </h3>
                <p>
                  {ultimo
                    ? `${ultimo.mio ? 'Tú: ' : ''}${ultimo.cuerpo.slice(0, 80)}`
                    : 'Sin mensajes todavía'}
                </p>
              </button>
            )
          })}
          {estado.soyMaestro && (
            <button className="btn-secundario" onClick={() => setVista({ tipo: 'crear-grupo' })}>
              <Icono nombre="academias" tamano={16} /> Crear grupo
            </button>
          )}
        </>
      )}

      <h3 className="chat-seccion">Cercanos ahora</h3>
      {vias.cercania === 'no-disponible' && (
        <p className="chat-nota">
          La cercanía Wi-Fi necesita el módulo nativo de esta versión; en este dispositivo no está
          disponible. El buzón por internet sigue funcionando.
        </p>
      )}
      {vias.cercania === 'en-pausa' && (
        <p className="chat-nota">
          La cercanía está en pausa porque hay internet: los mensajes viajan por el buzón. Se
          enciende sola si internet deja de responder (en Ajustes puedes cambiarlo).
        </p>
      )}
      {(vias.cercania === 'buscando' || vias.cercania === 'activa') &&
        servicio.presencia.todos().length === 0 && (
          <p className="chat-nota">
            Nadie cerca por ahora. La cercanía busca sola; si tarda, en Ajustes tienes el botón
            «Reiniciar cercanía».
          </p>
        )}
      {servicio.presencia.todos().map((par) => {
        const presente = ahora - par.vistoEn <= 90_000
        const esContacto = par.clavePublica
          ? estado.contactos.some((c) => c.clavePublica === par.clavePublica)
          : false
        const entranteDeEl = par.clavePublica
          ? servicio.solicitudEntrante(par.clavePublica)
          : undefined
        const salienteAEl = par.clavePublica
          ? servicio.solicitudSaliente(par.clavePublica)
          : undefined
        return (
          <div key={par.endpointId} className="tarjeta chat-par">
            <h3>
              {presente ? '🟢' : '⚪'} {par.nombre}
            </h3>
            <p>visto {haceCuanto(par.vistoEn, ahora)}</p>
            {par.clavePublica && esContacto && presente && (
              <button
                className="btn-secundario"
                onClick={() => setVista({ tipo: 'conversacion', clave: par.clavePublica! })}
              >
                Escribirle
              </button>
            )}
            {par.clavePublica && !esContacto && presente && entranteDeEl && (
              <p className="chat-nota">
                Te envió una solicitud: acéptala o recházala arriba, en «Solicitudes de
                contacto».
              </p>
            )}
            {par.clavePublica && !esContacto && presente && !entranteDeEl && salienteAEl && (
              <button className="btn-secundario" disabled>
                Solicitud enviada · esperando…
              </button>
            )}
            {par.clavePublica && !esContacto && presente && !entranteDeEl && !salienteAEl && (
              <button
                className="btn-primario"
                onClick={() =>
                  void servicio.enviarSolicitud(par.clavePublica!, par.nombre)
                }
              >
                Enviar solicitud
              </button>
            )}
          </div>
        )
      })}

      <button className="btn-secundario" onClick={() => setVista({ tipo: 'ajustes' })}>
        <Icono nombre="ajustes" tamano={16} /> Ajustes de chat
      </button>
      <p className="nota-version">MensajeAcademia · v{version} — internet y cercanía Wi-Fi</p>
    </div>
  )
}

// ---------------------------------------------------------------------------

const Activacion: React.FC<{ servicio: ServicioChat }> = ({ servicio }) => {
  const [nombre, setNombre] = useState('')
  const [error, setError] = useState('')
  const activar = async () => {
    if (!nombre.trim()) {
      setError('Escribe tu nombre: es el que verán tus hermanos.')
      return
    }
    try {
      await servicio.activar(nombre)
    } catch {
      setError('No se pudo crear tu identidad en este teléfono.')
    }
  }
  return (
    <div className="lista">
      <h2><Icono nombre="chat" tamano={20} /> Chat</h2>
      <div className="tarjeta">
        <h3>Bienvenido a LemChat</h3>
        <p>
          Mensajes y enseñanzas de la Academia por la vía que haya: cercanía Wi-Fi cuando estén
          juntos e internet cuando aparezca. Sin cuentas y sin contraseña: tu identidad se crea
          aquí, en tu teléfono, y los contactos se agregan en persona con su código o su QR.
        </p>
        <p>
          Al activar, las vías quedan <strong>activadas y verificadas desde el inicio</strong>:
          la pantalla siempre dice por qué vía vas y en qué estado va cada mensaje
          (en cola · enviado · entregado). Sin vía, el mensaje espera en tu teléfono;
          no se pierde.
        </p>
      </div>
      <label className="chat-etiqueta">Tu nombre para mostrar</label>
      <input
        className="chat-entrada"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        placeholder="Ej.: Hermano Juan"
        maxLength={60}
      />
      {error && <p className="chat-error">{error}</p>}
      <button className="btn-primario" onClick={() => void activar()}>
        Activar chat
      </button>
    </div>
  )
}

// ---------------------------------------------------------------------------

const Conversacion: React.FC<{
  servicio: ServicioChat
  clave: string
  alVolver: () => void
}> = ({ servicio, clave, alVolver }) => {
  const [texto, setTexto] = useState('')
  const [, setRepintar] = useState(0)
  const [confirmarBorrar, setConfirmarBorrar] = useState(false)
  const contacto = servicio.datos().contactos.find((c) => c.clavePublica === clave)

  const borrar = async () => {
    await servicio.borrarContacto(clave)
    alVolver()
  }
  const mensajes = servicio.mensajesDe(clave)
  const finRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    void servicio.marcarLeida(clave)
  }, [servicio, clave, mensajes.length])

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [mensajes.length])

  const enviar = async () => {
    if (!texto.trim()) return
    const copia = texto
    setTexto('')
    try {
      await servicio.enviarTexto(clave, copia)
    } catch {
      // El mensaje no se creó; se restaura el texto para no perderlo.
      setTexto(copia)
    }
    setRepintar((n) => n + 1)
  }

  return (
    <div className="chat-conversacion">
      <div className="lector-barra chat-barra">
        <button className="btn-atras" onClick={alVolver} aria-label="Volver">
          ‹
        </button>
        <div className="lector-titulo">
          <strong>{contacto?.nombre ?? 'Contacto'}</strong>
          <span>{servicio.textoEstadoVias()}</span>
        </div>
      </div>
      <div className="chat-hilo">
        {mensajes.length === 0 && (
          <p className="chat-nota">Sin mensajes todavía. Lo que escribas viaja cifrado, solo para ustedes dos.</p>
        )}
        {mensajes.map((m) => (
          <div key={m.id} className={`chat-burbuja ${m.mio ? 'mia' : 'suya'}`}>
            <p>{m.cuerpo}</p>
            <span className="chat-meta">
              {new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              {m.mio && ` · ${ICONO_ESTADO[m.estado]}`}
            </span>
          </div>
        ))}
        <div ref={finRef} />
      </div>
      <div className="chat-escribir">
        <input
          className="chat-entrada"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void enviar()
          }}
          placeholder="Escribe un mensaje…"
          maxLength={2000}
        />
        <button className="btn-primario chat-enviar" onClick={() => void enviar()}>
          Enviar
        </button>
      </div>
      <div className="chat-borrar-zona">
        {!confirmarBorrar ? (
          <button className="btn-secundario" onClick={() => setConfirmarBorrar(true)}>
            <Icono nombre="eliminar" tamano={16} /> Borrar este contacto
          </button>
        ) : (
          <>
            <p className="chat-error">
              Se borra el contacto «{contacto?.nombre}» y toda esta conversación de este
              teléfono. Podrás agregarlo de nuevo con su código o su QR.
            </p>
            <button className="btn-secundario" onClick={() => void borrar()}>
              Sí, borrar
            </button>{' '}
            <button className="btn-secundario" onClick={() => setConfirmarBorrar(false)}>
              Cancelar
            </button>
          </>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------

const Canal: React.FC<{
  servicio: ServicioChat
  alVolver: () => void
  alAbrirAcademia: (id: string) => void
  academias: Academia[]
}> = ({ servicio, alVolver, alAbrirAcademia, academias }) => {
  const mensajes = servicio.mensajesDe(CONVERSACION_CANAL)
  const soyMaestro = servicio.datos().soyMaestro
  const [avisoTexto, setAvisoTexto] = useState('')
  const [paqueteId, setPaqueteId] = useState('')
  const [paqueteTexto, setPaqueteTexto] = useState('')
  const [resultado, setResultado] = useState('')
  const [esError, setEsError] = useState(false)
  const [selloAcademiaId, setSelloAcademiaId] = useState('')
  const [selloTexto, setSelloTexto] = useState('')
  const [selloError, setSelloError] = useState('')

  const generarSello = () => {
    try {
      setSelloTexto(servicio.generarSelloEncuentro(selloAcademiaId))
      setSelloError('')
    } catch (e) {
      setSelloTexto('')
      setSelloError(e instanceof Error ? e.message : 'No se pudo generar el sello.')
    }
  }
  // v1.7.2: el canal NO se marca leído al entrar, sino al salir — así
  // los mensajes nuevos se ven resaltados mientras se está dentro.
  useEffect(() => {
    return () => {
      void servicio.marcarLeida(CONVERSACION_CANAL)
    }
  }, [servicio])

  const publicarAviso = async () => {
    try {
      await servicio.publicarAvisoCanal(avisoTexto)
      setAvisoTexto('')
      setResultado('Aviso publicado en el canal.')
      setEsError(false)
    } catch (e) {
      setResultado(e instanceof Error ? e.message : 'No se pudo publicar el aviso.')
      setEsError(true)
    }
  }

  const publicarEnsenanza = async () => {
    try {
      await servicio.publicarEnsenanzaCanal(paqueteId, paqueteTexto)
      setPaqueteId('')
      setPaqueteTexto('')
      setResultado('Enseñanza publicada en el canal: llegará firmada y se archivará sola.')
      setEsError(false)
    } catch (e) {
      setResultado(e instanceof Error ? e.message : 'No se pudo publicar la enseñanza.')
      setEsError(true)
    }
  }

  return (
    <div className="lista">
      <div className="lector-barra chat-barra">
        <button className="btn-atras" onClick={alVolver} aria-label="Volver">
          ‹
        </button>
        <div className="lector-titulo">
          <strong><Icono nombre="aviso" tamano={16} /> TEMAS APOSTÓLICOS</strong>
          <span>Solo publica el maestro</span>
        </div>
      </div>
      {mensajes.length === 0 && (
        <p className="chat-nota">
          Aún no llegan avisos ni enseñanzas. Cuando el maestro publique y haya vía (cercanía o
          internet), aparecerán aquí — y las enseñanzas firmadas se archivarán solas en tus
          Academias.
        </p>
      )}
      {/* v1.7.2: lo más nuevo primero, y lo no leído resaltado. */}
      {[...mensajes].reverse().map((m) => {
        const esNuevo = !m.mio && !m.leido
        return (
          <div key={m.id} className={`tarjeta${esNuevo ? ' mensaje-nuevo' : ''}`}>
            <div className="num">
              {m.tipo === 'paquete' ? <><Icono nombre="vacio" tamano={14} /> Enseñanza</> : 'Aviso'}
              {esNuevo && <span className="chip-nuevo">● Nuevo</span>}
            </div>
            <p className={m.paqueteSinVerificar ? 'chat-aviso-error' : undefined}>{m.cuerpo}</p>
            {m.tipo === 'paquete' && m.paqueteId && !m.paqueteSinVerificar && (
              <button className="btn-secundario" onClick={() => alAbrirAcademia(m.paqueteId!)}>
                Abrir en Academias ›
              </button>
            )}
            <p className="chat-meta">{new Date(m.ts).toLocaleString()}</p>
          </div>
        )
      })}
      {soyMaestro && (
        <>
          <div className="tarjeta">
            <h3><Icono nombre="aviso" tamano={18} /> Publicar un aviso</h3>
            <p>Sale firmado con tu llave, por internet y por cercanía.</p>
            <textarea
              className="chat-entrada"
              value={avisoTexto}
              onChange={(e) => setAvisoTexto(e.target.value)}
              rows={3}
              placeholder="Ej.: Mañana estudiamos el Código 3; traigan sus preguntas."
              maxLength={2000}
            />
            <button className="btn-primario" onClick={() => void publicarAviso()}>
              Publicar aviso
            </button>
          </div>
          <div className="tarjeta">
            <h3><Icono nombre="vacio" tamano={18} /> Publicar una enseñanza</h3>
            <p>
              Pega el paquete (el .json de la academia) y su id. Viaja dentro del sobre
              firmado: en cada teléfono se verifica tu firma y se archiva solo.
            </p>
            <label className="chat-etiqueta">Id del paquete</label>
            <input
              className="chat-entrada"
              value={paqueteId}
              onChange={(e) => setPaqueteId(e.target.value)}
              placeholder="Ej.: lemgil-14"
              maxLength={60}
            />
            <label className="chat-etiqueta">Texto del paquete</label>
            <textarea
              className="chat-entrada chat-codigo"
              value={paqueteTexto}
              onChange={(e) => setPaqueteTexto(e.target.value)}
              rows={5}
              placeholder='{"tipo":"paquete-academia",…}'
            />
            {resultado && <p className={esError ? 'chat-error' : 'chat-ok'}>{resultado}</p>}
            <button className="btn-primario" onClick={() => void publicarEnsenanza()}>
              Publicar enseñanza
            </button>
          </div>
          <div className="tarjeta">
            <h3><Icono nombre="concluida" tamano={18} /> Sello del encuentro</h3>
            <p>
              En el encuentro presencial, genera este código para la academia que van a
              concluir: cada alumno presente lo escanea desde su academia y queda
              concluida en su teléfono. Genera uno nuevo en cada encuentro.
            </p>
            <label className="chat-etiqueta">Academia del encuentro</label>
            <select
              className="chat-entrada"
              value={selloAcademiaId}
              onChange={(e) => setSelloAcademiaId(e.target.value)}
            >
              <option value="">— Elige la academia —</option>
              {academias.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.numero} · {a.titulo}
                </option>
              ))}
            </select>
            {academias.length === 0 && (
              <p className="chat-nota">
                Este teléfono aún no tiene academias en su biblioteca: archiva primero el
                paquete de la academia.
              </p>
            )}
            <button className="btn-primario" onClick={generarSello} disabled={!selloAcademiaId}>
              Generar el sello de este encuentro
            </button>
            {selloError && <p className="chat-error">{selloError}</p>}
            {selloTexto && (
              <>
                <div style={{ display: 'flex', justifyContent: 'center', margin: '12px 0' }}>
                  <CodigoQR texto={selloTexto} tamano={230} />
                </div>
                <label className="chat-etiqueta">O dicta / pasa este código de texto</label>
                <textarea className="chat-entrada chat-codigo" value={selloTexto} readOnly rows={4} />
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------

const CrearGrupo: React.FC<{ servicio: ServicioChat; alVolver: () => void }> = ({
  servicio,
  alVolver,
}) => {
  const [nombre, setNombre] = useState('')
  const [academiaId, setAcademiaId] = useState('')
  const [seleccion, setSeleccion] = useState<string[]>([])
  const [mensaje, setMensaje] = useState('')
  const [esError, setEsError] = useState(false)
  const contactos = servicio.datos().contactos

  const alternar = (clave: string) =>
    setSeleccion((s) => (s.includes(clave) ? s.filter((c) => c !== clave) : [...s, clave]))

  const crear = async () => {
    try {
      await servicio.crearGrupo(nombre, academiaId || undefined, seleccion)
      alVolver()
    } catch (e) {
      setMensaje(e instanceof Error ? e.message : 'No se pudo crear el grupo.')
      setEsError(true)
    }
  }

  return (
    <div className="lista">
      <div className="lector-barra chat-barra">
        <button className="btn-atras" onClick={alVolver} aria-label="Volver">
          ‹
        </button>
        <div className="lector-titulo">
          <strong>Crear grupo</strong>
          <span>Solo el maestro crea grupos</span>
        </div>
      </div>
      <div className="tarjeta">
        <h3>El grupo</h3>
        <label className="chat-etiqueta">Nombre del grupo</label>
        <input
          className="chat-entrada"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej.: Estudiantes de la Academia 14"
          maxLength={80}
        />
        <label className="chat-etiqueta">Academia vinculada (opcional)</label>
        <input
          className="chat-entrada"
          value={academiaId}
          onChange={(e) => setAcademiaId(e.target.value)}
          placeholder="Ej.: lemgil-14"
          maxLength={60}
        />
      </div>
      <div className="tarjeta">
        <h3>Miembros</h3>
        <p>
          Cada miembro recibe su invitación sellada con la clave del grupo: sin invitación no
          hay lectura, aunque alguien recoja las filas del buzón.
        </p>
        {contactos.length === 0 && (
          <p className="chat-nota">Todavía no tienes contactos: agrega primero a los miembros.</p>
        )}
        {contactos.map((c) => (
          <label key={c.clavePublica} className="chat-par">
            <input
              type="checkbox"
              checked={seleccion.includes(c.clavePublica)}
              onChange={() => alternar(c.clavePublica)}
            />{' '}
            {c.esMaestro ? <><Icono nombre="aviso" tamano={15} /> </> : <><Icono nombre="persona" tamano={15} /> </>}
            {c.nombre}
          </label>
        ))}
        {mensaje && <p className={esError ? 'chat-error' : 'chat-ok'}>{mensaje}</p>}
        <button className="btn-primario" onClick={() => void crear()}>
          Crear grupo y enviar invitaciones
        </button>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------

const HiloGrupo: React.FC<{
  servicio: ServicioChat
  grupoId: string
  alVolver: () => void
  alAbrirConversacion: (clave: string) => void
}> = ({ servicio, grupoId, alVolver, alAbrirConversacion }) => {
  const [texto, setTexto] = useState('')
  const [, setRepintar] = useState(0)
  const [aviso, setAviso] = useState('')
  const estado = servicio.datos()
  const grupo = estado.grupos.find((g) => g.id === grupoId)
  const conv = conversacionDeGrupo(grupoId)
  const mensajes = servicio.mensajesDe(conv)
  const finRef = useRef<HTMLDivElement>(null)
  const maestroContacto = estado.contactos.find((c) => c.esMaestro)

  useEffect(() => {
    void servicio.marcarLeida(conv)
  }, [servicio, conv, mensajes.length])

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [mensajes.length])

  if (!grupo) {
    return (
      <div className="lista">
        <div className="lector-barra chat-barra">
          <button className="btn-atras" onClick={alVolver} aria-label="Volver">
            ‹
          </button>
          <div className="lector-titulo">
            <strong><Icono nombre="academias" tamano={16} /> Grupo</strong>
          </div>
        </div>
        <p className="chat-nota">Este grupo ya no está en este teléfono.</p>
      </div>
    )
  }

  const enviar = async () => {
    if (!texto.trim()) return
    const copia = texto
    setTexto('')
    try {
      await servicio.publicarEnGrupo(grupoId, copia)
    } catch {
      setTexto(copia)
    }
    setRepintar((n) => n + 1)
  }

  const invitar = async (clave: string, nombreMiembro: string) => {
    try {
      await servicio.invitarMiembroGrupo(grupoId, clave)
      setAviso(`Invitación enviada a ${nombreMiembro}.`)
    } catch (e) {
      setAviso(e instanceof Error ? e.message : 'No se pudo invitar.')
    }
    setRepintar((n) => n + 1)
  }

  const fueraDelGrupo = estado.contactos.filter((c) => !grupo.miembros.includes(c.clavePublica))

  return (
    <div className="chat-conversacion">
      <div className="lector-barra chat-barra">
        <button className="btn-atras" onClick={alVolver} aria-label="Volver">
          ‹
        </button>
        <div className="lector-titulo">
          <strong><Icono nombre="academias" tamano={16} /> {grupo.nombre}</strong>
          <span>
            {grupo.academiaId ? `Academia: ${grupo.academiaId} · ` : ''}
            {grupo.miembros.length} miembros · escribe el maestro
          </span>
        </div>
      </div>
      <div className="chat-hilo">
        {mensajes.map((m) => (
          <div key={m.id} className={`chat-burbuja ${m.mio ? 'mia' : 'suya'}`}>
            <p>{m.cuerpo}</p>
            <span className="chat-meta">
              {new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              {m.mio && ` · ${ICONO_ESTADO[m.estado]}`}
            </span>
          </div>
        ))}
        <div ref={finRef} />
      </div>
      {estado.soyMaestro ? (
        <>
          <div className="chat-escribir">
            <input
              className="chat-entrada"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void enviar()
              }}
              placeholder="Escribe al grupo…"
              maxLength={2000}
            />
            <button className="btn-primario chat-enviar" onClick={() => void enviar()}>
              Enviar
            </button>
          </div>
          <div className="tarjeta">
            <h3>Agregar miembros</h3>
            {fueraDelGrupo.length === 0 ? (
              <p className="chat-nota">Todos tus contactos ya están en el grupo.</p>
            ) : (
              fueraDelGrupo.map((c) => (
                <p key={c.clavePublica}>
                  {c.esMaestro ? <><Icono nombre="aviso" tamano={15} /> </> : <><Icono nombre="persona" tamano={15} /> </>}
                  {c.nombre}{' '}
                  <button
                    className="btn-secundario"
                    onClick={() => void invitar(c.clavePublica, c.nombre)}
                  >
                    Invitar
                  </button>
                </p>
              ))
            )}
            {aviso && <p className="chat-ok">{aviso}</p>}
          </div>
        </>
      ) : (
        <div className="tarjeta">
          <p className="chat-nota">
            En el grupo solo escribe el maestro. Si quieres responderle, hazlo en tu
            conversación personal con él.
          </p>
          {maestroContacto && (
            <button
              className="btn-secundario"
              onClick={() => alAbrirConversacion(maestroContacto.clavePublica)}
            >
              Escribir al maestro
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------

const AgregarContacto: React.FC<{ servicio: ServicioChat; alVolver: () => void }> = ({
  servicio,
  alVolver,
}) => {
  const [codigo, setCodigo] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [esError, setEsError] = useState(false)
  const [escaneando, setEscaneando] = useState(false)
  const yo = servicio.datos().identidad
  const soyMaestro = servicio.datos().soyMaestro
  const miCodigo = useMemo(
    () => (yo ? codigoDeContacto(yo, soyMaestro) : ''),
    [yo, soyMaestro],
  )

  // v1.8.7: el código/QR ya NO agrega en silencio — envía una solicitud
  // y la otra persona decide aceptar o rechazar. Así nadie queda
  // agregado sin permiso, escanee lo que escanee. Vale a distancia
  // (el código puede llegar por WhatsApp) porque la firma prueba la
  // identidad, y en persona por cercanía.
  const agregar = async (texto?: string) => {
    try {
      await servicio.enviarSolicitudPorCodigo((texto ?? codigo).trim())
      setMensaje('Solicitud enviada. Quedarán agregados cuando esa persona acepte.')
      setEsError(false)
      setCodigo('')
    } catch (e) {
      setMensaje(e instanceof Error ? e.message : 'No se pudo enviar la solicitud.')
      setEsError(true)
    }
  }

  const escanear = async () => {
    setEscaneando(true)
    try {
      const texto = await escanearCodigoConCamara()
      setCodigo(texto)
      await agregar(texto)
    } catch (e) {
      const detalle = e instanceof Error ? e.message : ''
      if (detalle !== '__cancelado__') {
        setMensaje(detalle || 'No se pudo escanear.')
        setEsError(true)
      }
    } finally {
      setEscaneando(false)
    }
  }

  return (
    <div className="lista">
      <div className="lector-barra chat-barra">
        <button className="btn-atras" onClick={alVolver} aria-label="Volver">
          ‹
        </button>
        <div className="lector-titulo">
          <strong>Agregar contacto</strong>
          <span>En persona, como debe ser</span>
        </div>
      </div>
      <div className="tarjeta">
        <h3>Tu código</h3>
        <p>
          Este teléfono es: <strong>{yo?.nombre}</strong>
        </p>
        <p>
          Muéstralo a quien quiera agregarte: le llegará una solicitud y tú decides si aceptas.
          El QR o el código de texto valen igual, y pueden viajar por cualquier canal.
        </p>
        <CodigoQR texto={miCodigo} />
        <textarea className="chat-entrada chat-codigo" readOnly value={miCodigo} rows={3} />
      </div>
      <div className="tarjeta">
        <h3>Enviar solicitud con el código del otro</h3>
        <p>
          Escanea su QR con la cámara, o pega aquí el código que te mostró (puede llegarte por
          WhatsApp u otro canal): le enviarás una solicitud y quedarán agregados solo cuando
          acepte. Funciona aunque no estén cerca.
        </p>
        <button
          className="btn-primario"
          onClick={() => void escanear()}
          disabled={escaneando}
        >
          {escaneando ? 'Abriendo la cámara…' : <><Icono nombre="escanear" tamano={16} /> Escanear el QR con la cámara</>}
        </button>
        <textarea
          className="chat-entrada chat-codigo"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
          rows={3}
          placeholder="lemchat1:…"
        />
        {mensaje && <p className={esError ? 'chat-error' : 'chat-ok'}>{mensaje}</p>}
        <button className="btn-primario" onClick={() => void agregar()}>
          Enviar solicitud
        </button>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------

const Ajustes: React.FC<{ servicio: ServicioChat; alVolver: () => void }> = ({
  servicio,
  alVolver,
}) => {
  const vias = servicio.estadoVias()
  const yo = servicio.datos().identidad
  const [aviso, setAviso] = useState('')
  const [nombreNuevo, setNombreNuevo] = useState(yo?.nombre ?? '')
  const [avisoNombre, setAvisoNombre] = useState('')
  const [errorNombre, setErrorNombre] = useState(false)

  const guardarNombre = async () => {
    try {
      await servicio.cambiarMiNombre(nombreNuevo)
      setAvisoNombre('Nombre actualizado en este teléfono.')
      setErrorNombre(false)
    } catch (e) {
      setAvisoNombre(e instanceof Error ? e.message : 'No se pudo cambiar el nombre.')
      setErrorNombre(true)
    }
  }

  const soyMaestro = servicio.datos().soyMaestro
  const [jsonMaestro, setJsonMaestro] = useState('')
  const [avisoMaestro, setAvisoMaestro] = useState('')
  const [errorMaestro, setErrorMaestro] = useState(false)

  const importarMaestro = async () => {
    try {
      await servicio.importarLlaveMaestro(jsonMaestro)
      setJsonMaestro('')
      setAvisoMaestro('Llave importada: este teléfono ahora ES el maestro.')
      setErrorMaestro(false)
    } catch (e) {
      setAvisoMaestro(e instanceof Error ? e.message : 'No se pudo importar la llave.')
      setErrorMaestro(true)
    }
  }

  return (
    <div className="lista">
      <div className="lector-barra chat-barra">
        <button className="btn-atras" onClick={alVolver} aria-label="Volver">
          ‹
        </button>
        <div className="lector-titulo">
          <strong><Icono nombre="ajustes" tamano={16} /> Ajustes de chat</strong>
          <span>{yo?.nombre}</span>
        </div>
      </div>

      <div className="tarjeta">
        <h3>Mi identidad en este teléfono</h3>
        <p>
          Este teléfono se presenta como: <strong>{yo?.nombre}</strong>
        </p>
        <p>Si el nombre quedó mal puesto (pasa al probar con varios teléfonos), corrígelo aquí:</p>
        <input
          className="chat-entrada"
          value={nombreNuevo}
          onChange={(e) => setNombreNuevo(e.target.value)}
          placeholder="Tu nombre"
          maxLength={60}
        />
        {avisoNombre && <p className={errorNombre ? 'chat-error' : 'chat-ok'}>{avisoNombre}</p>}
        <button className="btn-secundario" onClick={() => void guardarNombre()}>
          Guardar el nombre
        </button>
        <p className="chat-nota">
          Al cambiarlo, vuelve a mostrar tu código a tus contactos: cuando te agreguen otra vez,
          tu nombre se actualiza en su lista. Tu clave no cambia: sigues siendo tú.
        </p>
      </div>

      <div className="tarjeta">
        <h3>🔑 Llave del maestro</h3>
        {soyMaestro ? (
          <p>
            Este teléfono tiene la llave del maestro: puede publicar en el canal TEMAS
            APOSTÓLICOS y crear grupos. Tu código de contacto ya sale marcado como maestro.
          </p>
        ) : (
          <>
            <p>
              Solo para el teléfono del maestro: pega el contenido del archivo de claves
              (el JSON que genera la herramienta de claves en la PC). Al importarla, la
              identidad de este teléfono pasa a ser la del maestro: podrás publicar en el
              canal y crear grupos. La llave se valida aquí — si la privada no corresponde
              a la pública, no se importa nada.
            </p>
            <textarea
              className="chat-entrada chat-codigo"
              value={jsonMaestro}
              onChange={(e) => setJsonMaestro(e.target.value)}
              rows={5}
              placeholder='{"nombre":"…","clavePublica":"…","clavePrivada":"…"}'
            />
            {avisoMaestro && (
              <p className={errorMaestro ? 'chat-error' : 'chat-ok'}>{avisoMaestro}</p>
            )}
            <button className="btn-primario" onClick={() => void importarMaestro()}>
              Importar la llave del maestro
            </button>
          </>
        )}
      </div>

      <div className="tarjeta">
        <h3>Estado de las vías</h3>
        <p>
          Internet:{' '}
          {vias.internet === 'ok'
            ? 'configurado'
            : vias.internet === 'error'
              ? 'sin respuesta ahora (se reintenta solo)'
              : 'sin configurar en esta versión'}
          <br />
          Cercanía Wi-Fi:{' '}
          {vias.cercania === 'activa'
            ? `activa (${vias.paresCercanos} cerca)`
            : vias.cercania === 'buscando'
              ? 'buscando…'
              : vias.cercania === 'en-pausa'
                ? 'en pausa (hay internet; se enciende sola si internet falla)'
                : vias.cercania === 'apagada'
                  ? 'apagada'
                  : 'no disponible en este dispositivo'}
        </p>
        <h3 style={{ marginTop: 14 }}>Modo de la cercanía</h3>
        <p>
          La cercanía gasta batería y recursos porque busca teléfonos por Wi-Fi y Bluetooth sin
          parar. En <strong>automática</strong> solo se enciende cuando internet no responde —
          es la recomendada.
        </p>
        <div className="selector-modo-cercania">
          {(
            [
              ['auto', 'Automática · solo sin internet'],
              ['siempre', 'Siempre activa'],
              ['nunca', 'Apagada'],
            ] as const
          ).map(([modo, etiqueta]) => (
            <button
              key={modo}
              className={servicio.modoCercania() === modo ? 'activo' : ''}
              onClick={() => {
                void servicio.fijarModoCercania(modo).then(() =>
                  setAviso('Modo de cercanía actualizado.'),
                )
              }}
            >
              {etiqueta}
            </button>
          ))}
        </div>
        {aviso && <p className="chat-ok">{aviso}</p>}
        <button
          className="btn-secundario"
          onClick={() => {
            void servicio.reiniciarCercania().then(() =>
              setAviso('Cercanía reiniciada: vuelve a buscar desde cero.'),
            )
          }}
        >
          🔄 Reiniciar cercanía
        </button>
        <p className="chat-nota">
          Si la cercanía se atasca (nadie aparece y sabes que hay alguien al lado), este botón es
          la salida: apaga y enciende la escucha sin tocar nada más.
        </p>
      </div>

      <div className="tarjeta">
        <h3>Interruptor general</h3>
        <p>
          Apagar chat detiene la cercanía y el buzón: la app vuelve a ser solo el lector, sin gasto
          de batería. Tu identidad y tus mensajes se conservan en el teléfono.
        </p>
        <button
          className="btn-secundario"
          onClick={() => {
            void servicio.desactivar().then(alVolver)
          }}
        >
          Apagar chat
        </button>
      </div>
    </div>
  )
}
