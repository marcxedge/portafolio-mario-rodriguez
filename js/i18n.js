// ==========================================================================
// Mario Rodríguez · Portfolio i18n (ES / EN)
// ==========================================================================

const I18N_TRANSLATIONS = {
  es: {
    meta: {
      title: 'Mario Rodríguez Cedeño · Desarrollador Móvil & Edge AI',
      description: 'Portafolio de Mario Antonio Rodríguez Cedeño, desarrollador móvil. Trabajo con Flutter, React Native, Android, iOS, Edge AI y Machine Learning.'
    },
    appbar: {
      brand: 'Mi Portafolio'
    },
    cc: {
      title: 'Centro de control', theme: 'Tema', dark: 'Oscuro', light: 'Claro',
      lang: 'Idioma', langValue: 'Español', platform: 'Interfaz', open: 'Abrir el centro de control'
    },
    menu: { more: 'Más opciones' },
    platform: {
      toggle: 'Cambiar interfaz Android / iOS',
      android: 'Interfaz Android',
      ios: 'Interfaz iOS',
      androidSub: 'Adopta el diseño de Android',
      iosSub: 'Adopta el diseño de iOS'
    },
    widgets: {
      availTitle: 'Disponible para trabajar', availMain: 'Hasta 30 h/semana', availSub: 'Valencia, España · o en remoto',
      projectTitle: 'Proyecto destacado', projectSub: 'App de gimnasio · código en GitHub'
    },
    push: {
      time: 'ahora',
      msg: '¿Hablamos? Estoy disponible hasta 30 h/semana, en Valencia o en remoto.'
    },
    tour: {
      aria: 'Guía de la pantalla de inicio',
      next: 'Siguiente', skip: 'Saltar', done: 'Entendido',
      welcomeTitle: 'Bienvenido a mi escritorio',
      welcomeText: 'Monté mi portafolio como si fuera un móvil, porque es lo que construyo todos los días. Deja que te enseñe qué hay en esta pantalla.',
      portfolioTitle: 'Mi Portafolio',
      portfolioText: 'La app principal. Dentro están mi perfil, los proyectos, la experiencia, la formación y las certificaciones, cada bloque en una línea de tiempo que puedes recorrer punto a punto.',
      appsTitle: 'Mis apps',
      appsText: 'AMobile 7, Lift.xto y SL Assist: las aplicaciones que he desarrollado, aquí como si estuvieran instaladas. Toca cualquiera para abrir su ficha completa sin salir del escritorio.',
      homeTitle: 'El botón lateral',
      homeText: 'A la derecha del marco está el botón de inicio: vuelve a esta pantalla desde donde estés, igual que en un teléfono de verdad. Ya está, toca la app que quieras para empezar.'
    },
    cv: {
      root: 'Mi unidad',
      meta: 'PDF · 1 página · actualizado en noviembre de 2026',
      open: 'Abrir',
      download: 'Descargar'
    },
    tesis: {
      meta: 'PDF · 99 páginas · Universidad Técnica de Manabí, 2023',
      openFull: 'Abrir el documento completo'
    },
    launcher: {
      screen: 'Pantalla de inicio del dispositivo',
      app: 'Mi Portafolio', cv: 'Mi CV', tesis: 'Mi Grado',
      homeButton: 'Ir a la pantalla de inicio',
      hint: 'Funciona como un móvil: pulsa <span class="home-hint-key" aria-hidden="true"></span> para ver el escritorio con mis apps.',
      flutter: 'Flutter',
      reactnative: 'React Native',
      android: 'Android',
      ios: 'iOS',
      edgeai: 'Edge AI',
      unavailable: 'App no disponible',
      opening: 'Abriendo Mi Portafolio'
    },
    nav: {
      home: 'Inicio', about: 'Sobre mí', experience: 'Trayectoria', skills: 'Competencias',
      project: 'Proyectos', certifications: 'Certificaciones', volunteering: 'Voluntariado',
      contact: 'Contacto', downloadCV: 'Descargar CV'
    },
    a11y: {
      toggleTheme: 'Cambiar tema', scrollDown: 'Desplazarse hacia abajo', openMenu: 'Abrir menú',
      backToTop: 'Volver arriba', changeLanguage: 'Cambiar idioma',
      galleryPrev: 'Ver capturas anteriores', galleryNext: 'Ver capturas siguientes',
      closeModal: 'Cerrar'
    },
    hero: {
      greeting: 'Hola, soy', role: 'Desarrollador Móvil',
      featuredKicker: 'Proyecto destacado', featuredText: 'App de gimnasio offline, con más de 1300 ejercicios',
      description: 'Construyo apps para Android e iOS que se publican, se usan y funcionan incluso sin internet. 4 años, 3 apps en producción para empresas de sectores como energía, tecnología y consumo masivo.',
      badge: 'Disponible para trabajar · hasta 30 h/semana (estancia por estudios) · Valencia, España',
      ctaPrimary: 'Hablemos', ctaSecondary: 'Ver trayectoria',
      photoAlt: 'Foto de Mario Antonio Rodríguez Cedeño',
      typedWords: ['Flutter.', 'React Native.', 'Android.', 'Edge AI.', 'Kotlin.']
    },
    about: {
      tag: 'Sobre mí', title: 'Perfil profesional',
      text: 'Soy desarrollador móvil. Llevo 4 años construyendo apps para <strong>Android e iOS</strong> que se publican, se usan y funcionan incluso sin internet. He liderado equipos técnicos y he entregado apps a empresas de <strong>sectores como energía, gobierno, tecnología y consumo masivo</strong>, desde el prototipo hasta la publicación en las tiendas oficiales.<br><br>Soy de Ecuador y ahora vivo en Valencia, donde curso un Máster en tecnologías web, nube y móvil en la <strong>Universitat de València</strong>.<br><br>Crecí jugando a videojuegos y sigo siendo jugador. De ahí me llevo algo que uso al construir producto: <strong>un buen juego te enseña a jugarlo sin explicártelo</strong>, te da una señal de avance y una razón para volver. Es la misma pregunta que me hago en cada app. Por ese interés llevo tiempo trasteando <strong>Unity y Blender</strong> por mi cuenta, todavía a nivel inicial.',
      statYears: 'Años de experiencia', statCerts: 'Certificaciones', statSdk: 'Apps en producción', statCompanies: 'Clientes destacados',
      value1Title: 'Apps móviles', value1Text: 'Apps nativas y multiplataforma de principio a fin.',
      value2Title: 'Hardware & SDKs', value2Text: 'Integración de hardware: drones, sensores e IoT.',
      value3Title: 'Edge AI & ML', value3Text: 'IA que corre en el móvil, sin depender de internet.',
      value4Title: 'Despliegue', value4Text: 'Publicación en Google Play y App Store.'
    },
    experience: {
      tag: 'Empleo', title: 'Experiencia profesional',
      intro: 'Así ha sido mi camino profesional, de investigar tecnología a liderar el equipo móvil. Toca cada punto para ver qué construí en cada etapa.',
      job1Date: 'Mar 2025 – Sep 2026', job1Title: 'Líder de Equipo Móvil', job1Company: 'Altura S.A. · Manta, Manabí, Ecuador',
      job1Bullet1: 'Lideré el equipo que construyó la app de principio a fin: arquitectura, código y publicación.',
      job1Bullet2: 'Conecté drones reales a una app móvil (SDK de DJI).',
      job1Bullet3: 'Metí IA en el dispositivo: reconocimiento facial y lectura de texto, sin necesitar internet.',
      job2Date: 'Abr 2024 – Sep 2026', job2Title: 'Desarrollador Móvil', job2Company: 'Altura S.A. · Manta, Manabí, Ecuador',
      job2Bullet1: 'Publiqué 3+ apps en Google Play y App Store para empresas de energía, sector público, tecnología y consumo masivo.',
      job2Bullet2: 'Me encargué del ciclo de publicación completo en ambas tiendas.',
      job3Date: 'Abr 2023 – Mar 2024', job3Title: 'Desarrollador Frontend', job3Company: 'Pardux · Quito, Pichincha, Ecuador',
      job3Bullet1: 'Desarrollé y mantuve interfaces web responsivas.',
      job3Bullet2: 'Las adapté para que funcionaran en cualquier pantalla y navegador.',
      job4Date: 'Oct 2020 – Nov 2022', job4Title: 'Especialista de Investigación y Desarrollo (I+D)', job4Company: 'Altura S.A. · Manta, Manabí, Ecuador',
      job4Bullet1: 'Investigaba tecnologías nuevas y tomaba decisiones de arquitectura.',
      job4Bullet2: 'Hacía prototipos y documentación técnica que servían de base a los proyectos.',
      job4ThumbTitle: 'Especialista I+D'
    },
    skills: {
      tag: 'Stack', title: 'Competencias técnicas',
      mobileTitle: 'Desarrollo Móvil', aiTitle: 'IA & Integración', mlMobile: 'Machine Learning Móvil', djiSdk: 'SDK DJI (Drones)',
      frontendTitle: 'Frontend Web', backendTitle: 'Backend & BD', methodsTitle: 'Metodologías', toolsTitle: 'Herramientas',
      learningTitle: 'Explorando por mi cuenta',
      learningNote: 'Nivel inicial, aprendido de forma autodidacta por interés en los videojuegos y el 3D.',
      softTitle: 'Competencias blandas', soft1: 'Liderazgo', soft2: 'Resolución de problemas', soft3: 'Aprendizaje continuo', soft4: 'Proactividad',
      langTag: 'Comunicación', langTitle: 'Idiomas', langSpanish: 'Español', langNative: 'Nativo',
      langEnglish: 'Inglés'
    },
    education: {
      tag: 'Academia', title: 'Formación académica',
      intro: 'Toda la base técnica viene de aquí: del grado en Manabí al máster en Valencia. Recorre la línea para ver cada etapa.',
      masterDate: 'Sep 2026 – Jul 2027 (en curso)', masterTitle: 'Máster Universitario en Tecnologías Web, Computación en la Nube y Aplicaciones Móviles',
      masterPlace: 'Universitat de València · Valencia, España',
      masterNote: 'Áreas: Tecnologías Web, Computación en la Nube, Desarrollo de Aplicaciones Móviles.',
      degreeDate: 'Oct 2015 – Ago 2023', degreeTitle: 'Grado en Ingeniería en Sistemas Informáticos',
      degreePlace: 'Universidad Técnica de Manabí · Portoviejo, Ecuador',
      degreeNote: 'Proyecto de titulación: app móvil colaborativa de comunicación aumentada para inclusión auditiva (Android SDK en Java, Firebase Cloud, Machine Learning).',
      masterThumbTitle: 'Máster en TWCAM',
      degreeThumbTitle: 'Grado en Ing. en Sistemas'
    },
    projectsSection: {
      tag: 'Proyectos', title: 'Proyectos destacados',
      intro: 'Estos son los productos que he construido, desde el proyecto de grado hasta la app que hoy usan equipos en campo. Recorre la línea para verlos.',
      introImpact: 'Empiezo por el proyecto que explica por qué hago esto: una app para que una persona sorda pudiera comunicarse. Después, lo que vino construyendo el oficio.'
    },
    tech: {
      cta: 'Tecnologías',
      title: 'Tecnologías del proyecto',
      tesis: {
        nombre: 'SL Assist',
        java: 'El lenguaje de toda la app, nativa sobre Android Studio.',
        android: 'Cámara, permisos y los motores de voz del sistema.',
        tensorflow: 'La red que clasifica cada seña a partir de los puntos de la mano.',
        opencv: 'Tratamiento del fotograma antes de pasarlo al modelo.',
        mediapipe: 'Localiza la palma y extrae los puntos clave de la mano; es lo que hace viable el reconocimiento en tiempo real.',
        mysql: 'El diccionario del abecedario con sus ilustraciones.'
      },
      amobile: {
        nombre: 'AMobile 7',
        flutter: 'La app actual, para Android e iOS desde un solo código base.',
        dart: 'El lenguaje de la app, con BLoC para el estado y Dio para la red.',
        android: 'Módulos nativos en Java: cámara, lectura de texto y sincronización en segundo plano.',
        sqlite: 'La base local que permite seguir trabajando sin cobertura.',
        mysql: 'Procedimientos almacenados en el servidor para el rastreo GPS.',
        tensorflow: 'TensorFlow Lite: inferencia en el propio dispositivo, sin enviar nada a un servidor.',
        javascript: 'Los formularios dinámicos que se ejecutan dentro del WebView.',
        css3: 'El sistema de estilos de esos formularios, en tema claro y oscuro.'
      },
      liftxto: {
        nombre: 'Lift.xto',
        flutter: 'La app completa, construida desde cero.',
        dart: 'Incluye el mapa muscular anatómico, dibujado con CustomPainter.',
        sqlite: 'Todo el historial de entrenamientos vive en el dispositivo.',
        flchart: 'Las gráficas de progreso y de carga por sesión.'
      }
    },
    project1: {
      tag: 'Proyecto de grado',
      date: 'Jul 2022 – Ago 2023', affiliation: 'Asociado con Universidad Técnica de Manabí',
      thumbTitle: 'SL Assist',
      cardTitle: 'SL Assist: asistente de lenguaje de señas',
      description: 'Prototipo académico desarrollado como proyecto de grado, orientado a la inclusión de personas con discapacidad auditiva. La idea era derribar una de sus barreras de comunicación: convertir texto y voz a lenguaje de señas en tiempo real, directo desde el móvil. Llegó a nivel de prueba de concepto funcional, no de producto publicado.',
      point1: 'Convierte lo que escribes o dices a lenguaje de señas al instante, directo en el móvil.',
      point2: 'Un diccionario visual del alfabeto de señas para aprender y consultar en cualquier momento.',
      point3: 'Reconoce con la cámara las señas que haces y las convierte en texto, así la comunicación va en ambas direcciones.',
      coauthor: 'En coautoría con Bryan Vélez Párraga',
      docLink: 'Ver el trabajo de titulación (99 págs.)',
      caseTitle: 'Cómo se resolvió',
      caseProblemLabel: 'El problema',
      caseProblem: 'En Ecuador, el 56% de los niños con discapacidad no asiste a la escuela, según cifras del Ministerio de Educación; de las personas con discapacidad, solo un 11,9% ha accedido a la enseñanza secundaria, frente al 24,2% del resto de la población. El punto de partida no fue la tecnología, sino esa barrera.',
      caseTechLabel: 'La decisión técnica',
      caseTech: 'En lugar de clasificar la imagen completa de la cámara, el reconocimiento se apoya en la geometría de la mano: <strong>palm_detection</strong> la ubica en el cuadro y <strong>hand_landmark</strong> extrae sus puntos clave, y el modelo trabaja sobre esos puntos. Eso es lo que permite responder en tiempo real en un móvil de gama media y sostener el reconocimiento con fondos e iluminación distintos. Alrededor: TensorFlow y OpenCV para la visión por computador, Java nativo sobre Android Studio, MySQL para el diccionario del abecedario con sus ilustraciones, y los motores de Text-to-Speech y Speech-to-Text para la vía inversa.',
      caseTodayLabel: 'Qué haría distinto hoy',
      caseToday1: 'La verificación fue manual, gesto por gesto. Hoy separaría un conjunto de prueba y mediría la precisión letra por letra: sin eso no se sabe dónde falla el modelo, y el trabajo no reporta esa cifra.',
      caseToday2: 'El diccionario vivía en MySQL, lo que ataba al servidor un contenido que nunca cambia. Iría empaquetado en la app con SQLite.',
      caseToday3: 'El desarrollo siguió cascada por requisito académico. Reconocer gestos es justo el tipo de problema que pide iterar sobre datos reales desde la primera semana.',
      tagAccessibility: 'Accesibilidad',
      tagPrototype: 'Prototipo',
      galleryTitle: 'Capturas de la aplicación',
      shot1Title: 'Pantalla de inicio',
      shot1Desc: 'Punto de entrada de la app: desde aquí se accede al asistente de reconocimiento de señas y voz, al diccionario visual del abecedario, y se puede cambiar el idioma principal.',
      shot2Title: 'Diccionario visual',
      shot2Desc: 'Listado alfabético navegable donde el usuario elige una letra para consultar de inmediato su gesto correspondiente en Lenguaje de Señas.',
      shot3Title: 'Detalle de gesto por letra',
      shot3Desc: 'Al seleccionar una letra del diccionario, la app despliega la ilustración exacta del gesto en Lenguaje de Señas, pensada como material de aprendizaje rápido.',
      shot4Title: 'Asistente de comunicación',
      shot4Desc: 'Pantalla principal del asistente: el usuario puede escribir su propio texto, o iniciar el reconocimiento de voz o de señas, con control de entonación y velocidad.',
      shot5Title: 'Redacción del mensaje',
      shot5Desc: 'El usuario escribe libremente el mensaje que desea comunicar; ese texto es la base tanto para la síntesis de voz como para su conversión a señas.',
      shot6Title: 'Conversión a Lenguaje de Señas',
      shot6Desc: 'Un texto puede transformarse al instante en su representación gráfica en Lenguaje de Señas, mostrando la secuencia completa de gestos a comunicar.',
      shot7Title: 'Selector de modo de entrada',
      shot7Desc: 'Menú de acceso rápido para alternar entre reconocimiento de voz y reconocimiento de señas por cámara, según la necesidad del usuario.',
      shot8Title: 'Reconocimiento de voz',
      shot8Desc: 'Integración con los servicios de voz de Google: el habla del usuario se transcribe automáticamente a texto dentro de la conversación.',
      shot9Title: 'Reconocimiento de señas por cámara',
      shot9Desc: 'Modelo de Machine Learning personalizado que detecta en tiempo real los puntos clave de la mano para reconocer cada seña y componer el mensaje letra por letra.'
    },
    project2: {
      tag: 'Proyecto personal',
      date: 'Abr 2026 – Presente', affiliation: 'Proyecto personal, publicado en GitHub',
      thumbTitle: 'Lift.xto',
      cardTitle: 'Lift.xto: app de seguimiento de gimnasio',
      description: 'La hice porque las apps de gimnasio que probaba eran demasiado complicadas o perdían todo sin internet.',
      point1: 'Funciona sin internet y sincroniza el historial cuando vuelve la conexión.',
      point2: 'Más de 1300 ejercicios, cada uno con una animación de la técnica.',
      point3: 'Según tu historial, sugiere cuándo subir de peso y avisa si llevas tiempo sin progresar.',
      repoLink: 'Ver repositorio',
      galleryTitle: 'Capturas de la aplicación',
      shot1Title: 'Inicio de sesión',
      shot1Desc: 'Login con Google o con email y contraseña (con opción de mostrarla u ocultarla). Activa la sincronización con Firebase y el acceso desde varios dispositivos.',
      shot2Title: 'Perfil obligatorio',
      shot2Desc: 'La primera vez que inicias sesión, la app pide nombre, apellido, estatura y fecha de nacimiento antes de dejarte entrar. La edad se calcula sola a partir de la fecha.',
      shot3Title: 'Rutina semanal + racha',
      shot3Desc: 'Vista principal con los 7 días de la semana, el día actual destacado y la racha de días seguidos entrenados según lo programado. Los días libres no la cortan.',
      shot4Title: 'Ejercicios del día',
      shot4Desc: 'Listado de ejercicios de un día puntual, con series/repeticiones objetivo y el grupo muscular elegido manualmente al crear cada ejercicio.',
      shot5Title: 'Detalle y progresión',
      shot5Desc: 'Historial de sesiones, récord personal (PR) y gráfico de evolución del peso levantado a lo largo del tiempo para ese ejercicio.',
      shot6Title: 'Volumen y 1RM estimado',
      shot6Desc: 'El mismo gráfico admite cambiar la métrica a volumen total o 1RM estimado (fórmula de Epley). Así se ve el progreso aunque el peso se mantenga y suban las repeticiones.',
      shot7Title: 'Resumen de progreso',
      shot7Desc: 'Récords personales por ejercicio, actualizados al momento gracias a la arquitectura reactiva (Repository + Observer), sin recargar la app.',
      shot8Title: 'Mapa muscular',
      shot8Desc: 'Visualización del volumen entrenado por grupo muscular en los últimos días, calculado a partir de la categorización elegida en cada ejercicio.',
      shot9Title: 'Catálogo de ejercicios',
      shot9Desc: 'Búsqueda y filtro por músculo sobre un catálogo de referencia de ~1300 ejercicios, con nombre traducido a español y miniatura de la técnica.',
      shot10Title: 'Ficha del ejercicio',
      shot10Desc: 'Cada ejercicio del catálogo trae un GIF animado de la técnica correcta e instrucciones numeradas en español. También sirve para precargar el nombre y el músculo al crear un ejercicio propio.',
      shot11Title: 'Perfil, peso e IMC',
      shot11Desc: 'Pantalla unificada de perfil, peso corporal e Índice de Masa Corporal, con escala visual y rango de peso saludable recomendado para tu estatura.',
      shot12Title: 'Medidas corporales',
      shot12Desc: 'Cintura, pecho, cadera, bíceps, muslo, pantorrilla y cuello, con gráfico de evolución por zona. Complementa el peso y el IMC con una composición corporal aproximada.',
      shot13Title: 'Sugerencia de progresión',
      shot13Desc: 'Al registrar una sesión, la app sugiere el peso/reps de la próxima según si llegaste al techo o el piso de tu rango objetivo. Es autorregulación simple a partir de tu propio historial.',
      shot14Title: 'Tu resumen, compartible',
      shot14Desc: 'Kg totales levantados, racha máxima histórica, músculo más trabajado y PRs destacados en una tarjeta que se comparte como imagen con un toque.'
    },
    project3: {
      tag: 'Proyecto profesional',
      date: 'Abr 2026 – Sep 2026', affiliation: 'Altura S.A. · Líder de Equipo Móvil / Desarrollador Móvil',
      thumbTitle: 'AMobile 7',
      cardTitle: 'AMobile 7: app para equipos en campo',
      description: 'El reto era que los equipos en campo pudieran trabajar en zonas sin cobertura. En AMobile 7 las órdenes llegan al móvil, se gestionan sin internet y los resultados se sincronizan solos al volver la señal.',
      point1: 'Funciona igual con o sin internet. Lo pendiente se sincroniza al recuperar la señal.',
      point2: 'Con la cámara del móvil se lee texto, se identifican objetos y se ubica en el mapa sin salir de la app.',
      point3: 'Incluye GAIA, un asistente de IA que responde preguntas sobre las tareas del día.',
      storePlayTop: 'Disponible en',
      storeAppleTop: 'Disponible en el',
      shot1Title: 'Bandeja y mapa de tareas',
      shot1Desc: 'Las tareas asignadas sobre el mapa, agrupadas por proceso y con su estado.',
      shot2Title: 'GAIA: consultas rápidas',
      shot2Desc: 'Asistente integrado: pendientes, sincronización y tareas del día en lenguaje natural.',
      shot3Title: 'Ruta hacia la tarea',
      shot3Desc: 'Traza la ruta hasta el punto de la orden, en tema claro u oscuro.',
      shot4Title: 'Navegación en curso',
      shot4Desc: 'Seguimiento GPS en tiempo real mientras el técnico se desplaza.',
      shot5Title: 'Formulario dinámico',
      shot5Desc: 'Formularios configurables por proceso, con adjuntos y captura desde cámara.',
      shot6Title: 'Dashboard de gestión',
      shot6Desc: 'Asignadas, por sincronizar y sincronizadas, con fotos y vídeos del día.',
      shot7Title: 'Lectura OCR del medidor',
      shot7Desc: 'El modelo on-device lee el medidor y devuelve el valor listo para validar.'
    },
    certifications: {
      tag: 'Credenciales', title: 'Certificaciones',
      cert1Title: 'Curso de Flutter', cert1Meta: 'Platzi · feb 2023',
      cert2Title: 'Curso de Bases Técnicas de Android', cert2Meta: 'Platzi · mar 2023',
      cert3Title: 'Curso de Diseño de Interfaces con Android Studio', cert3Meta: 'Platzi · mar 2023',
      cert4Title: 'Android Enterprise Associate', cert4Meta: 'Android · sep 2024',
      cert5Title: 'Android Enterprise Professional', cert5Meta: 'Android · dic 2024',
      cert6Title: 'Samsung Knox Associate', cert6Meta: 'Samsung · ago 2024',
      cert7Title: 'Samsung Knox Professional', cert7Meta: 'Samsung · sep 2024',
      showCredential: 'Mostrar credencial'
    },
    volunteering: {
      tag: 'Compromiso social', title: 'Voluntariado', role: 'Aspirante',
      date: 'May 2022 – Oct 2023 · 1 año 6 meses'
    },
    hobbies: {
      tag: 'Fuera del código', title: 'Vida más allá de la pantalla',
      intro: 'Cuando no estoy programando, estoy entrenando, jugando o viendo deporte (sobre todo fútbol), metido en algún videojuego o, lo que más me importa, pasando tiempo con mi familia y mis amigos. Soy muy sociable y esas conexiones me importan tanto como el código.',
      gymTitle: 'Gimnasio', gymText: 'Entreno con constancia. Me ayuda a mantenerme enfocado y disciplinado.',
      footballTitle: 'Fútbol y deportes', footballText: 'Me gusta el deporte en general y sobre todo el fútbol, tanto jugarlo como verlo como hincha.',
      gamingTitle: 'Videojuegos', gamingText: 'Mi afición de siempre, y donde aprendí a mirar el diseño de la progresión: cómo un juego te enseña, te mide y te sostiene el interés sin un manual.',
      familyTitle: 'Familia y amigos', familyText: 'Tiempo con la gente que quiero. Es lo que más valoro.',
      musicTitle: 'Música', musicText: 'Toco la guitarra y el bajo. Escucho de todos los géneros, aunque lo mío es el rock y el metal.'
    },
    contact: {
      tag: 'Contacto', title: '¿Hablamos de tu próximo proyecto?',
      description: 'Puedo trabajar hasta 30 h/semana (estancia por estudios), en Valencia o en remoto. Escríbeme y lo hablamos.',
      emailLabel: 'Email',
      copy: 'Copiar', copied: '¡Copiado!', call: 'Llamar',
      phoneLabel: 'Teléfono', locationLabel: 'Ubicación', locationValue: 'Burjassot, Valencia (España)'
    },
    hybrid: {
      stDone: 'Finalizado', stOngoing: 'En curso', stCompleted: 'Completado',
      stPrototype: 'Prototipo', stDev: 'En desarrollo', stStores: 'En tiendas',
      whatsNew: 'Novedades', dataSafety: 'Seguridad de los datos', appPrivacy: 'Privacidad de la app',
      p1Safe1: 'El reconocimiento de señas se hace en el propio móvil, en tiempo real.',
      p1Safe2: 'El diccionario del abecedario se consultaba en una base de datos MySQL en servidor.',
      p2Safe1: 'Funciona sin conexión: el historial se guarda en el móvil.',
      p2Safe2: 'Al iniciar sesión con Google o con email se sincroniza con Firebase.',
      p3Safe1: 'Las órdenes se gestionan sin conexión y se sincronizan al volver la señal.',
      p3Safe2: 'La lectura OCR del medidor la hace un modelo en el dispositivo.',
      statsTitle: 'Tecnologías por área', statsNote: 'Número de tecnologías que uso en cada área.'
    },
    common: { verMas: 'Ver más', verMenos: 'Ver menos' },
    footer: {
      rights: 'Todos los derechos reservados.'
    }
  },

  en: {
    meta: {
      title: 'Mario Rodríguez Cedeño · Mobile Developer & Edge AI',
      description: 'Portfolio of Mario Antonio Rodríguez Cedeño, mobile developer. I work with Flutter, React Native, Android, iOS, Edge AI, and Machine Learning.'
    },
    appbar: {
      brand: 'My Portfolio'
    },
    cc: {
      title: 'Control center', theme: 'Theme', dark: 'Dark', light: 'Light',
      lang: 'Language', langValue: 'English', platform: 'Interface', open: 'Open the control center'
    },
    menu: { more: 'More options' },
    platform: {
      toggle: 'Switch Android / iOS interface',
      android: 'Android interface',
      ios: 'iOS interface',
      androidSub: 'Uses the Android design',
      iosSub: 'Uses the iOS design'
    },
    widgets: {
      availTitle: 'Available for work', availMain: 'Up to 30 h/week', availSub: 'Valencia, Spain · or remote',
      projectTitle: 'Featured project', projectSub: 'Gym app · code on GitHub'
    },
    push: {
      time: 'now',
      msg: "Let's talk? I'm available up to 30 h/week, in Valencia or remote."
    },
    tour: {
      aria: 'Home screen guide',
      next: 'Next', skip: 'Skip', done: 'Got it',
      welcomeTitle: 'Welcome to my home screen',
      welcomeText: 'I built my portfolio as a phone, because that is what I build every day. Let me show you what is on this screen.',
      portfolioTitle: 'My Portfolio',
      portfolioText: 'The main app. Inside are my profile, projects, experience, education and certifications, each one on a timeline you can walk through point by point.',
      appsTitle: 'My apps',
      appsText: 'AMobile 7, Lift.xto and SL Assist: the apps I have built, sitting here as if installed. Tap any of them to open its full case without leaving the home screen.',
      homeTitle: 'The side button',
      homeText: 'On the right edge of the frame there is a home button: it brings you back to this screen from anywhere, just like on a real phone. That is it: tap whichever app you like to start.'
    },
    cv: {
      root: 'My Drive',
      meta: 'PDF · 1 page · updated November 2026',
      open: 'Open',
      download: 'Download'
    },
    tesis: {
      meta: 'PDF · 99 pages · Universidad Técnica de Manabí, 2023',
      openFull: 'Open the full document'
    },
    launcher: {
      screen: 'Device home screen',
      app: 'My Portfolio', cv: 'My CV', tesis: 'My Degree',
      homeButton: 'Go to the home screen',
      hint: 'It works like a phone: press <span class="home-hint-key" aria-hidden="true"></span> to see the home screen with my apps.',
      flutter: 'Flutter',
      reactnative: 'React Native',
      android: 'Android',
      ios: 'iOS',
      edgeai: 'Edge AI',
      unavailable: 'App not available',
      opening: 'Opening My Portfolio'
    },
    nav: {
      home: 'Home', about: 'About', experience: 'Background', skills: 'Expertise',
      project: 'Projects', certifications: 'Certifications', volunteering: 'Volunteering',
      contact: 'Contact', downloadCV: 'Download CV'
    },
    a11y: {
      toggleTheme: 'Switch theme', scrollDown: 'Scroll down', openMenu: 'Open menu',
      backToTop: 'Back to top', changeLanguage: 'Change language',
      galleryPrev: 'View previous screenshots', galleryNext: 'View next screenshots',
      closeModal: 'Close'
    },
    hero: {
      greeting: "Hi, I'm", role: 'Mobile Developer',
      featuredKicker: 'Featured project', featuredText: 'Offline gym app with 1300+ exercises',
      description: 'I build Android & iOS apps that ship, get used, and work even offline. 4 years. 3 apps in production for companies in sectors like energy, technology, and consumer goods.',
      badge: 'Available for work · up to 30 h/week (student residence permit) · Valencia, Spain',
      ctaPrimary: "Let's talk", ctaSecondary: 'View background',
      photoAlt: 'Photo of Mario Antonio Rodríguez Cedeño',
      typedWords: ['Flutter.', 'React Native.', 'Android.', 'Edge AI.', 'Kotlin.']
    },
    about: {
      tag: 'About me', title: 'Professional Profile',
      text: "I'm a mobile developer. I've spent 4 years building <strong>Android and iOS apps</strong> that ship, get used, and work offline. I've led technical teams and delivered apps to companies in <strong>sectors like energy, government, technology, and consumer goods</strong>, from prototype to release on the official stores.<br><br>I'm from Ecuador and now live in Valencia, where I'm doing a Master's in web, cloud, and mobile development at <strong>Universitat de València</strong>.<br><br>I grew up playing video games and still play. That is where something I use in product work comes from: <strong>a good game teaches you how to play it without explaining itself</strong>, gives you a sense of progress and a reason to come back. It is the same question I ask of every app I build. That interest is why I have been tinkering with <strong>Unity and Blender</strong> on my own, still at a beginner level.",
      statYears: 'Years of experience', statCerts: 'Certifications', statSdk: 'Production apps', statCompanies: 'Key clients',
      value1Title: 'Mobile Apps', value1Text: 'Native and cross-platform apps, end to end.',
      value2Title: 'Hardware & SDKs', value2Text: 'Hardware integration: drones, sensors, IoT.',
      value3Title: 'Edge AI & ML', value3Text: 'AI that runs on the device, with no internet needed.',
      value4Title: 'Deployment', value4Text: 'Publishing on Google Play and the App Store.'
    },
    experience: {
      tag: 'Career', title: 'Professional Experience',
      intro: 'This is how my career has unfolded, from researching technology to leading the mobile team. Tap each point to see what I built at every stage.',
      job1Date: 'Mar 2025 – Sep 2026', job1Title: 'Mobile Team Lead', job1Company: 'Altura S.A. · Manta, Manabí, Ecuador',
      job1Bullet1: 'I led the team that built the app from scratch: architecture, code, and release.',
      job1Bullet2: 'I connected real drones to a mobile app (DJI SDK).',
      job1Bullet3: 'I ran AI on the device itself: facial recognition and text reading, with no internet needed.',
      job2Date: 'Apr 2024 – Sep 2026', job2Title: 'Mobile Developer', job2Company: 'Altura S.A. · Manta, Manabí, Ecuador',
      job2Bullet1: 'I shipped 3+ apps to Google Play and the App Store for companies in energy, public services, technology, and consumer goods.',
      job2Bullet2: 'I owned the full release process on both stores.',
      job3Date: 'Apr 2023 – Mar 2024', job3Title: 'Frontend Developer', job3Company: 'Pardux · Quito, Pichincha, Ecuador',
      job3Bullet1: 'I built and maintained responsive web interfaces.',
      job3Bullet2: 'I made them work on any screen and browser.',
      job4Date: 'Oct 2020 – Nov 2022', job4Title: 'Research and Development (R&D) Specialist', job4Company: 'Altura S.A. · Manta, Manabí, Ecuador',
      job4Bullet1: 'I researched new technologies and made architecture decisions.',
      job4Bullet2: 'I built prototypes and technical docs that new projects were based on.',
      job4ThumbTitle: 'R&D Specialist'
    },
    skills: {
      tag: 'Stack', title: 'Technical Skills',
      mobileTitle: 'Mobile Development', aiTitle: 'AI & Integration', mlMobile: 'Mobile Machine Learning', djiSdk: 'DJI SDK Integration (Drones)',
      frontendTitle: 'Frontend Web', backendTitle: 'Backend & DB', methodsTitle: 'Methodologies', toolsTitle: 'Tools',
      learningTitle: 'Exploring on my own',
      learningNote: 'Beginner level, self-taught out of interest in video games and 3D.',
      softTitle: 'Soft Skills', soft1: 'Leadership', soft2: 'Problem Solving', soft3: 'Continuous Learning', soft4: 'Proactivity',
      langTag: 'Communication', langTitle: 'Languages', langSpanish: 'Spanish', langNative: 'Native',
      langEnglish: 'English'
    },
    education: {
      tag: 'Academic Background', title: 'Education',
      intro: 'Everything technical starts here: from the degree in Manabí to the master\'s in Valencia. Follow the line to see each stage.',
      masterDate: 'Sep 2026 – Jul 2027 (in progress)', masterTitle: "Master's Degree in Web Technologies, Cloud Computing and Mobile Applications",
      masterPlace: 'Universitat de València · Valencia, Spain',
      masterNote: 'Focus areas: Web Technologies, Cloud Computing, Mobile Application Development.',
      degreeDate: 'Oct 2015 – Aug 2023', degreeTitle: "Bachelor's Degree in Computer Systems Engineering",
      degreePlace: 'Universidad Técnica de Manabí · Portoviejo, Ecuador',
      degreeNote: 'Thesis: collaborative mobile app for augmented communication for hearing inclusion (Android SDK in Java, Firebase Cloud, Machine Learning).',
      masterThumbTitle: "Master's in TWCAM",
      degreeThumbTitle: "Bachelor's in CS Eng."
    },
    projectsSection: {
      tag: 'Projects', title: 'Featured projects',
      intro: 'These are the products I have built, from my degree project to the app field teams use today. Follow the line to go through them.',
      introImpact: 'I start with the project that explains why I do this: an app so that a deaf person could communicate. Then what built the craft around it.'
    },
    tech: {
      cta: 'Tech stack',
      title: 'Technologies used',
      tesis: {
        nombre: 'SL Assist',
        java: 'The language behind the whole app, native on Android Studio.',
        android: "Camera, permissions and the system's speech engines.",
        tensorflow: 'The network that classifies each sign from the hand key points.',
        opencv: 'Frame processing before it reaches the model.',
        mediapipe: 'Locates the palm and extracts the hand key points; it is what makes real-time recognition feasible.',
        mysql: 'The alphabet dictionary and its illustrations.'
      },
      amobile: {
        nombre: 'AMobile 7',
        flutter: 'The current app, for Android and iOS from a single codebase.',
        dart: 'The language of the app, with BLoC for state and Dio for networking.',
        android: 'Native Java modules: camera, text recognition and background sync.',
        sqlite: 'The local database that keeps work going with no coverage.',
        mysql: 'Server-side stored procedures for GPS tracking.',
        tensorflow: 'TensorFlow Lite: inference on the device itself, nothing sent to a server.',
        javascript: 'The dynamic forms that run inside the WebView.',
        css3: 'The styling system for those forms, in light and dark themes.'
      },
      liftxto: {
        nombre: 'Lift.xto',
        flutter: 'The entire app, built from scratch.',
        dart: 'Includes the anatomical muscle map, drawn with CustomPainter.',
        sqlite: 'The full training history lives on the device.',
        flchart: 'The progress and per-session volume charts.'
      }
    },
    project1: {
      tag: 'Degree Project',
      date: 'Jul 2022 – Aug 2023', affiliation: 'Associated with Universidad Técnica de Manabí',
      thumbTitle: 'SL Assist',
      cardTitle: 'SL Assist: sign language assistant',
      description: 'Academic prototype built as my degree project, aimed at the inclusion of people with hearing impairments. The goal was to break down one of their communication barriers: converting text and voice to sign language in real time, right on a phone. It reached a working proof of concept, not a shipped product.',
      point1: 'Converts what you type or say to sign language instantly, right on the phone.',
      point2: 'A visual dictionary of the sign alphabet to learn and reference anytime.',
      point3: 'Recognizes your signs through the camera and turns them into text, so communication goes both ways.',
      coauthor: 'Co-authored with Bryan Vélez Párraga',
      docLink: 'Read the degree thesis (99 pages)',
      caseTitle: 'How it was solved',
      caseProblemLabel: 'The problem',
      caseProblem: 'In Ecuador, 56% of children with a disability do not attend school, according to Ministry of Education figures; among people with disabilities, only 11.9% have reached secondary education, against 24.2% of the rest of the population. The starting point was that barrier, not the technology.',
      caseTechLabel: 'The technical decision',
      caseTech: 'Rather than classifying the full camera frame, recognition relies on the geometry of the hand: <strong>palm_detection</strong> locates it in the frame and <strong>hand_landmark</strong> extracts its key points, and the model works on those points. That is what makes it respond in real time on a mid-range phone and hold up across different backgrounds and lighting. Around it: TensorFlow and OpenCV for computer vision, native Java on Android Studio, MySQL for the alphabet dictionary and its illustrations, and the Text-to-Speech and Speech-to-Text engines for the reverse path.',
      caseTodayLabel: 'What I would do differently today',
      caseToday1: 'Verification was manual, gesture by gesture. Today I would hold out a test set and measure accuracy letter by letter: without that you cannot tell where the model breaks, and the thesis reports no such figure.',
      caseToday2: 'The dictionary lived in MySQL, tying content that never changes to a server. It would ship inside the app with SQLite.',
      caseToday3: 'Development followed waterfall as an academic requirement. Gesture recognition is exactly the kind of problem that calls for iterating on real data from week one.',
      tagAccessibility: 'Accessibility',
      tagPrototype: 'Prototype',
      galleryTitle: 'App screenshots',
      shot1Title: 'Home screen',
      shot1Desc: "The app's entry point: from here users launch the sign-language and voice recognition assistant, browse the visual sign-language dictionary, or switch the app's language.",
      shot2Title: 'Visual dictionary',
      shot2Desc: 'A scrollable alphabetical list where the user picks a letter to instantly look up its corresponding Sign Language gesture.',
      shot3Title: 'Letter gesture detail',
      shot3Desc: 'Selecting a letter from the dictionary displays the exact Sign Language gesture illustration, designed as quick learning material.',
      shot4Title: 'Communication assistant',
      shot4Desc: "The assistant's home screen: users can type their own text, or trigger voice or sign-language recognition, with control over intonation and speed.",
      shot5Title: 'Writing the message',
      shot5Desc: 'The user freely types the message they want to communicate; that text drives both the voice synthesis and its later conversion into sign language.',
      shot6Title: 'Text-to-sign conversion',
      shot6Desc: 'Any text can be instantly transformed into its Sign Language graphical representation, showing the full gesture sequence to communicate.',
      shot7Title: 'Input mode selector',
      shot7Desc: "Quick-access menu to switch between voice recognition and camera-based sign recognition, depending on the user's needs.",
      shot8Title: 'Voice recognition',
      shot8Desc: "Integrated with Google's voice services: the user's speech is automatically transcribed into text within the conversation.",
      shot9Title: 'Camera-based sign recognition',
      shot9Desc: "A custom Machine Learning model detects the hand's key points in real time to recognize each sign and build the message letter by letter."
    },
    project2: {
      tag: 'Personal project',
      date: 'Apr 2026 – Present', affiliation: 'Personal project, published on GitHub',
      thumbTitle: 'Lift.xto',
      cardTitle: 'Lift.xto: gym tracking app',
      description: "I built it because the gym apps I tried were either too complicated or lost everything without internet.",
      point1: 'Works offline and syncs your history when the connection comes back.',
      point2: '1300+ exercises, each with a technique animation.',
      point3: 'Based on your history, it suggests when to add weight and warns you if you stop progressing.',
      repoLink: 'View repository',
      galleryTitle: 'App screenshots',
      shot1Title: 'Sign in',
      shot1Desc: 'Sign in with Google or with email and password (with a show/hide toggle). It enables Firebase sync and access from several devices.',
      shot2Title: 'Mandatory profile',
      shot2Desc: "The first time you sign in, the app asks for first/last name, height, and birth date before letting you in. Age is computed from the birth date.",
      shot3Title: 'Weekly routine + streak',
      shot3Desc: "Main view with all 7 days of the week, today highlighted, and the streak of consecutive days trained according to the schedule. Rest days don't break it.",
      shot4Title: "Day's exercises",
      shot4Desc: 'Exercise list for a given day, with target sets/reps and the muscle group picked by hand when the exercise was created.',
      shot5Title: 'Exercise detail & progression',
      shot5Desc: 'Session history, personal record (PR), and a chart showing the weight progression over time for that exercise.',
      shot6Title: 'Volume & estimated 1RM',
      shot6Desc: 'The same chart can switch to total volume or estimated 1RM (Epley formula). That shows progress even when the weight stays flat and the reps go up.',
      shot7Title: 'Progress summary',
      shot7Desc: 'Personal records per exercise, updated instantly thanks to the reactive Repository + Observer architecture, with no app restart.',
      shot8Title: 'Muscle map',
      shot8Desc: 'Visualization of trained volume per muscle group over the last few days, computed from the categorization chosen for each exercise.',
      shot9Title: 'Exercise catalog',
      shot9Desc: 'Search and filter by muscle over a reference catalog of ~1300 exercises, with names translated to Spanish and a technique thumbnail.',
      shot10Title: 'Exercise detail',
      shot10Desc: 'Every catalog exercise ships an animated technique GIF and numbered Spanish instructions. It can also prefill the name and muscle group when you create your own exercise.',
      shot11Title: 'Profile, weight & BMI',
      shot11Desc: 'Unified profile, body weight, and Body Mass Index screen, with a visual scale and the recommended healthy weight range for your height.',
      shot12Title: 'Body measurements',
      shot12Desc: 'Waist, chest, hips, biceps, thigh, calf, and neck, with an evolution chart per area. It adds an approximate body composition to weight and BMI.',
      shot13Title: 'Progression suggestion',
      shot13Desc: "When logging a session, the app suggests next time's weight/reps based on whether you hit the top or bottom of your target rep range. Simple self-regulation based on your own history.",
      shot14Title: 'Your shareable summary',
      shot14Desc: 'Total kg lifted, longest streak ever, most-trained muscle, and standout PRs in one card you can share as an image with a tap.'
    },
    project3: {
      tag: 'Professional project',
      date: 'Apr 2026 – Sep 2026', affiliation: 'Altura S.A. · Mobile Team Lead / Mobile Developer',
      thumbTitle: 'AMobile 7',
      cardTitle: 'AMobile 7: app for field teams',
      description: 'The challenge was letting field teams work in areas with no coverage. In AMobile 7, work orders arrive on the phone, are handled offline, and results sync on their own when the signal returns.',
      point1: 'Works the same with or without internet. Pending work syncs when the signal comes back.',
      point2: "The phone's camera reads text, identifies objects, and places locations on the map without leaving the app.",
      point3: 'It includes GAIA, an AI assistant that answers questions about the day\'s tasks.',
      storePlayTop: 'Get it on',
      storeAppleTop: 'Download on the',
      shot1Title: 'Task inbox and map',
      shot1Desc: 'Assigned tasks on the map, grouped by process and showing their status.',
      shot2Title: 'GAIA: quick queries',
      shot2Desc: 'Built-in assistant: pending work, sync state and the day\'s tasks in plain language.',
      shot3Title: 'Route to the task',
      shot3Desc: 'Draws the route to the work order, in light or dark theme.',
      shot4Title: 'Turn-by-turn navigation',
      shot4Desc: 'Real-time GPS tracking while the technician is on the move.',
      shot5Title: 'Dynamic form',
      shot5Desc: 'Per-process configurable forms, with attachments and in-app camera capture.',
      shot6Title: 'Management dashboard',
      shot6Desc: 'Assigned, pending sync and synced, plus the photos and videos of the day.',
      shot7Title: 'Meter OCR reading',
      shot7Desc: 'The on-device model reads the meter and returns the value ready to validate.'
    },
    certifications: {
      tag: 'Credentials', title: 'Certifications',
      cert1Title: 'Flutter Course', cert1Meta: 'Platzi · Feb 2023',
      cert2Title: 'Android Technical Foundations Course', cert2Meta: 'Platzi · Mar 2023',
      cert3Title: 'Interface Design with Android Studio Course', cert3Meta: 'Platzi · Mar 2023',
      cert4Title: 'Android Enterprise Associate', cert4Meta: 'Android · Sep 2024',
      cert5Title: 'Android Enterprise Professional', cert5Meta: 'Android · Dec 2024',
      cert6Title: 'Samsung Knox Associate', cert6Meta: 'Samsung · Aug 2024',
      cert7Title: 'Samsung Knox Professional', cert7Meta: 'Samsung · Sep 2024',
      showCredential: 'View credential'
    },
    volunteering: {
      tag: 'Social Commitment', title: 'Volunteering', role: 'Aspirant',
      date: 'May 2022 – Oct 2023 · 1 yr 6 mos'
    },
    hobbies: {
      tag: 'Beyond the code', title: 'Life beyond the screen',
      intro: "When I'm not coding, I'm training, playing or watching sports (football above all), deep into a video game or, what matters most to me, spending time with my family and friends. I'm very sociable, and those connections matter to me as much as code.",
      gymTitle: 'Gym', gymText: 'I train consistently. It helps me stay focused and disciplined.',
      footballTitle: 'Football & sports', footballText: "I like sports in general and football above all, both playing it and following it as a fan.",
      gamingTitle: 'Video games', gamingText: 'My lifelong hobby, and where I learned to look at progression design: how a game teaches you, measures you and holds your attention with no manual.',
      familyTitle: 'Family & friends', familyText: 'Time with the people I love. It is what I value most.',
      musicTitle: 'Music', musicText: "I play guitar and bass. I listen to every genre, but rock and metal are my thing."
    },
    contact: {
      tag: 'Contact', title: "Shall we talk about your next project?",
      description: "I can work up to 30 h/week (student residence permit), in Valencia or remotely. Write to me and we'll talk.",
      emailLabel: 'Email',
      copy: 'Copy', copied: 'Copied!', call: 'Call',
      phoneLabel: 'Phone', locationLabel: 'Location', locationValue: 'Burjassot, Valencia (Spain)'
    },
    hybrid: {
      stDone: 'Ended', stOngoing: 'In progress', stCompleted: 'Completed',
      stPrototype: 'Prototype', stDev: 'In development', stStores: 'On the stores',
      whatsNew: "What's new", dataSafety: 'Data safety', appPrivacy: 'App privacy',
      p1Safe1: 'Sign recognition runs on the phone itself, in real time.',
      p1Safe2: 'The alphabet dictionary was queried from a MySQL database on a server.',
      p2Safe1: 'Works offline: your history is stored on the phone.',
      p2Safe2: 'Signing in with Google or email syncs it with Firebase.',
      p3Safe1: 'Work orders are handled offline and sync when the signal returns.',
      p3Safe2: 'Meter OCR reading is done by an on-device model.',
      statsTitle: 'Technologies by area', statsNote: 'Number of technologies I use in each area.'
    },
    common: { verMas: 'Show more', verMenos: 'Show less' },
    footer: {
      rights: 'All rights reserved.'
    }
  }
};

