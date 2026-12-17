# Contexto del proyecto — Portafolio Mario Rodríguez

> Este documento existe para que una nueva sesión de Claude Code (en otra máquina, otro IDE)
> pueda retomar este proyecto sin perder contexto. Resume qué es el proyecto, cómo está
> organizado, las reglas de trabajo (ramas, publicación) y el historial de lo que se ha
> hecho hasta ahora. Actualízalo cuando termines un bloque de trabajo importante.
>
> Última revisión: 10 de diciembre de 2026, contra `main` en `6072c5b`.

## Qué es esto

Portafolio personal de Mario Antonio Rodríguez Cedeño — Desarrollador Móvil (Flutter, React
Native, Android, iOS) con experiencia en Edge AI/Machine Learning. Es un sitio estático (HTML +
CSS + JS puro, sin frameworks ni dependencias, con un paso de generación mínimo en Node) presentado como un **app-shell**: el sitio completo
vive dentro de un marco de tablet/teléfono simulado (barra de estado, barra de apps, pestañas
inferiores, escritorio con iconos, botón físico lateral), como si fuera un dispositivo real.

- **Repo**: `https://github.com/marcxedge/portafolio-mario-rodriguez` (público)
- **Sitio en vivo**: `https://marcxedge.github.io/portafolio-mario-rodriguez/` (GitHub Pages,
  sirve desde la rama `main`, carpeta `/`)
- **Dueño/Git user**: Mario Rodríguez — email `marior8488@gmail.com`
- **GitHub CLI (`gh`)**: en una máquina nueva hay que correr `gh auth login` si no está
  autenticado.

## Estructura de archivos

```
├── index.html          # Todo el contenido y estructura del sitio (muy largo, una sola página)
├── css/                  # Las hojas de css/*.css (salvo bundle.css) son la FUENTE que se edita
│   ├── bundle.css        # GENERADO (node scripts/build-css.mjs): une y minifica las hojas; es lo
│   │                      #   único que enlaza index.html. No se edita a mano.
│   ├── fuentes.css       # @font-face de Roboto, Inter y Material Symbols (autohospedadas)
│   ├── style.css        # Estilos "de contenido": tema claro/oscuro, tipografía, tarjetas,
│   │                     #   timelines, galerías, tiras de tecnologías, modales
│   └── app.css           # Estilos del "app-shell": marco del dispositivo, barra de estado,
│                          #   barra de apps, tabbar, escritorio, guía inicial, apps del
│                          #   escritorio (visores de PDF, fichas de proyecto)
├── js/
│   ├── i18n.js            # Diccionario de traducciones ES/EN + motor de aplicación
│   │                       #   (data-i18n, data-i18n-html, data-i18n-attr) + I18N_CV_PATHS
│   ├── main.js              # Interacciones del CONTENIDO: tema, idioma, scroll reveal,
│   │                         #   contadores, typing, timelines, navegación de proyectos,
│   │                         #   galerías y lightbox, "Ver más", tiras de tecnologías y su
│   │                         #   modal (TECH_PROYECTOS/TECH_LOGOS/TECH_NOMBRES), ?for=impacto
│   └── app.js                 # Interacciones del APP-SHELL: encendido, escritorio, guía
│                               #   inicial, pestañas, apps del escritorio, barra de estado
├── scripts/              # Node, sin dependencias (ver "Rendimiento, seguridad y calidad")
│   ├── build-css.mjs     #   genera css/bundle.css y el ?v= del enlace en index.html
│   ├── update-csp.mjs    #   recalcula los hashes de la CSP (meta de index.html)
│   └── check.mjs         #   comprobaciones del sitio (también las corre .github/workflows/check.yml)
├── 404.html / sitemap.xml
├── assets/
│   ├── fonts/            # woff2 de Roboto, Inter y Material Symbols (OFL / Apache 2.0)
│   ├── CV_Mario_Rodriguez_ES.pdf   # CV en español — "Descargar CV" y Mi CV lo sirven en ES
│   ├── CV_Mario_Rodriguez_EN.pdf   # CV en inglés — lo sirven cuando el sitio está en EN
│   │                                #   (la fuente original de los PDF está en
│   │                                #   Documents\CV ESPAÑA\ en la máquina de Mario)
│   ├── doc/tesis-sl-assist.pdf      # Tesis de grado, enlazada desde la ficha de SL Assist
│   └── img/
│       ├── profile.webp              # Retrato (900 px); profile-480.webp para el hero y
│       │                              #   profile-96.webp para avatares: NO usar el grande en miniaturas
│       ├── cv-es.webp / cv-en.webp   # Vista previa del CV (respaldo si el PDF no carga)
│       ├── icon-*.svg / icon-*.webp  # Iconos de las apps del escritorio
│       ├── logo-*.webp               # Logos de empresas, universidades y certificadores
│       ├── project/ amobile/ lift-xto/  # Capturas de SL Assist, AMobile 7 y Lift.xto
│       ├── stack/                    # Logos de tecnologías de Devicon (MIT, ver LICENSE-devicon.txt)
│       └── store/                    # Insignias de Google Play / App Store
├── README.md            # Resumen del sitio y cómo actualizar contenido
└── HANDOFF.md            # Este archivo
```

