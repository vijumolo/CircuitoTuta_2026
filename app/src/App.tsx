import { useEffect, useMemo, useState } from 'react'
import type { Datos, Geometria, Rider } from './types'
import Diploma from './components/Diploma'
import Filtros from './components/Filtros'
import Clasificacion from './components/Clasificacion'
import { normalizar } from './utils'

type Orden = 'clasificacion' | 'dorsal' | 'nombre'

export default function App() {
  const [datos, setDatos] = useState<Datos | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [seleccionado, setSeleccionado] = useState<Rider | null>(null)

  const [texto, setTexto] = useState('')
  const [categoria, setCategoria] = useState('TODAS')
  const [equipo, setEquipo] = useState('TODOS')
  const [orden, setOrden] = useState<Orden>('clasificacion')
  const [soloConDiploma, setSoloConDiploma] = useState(false)

  useEffect(() => {
    const base = import.meta.env.BASE_URL
    Promise.all([
      fetch(`${base}data/riders.json`).then((r) => {
        if (!r.ok) throw new Error(`riders.json: HTTP ${r.status}`)
        return r.json()
      }),
      fetch(`${base}data/diploma-geometry.json`).then((r) => {
        if (!r.ok) throw new Error(`diploma-geometry.json: HTTP ${r.status}`)
        return r.json()
      }),
    ])
      .then(([d, g]: [Omit<Datos, 'geometria'>, Geometria]) => {
        setDatos({ ...d, geometria: g })
      })
      .catch((e) => setError(String(e)))
  }, [])

  // Solo se listan los deportistas que finalizaron la etapa.
  // DNF y DNS quedan fuera de los listados (siguen en riders.json).
  const clasificados = useMemo(
    () => (datos ? datos.riders.filter((r) => r.estado === 'FINALIZADO') : []),
    [datos],
  )

  const equipos = useMemo(() => {
    if (!datos) return []
    return [...new Set(clasificados.map((r) => r.equipo).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, 'es'),
    )
  }, [clasificados])

  const filtrados = useMemo(() => {
    const t = normalizar(texto)
    // Cada palabra de la búsqueda debe aparecer (coincidencia "y").
    const terms = t.split(/\s+/).filter(Boolean)
    const lista = clasificados.filter((r) => {
      if (terms.length) {
        // Se incluyen las palabras clave para poder buscar "dorsal 68".
        const heno = normalizar(
          `${r.nombre} ${r.equipo} ${r.dorsal} dorsal ${r.categoria}`,
        )
        if (!terms.every((term) => heno.includes(term))) return false
      }
      if (categoria !== 'TODAS' && r.categoria.toUpperCase() !== categoria) return false
      if (equipo !== 'TODOS' && r.equipo !== equipo) return false
      if (soloConDiploma && !r.diploma) return false
      return true
    })

    return lista.sort((a, b) => {
      if (orden === 'dorsal') return a.dorsal - b.dorsal
      if (orden === 'nombre') return a.nombre.localeCompare(b.nombre, 'es')
      // Orden de clasificación: por puesto.
      if (a.posicion && b.posicion) return a.posicion - b.posicion
      return a.dorsal - b.dorsal
    })
  }, [clasificados, texto, categoria, equipo, orden, soloConDiploma])

  const resumen = useMemo(() => {
    if (!datos) return null
    return {
      clasificados: clasificados.length,
      conDiploma: clasificados.filter((r) => r.diploma).length,
      equipos: equipos.length,
      elites: clasificados.filter((r) => r.categoria.toUpperCase() === 'ELITE').length,
      sub23: clasificados.filter((r) => r.categoria.toUpperCase() === 'SUB23').length,
    }
  }, [datos, clasificados, equipos])

  const base = import.meta.env.BASE_URL

  if (error) {
    return (
      <div className="cargando">
        <p className="cargando__error">No se pudieron cargar los datos del evento.</p>
        <code>{error}</code>
      </div>
    )
  }

  if (!datos || !resumen) {
    return (
      <div className="cargando">
        <div className="cargando__spinner" />
        <p>Cargando clasificación del Circuito Tuta 2026…</p>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="hero">
        <div className="hero__logos">
          <img src={`${base}assets/tuta.png`} alt="Tuta Boy 2026" />
          <img src={`${base}assets/header.png`} alt="XXVII Circuito Ciclístico Nacional" />
          <img src={`${base}assets/tct.png`} alt="TCT" />
        </div>
        <div className="hero__titulo">
          <h1>{datos.evento.titulo}</h1>
          <p className="hero__sede">
            {datos.evento.sede} {datos.evento.anio} · {datos.evento.clasificacion}
          </p>
        </div>
        <dl className="hero__stats">
          <div>
            <dt>Distancia total</dt>
            <dd>{datos.evento.distanciaTotal}</dd>
          </div>
          <div>
            <dt>Vel. promedio</dt>
            <dd>{datos.evento.velocidadPromedio}</dd>
          </div>
          <div>
            <dt>Tiempo del primero</dt>
            <dd>{datos.evento.tiempoDelPrimero}</dd>
          </div>
          <div>
            <dt>Categoría</dt>
            <dd>{datos.evento.categoriaGeneral}</dd>
          </div>
        </dl>
      </header>

      <main className="contenido">
        <section className="resumen" aria-label="Resumen del evento">
          <div className="resumen__item">
            <span className="resumen__valor">{resumen.clasificados}</span>
            <span className="resumen__etiqueta">Clasificados</span>
          </div>
          <div className="resumen__item">
            <span className="resumen__valor">{resumen.conDiploma}</span>
            <span className="resumen__etiqueta">Con diploma</span>
          </div>
          <div className="resumen__item">
            <span className="resumen__valor">{resumen.equipos}</span>
            <span className="resumen__etiqueta">Equipos</span>
          </div>
          <div className="resumen__item">
            <span className="resumen__valor">{resumen.elites}</span>
            <span className="resumen__etiqueta">Elite</span>
          </div>
          <div className="resumen__item">
            <span className="resumen__valor">{resumen.sub23}</span>
            <span className="resumen__etiqueta">Sub 23</span>
          </div>
        </section>

        <Filtros
          texto={texto}
          setTexto={setTexto}
          categoria={categoria}
          setCategoria={setCategoria}
          equipo={equipo}
          setEquipo={setEquipo}
          orden={orden}
          setOrden={setOrden}
          soloConDiploma={soloConDiploma}
          setSoloConDiploma={setSoloConDiploma}
          equipos={equipos}
          resultados={filtrados.length}
        />

        <Clasificacion riders={filtrados} onSelect={setSeleccionado} />
      </main>

      <footer className="pie">
        <p>
          Datos extraídos de <strong>{datos.evento.fuenteEtapa}</strong> (clasificación) y{' '}
          <strong>{datos.evento.fuenteDiplomas}</strong> (diplomas).
        </p>
        <p>
          {datos.evento.ciudad} · Diplomas emitidos el {datos.evento.fechaDiplomas}
        </p>
      </footer>

      {seleccionado?.diploma && (
        <Diploma
          rider={seleccionado}
          geometria={datos.geometria}
          onClose={() => setSeleccionado(null)}
        />
      )}
    </div>
  )
}
