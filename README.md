# Circuito Tuta 2026 — Clasificación y Diplomas Virtuales

App web responsiva con la clasificación del **XXVII Circuito Ciclístico Nacional
"Ángel Miguel Sanabria" 2026** (Tuta - Boyacá) y el **diploma virtual** de cada
deportista clasificado.

🌐 **https://circuitotuta-2026.vercel.app**

## Estructura del repositorio

```
vercel.json          Configuración de build y cabeceras de caché (raíz)
docs/                PDFs fuente y Diplomas originales (procedencia del dato)
app/                 La app: Vite + React + TypeScript  ← se despliega esto
data/                Extracción de la app anterior (se conserva como histórico)
index.html app.js style.css logo-tct.png
                     App estática anterior (se conserva como histórico)
```

El proyecto de Vercel sirve `app/dist`, que se genera con:

```bash
cd app
npm ci
npm run build
```

## La app

```
app/src/types.ts                     Interfaces y tipo Geometria
app/src/utils.ts                     normalizar() para búsquedas sin tildes
app/src/App.tsx                      Carga de datos, filtros, resumen, modal
app/src/components/Filtros.tsx       Buscador, categoría, equipo y orden
app/src/components/Clasificacion.tsx Tabla (escritorio) y tarjetas (móvil)
app/src/components/Diploma.tsx       Modal con el diploma virtual en SVG
app/public/data/riders.json          68 filas de ETAPA.pdf + su diploma
app/public/data/diploma-geometry.json Geometría de texto de las 64 páginas
app/public/assets/                   Placa del diploma, logos, fuente Tahoma
app/public/diplomas/dorsal-N.pdf      Diploma descargable por deportista
```

### De dónde salen los datos

| Archivo | Qué aporta |
|---|---|
| `docs/ETAPA.pdf` | Clasificación de la etapa (puesto, dorsal, nombre, equipo, categoría, tiempo) |
| `docs/DIPLOMAS.pdf` | 64 diplomas emitidos, uno por página |

**Ningún dato se inventa.** Lo que el PDF no tiene se muestra como `—` o como
"no emitido". Los 42 deportistas que finalizaron son los únicos listados; DNF y
DNS quedan fuera de los listados, aunque permanecen en `riders.json` con su
estado original.

### El diploma virtual

No es una imagen: la placa (logos + fotografía) es una imagen extraída del PDF
original y el texto se dibuja en **SVG** con la geometría exacta —`x0`, línea
base, tamaño y color— de cada span de la página original, en la **misma
Tipografía Tahoma que incrustó el PDF**. Por eso el diploma se ve idéntico al
documento y sigue siendo nítido a cualquier zoom.

### Regenerar los datos

```bash
cd app
npm ci
npm run dev
```

Los scripts que extraen y verifican los datos viven fuera del repo (el
directorio de trabajo local del proyecto) y siguen estas reglas:

- La tabla se parsea **por coordenadas**: `pdftotext -layout` desalinea las
  columnas y produce datos falsos.
- Cada página de diploma se empareja con su dorsal y se coteja contra el PDF.
- La verificación compara la app contra los PDF **campo por campo** y falla si
  algo no cuadra.

## Publicación

Cada `push` a `main` dispara el despliegue en Vercel. La configuración de build
está en `vercel.json` (raíz), porque el proyecto de Vercel sirve el resultado
de `app/dist`.