No hay `package.json` ni dependencias. Desde diciembre de 2026 hay **un paso de generación mínimo con
Node** (sin instalar nada): si tocas `css/*.css` ejecuta `node scripts/build-css.mjs`; si cambias el
`<script>` o el `<style>` en línea de `index.html` ejecuta `node scripts/update-csp.mjs`; y antes de
subir, `node scripts/check.mjs`. Si olvidas uno, `check.mjs` (y el flujo de GitHub) falla. Sigue siendo
HTML/CSS/JS servido directo. Para verlo localmente basta un servidor estático, por ejemplo:

```bash
python -m http.server 8080
# luego abrir http://localhost:8080/
```

Interfaz Android / iOS y color dinámico (`js/platform.js` + `css/platform.css`):
- `data-platform="android" | "ios"` en `<html>` cambia la piel del dispositivo: Material 3
  (píldora tras el icono de la pestaña activa, ripple, iconos redondos, FAB cuadrado) o
  Cupertino (título centrado, tab bar translúcida, botones de esquina redondeada, squircles,
  barra indicadora de inicio). Se elige con el botón del logo (`#platformToggle`, también en el
  escritorio y en las apps) y se guarda en `localStorage` (`mr-platform`); la primera vez se
  detecta por el navegador (Apple → iOS, resto → Android).
- Al abrir una app del escritorio (`mockapp:open`, lo emite `app.js`) el acento se calcula a
  partir del color dominante de su icono y se ajusta al tema; al cerrarla vuelve al azul.
  `--accent` está registrado con `@property` para que la transición sea suave.

Parámetros de URL útiles:
- `?lang=es` / `?lang=en` fija el idioma al entrar (`i18nGetUrlLang` en `i18n.js`).
- `?tour=1` abre la guía antigua de 4 pasos en lugar de la Guía (sin el parámetro se entra en
  el escritorio y, en la primera visita, llega la notificación de la Guía).
- `?guia=c` vuelve a mostrar la notificación de la Guía; `?guia=a` y `?guia=b` son los dos
  prototipos descartados (conversación directa y consejos por icono), aún funcionales.
- `?for=impacto` (o `?for=impact`) activa la adaptación por candidatura (ver abajo).

Caché: al cambiar un archivo CSS o JS, subir su `?v=N` en `index.html` (solo en los recursos
que toca cada PR).

## Sistema de traducción (i18n)

- `js/i18n.js` define `I18N_TRANSLATIONS = { es: {...}, en: {...} }` con un objeto por idioma,
  organizado por secciones (`launcher`, `hero`, `skills`, `tour`, `projectsSection`, etc.).
- En el HTML:
  - `data-i18n="clave.anidada"` → reemplaza `textContent`.
  - `data-i18n-html="clave.anidada"` → reemplaza `innerHTML` (permite negritas, etc. dentro
    del texto traducido).
  - `data-i18n-attr="attr:clave;attr2:clave2"` → traduce atributos (ej. `aria-label`, `title`,
    `content` de meta tags).
- El toggle de idioma (botón `EN`/`ES` en la barra de apps y su réplica en el escritorio)
  dispara el evento `i18n:changed`, al que varias partes de `app.js` y `main.js` están
  suscritas para re-renderizar contenido dinámico (reloj, visores, apps abiertas, etc.).
- Desde JS se lee el diccionario con `window.I18N.get(lang, 'clave')` y se reaplica con
  `window.I18N.apply(lang)`. Es lo que usan la guía inicial y el visor de Mi CV.
  Código más antiguo usa el patrón `en() ? 'texto inglés' : 'texto español'` directamente;
  para contenido nuevo es preferible añadir claves al diccionario.

