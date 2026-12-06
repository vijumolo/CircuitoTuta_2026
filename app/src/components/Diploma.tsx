import { useEffect } from 'react'
import type { Rider, Geometria } from '../types'

const PLACA_W = 792
const PLACA_H = 612

/**
 * Reproduce el diploma virtual de un competidor.
 * La placa gráfica (logos + fotografía) es la imagen extraída del PDF y el
 * texto se dibuja en SVG con la geometría exacta (x, línea base, tamaño,
 * color) de cada span de la página original.
 */
export default function Diploma({
  rider,
  geometria,
  onClose,
}: {
  rider: Rider
  geometria: Geometria
  onClose: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const pagina = rider.diploma?.page
  const spans = pagina ? (geometria[String(pagina)] ?? []) : []
  const base = import.meta.env.BASE_URL

  return (
    <div
      className="diploma__overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Diploma de ${rider.nombre}`}
      onClick={onClose}
    >
      <div className="diploma" onClick={(e) => e.stopPropagation()}>
        <div className="diploma__barra">
          <div className="diploma__ident">
            <strong>{rider.nombre}</strong>
            <span>
              Dorsal {rider.dorsal} · {rider.equipo}
            </span>
          </div>
          <div className="diploma__acciones">
            <a
              className="boton boton--primario"
              href={`${base}diplomas/dorsal-${rider.dorsal}.pdf`}
              download
              target="_blank"
              rel="noreferrer"
            >
              Descargar diploma (PDF)
            </a>
            <button
              className="boton boton--icono"
              onClick={onClose}
              aria-label="Cerrar diploma"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="diploma__placa">
          <div className="diploma__lienzo">
            <div
              className="diploma__fondo"
              style={{ backgroundImage: `url(${base}assets/diploma-bg.png)` }}
              role="img"
              aria-label="Placa del diploma: XXVII Circuito Ciclístico Nacional, Tuta 2026"
            />
            <svg
              className="diploma__texto"
              viewBox={`0 0 ${PLACA_W} ${PLACA_H}`}
              aria-hidden="true"
              preserveAspectRatio="none"
            >
              {spans.map((s, i) => (
                <text
                  key={i}
                  x={s.x0}
                  y={s.baseline}
                  fill={s.color}
                  fontSize={s.size}
                  fontWeight={s.bold ? 700 : 400}
                  xmlSpace="preserve"
                >
                  {s.text}
                </text>
              ))}
            </svg>
          </div>
        </div>

        <p className="diploma__nota">
          Diploma reconstruido desde la página {pagina} de <strong>DIPLOMAS.pdf</strong>. Posición
          y tiempo reproducen el documento original.
        </p>
      </div>
    </div>
  )
}
