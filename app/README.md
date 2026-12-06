# Circuito Tuta 2026 — Clasificación y Diplomas Virtuales

App web responsiva que publica la clasificación del **XXVII Circuito Ciclístico
Nacional "Ángel Miguel Sanabria" 2026** (Tuta - Boyacá) y el **diploma virtual**
de cada deportista.

## Fuente de los datos

Todo el contenido proviene literalmente de dos archivos:

| Archivo | Contenido |
|---|---|
| `../ETAPA.pdf` | Clasificación de la etapa (puesto, dorsal, nombre, equipo, categoría, tiempo) |
| `../DIPLOMAS.pdf` | 64 diplomas emitidos (una página por deportista) |

No se inventa ni se completa ningún dato. Un dato ausente en el PDF se muestra
como `—` o como diploma no emitido.

## Regenerar los datos

```bash
python ../build_data.py     # -> public/data/riders.json
python ../build_assets.py   # -> public/data/diploma-geometry.json, public/assets/, public/diplomas/
python ../verify.py         # coteja la app contra ETAPA.pdf y DIPLOMAS.pdf
```

`verify.py` falla si algún campo de la app difiere del PDF original.

## Desarrollo

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Estructura

```
public/data/riders.json           68 filas de la clasificación + su diploma
public/data/diploma-geometry.json  geometría de texto de las 64 páginas de diploma
public/assets/diploma-bg.png       placa del diploma (logos + foto) sin texto
public/assets/tahoma.woff2         Tahoma incrustada en el PDF original
public/diplomas/dorsal-N.pdf       diploma descargable de cada deportista
src/components/Diploma.tsx         modal con el diploma virtual (SVG)
src/components/Filtros.tsx         filtros de búsqueda
src/components/Clasificacion.tsx   tabla (escritorio) y tarjetas (móvil)
```

## Publicación

`vercel.json` define el build (`npm run build` → `dist`) y las cabeceras de
caché para assets, diplomas y datos.
