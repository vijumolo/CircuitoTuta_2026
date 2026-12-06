# App — Circuito Tuta 2026

Esta carpeta contiene la aplicación que se publica en
**https://circuitotuta-2026.vercel.app**

Stack: Vite + React + TypeScript. Sin dependencias de UI externas.

## Comandos

```bash
npm ci
npm run dev       # servidor de desarrollo
npm run build     # genera dist/
npm run preview   # sirve dist/ localmente
```

El build completo (el que corre Vercel) está en el `vercel.json` de la raíz del
repositorio.

## Código

| Archivo | Responsabilidad |
|---|---|
| `src/types.ts` | Interfaces de los datos y tipo `Geometria` |
| `src/utils.ts` | `normalizar()` — búsqueda sin tildes ni mayúsculas |
| `src/App.tsx` | Carga los JSON, aplica filtros, calcula el resumen, abre el modal |
| `src/components/Filtros.tsx` | Buscador, categoría, equipo y criterio de orden |
| `src/components/Clasificacion.tsx` | Tabla para escritorio y tarjetas para móvil, desde los mismos datos |
| `src/components/Diploma.tsx` | Modal con el diploma virtual en SVG |
| `src/index.css` | Paleta (amarillo, gris, lila) y layout responsivo |

## Datos (generados)

| Ruta | Contenido |
|---|---|
| `public/data/riders.json` | 68 filas de `ETAPA.pdf` con el estado y su diploma |
| `public/data/diploma-geometry.json` | Geometría de texto de las 64 páginas de `DIPLOMAS.pdf` |
| `public/assets/diploma-bg.png` | Placa del diploma (logos + foto), sin texto |
| `public/assets/*.png` | Logos del evento |
| `public/assets/tahoma.woff2` | Fuente incrustada en el PDF original, en WOFF2 |
| `public/diplomas/dorsal-N.pdf` | Diploma descargable de cada deportista |

Estos archivos **se generan**, no se editan a mano. La app solo los lee.

## Reglas que no se rompen

1. **Ningún dato se inventa.** Todo lo que se muestra sale literal de
   `docs/ETAPA.pdf` y `docs/DIPLOMAS.pdf`. Lo que el PDF no tiene se muestra
   como `—` o "no emitido".
2. **Solo se listan los que finalizaron.** DNF y DNS no aparecen en los
   listados, pero sí permanecen en `riders.json` con su estado original.
3. **El diploma es una reproducción fiel**, no un rediseño: la placa es la
   imagen del PDF y el texto va en SVG con las coordenadas reales de cada span.
4. **La paleta de la app no toca el diploma.** Son dos capas distintas.