## Arquitectura del app-shell (`index.html` + `app.css` + `app.js`)

Estructura DOM (simplificada), de afuera hacia adentro:

```
.stage                        → centra todo en la ventana
  .device-wrap                → contenedor relativo; aquí vive el botón físico lateral
    .device (.is-home)        → el "marco" del dispositivo (borde grueso, bordes redondeados)
      .device-screen          → la "pantalla" real, con su propio radio de esquina
                                 independiente del marco (ver nota de bordes redondeados abajo)
        .boot-screen           → pantalla negra de "encendido", solo al cargar la página
        .splash                → splash heredado; hoy queda siempre en .is-done (no se usa)
        .statusbar              → hora + batería (real si el navegador la expone), fijo arriba
        .appbar                  → volver al escritorio + marca + idioma/tema + Descargar CV
        .screens                  → las 5 secciones, cada una con su .screen-scroll interno:
                                     #inicio, #proyecto, #experiencia, #habilidades, #contacto
        .tabbar                   → Perfil · Trayectoria · Proyectos · Aptitudes · Contacto
        .to-top                   → botón de volver arriba dentro de la pantalla activa
        .tour (#tour)             → guía inicial (foco + tarjeta con pasos)
        .mockapp (#mockApp)       → pantalla donde se abren las apps del escritorio
        .launcher (#launcher)     → escritorio: reloj, fecha, chips de idioma/tema, iconos
    .home-btn (#homeBtn)        → botón físico lateral (derecha en desktop/tablet, abajo en
                                   móvil portrait) que alterna entre el escritorio y la app
#techModal, #galleryModal     → modales fuera del marco (detalle de tecnologías y lightbox)
```

### Secuencia al cargar la página

1. **Boot screen** (`initBootScreen` en `app.js`): pantalla negra con un punto que se enciende
   y luego se desvanece. Dura `BOOT_DURATION` (~1.2s, constantes `BOOT_ON_DELAY` /
   `BOOT_OFF_DELAY` al inicio de `app.js`).
2. El dispositivo entra **en el escritorio** (`setHome(true)` en `initLauncher`), como al
   desbloquear un móvil.
3. En la primera visita llega la notificación de la **Guía** (`js/guia.js`,
   `window.GUIA.start()`), que ofrece explicar cada app en una conversación. Se queda hasta que
   se responde o se entra en una app, y luego no vuelve a salir (`localStorage`, clave
   `mr-guia-vista`). Se reabre desde la búsqueda del escritorio o el icono de chat de las barras
   (`data-guia-open`).
   La **guía inicial** de 4 pasos (`initTour`) sigue en el código, pero solo con `?tour=1`.
   En las visitas siguientes, unos 3 s después llega una **notificación simulada**
   (`initPushNote`, `#pushNote`) que lleva a Contacto; una vez por sesión (`sessionStorage`,
   clave `mr-push-seen`).
   El aviso junto al botón de inicio (`initHomeHint`, `#homeHint`) sigue en el código, pero
   ya no se llama.
4. Al tocar **Mi Portafolio** el icono hace un pulso y la app entra directa, sin aviso de
   apertura ni splash.

### Apps del escritorio

Arriba hay dos **widgets** (`.launcher-widgets`), luego la búsqueda "Pregúntame sobre mis
apps" (abre la Guía) y una rejilla con las tres apps de proyectos. El botón **Preferencias**
(`data-preferencias`, `js/ajustes.js`) abre una ventana con interfaz, idioma y tema.

1. **Mi Portafolio** (widget, `data-open-app`): el sitio real.
2. **Mi CV** (widget) (`data-mock="cv"`, `cvView` en `app.js`): visor estilo Drive que ocupa el área bajo
   la barra, con interruptor ES/EN propio (cambia el idioma de todo el portafolio). Si un
   bloqueador corta el PDF, muestra la vista previa `cv-es.webp` / `cv-en.webp`.
3. **SL Assist**, **AMobile 7**, **Lift.xto** (`slassist`, `amobile`, `liftxto`, mapa
   `PROJECT_APPS`): cada una **clona el DOM** de su ficha en la pestaña Proyectos
   (`#project-tesis`, `#project-amobile`, `#project-liftxto`), así que nunca se desincronizan:
   para cambiar el contenido se edita solo la ficha. Al pie llevan un botón para saltar a esa
   ficha dentro del portafolio.

