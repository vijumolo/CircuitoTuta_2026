interface Props {
  texto: string
  setTexto: (v: string) => void
  categoria: string
  setCategoria: (v: string) => void
  equipo: string
  setEquipo: (v: string) => void
  orden: 'clasificacion' | 'dorsal' | 'nombre'
  setOrden: (v: 'clasificacion' | 'dorsal' | 'nombre') => void
  soloConDiploma: boolean
  setSoloConDiploma: (v: boolean) => void
  equipos: string[]
  resultados: number
}

export default function Filtros(props: Props) {
  const {
    texto, setTexto, categoria, setCategoria, equipo, setEquipo,
    orden, setOrden, soloConDiploma, setSoloConDiploma, equipos, resultados,
  } = props

  const limpiar = () => {
    setTexto('')
    setCategoria('TODAS')
    setEquipo('TODOS')
    setSoloConDiploma(false)
  }

  const hayFiltros = texto !== '' || categoria !== 'TODAS' || equipo !== 'TODOS' || soloConDiploma

  return (
    <section className="filtros" aria-label="Filtros de la clasificación">
      <div className="filtros__fila">
        <label className="campo campo--buscador">
          <span className="campo__etiqueta">Buscar</span>
          <input
            type="search"
            value={texto}
            placeholder="Nombre, dorsal o equipo…"
            onChange={(e) => setTexto(e.target.value)}
          />
        </label>

        <label className="campo">
          <span className="campo__etiqueta">Categoría</span>
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="TODAS">Todas</option>
            <option value="ELITE">Elite</option>
            <option value="SUB23">Sub 23</option>
          </select>
        </label>

        <label className="campo">
          <span className="campo__etiqueta">Equipo</span>
          <select value={equipo} onChange={(e) => setEquipo(e.target.value)}>
            <option value="TODOS">Todos los equipos</option>
            {equipos.map((eq) => (
              <option key={eq} value={eq}>
                {eq}
              </option>
            ))}
          </select>
        </label>

        <label className="campo">
          <span className="campo__etiqueta">Ordenar por</span>
          <select
            value={orden}
            onChange={(e) => setOrden(e.target.value as Props['orden'])}
          >
            <option value="clasificacion">Posición en la etapa</option>
            <option value="dorsal">Dorsal</option>
            <option value="nombre">Nombre</option>
          </select>
        </label>
      </div>

      <div className="filtros__pie">
        <label className="interruptor">
          <input
            type="checkbox"
            checked={soloConDiploma}
            onChange={(e) => setSoloConDiploma(e.target.checked)}
          />
          <span>Solo con diploma</span>
        </label>

        <div className="filtros__conteo">
          <strong>{resultados}</strong> {resultados === 1 ? 'clasificado' : 'clasificados'}
          {hayFiltros && (
            <button className="boton boton--texto" onClick={limpiar}>
              Limpiar filtros
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