const I18N_STORAGE_KEY = 'mr-lang';
const I18N_CV_PATHS = { es: 'assets/CV_Mario_Rodriguez_ES.pdf', en: 'assets/CV_Mario_Rodriguez_EN.pdf' };

function i18nGet(lang, key) {
  return key.split('.').reduce((obj, part) => (obj && obj[part] !== undefined ? obj[part] : null), I18N_TRANSLATIONS[lang]);
}

function i18nGetStoredLang() {
  try {
    const stored = localStorage.getItem(I18N_STORAGE_KEY);
    if (stored === 'es' || stored === 'en') return stored;
  } catch { /* ignore */ }
  return 'es';
}

function i18nGetUrlLang() {
  try {
    const value = new URLSearchParams(window.location.search).get('lang');
    if (value === 'es' || value === 'en') return value;
  } catch { /* ignore */ }
  return null;
}

function i18nGetInitialLang() {
  return i18nGetUrlLang() || i18nGetStoredLang();
}

function i18nSyncUrl(lang) {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get('lang') === lang) return;
    url.searchParams.set('lang', lang);
    window.history.replaceState(window.history.state, '', url);
  } catch { /* ignore */ }
}

function i18nApply(lang) {
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const value = i18nGet(lang, el.getAttribute('data-i18n'));
    if (value !== null) el.textContent = value;
  });

  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const value = i18nGet(lang, el.getAttribute('data-i18n-html'));
    if (value !== null) el.innerHTML = value;
  });

  document.querySelectorAll('[data-i18n-attr]').forEach(el => {
    el.getAttribute('data-i18n-attr').split(';').forEach(pair => {
      const [attr, key] = pair.split(':');
      const value = i18nGet(lang, key);
      if (value !== null) el.setAttribute(attr, value);
    });
  });

  const cvLink = document.getElementById('cvDownload');
  if (cvLink) cvLink.setAttribute('href', I18N_CV_PATHS[lang]);

  const langBtn = document.getElementById('langToggle');
  const langLabel = document.getElementById('langToggleLabel');
  if (langBtn && langLabel) {
    const nextLang = lang === 'es' ? 'en' : 'es';
    langLabel.textContent = nextLang.toUpperCase();
    const label = i18nGet(lang, 'a11y.changeLanguage');
    langBtn.setAttribute('aria-label', label);
    langBtn.setAttribute('title', label);
  }

  try { localStorage.setItem(I18N_STORAGE_KEY, lang); } catch { /* ignore */ }
  i18nSyncUrl(lang);

  document.dispatchEvent(new CustomEvent('i18n:changed', { detail: { lang } }));
}

window.I18N = { apply: i18nApply, get: i18nGet, getStoredLang: i18nGetStoredLang, getInitialLang: i18nGetInitialLang };