**Código heredado**: `initMockApps()` todavía contiene las vistas de las antiguas apps del stack
(`flutter`, `reactnative`, `android`, `ios`, `edgeai`) y sus estilos `.mock-*` en `app.css`,
pero ningún icono las abre. El PR #79 (limpieza) las borra; pendiente de fusionar.

### Pestañas del portafolio

- **Perfil**: retrato, presentación con efecto de escritura, redes, "Sobre mí" con contadores.
- **Proyectos**: timeline de 3 columnas (SL Assist, AMobile 7, Lift.xto) con ficha estilo Play
  Store al pulsar; cada ficha tiene galería de capturas y una **tira de tecnologías** (máximo 5
  logos + contador) que abre `#techModal` con el papel de cada tecnología en ese proyecto
  (datos en `TECH_PROYECTOS` de `main.js`). SL Assist incluye el caso de estudio, la tesis y el
  contacto del coautor.
- **Trayectoria**: experiencia y formación con el mismo patrón de timeline.
- **Aptitudes** (antes Competencias): habilidades con logos oficiales (Devicon), certificaciones, idiomas,
  Unity/Blender como conocimientos autodidactas.
- **Contacto**: correo, teléfono (`+34 612 430 478`) y LinkedIn.

### Adaptación por candidatura (`?for=impacto`)

`initAudience()` en `main.js`: sin cambiar ningún hecho, pone SL Assist primero y abierto en
Proyectos, sube la tarjeta de Unity/Blender al frente de Competencias y cambia algunos textos
por variantes declaradas en `i18n.js` (p. ej. `projectsSection.introImpact`). Sin parámetro, el
sitio se comporta como siempre.

### Desplazamiento dentro del marco

- Sin gestos propios (dic 2026): se quitaron el arrastre con cursor de mano, tirar para
  recargar, deslizar entre entradas de proyectos y arrastrar los paneles inferiores para
  cerrarlos. Todo se desplaza como una web normal (rueda, barra, teclado o dedo); el carril
  de certificaciones conserva sus flechas en escritorio.
- Márgenes laterales unificados con la variable CSS `--screen-pad`.

### Nota sobre los bordes redondeados del marco

El marco (`.device`) tiene un borde mucho más grueso en el lado donde vive el botón físico
(derecha en desktop/tablet, abajo en móvil portrait) que en los otros lados. Si se usa un solo
`border-radius` para todo el marco, ese lado grueso "aplana" la esquina interior (la pantalla
se ve con esquina recta en vez de curva). La solución actual: `.device` tiene un radio uniforme
simple (NO se tocan sus esquinas de forma asimétrica), y `.device-screen` (el wrapper interno
que realmente recorta el contenido) tiene su **propio** `border-radius` independiente. Así el
marco oscuro y la pantalla lucen ambos uniformemente redondeados, con el grosor del borde como
"hueco" entre ambos. **No reintroducir radios asimétricos en `.device`** — ya se probó y el
usuario pidió revertirlo explícitamente.

## Flujo de trabajo de Git (MUY IMPORTANTE)

Flujo vigente desde diciembre de 2026 (decidido por Mario):

- **`main` es la rama en vivo**: es lo que sirve GitHub Pages. No se hacen commits directos.
- **Cada cambio va en su propia rama y se propone con un PR contra `main`**. Mario revisa y
  fusiona; fusionar el PR es lo que publica. **No fusionar ni empujar a `main` sin que Mario
  lo pida explícitamente** (frases como "súbelo al sitio en vivo", "publícalo", "fusiónalo").
- **`diseno-app` está desfasada**: era la rama de preview del flujo anterior y se quedó en
  `5b06788` (ancestro de `main`, 35 commits por detrás). Se conserva por ahora, pero no se
  trabaja en ella; no borrarla sin que Mario lo pida.
- **Ver un cambio antes de fusionarlo**: `git fetch origin <rama> && git checkout <rama>` y
  `python -m http.server 8080` en la raíz; luego abrir `http://localhost:8080/`.
