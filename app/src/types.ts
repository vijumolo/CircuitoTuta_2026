export type Estado = 'FINALIZADO' | 'DNF' | 'DNS'

export interface Diploma {
  page: number
  dorsal: number
  nombre: string
  equipo: string
  categoria: string
  posicionRaw: string
  tiempo: string
  fecha: string
}

export interface Rider {
  dorsal: number
  nombre: string
  equipo: string
  categoria: string
  puesto: string
  vuelt: number | string
  tiempo: string
  estado: Estado
  posicion: number | null
  diploma: Diploma | null
}

export interface Evento {
  titulo: string
  sede: string
  anio: string
  clasificacion: string
  categoriaGeneral: string
  distanciaTotal: string
  velocidadPromedio: string
  tiempoDelPrimero: string
  ciudad: string
  fechaDiplomas: string
  fuenteEtapa: string
  fuenteDiplomas: string
}

export interface Datos {
  evento: Evento
  assets: Record<string, string>
  riders: Rider[]
  geometria: Geometria
}

/** One text span of a diploma page, with its exact PDF geometry. */
export interface Span {
  text: string
  x0: number
  baseline: number
  y0: number
  size: number
  color: string
  bold: boolean
  role: string
}

export type Geometria = Record<string, Span[]>
