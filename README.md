# Portafolio — Mario Rodríguez Cedeño

Portafolio personal de Mario Antonio Rodríguez Cedeño, desarrollador móvil. Es un sitio
estático en HTML, CSS y JavaScript puro (sin frameworks ni dependencias; un paso de generación mínimo con Node, sin instalar nada),
presentado como un dispositivo simulado: al cargar se enciende una tablet/teléfono con su
escritorio, y desde ahí se abren el portafolio y el resto de apps.

**En vivo:** https://marcxedge.github.io/portafolio-mario-rodriguez/ (GitHub Pages, rama `main`).

## Qué hay dentro

- **Escritorio (launcher)**, que es lo primero que se ve al cargar:
  - Dos widgets: **Mi Portafolio**, el sitio en sí, con cinco pestañas (Perfil, Trayectoria,
    Proyectos, Aptitudes, Contacto), y **Mi CV**, visor del CV en PDF (ES/EN) con vista previa
    de respaldo si el PDF no carga.
  - Una barra de búsqueda, **"Pregúntame sobre mis apps"**, que abre la conversación de la Guía.
  - Tres apps: **SL Assist**, **AMobile 7** y **Lift.xto**, que abren la ficha de cada proyecto.
  - El botón **Preferencias**, que abre una ventana para elegir interfaz (Android/Apple),
    idioma y tema; los cambios se aplican al pulsar Guardar.
- **Guía**: en la primera visita llega una notificación que ofrece explicar cada app y abre una
  conversación. No vuelve a salir en ese navegador, pero se puede abrir desde la búsqueda del
  escritorio o el botón flotante de Marc.
- **Interfaz Android (Material 3) o Apple (iOS)**, **idioma ES/EN** y **tema claro/oscuro**,
  desde la barra superior o desde Preferencias.
- **Adaptación por candidatura**: con `?for=impacto` SL Assist y Unity/Blender pasan al frente.
- Desplazamiento normal de una web (rueda, barra o dedo), sin gestos propios ni cursor de mano.

## Parámetros de URL

- `?lang=es` / `?lang=en`: abre el sitio en ese idioma.
- `?for=impacto` (o `?for=impact`): adaptación por candidatura.
- `?tour=1`: abre la guía antigua de 4 pasos en lugar de la Guía.
- `?guia=c`: vuelve a mostrar la notificación de la Guía. `?guia=a` y `?guia=b` son los dos
  prototipos que se probaron (conversación directa y consejos por icono).

## Estructura

```
├── index.html            # Todo el contenido y el marco del dispositivo (una sola página)
├── site.webmanifest      # Manifiesto para instalar el sitio como app
├── css/
│   ├── bundle.css         # GENERADO con node scripts/build-css.mjs (no se edita a mano)
│   ├── fuentes.css        # Fuentes propias (Roboto, Inter, Material Symbols) en assets/fonts/
│   ├── style.css          # Estilos del contenido: tema, tarjetas, timelines, galerías, modales
│   ├── app.css            # Marco del dispositivo: barras, escritorio, apps, guía de 4 pasos
│   ├── platform.css       # Interfaz Android (Material 3) / iOS (Cupertino)
│   ├── tiendas.css        # Paletas y lenguaje de Google Play / App Store según la interfaz
│   ├── hibrido.css        # Tienda (Perfil, Proyectos) y consola de desarrollador (resto)
│   ├── responsive.css     # Puntos de corte según el ancho de la pantalla del dispositivo
│   ├── timeline.css       # Timelines como "historial de versiones" (js/timeline.js)
│   ├── apps-tabs.css      # Pestañas Apps móviles / Apps web de Proyectos (js/apps-tabs.js)
│   ├── toggles.css        # Interruptores de interfaz, idioma y tema (js/toggles.js)
│   ├── anim.css           # Animaciones de pantallas y navegación (js/anim.js)
│   ├── movimiento.css     # Transiciones entre pantallas (js/movimiento.js)
│   ├── luz.css            # Luz en los bordes y retrato con profundidad (js/luz.js)
│   ├── vitrina.css        # Capturas dentro de un teléfono y visor (js/vitrina.js)
│   ├── recorrido.css      # Recorrido guiado (js/recorrido.js)
│   ├── claro.css          # Modo claro con superficies tonales
│   ├── scroll.css         # Barra de desplazamiento con ratón o trackpad
│   ├── guia.css           # Guía del escritorio (js/guia.js)
│   ├── ajustes.css        # Botón y ventana de Preferencias (js/ajustes.js)
│   ├── escritorio.css     # Escritorio fiel a cada plataforma
│   └── textos.css         # Escala de tamaños de letra (va la última)
├── js/
│   ├── i18n.js            # Textos ES/EN y motor de traducción
│   ├── main.js            # Contenido: tema, contadores, galerías, tiras de tecnologías, ?for
│   ├── app.js             # Dispositivo: encendido, escritorio, pestañas, apps, guía de 4 pasos
│   ├── platform.js        # Elige y guarda la interfaz Android / iOS
│   ├── timeline.js        # Vista lista-detalle de los timelines
│   ├── apps-tabs.js       # Pestañas de Proyectos y alternancia Móvil/Web del título
│   ├── tactil.js          # En táctil quita los :hover pegados y deja el foco solo con teclado
│   ├── toggles.js         # Interruptores de interfaz, idioma y tema
│   ├── ajustes.js         # Ventana de Preferencias
│   ├── anim.js            # Animaciones al abrir cada pantalla
│   ├── construccion.js    # Las secciones se montan al bajar y se desmontan al subir
│   ├── luz.js             # Luz en los bordes y retrato con profundidad
│   ├── vitrina.js         # Capturas de las apps dentro de un teléfono
│   ├── recorrido.js       # Recorrido guiado de 30 segundos; enlace directo con ?recorrido=1
│   ├── movimiento.js      # Abrir desde el widget, cambio Android/Apple y tema, entrada del inicio
│   └── guia.js            # Guía: notificación y conversación de la primera visita
├── assets/
│   ├── CV_Mario_Rodriguez_ES.pdf / _EN.pdf   # CV que sirven "Descargar CV" y Mi CV
│   ├── doc/tesis-sl-assist.pdf               # Tesis de grado (enlace en el proyecto SL Assist)
│   └── img/                                  # Retrato, iconos, favicon, og-image, capturas, logos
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