- **`diseno-original`** (referencia anterior al rediseño app-shell) ya no existe en el remoto.
- **Commits**: en español, describiendo QUÉ cambió y (cuando ayuda) por qué, en el tono que ya
  tienen los commits existentes (ver `git log --oneline`). **Sin ninguna firma de Claude**: ni
  `Co-Authored-By: Claude` ni enlaces de sesión. Preferencia explícita del usuario,
  reconfirmada en dic 2026 (algunos commits de nov 2026 la llevan por error).

### Comprobar que un PR fusionado ya está publicado

```bash
for i in 1 2 3 4 5 6 7 8; do
  s=$(gh api repos/marcxedge/portafolio-mario-rodriguez/pages/builds/latest --jq '.status + " " + .commit')
  echo "$s"
  case "$s" in built*) break;; esac
  sleep 20
done
```

Si un PR tiene conflictos con `main`, fusionar `main` en la rama del PR; no forzar push ni
hacer rebase sin que el usuario lo pida.

## Google Drive — PENDIENTE

El usuario pidió documentar también las reglas para subir una copia/respaldo del proyecto a
Google Drive, pero **todavía no se ha definido la carpeta correcta**:

- Se buscó en su Drive conectado por nombre ("portafolio", "portfolio") y no apareció ninguna
  carpeta de este proyecto.
