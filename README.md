# Portafolio — Mario Rodríguez Cedeño

Portafolio personal de Mario Antonio Rodríguez Cedeño, desarrollador móvil. Es un sitio
estático en HTML, CSS y JavaScript puro (sin frameworks ni dependencias; un paso de generación mínimo con Node, sin instalar nada),
presentado como un dispositivo simulado: al cargar se enciende una tablet/teléfono con su
escritorio, y desde ahí se abren el portafolio y el resto de apps.

**En vivo:** https://marcxedge.github.io/portafolio-mario-rodriguez/ (GitHub Pages, rama `main`).

## Qué hay dentro

- **Escritorio (launcher)** con seis apps:
  - **Mi Portafolio**: el sitio en sí, con cinco pestañas (Inicio, Trayectoria, Proyectos,
    Aptitudes, Contacto).
  - **Mi CV**: visor del CV en PDF (ES/EN) con vista previa de respaldo si el PDF no carga.
  - **SL Assist**, **AMobile 7** y **Lift.xto**: abren la ficha de cada proyecto.
- Entra **directo en Mi Portafolio**; en la primera visita, un aviso señala el botón de inicio que lleva al escritorio. La guía de 4 pasos sigue disponible con `?tour=1`.
- **Idioma ES/EN** y **tema claro/oscuro**, desde la barra superior o el escritorio.
- **Adaptación por candidatura**: con `?for=impacto` SL Assist y Unity/Blender pasan al frente.
- Desplazamiento normal de una web (rueda, barra o dedo), sin gestos propios ni cursor de mano.

## Estructura

```
├── index.html            # Todo el contenido y el marco del dispositivo (una sola página)
├── css/
│   ├── bundle.css         # GENERADO con node scripts/build-css.mjs (no se edita a mano)
│   ├── fuentes.css        # Fuentes propias (Roboto, Inter, Material Symbols) en assets/fonts/
│   ├── style.css          # Estilos del contenido: tema, tarjetas, timelines, galerías, modales
│   └── app.css            # Estilos del dispositivo: marco, barras, escritorio, apps, guía
├── js/
│   ├── i18n.js            # Textos ES/EN y motor de traducción
│   ├── main.js            # Interacciones del contenido: tema, timelines, galerías, tiras de tecnologías
│   └── app.js             # Interacciones del dispositivo: encendido, escritorio, guía, apps, pestañas
├── assets/
│   ├── CV_Mario_Rodriguez_ES.pdf / _EN.pdf   # CV que sirven "Descargar CV" y Mi CV
│   ├── doc/tesis-sl-assist.pdf               # Tesis de grado (enlace en el proyecto SL Assist)
│   └── img/                                  # Retrato, iconos, capturas de proyectos, logos
│       └── stack/                            # Logos de tecnologías (Devicon, licencia MIT)
├── scripts/              # build-css.mjs, update-csp.mjs y check.mjs (Node, sin dependencias)
├── 404.html, sitemap.xml
├── README.md
└── HANDOFF.md            # Contexto detallado para retomar el proyecto
```

## Cómo verlo en local

Sirve la carpeta con cualquier servidor estático (abrir `index.html` directamente funciona,
pero los visores de PDF se comportan mejor servidos):

```bash
python -m http.server 8080
# luego abre http://localhost:8080/
```

## Actualizar contenido

- **Textos**: casi todo el texto visible está en `js/i18n.js`, en español (`es`) e inglés (`en`).
  Cambia los dos idiomas a la vez.
- **CV**: reemplaza `assets/CV_Mario_Rodriguez_ES.pdf` y `_EN.pdf`, y regenera las vistas previas
  `assets/img/cv-es.webp` y `cv-en.webp`.
- **Proyectos**: cada ficha vive en `index.html` (`#project-tesis`, `#project-amobile`,
  `#project-liftxto`); las apps del escritorio la clonan, así que basta con editarla ahí.
- **Colores**: variables CSS en `:root` de `css/style.css`.
- **CSS**: edita `css/*.css` y ejecuta `node scripts/build-css.mjs` (regenera `css/bundle.css` y el `?v=`).
- **CSP**: si cambias el `<script>` o el `<style>` en línea de `index.html`, ejecuta
  `node scripts/update-csp.mjs`. No uses `style="..."` ni `onclick=` en el HTML.
- **Comprobar antes de subir**: `node scripts/check.mjs` (lo mismo corre en cada PR).

Para la arquitectura, las convenciones y el historial, ver [HANDOFF.md](HANDOFF.md).
