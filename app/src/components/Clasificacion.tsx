import type { Rider } from '../types'

/**
 * El PDF escribe la categoría con mayúsculas y minúsculas variables
 * ("Elite", "ELITE", "sub23"). Se muestra siempre igual, conservando el
 * valor original en los datos.
 */
function etiquetaCategoria(c: string): string {
  return c.toUpperCase() === 'ELITE' ? 'Elite' : 'Sub 23'
}

export default function Clasificacion({
  riders,
  onSelect,
}: {
  riders: Rider[]
  onSelect: (r: Rider) => void
}) {
  if (riders.length === 0) {
    return (
      <p className="vacio">
        Ningún clasificado coincide con los filtros aplicados.
      </p>
    )
  }

  return (
    <>
      {/* Tabla para pantallas anchas */}
      <div className="tabla-envoltura">
        <table className="tabla">
          <thead>
            <tr>
              <th scope="col" className="num">Puesto</th>
              <th scope="col" className="num">Dorsal</th>
              <th scope="col">Nombre</th>
              <th scope="col">Equipo</th>
              <th scope="col">Categoría</th>
              <th scope="col">Tiempo</th>
              <th scope="col">Diploma</th>
            </tr>
          </thead>
          <tbody>
            {riders.map((r) => (
              <tr
                key={r.dorsal}
                className={r.posicion && r.posicion <= 3 ? 'fila--podio' : undefined}
              >
                <td className="num">
                  <span
                    className={`puesto ${r.posicion && r.posicion <= 3 ? 'puesto--oro' : 'puesto--clasificado'}`}
                  >
                    {r.posicion ?? r.puesto}
                  </span>
                </td>
                <td className="num">{r.dorsal}</td>
                <td className="celda-nombre">{r.nombre}</td>
                <td className="celda-equipo">{r.equipo || '—'}</td>
                <td>
                  <span className={`categoria categoria--${r.categoria.toLowerCase()}`}>
                    {etiquetaCategoria(r.categoria)}
                  </span>
                </td>
                <td className="celda-tiempo">{r.tiempo}</td>
                <td>
                  {r.diploma ? (
                    <button className="boton boton--diploma" onClick={() => onSelect(r)}>
                      Ver diploma
                    </button>
                  ) : (
                    <span className="sin-diploma" title="No hay diploma emitido para este dorsal">
                      No emitido
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tarjetas para móviles */}
      <ul className="tarjetas">
        {riders.map((r) => (
          <li
            key={r.dorsal}
            className={`tarjeta ${r.posicion && r.posicion <= 3 ? 'tarjeta--podio' : ''}`}
          >
            <div className="tarjeta__cabeza">
              <span
                className={`puesto ${r.posicion && r.posicion <= 3 ? 'puesto--oro' : 'puesto--clasificado'}`}
              >
                {r.posicion ?? r.puesto}
              </span>
              <span className="tarjeta__dorsal">#{r.dorsal}</span>
              <span className={`categoria categoria--${r.categoria.toLowerCase()}`}>
                {etiquetaCategoria(r.categoria)}
              </span>
            </div>
            <h3 className="tarjeta__nombre">{r.nombre}</h3>
            <p className="tarjeta__equipo">{r.equipo || '—'}</p>
            <div className="tarjeta__pie">
              <span className="tarjeta__dato">
                <em>Tiempo</em> {r.tiempo}
              </span>
            </div>
            {r.diploma ? (
              <button className="boton boton--primario boton--ancho" onClick={() => onSelect(r)}>
                Ver diploma
              </button>
            ) : (
              <p className="tarjeta__sin-diploma">Sin diploma emitido</p>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