- El usuario pasó un enlace (`.../folders/1dovmUy4zk6m2OXtrhb9M1qK7YLOHKd-O`) que resultó ser
  una carpeta de materiales universitarios (asignaturas de un grado/máster: "Programación del
  lado del cliente y visualización", "Centro de datos y virtualización", etc.), **no** es la
  carpeta correcta para este proyecto.
- Quedó pendiente que el usuario indique la carpeta real (nombre o enlace), o pida crear una
  carpeta nueva dedicada.

**Acción para la próxima sesión**: si el usuario retoma este tema, pedirle el enlace/nombre
correcto de la carpeta de Drive, o confirmar si quiere crear una nueva, y luego documentar aquí
mismo las reglas concretas (qué subir — ¿el código fuente?, ¿un zip por release?, ¿solo
assets/CV? — y cuándo).

## Convenciones y preferencias del usuario (aplican siempre)

- Nunca pedir confirmación de más — el usuario prefiere que se avance y se le avise, salvo
  acciones realmente irreversibles o ambiguas (como publicar a producción o tocar la carpeta
  de Drive incorrecta).
- El usuario escribe en español con bastantes erratas/typos — interpretar la intención, no
  corregirle ni comentar sobre ellas.
- Cuando pide "solo dime" / "no hagas nada" sobre una idea, es literal: dar la opinión/plan sin
  tocar código hasta que diga "impleméntalo" o similar.
- Para verificación visual de cambios de UI, usar capturas con un navegador headless (ver
  sección de testing abajo) en vez de asumir que algo se ve bien solo por el código.
- Español neutro en los textos del sitio.
- No volver a poner "Ingeniero en Sistemas Informáticos" como título profesional (solo como
  nombre del grado en Formación).
- No agregar `Co-Authored-By: Claude` a los commits de este repo (ver arriba).

## Testing / verificación visual (gotchas de las herramientas)

Este proyecto no tiene suite de tests automatizados — la verificación se ha hecho con
capturas de pantalla headless y pequeños harnesses HTML. Dos trampas ya documentadas para no
perder tiempo re-descubriéndolas:

1. **`--virtual-time-budget` de Chromium/Edge headless no siempre avanza las transiciones/
   animaciones CSS** de forma realista — a veces un elemento aparece "visible" en una captura
   cuando en un navegador real ya habría terminado su animación de salida. No es un bug del
   sitio; es una limitación conocida de la herramienta de testing.
2. **`--window-size=ANCHO,ALTO` en Edge headless no siempre produce un viewport CSS de ese
   ancho exacto**: por debajo de ~500px de ancho solicitado, el viewport real se queda
   "clampeado" a ~492px (no baja más); y el PNG final de `--screenshot` se **recorta** al
   tamaño solicitado en vez de escalarse, lo que puede hacer parecer que hay contenido
   "cortado"/desbordado cuando en realidad el layout real no tiene ningún problema. Antes de
   reportar o arreglar un supuesto bug de overflow visual visto en una captura headless,
   verificar con un diagnóstico de `getBoundingClientRect()` (inyectando un script temporal)
   en vez de confiar solo en la imagen.
3. Para probar interacciones (clics, inputs) sin un framework de automatización instalado, el
   patrón que ha funcionado: crear un `test-harness.html` temporal en la raíz del proyecto
   (servido por el mismo `python -m http.server`) con un `<iframe src="/index.html">` del mismo
   origen, manipular `iframe.contentDocument`/`contentWindow` desde el padre, volcar resultados
   a un `<pre id="out">` en el documento padre, y leerlo con
   `msedge.exe --headless=new --dump-dom`. **Borrar el harness antes de hacer commit** — nunca
   debe quedar versionado.

## Historial de trabajo (resumen cronológico)

El rediseño "app-shell" (marco de dispositivo simulado) ya estaba en marcha antes de esta
sesión de contexto. Lo que se hizo después, en orden:

1. **Scroll por arrastre con el mouse** (retirado en dic 2026) en `.screen-scroll`/`.mock-body`, simulando un gesto
   táctil. Se exploró (y se descartó) una función de selección de texto automática con
   Mayús+arrastre; la versión final es arrastre simple sin ninguna validación ni excepción.
2. **Fix crítico de `setPointerCapture`**: capturar el puntero en cada `pointerdown` rompía
   todos los clics (botones "Hablemos"/"Ver experiencia", galería de fotos) porque los eventos
   de clic sintéticos quedaban redirigidos al elemento con la captura. Arreglado capturando
   solo cuando se detecta un arrastre real (>4px de movimiento).
3. Ajustes visuales al botón físico lateral (opacidad del borde, quitar el tinte azul al
   volver a inicio).
4. Sección "Idiomas" simplificada (Inglés — B1 en una sola fila).
5. Tarjeta de "Música" en la sección de hobbies: se probó un iframe de TikTok embebido (falló
   por bloqueo de tracking protection / error 503 del lado de TikTok), se simplificó a un
   enlace de perfil, y finalmente **se quitó también ese enlace y el párrafo invitando a
   verlo** (decisión explícita del usuario) — la tarjeta solo tiene el texto descriptivo ahora.
   Layout final: tarjeta destacada a todo el ancho (`is-featured`), ícono + contenido en fila
   en pantallas ≥560px.
6. **Animación de "encendido"** del dispositivo al cargar la página (`boot-screen`, ver
   arquitectura arriba). Se ajustó para que NO cambie los tiempos de la secuencia de apertura
   que ya existía (el boot corre primero, y luego arranca esa secuencia con sus tiempos
   originales intactos). Se alargó la pantalla negra inicial a pedido del usuario.
7. **Esquinas redondeadas del marco**: se intentó redondear solo el lado derecho (asimétrico),
   el usuario pidió revertirlo por verse "no uniforme", y se implementó la solución de dos
   capas (`.device` + `.device-screen` con radios independientes) descrita arriba — esa es la
   versión final, ya publicada.
8. **Apps del launcher reemplazadas por el stack tecnológico** (Flutter, React Native, Android,
   iOS, Edge AI) en vez de apps genéricas de ejemplo (Ajustes, Calendario, Cámara, Música,
   Mapas — incluyendo quitar la integración de Leaflet/OpenStreetMap que usaba la app de Mapas,
   ya no existe). Cada una con párrafo de contexto + demo interactiva. Se iteró varias veces:
   primero con enlaces "Ver en mi [sección]" de vuelta al portafolio (se quitaron a pedido del
   usuario), se amplió el contenido de cada demo, y finalmente se hizo responsive (dos columnas
   en desktop/landscape, apilado en móvil portrait) — ver arquitectura arriba para el detalle
   final de cada app. *(Después sustituidas por las apps propias, ver punto 13.)*
9. **Textos alineados con los CV actualizados (oct 2026)**. Fuente: los PDF de
   `Documents\CV ESPAÑA\` (`CV_Mario_Rodriguez_ES.pdf` / `_EN.pdf`). Se actualizaron, en ES y EN:
   - Perfil (portada y "Sobre mí") con el resumen del CV: +4 años, +3 apps en producción, clientes
     CNEL, MPCEIP, EPAM y Kimberly-Clark.
   - Experiencia: títulos y viñetas con la redacción exacta del CV ("Líder Técnico de Desarrollo Móvil /
     Mobile Tech Lead", "Frontend Developer", "Especialista de Investigación y Desarrollo
     (I+D)"), y se añadió la 2.ª viñeta de Pardux y de I+D (`job3Bullet2`, `job4Bullet2`).
   - Formación: máster "Sep 2026 — Jul 2027 (en curso)", grado "Grado en Ingeniería en Sistemas
     Informáticos", y una línea extra por tarjeta (`masterNote`, `degreeNote`, clase `.edu-note`).
   - Habilidades: + Python, "TensorFlow Lite (TFLite)", "Visual Studio Code", "Xcode". **Inglés B2**
     (barra al 75 %) — antes estaba en B1.
   - Certificaciones de Platzi con el nombre completo del CV ("Curso de …").
   - Estadísticas de "Sobre mí": 4+ años, 7 certificaciones, **3+ apps en producción** (antes
     "Plataformas SDK (DJI): 2") y **4 clientes destacados** (antes "Empresas / roles: 3"). El
     contador animado de `main.js` ahora acepta `data-suffix="+"`.
   - Los proyectos (AMobile 7, Lift.xto, tesis), voluntariado y hobbies **no** se tocaron: el
     portafolio los tiene más completos que el CV.
   - "Descargar CV": el PDF en español se renombró a `CV_Mario_Rodriguez_ES.pdf`; el botón sirve
     el PDF ES o EN según el idioma activo (`I18N_CV_PATHS` en `js/i18n.js`). Para actualizar el
     CV en el futuro basta con reemplazar esos dos archivos en `assets/`.
10. **Quitado "Ingeniero en Sistemas Informáticos" / "Computer Systems Engineer"** como título
    profesional: se eliminó el subtítulo (`hero.eyebrow`) de la portada y se cambió la
    meta-descripción a "Desarrollador Móvil / Mobile Developer". Se mantiene únicamente como
    nombre del grado en la tarjeta de Formación. No volver a ponerlo como título profesional.
11. **Publicación de oct 2026**: commit `b583a85` (12 oct 2026), con los puntos 9-10 y la
    primera versión de este `HANDOFF.md`.
12. **Proyectos estilo Play Store** (finales oct 2026, ya directo en `main`): fichas con icono de
    la app, insignias de tienda, capturas; textos condensados y menú reordenado; se quitaron los
    nombres de clientes de las fichas. Luego, **timeline de 3 columnas** con detalle al pulsar,
    y el mismo patrón aplicado a Experiencia y Formación. El proyecto de tesis pasa a llamarse
    **SL Assist**.
13. **Escritorio con apps propias**: las apps del stack del punto 8 se sustituyeron por AMobile
    7, Lift.xto y SL Assist (clonan la ficha real), y el escritorio pasó a ser lo primero que se
    ve, con la **guía inicial** de 4 pasos.
14. **Capa de misiones (descartada)**: se añadió `js/quest.js` con ocho misiones, anillo de
    progreso y panel; poco después **se retiró entera** (archivo, estilos y textos). De ella solo
    sobrevive `?for=impacto`, movido a `main.js`. En el mismo cambio se unificaron márgenes
    (`--screen-pad`) y se actualizó el retrato.
15. **Tirar para recargar** reimplementado dentro del marco (retirado en dic 2026).
16. **Mi CV** (nov 2026): nueva app con visor estilo Drive, respaldo con imagen si el PDF no
    llega, y CV actualizados. El icono de Mi Portafolio pasó de la foto a un maletín SVG.
17. **Unity y Blender** como conocimientos autodidactas, visibles para candidaturas de juegos
    serios (y al frente con `?for=impacto`).
18. **SL Assist con contexto**: caso de estudio, la tesis en PDF y la app **Mi Grado** (antes
    "Tesis"), agrupada junto a Mi CV. Correo del coautor de la tesis. (La app Mi Grado se eliminó el 6 dic 2026 a petición de Mario.)
19. **Logos oficiales de tecnologías** (Devicon, MIT) en Competencias y **tira de tecnologías**
    por proyecto con modal de detalle; afinada después para que los logos sean más discretos.
20. **Teléfono de contacto** añadido al portafolio y a los CV (`55a63dd`, 28 nov 2026). Para
    los commits posteriores, ver `git log`.
21. **Ronda de mejoras (10 dic 2026)**: un PR por mejora contra `main`, pendientes de fusionar
    a la fecha de esta revisión.
    - PR #77: mensaje de desarrollador móvil en el título y las descripciones (meta, `og:`,
      `twitter:`, ES/EN), sin Edge AI ni Machine Learning.
    - PR #78: carga diferida (`loading="lazy"`) en las imágenes que quedan debajo del pliegue.
    - PR #79: limpieza del código y los estilos de las antiguas apps del stack.
    - PR #80: accesibilidad (nombres accesibles, iconos decorativos, foco en la guía y
      movimiento reducido).
    - PR #81: el widget Mi CV abre un visor estilo Drive dentro del escritorio (antes abría el PDF en una pestaña nueva; restaurado en la rama de integración) y el contenido se ve sin JavaScript.
    - Este PR: README y HANDOFF al día y línea base de Lighthouse (ver abajo).

Para el detalle línea por línea de cada decisión (incluyendo callejones sin salida explorados y
descartados), el historial de commits de `main` tiene mensajes descriptivos — úsalo como fuente
de verdad en caso de duda, no este resumen.

## Rendimiento, seguridad y calidad (dic 2026)

Rama `mejora/portafolio-10-10`. Lighthouse local con un servidor que comprime y cachea como GitHub
Pages (el `python -m http.server` no comprime y exagera los tiempos): móvil Perf 90 -> 92-97,
escritorio 99 -> 100; A11y, Buenas prácticas y SEO en 100.

- **Fuentes propias** (`css/fuentes.css`, `assets/fonts/`): ya no se pide nada a Google; Roboto y
  Material Symbols se precargan (`<link rel="preload" as="font" crossorigin>`), Inter solo es respaldo
  de iOS. Material Symbols es una instancia fija (FILL 0, wght 500, opsz 24) con los iconos que se
  usan: si añades un icono nuevo hay que volver a generar ese archivo desde Google Fonts.
- **CSS en una hoja** (`css/bundle.css`): 16 hojas bloqueaban el render. Verificado con 0 diferencias de
  estilo calculado en 8 combinaciones de plataforma, tema y estado. `js/tactil.js` recorre
  `document.styleSheets` y funciona igual con el bundle.
- **Imágenes**: `width`/`height` en todas (menos `#galleryModalImg`, que rellena JS) con `height:auto`
  global; el avatar del lanzador usa `profile-96.webp`; `fetchpriority="high"` NO va en el retrato del
  hero porque queda oculto tras el lanzador y compite con el LCP real (el reloj). El selector de fondo
  `img[src*="assets/img/profile"]` depende del nombre del archivo.
- **Accesibilidad**: el buscador del escritorio se nombra con su texto visible (WCAG 2.5.3; solo los
  botones de solo icono llevan `aria-label`); anillo de foco global con `:where()` (especificidad 0);
  tema claro de iOS con texto y enlaces sobre 4.5:1.
- **CSP por meta** (`default-src 'none'`, scripts/estilos solo propios + hash del `<script>` y del
  `<style>` de `noscript`): no se admiten `style="..."` ni manejadores `on*=` en HTML; `el.style.x = ...`
  y `style.cssText` (CSSOM) sí funcionan. El hash se calcula con los saltos de línea normalizados a LF,
  como hace el navegador, y `.gitattributes` fuerza LF en las fuentes web. GitHub Pages no deja poner
  cabeceras, así que `frame-ancestors` (clickjacking) y los informes de violaciones no existen: haría
  falta un host con cabeceras (Cloudflare, Netlify). Revisión nativa aprobada y verificador
  independiente 7/7.
- **SEO**: JSON-LD `Person`, `sitemap.xml`, `404.html`. No hay `robots.txt` ni `hreflang` a propósito:
  en un GitHub Pages de proyecto los buscadores solo leen el `robots.txt` de la raíz del dominio, y el
  idioma cambia por JavaScript con una sola URL canónica.
- **Qué no se tocó**: el encendido del dispositivo (1.2 s, decisión de Mario) condiciona el LCP móvil;
  la caché de 10 min la fija GitHub Pages.
- Medir: `npx lighthouse@12 <url> --only-categories=performance,accessibility,best-practices,seo`
  contra un servidor con gzip; repetir 3 veces en móvil, varía unos puntos.

## Pendientes y hallazgos conocidos

- Carpeta de Google Drive para respaldos (ver arriba).
- Revisar el enlace de la credencial Android Enterprise en Competencias: apunta a una página de
  "unauthorized".
- CSP: sin `frame-ancestors` ni informes mientras se sirva desde GitHub Pages (ver arriba).
- `robots.txt` solo sirve en la raíz del dominio; con dominio propio habría que añadirlo.
