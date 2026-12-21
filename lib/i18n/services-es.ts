import type { LocalizedServices } from './types'

/** Spanish service pages, written for buyers in Spain and Latin America. */
export const SERVICES_ES: LocalizedServices = {
  'full-stack-development': {
    name: 'Desarrollo full-stack',
    metaTitle: 'Contratar desarrolladores full-stack | Equipo remoto',
    metaDescription:
      'Un equipo full-stack para su aplicación web, SaaS o producto con IA: diseño, frontend, backend, QA y lanzamiento. En remoto y con precio por hito.',
    h1: 'Desarrollo full-stack',
    summary: 'Un solo equipo para diseño, frontend, backend, APIs, pruebas y despliegue.',
    intro: [
      'El desarrollo full-stack cubre todas las capas de un producto de software: el diseño UI/UX, la interfaz que usan sus clientes, el backend y las APIs, la base de datos, las pruebas y el despliegue. Dirijo un equipo de desarrolladores, diseñadores e ingenieros de QA que lleva su producto por todas estas etapas. Usted trabaja con un solo equipo responsable en lugar de coordinar a varios freelancers.',
      'Desarrollamos aplicaciones web, plataformas SaaS, paneles de control, backends para apps móviles y funciones de IA con Laravel, el stack MERN, Next.js y Python, en remoto para empresas de España y Latinoamérica.',
    ],
    whoFor: [
      'Fundadores que quieren un solo equipo para diseñar, desarrollar y lanzar su producto',
      'Empresas que necesitan un equipo de desarrollo dedicado sin contratar en plantilla',
      'Agencias que buscan un socio de desarrollo fiable en marca blanca',
      'Productos en los que diseño, desarrollo y QA deben avanzar juntos',
    ],
    includes: [
      { title: 'Diseño UI/UX', body: 'Investigación de usuarios, wireframes, prototipos en Figma y un sistema de diseño para el frontend.' },
      { title: 'Desarrollo frontend', body: 'Interfaces React y Next.js rápidas, responsivas y accesibles, fieles al diseño.' },
      { title: 'Desarrollo backend y de APIs', body: 'Backends en Laravel, Node.js y Python con APIs REST seguras y documentadas.' },
      { title: 'Arquitectura de bases de datos', body: 'Esquemas MySQL, PostgreSQL o MongoDB, índices y migraciones pensados para crecer.' },
      { title: 'Pruebas y QA', body: 'Pruebas automatizadas unitarias, de API y de extremo a extremo, más QA manual en cada versión.' },
      { title: 'DevOps y mantenimiento', body: 'Docker, CI/CD, hosting en la nube, monitorización, copias de seguridad y soporte tras el lanzamiento.' },
    ],
    faq: [
      {
        q: '¿Qué es el desarrollo full-stack?',
        a: 'Es la construcción completa de un producto de software por un solo equipo: diseño, frontend, backend, APIs, base de datos, pruebas y despliegue.',
      },
      {
        q: '¿Cuánto cuesta desarrollar una aplicación web?',
        a: 'Depende de las funcionalidades, las integraciones y el calendario. Tras una llamada recibe un alcance por escrito con precio por hito, y conoce el coste antes de empezar.',
      },
      {
        q: '¿Puedo contratar un desarrollador full-stack dedicado o un equipo completo?',
        a: 'Sí. Puede elegir un proyecto a precio cerrado, un desarrollador dedicado a tiempo completo o un equipo completo de desarrolladores, diseñador y QA como extensión de su equipo.',
      },
    ],
    keywords: [
      'contratar desarrollador full stack',
      'empresa de desarrollo de software',
      'desarrollo de software a medida',
      'equipo de desarrollo dedicado',
      'outsourcing de desarrollo de software',
      'desarrollo offshore',
    ],
  },

  'frontend-development': {
    name: 'Desarrollo frontend',
    metaTitle: 'Contratar desarrollador frontend | React y Next.js',
    metaDescription:
      'Interfaces React y Next.js a partir de sus diseños en Figma, paneles rápidos y optimización de Core Web Vitals. Equipo frontend remoto para España y Latinoamérica.',
    h1: 'Desarrollo frontend',
    summary: 'Interfaces React y Next.js desde Figma, paneles de control y mejora de Core Web Vitals.',
    intro: [
      'El desarrollo frontend convierte los diseños en interfaces rápidas y responsivas que sus usuarios realmente usan. Mi equipo construye frontends en React y Next.js a partir de diseños de Figma, los conecta con sus APIs y los optimiza en velocidad, accesibilidad y posicionamiento en buscadores.',
      'Creamos interfaces multilingües, paneles de control y sitios optimizados para SEO que cargan rápido también en el móvil.',
    ],
    whoFor: [
      'Startups con diseños listos que necesitan un frontend de calidad de producción',
      'Equipos de backend que necesitan un frontend sólido en React o Next.js',
      'Empresas cuyo sitio es lento, anticuado o falla en el móvil',
      'Productos SaaS que necesitan un panel más claro y rápido',
    ],
    includes: [
      { title: 'De Figma a React y Next.js', body: 'Su diseño implementado al píxel como componentes reutilizables.' },
      { title: 'Interfaces de aplicaciones y paneles', body: 'Paneles de administración, informes, tablas de datos y formularios complejos.' },
      { title: 'Sitios Next.js preparados para SEO', body: 'Renderizado en servidor, metadatos limpios y datos estructurados.' },
      { title: 'Rendimiento y Core Web Vitals', body: 'Menos tiempo de carga y mejores métricas en Google, sobre todo en móvil.' },
      { title: 'Accesibilidad', body: 'Interfaces usables con teclado y lector de pantalla según WCAG.' },
      { title: 'Integración con APIs', body: 'Conexión con el backend, gestión de estado, autenticación y manejo de errores.' },
    ],
    faq: [
      {
        q: '¿Qué incluye el desarrollo frontend?',
        a: 'Implementar diseños en React o Next.js, construir paneles, conectar con APIs y optimizar velocidad, accesibilidad y SEO.',
      },
      {
        q: '¿Pueden convertir mis diseños de Figma en código?',
        a: 'Sí. Convertimos los diseños de Figma en componentes React responsivos y añadimos los estados que suelen faltar: carga, errores y pantallas vacías.',
      },
      {
        q: '¿Pueden acelerar mi sitio web actual?',
        a: 'Sí. Primero medimos las Core Web Vitals, encontramos los mayores cuellos de botella y los corregimos por impacto: imágenes, scripts, fuentes y renderizado.',
      },
    ],
    keywords: [
      'contratar desarrollador frontend',
      'desarrollador React',
      'agencia Next.js',
      'de Figma a React',
      'optimizar Core Web Vitals',
      'desarrollo de interfaces web',
    ],
  },

  'backend-development': {
    name: 'Desarrollo backend',
    metaTitle: 'Contratar desarrollador backend | APIs y sistemas',
    metaDescription:
      'APIs REST seguras, bases de datos, autenticación, colas e integraciones con Laravel, Node.js y Python. Equipo backend remoto para empresas de España y Latinoamérica.',
    h1: 'Desarrollo backend',
    summary: 'APIs REST seguras, bases de datos, autenticación, colas e integraciones escalables.',
    intro: [
      'El desarrollo backend construye la parte de servidor de una aplicación: las APIs, la lógica de negocio, la base de datos, la autenticación, las tareas en segundo plano y las integraciones de las que dependen todas las apps web y móviles. El backend es mi especialidad, y mi equipo desarrolla backends en Laravel, Node.js y Python seguros, probados y documentados.',
      'Conectamos sus sistemas con pasarelas de pago, CRM, ERP y otros servicios, y diseñamos el backend para crecer después del lanzamiento.',
    ],
    whoFor: [
      'Equipos móviles y de frontend que necesitan una API fiable',
      'Productos con un backend lento, inseguro o difícil de cambiar',
      'Empresas que conectan varios sistemas mediante APIs',
      'Startups que necesitan un backend preparado para escalar',
    ],
    includes: [
      { title: 'Desarrollo de APIs REST', body: 'APIs versionadas y documentadas para apps web y móviles.' },
      { title: 'Diseño y optimización de bases de datos', body: 'Modelo de datos, índices y consultas más rápidas.' },
      { title: 'Autenticación y seguridad', body: 'Inicio de sesión, roles, permisos y protección frente a vulnerabilidades comunes.' },
      { title: 'Colas y tareas en segundo plano', body: 'Correos, informes y procesos pesados sin ralentizar la aplicación.' },
      { title: 'Integraciones con terceros', body: 'Pagos, correo, CRM, ERP y cualquier API externa.' },
      { title: 'Escalado y mantenimiento', body: 'Monitorización, caché y ajuste de rendimiento a medida que crece el tráfico.' },
    ],
    faq: [
      {
        q: '¿Qué es el desarrollo backend?',
        a: 'Es el desarrollo del servidor que hace funcionar una aplicación: APIs, lógica de negocio, base de datos, autenticación e integraciones. El usuario no lo ve, pero determina la velocidad y la seguridad.',
      },
      {
        q: '¿Pueden crear una API para mi app móvil?',
        a: 'Sí. Creamos APIs REST documentadas para apps iOS, Android y React Native, con autenticación, notificaciones push y panel de administración.',
      },
      {
        q: '¿Pueden arreglar o escalar un backend existente?',
        a: 'Sí. Primero revisamos el código, el rendimiento y la seguridad, y entregamos un plan escrito y priorizado antes de tocar nada.',
      },
    ],
    keywords: [
      'contratar desarrollador backend',
      'desarrollo de APIs',
      'crear API REST',
      'desarrollador Node.js',
      'desarrollador Python backend',
      'integración de sistemas',
    ],
  },

  'ui-ux-design': {
    name: 'Diseño UI/UX',
    metaTitle: 'Agencia de diseño UI/UX | Diseñadores web y apps',
    metaDescription:
      'Investigación UX, wireframes, prototipos en Figma y sistemas de diseño para apps web, SaaS y móviles. Diseñadores UI/UX remotos para España y Latinoamérica.',
    h1: 'Diseño UI/UX',
    summary: 'Investigación, wireframes, prototipos en Figma y sistemas de diseño para apps web y móviles.',
    intro: [
      'El diseño UI/UX define cómo funciona y cómo se siente un producto antes de escribir código: quiénes son los usuarios, qué necesitan hacer y cuál es la forma más clara de permitírselo. Nuestros diseñadores crean flujos de usuario, wireframes, prototipos interactivos en Figma y un sistema de diseño para su app web, panel SaaS o app móvil.',
      'Diseñadores y desarrolladores trabajan en el mismo equipo, así que los diseños se pueden construir tal cual.',
    ],
    whoFor: [
      'Fundadores que necesitan diseñar su MVP antes de desarrollarlo',
      'Productos SaaS con baja activación o paneles confusos',
      'Empresas que rediseñan una app o web anticuada',
      'Equipos de desarrollo que necesitan diseños claros y realizables',
    ],
    includes: [
      { title: 'Investigación UX y flujos de usuario', body: 'Entender a los usuarios, sus objetivos y los pasos que siguen.' },
      { title: 'Wireframes', body: 'La estructura de las pantallas antes del diseño visual, para probar ideas rápido.' },
      { title: 'Diseño UI y prototipos', body: 'Diseños finales en Figma y prototipos navegables para pruebas con usuarios.' },
      { title: 'Sistemas de diseño', body: 'Colores, tipografía y componentes unificados para un producto coherente.' },
      { title: 'Diseño de apps móviles', body: 'Interfaces iOS y Android según las guías de cada plataforma.' },
      { title: 'Auditoría UX y rediseño', body: 'Detectar los puntos débiles de un producto existente y mejorarlos por prioridad.' },
    ],
    faq: [
      {
        q: '¿Cuál es la diferencia entre diseño UI y diseño UX?',
        a: 'El diseño UX define cómo funciona el producto: flujos, pasos y arquitectura de la información. El diseño UI define su aspecto: colores, tipografía y componentes. Hacemos ambos.',
      },
      {
        q: '¿Pueden también desarrollar el producto?',
        a: 'Sí. Diseñadores y desarrolladores están en el mismo equipo, así que los diseños se construyen sin perder detalles.',
      },
      {
        q: '¿Qué es una auditoría UX?',
        a: 'Una revisión estructurada de su producto para encontrar problemas de usabilidad, con una lista priorizada de mejoras concretas.',
      },
    ],
    keywords: [
      'agencia de diseño UI UX',
      'contratar diseñador UX',
      'diseño de apps móviles',
      'diseñador Figma',
      'diseño UX SaaS',
      'auditoría UX',
    ],
  },

  'software-testing-qa': {
    name: 'Pruebas de software y QA',
    metaTitle: 'Servicios de testing y QA de software | Equipo remoto',
    metaDescription:
      'Pruebas manuales, automatización de pruebas, testing de APIs, regresión y carga para apps web y móviles. Equipo de QA remoto para empresas de España y Latinoamérica.',
    h1: 'Pruebas de software y control de calidad',
    summary: 'QA manual, automatización de pruebas, pruebas de API, regresión y rendimiento.',
    intro: [
      'Los servicios de pruebas de software y QA encuentran los errores antes que sus usuarios. Nuestros ingenieros de QA prueban apps web, apps móviles y APIs de forma manual y con suites de pruebas automatizadas, para revisar cada versión en busca de funciones rotas, regresiones, problemas de rendimiento y fallos de seguridad.',
      'También probamos aplicaciones desarrolladas por otro equipo y configuramos pruebas automatizadas que se ejecutan con cada cambio de código.',
    ],
    whoFor: [
      'Equipos que publican a menudo sin un ingeniero de QA dedicado',
      'Productos en los que cada versión nueva rompe algo',
      'Startups que preparan un lanzamiento, una demo a inversores o una auditoría',
      'Empresas que quieren pruebas automatizadas en su CI',
    ],
    includes: [
      { title: 'Pruebas manuales y exploratorias', body: 'Escenarios reales y casos límite que las pruebas automáticas no ven.' },
      { title: 'Automatización de pruebas', body: 'Pruebas de extremo a extremo con Playwright o Cypress en cada push.' },
      { title: 'Pruebas de API', body: 'Comprobar respuestas, permisos y errores de cada endpoint.' },
      { title: 'Pruebas de regresión', body: 'Asegurar que lo existente sigue funcionando tras cada cambio.' },
      { title: 'Pruebas de rendimiento y carga', body: 'Medir el comportamiento bajo carga con k6 y JMeter.' },
      { title: 'Pruebas de apps móviles', body: 'Pruebas en iOS y Android en distintos dispositivos y tamaños de pantalla.' },
    ],
    faq: [
      {
        q: '¿Qué incluyen los servicios de pruebas de software?',
        a: 'Pruebas manuales y automatizadas, de API, de regresión, de rendimiento y móviles, con informes de errores claros y los pasos para reproducirlos.',
      },
      {
        q: '¿Pueden probar una app desarrollada por otro equipo?',
        a: 'Sí. Conocemos el producto, redactamos un plan de pruebas, lo ejecutamos y entregamos un informe ordenado por gravedad.',
      },
      {
        q: '¿Qué diferencia hay entre pruebas manuales y automatizadas?',
        a: 'Las manuales encuentran problemas de uso e imprevistos; las automatizadas repiten las mismas comprobaciones rápidamente en cada versión. Combinarlas da el mejor resultado.',
      },
    ],
    keywords: [
      'empresa de testing de software',
      'outsourcing QA',
      'automatización de pruebas',
      'control de calidad de software',
      'pruebas de apps móviles',
      'pruebas de carga',
    ],
  },

  'web-development': {
    name: 'Desarrollo web',
    metaTitle: 'Empresa de desarrollo web | Aplicaciones a medida',
    metaDescription:
      'Aplicaciones web a medida, portales, paneles, tiendas online y SaaS con Laravel, React y Next.js. Equipo de desarrollo web remoto para España y Latinoamérica.',
    h1: 'Desarrollo web a medida',
    summary: 'Aplicaciones web, paneles, portales y productos SaaS a medida con Laravel, React y Next.js.',
    intro: [
      'Ofrecemos desarrollo de sitios y aplicaciones web a medida: diseñamos la base de datos, construimos el backend y la API, entregamos un frontend rápido en React o Next.js, lo desplegamos y le entregamos el código y la documentación. Usted habla directamente con el ingeniero que escribe el código, no con un gestor de cuentas.',
      'Desarrollamos portales de clientes, herramientas internas que sustituyen hojas de cálculo y tareas manuales, tiendas online y sitios multilingües.',
    ],
    whoFor: [
      'Fundadores que necesitan una app web real o un MVP SaaS',
      'Empresas que quieren sustituir hojas de cálculo y tareas manuales por software a medida',
      'Agencias que buscan un desarrollador fiable para el backend y la lógica',
      'Equipos con un sitio existente que necesita nuevas funciones o un rediseño',
    ],
    includes: [
      { title: 'Aplicaciones web a medida', body: 'Portales, herramientas internas y paneles adaptados a sus procesos.' },
      { title: 'Sitios multilingües', body: 'Sitios en varios idiomas con un SEO correcto en cada uno.' },
      { title: 'Desarrollo de e-commerce', body: 'Tiendas online con pasarelas de pago, productos y pedidos.' },
      { title: 'Progressive Web Apps (PWA)', body: 'Sitios que funcionan como una app, con notificaciones y modo sin conexión.' },
      { title: 'Integraciones', body: 'Pagos, correo, mapas, CRM y cualquier API externa.' },
      { title: 'Despliegue y mantenimiento', body: 'Puesta en producción, entrega del código y la documentación, y soporte posterior.' },
    ],
    faq: [
      {
        q: '¿Qué incluye su servicio de desarrollo web?',
        a: 'Diseño de la base de datos, desarrollo del backend y las APIs, frontend, integraciones, pruebas, despliegue y entrega del código y la documentación.',
      },
      {
        q: '¿Cuánto cuesta una aplicación web a medida?',
        a: 'Depende de las funcionalidades, las integraciones y el calendario. Tras una llamada breve recibe un alcance por escrito con precio por hito, sin sorpresas.',
      },
      {
        q: '¿El código fuente será mío?',
        a: 'Sí. El código, el hosting y las credenciales son completamente suyos desde el primer día.',
      },
    ],
    keywords: [
      'empresa de desarrollo web',
      'desarrollo de aplicaciones web a medida',
      'contratar desarrollador web',
      'desarrollo de tiendas online',
      'outsourcing desarrollo web',
      'agencia de desarrollo web',
    ],
  },

  'app-development': {
    name: 'Desarrollo de aplicaciones',
    metaTitle: 'Desarrollo de apps móviles iOS y Android | Equipo remoto',
    metaDescription:
      'Desarrollo de apps iOS y Android con React Native, aplicaciones SaaS y MVP, con backend y panel de administración. Equipo remoto para España y Latinoamérica.',
    h1: 'Desarrollo de aplicaciones móviles y web',
    summary: 'Apps SaaS y MVP, apps móviles en React Native y los backends y APIs que las sostienen.',
    intro: [
      'Desarrollamos aplicaciones para startups y empresas: apps SaaS y web, apps móviles multiplataforma para iOS y Android con React Native, y el backend, la base de datos y las APIs de los que depende cada app.',
      'Un solo equipo se encarga del producto de principio a fin, así que la app, la API y el panel de administración están diseñados para funcionar juntos.',
    ],
    whoFor: [
      'Startups que validan una idea con un MVP',
      'Empresas que quieren su propia app en lugar de alquilar una plataforma genérica',
      'Equipos móviles que necesitan un backend, una API y un panel fiables',
      'Responsables de producto cuya app es lenta, inestable o difícil de cambiar',
    ],
    includes: [
      { title: 'Desarrollo de MVP y apps SaaS', body: 'La versión más pequeña útil para probar la idea con clientes reales.' },
      { title: 'Apps React Native para iOS y Android', body: 'Un solo código para ambas plataformas con rendimiento casi nativo.' },
      { title: 'Backend para apps móviles', body: 'APIs, autenticación, notificaciones push y almacenamiento de archivos.' },
      { title: 'Paneles de administración', body: 'Gestión de usuarios, contenidos, pedidos e informes.' },
      { title: 'Funciones de IA en apps', body: 'Asistentes, búsqueda o reconocimiento de imágenes dentro de la app.' },
      { title: 'Lanzamiento y mantenimiento', body: 'Publicación en App Store y Google Play y actualizaciones continuas.' },
    ],
    faq: [
      {
        q: '¿Qué tipos de aplicaciones desarrollan?',
        a: 'Aplicaciones SaaS y web, apps móviles para iOS y Android con React Native, y sus backends y paneles de administración.',
      },
      {
        q: '¿Cuánto cuesta desarrollar una app?',
        a: 'Depende del número de pantallas, funcionalidades e integraciones. Definimos el alcance en una llamada y luego recibe un presupuesto por escrito con precio por hito.',
      },
      {
        q: '¿Pueden desarrollar solo el backend de mi app?',
        a: 'Sí. Creamos la API y el panel de una app que desarrolla otro equipo, con documentación completa para la integración.',
      },
    ],
    keywords: [
      'desarrollo de apps móviles',
      'empresa de desarrollo de aplicaciones',
      'contratar desarrollador de apps',
      'desarrollador React Native',
      'desarrollo de apps iOS y Android',
      'desarrollo de MVP',
    ],
  },

  'ai-automation': {
    name: 'Automatización con IA',
    metaTitle: 'Automatización con IA y expertos en n8n | Equipo remoto',
    metaDescription:
      'Automatice el trabajo repetitivo con flujos n8n, agentes de IA e integraciones: correos, documentos, leads y CRM. Para España y Latinoamérica.',
    h1: 'Automatización de procesos con IA y n8n',
    summary: 'Flujos n8n, agentes de IA e integraciones que eliminan el trabajo repetitivo de su empresa.',
    intro: [
      'La automatización con IA conecta las herramientas que su empresa ya usa y deja a la IA los pasos repetitivos entre ellas: leer correos y documentos, calificar leads, actualizar el CRM, redactar respuestas y generar informes.',
      'Construimos estas automatizaciones con n8n, código a medida y la API de OpenAI, y se ejecutan en infraestructura que usted controla, así que sus datos se quedan en su entorno.',
    ],
    whoFor: [
      'Pequeñas empresas que pasan horas cada semana copiando datos entre herramientas',
      'Equipos de ventas y soporte que quieren respuestas más rápidas y un CRM limpio',
      'Equipos de operaciones que procesan facturas, formularios o documentos a mano',
      'Empresas cuya factura de Zapier o Make crece más rápido que su uso',
    ],
    includes: [
      { title: 'Automatización de flujos con n8n', body: 'Flujos que conectan correo, hojas de cálculo, CRM y contabilidad automáticamente.' },
      { title: 'Agentes de IA para empresas', body: 'Agentes que leen solicitudes, actúan y derivan los casos difíciles a una persona.' },
      { title: 'Automatización de leads y CRM', body: 'Captar, calificar y registrar en el CRM los leads de formularios, correo y WhatsApp.' },
      { title: 'Procesamiento de documentos y correos', body: 'Extraer datos de facturas, contratos y formularios.' },
      { title: 'Integraciones API y webhooks', body: 'Conectar cualquier sistema con API al resto de sus herramientas.' },
      { title: 'Migración de Zapier y Make a n8n', body: 'Pasar sus flujos a n8n autoalojado para reducir costes.' },
    ],
    faq: [
      {
        q: '¿Qué es la automatización con IA?',
        a: 'Son flujos que conectan sus herramientas y usan IA para leer datos y tomar decisiones sencillas, de modo que las tareas repetitivas se hagan sin trabajo manual.',
      },
      {
        q: '¿Por qué usan n8n?',
        a: 'n8n es flexible y se puede autoalojar. Sus datos quedan bajo su control y el coste suele ser mucho menor que el de herramientas que cobran por ejecución.',
      },
      {
        q: '¿Están seguros mis datos?',
        a: 'n8n puede ejecutarse en su propio servidor, cada integración recibe los permisos mínimos y definimos con claridad qué datos se envían a los modelos de IA.',
      },
    ],
    keywords: [
      'automatización con IA',
      'experto en n8n',
      'automatización de procesos',
      'agencia n8n',
      'agentes de IA para empresas',
      'alternativa a Zapier',
    ],
  },

  'ai-chatbot-development': {
    name: 'Desarrollo de chatbots con IA',
    metaTitle: 'Desarrollo de chatbots con IA | Chatbot a medida',
    metaDescription:
      'Chatbots con IA a medida, con OpenAI y RAG, que responden con el contenido de su empresa: soporte, ventas y conocimiento interno, en web y WhatsApp.',
    h1: 'Desarrollo de chatbots con IA',
    summary: 'Chatbots OpenAI a medida, entrenados con su contenido, para soporte, ventas y conocimiento interno.',
    intro: [
      'Desarrollamos chatbots con IA a medida que responden con el contenido de su empresa: páginas de ayuda, datos de productos, políticas y tickets anteriores. Con generación aumentada por recuperación (RAG) y OpenAI u otros modelos de lenguaje, el chatbot busca la información correcta antes de responder, así que las respuestas son exactas y propias de su negocio.',
      'El chatbot puede funcionar en su web, su app o WhatsApp, responder en español y otros idiomas, y pasar la conversación a una persona cuando haga falta.',
    ],
    whoFor: [
      'Equipos de soporte que responden las mismas preguntas cada día',
      'Webs que quieren dar respuestas instantáneas y captar los datos de los visitantes',
      'Empresas con mucha documentación interna difícil de consultar',
      'Productos SaaS que añaden un asistente de IA dentro de la app',
    ],
    includes: [
      { title: 'Chatbot a medida', body: 'Un chatbot con la voz de su marca que responde solo con su contenido.' },
      { title: 'RAG sobre su base de conocimiento', body: 'Búsqueda en sus documentos antes de cada respuesta para reducir errores.' },
      { title: 'Chatbots para web y WhatsApp', body: 'Integración en su web, su app o WhatsApp Business.' },
      { title: 'Acciones y uso de herramientas', body: 'Reservar citas, consultar pedidos y crear tickets desde la conversación.' },
      { title: 'Integración de LLM en apps existentes', body: 'Añadir funciones de IA a su producto actual.' },
      { title: 'Límites y derivación a personas', body: 'Reglas claras, derivación a su equipo y mejora continua.' },
    ],
    faq: [
      {
        q: '¿Qué es un chatbot con IA a medida?',
        a: 'Un chatbot que usa un modelo de lenguaje como GPT pero responde solo con el contenido de su empresa, en lugar de respuestas genéricas de Internet.',
      },
      {
        q: '¿Qué es un chatbot RAG?',
        a: 'Un chatbot que, antes de cada respuesta, busca los fragmentos relevantes en sus documentos y se basa en ellos. Así las respuestas son más precisas y verificables.',
      },
      {
        q: '¿Cuánto cuesta desarrollar un chatbot con IA?',
        a: 'Depende de las fuentes de contenido, los canales y las acciones. Tras una llamada breve recibe un alcance por escrito con precio por hito y una estimación del coste mensual del modelo.',
      },
    ],
    keywords: [
      'desarrollo de chatbots con IA',
      'chatbot a medida',
      'chatbot ChatGPT para empresas',
      'chatbot RAG',
      'chatbot para WhatsApp',
      'empresa de chatbots',
    ],
  },

  'laravel-development': {
    name: 'Desarrollo Laravel',
    metaTitle: 'Contratar desarrollador Laravel | Equipo remoto',
    metaDescription:
      'Aplicaciones Laravel a medida, APIs REST, paneles de administración, actualizaciones y mantenimiento. Desarrollador Laravel remoto para España y Latinoamérica.',
    h1: 'Desarrollo Laravel',
    summary: 'Apps Laravel a medida, APIs REST, roles y permisos, colas, pruebas y actualizaciones.',
    intro: [
      'Ofrecemos desarrollo Laravel: aplicaciones web a medida, APIs REST, paneles de administración y backends SaaS, además de actualizaciones y correcciones para proyectos Laravel existentes. El código sigue las convenciones de Laravel, está cubierto por pruebas y documentado, para que cualquier desarrollador Laravel pueda continuarlo.',
      'Laravel es ideal para aplicaciones de negocio, portales, tiendas y productos SaaS que deben desarrollarse rápido y seguir siendo seguros y mantenibles.',
    ],
    whoFor: [
      'Empresas que quieren una aplicación web o un SaaS a medida en Laravel',
      'Equipos que necesitan una API REST en Laravel para un frontend web o móvil',
      'Propietarios de una app Laravel antigua que necesita actualizarse o estabilizarse',
      'Agencias que buscan un desarrollador Laravel para el backend',
    ],
    includes: [
      { title: 'Aplicaciones web Laravel a medida', body: 'Portales, herramientas internas, paneles y plataformas SaaS.' },
      { title: 'Desarrollo de APIs REST con Laravel', body: 'APIs documentadas para apps móviles y frontends con Sanctum o Passport.' },
      { title: 'Autenticación, roles y permisos', body: 'Roles y permisos de varios niveles con Spatie Permission.' },
      { title: 'Migración y actualización de Laravel', body: 'Actualización segura de versiones antiguas a la actual, sin pérdida de datos.' },
      { title: 'Mantenimiento y soporte Laravel', body: 'Corrección de errores, rendimiento y actualizaciones de seguridad.' },
      { title: 'E-commerce y CMS con Laravel', body: 'Tiendas online y gestión de contenidos con pagos integrados.' },
    ],
    faq: [
      {
        q: '¿Qué incluye su servicio de desarrollo Laravel?',
        a: 'Aplicaciones Laravel a medida, APIs REST, autenticación y permisos, colas, pruebas automatizadas y la actualización y mantenimiento de proyectos existentes.',
      },
      {
        q: '¿Pueden actualizar un proyecto Laravel antiguo?',
        a: 'Sí. Revisamos el proyecto, lo actualizamos por etapas y ejecutamos las pruebas en cada una hasta llegar a la versión actual.',
      },
      {
        q: '¿Cuánto cuesta un proyecto Laravel?',
        a: 'Depende del alcance, las integraciones y el calendario. Tras una llamada recibe un presupuesto por escrito por hito, o puede contratar un desarrollador Laravel dedicado por meses.',
      },
    ],
    keywords: [
      'contratar desarrollador Laravel',
      'empresa de desarrollo Laravel',
      'desarrollo Laravel',
      'programador Laravel freelance',
      'actualizar Laravel',
      'desarrollador PHP Laravel',
    ],
  },

  'mern-stack-development': {
    name: 'Desarrollo MERN',
    metaTitle: 'Contratar desarrolladores MERN Stack | Equipo remoto',
    metaDescription:
      'Aplicaciones web con MongoDB, Express, React y Node.js, con tiempo real y APIs limpias. Desarrolladores MERN remotos para startups de España y Latinoamérica.',
    h1: 'Desarrollo MERN Stack',
    summary: 'Apps con MongoDB, Express, React y Node.js, con tiempo real y APIs limpias.',
    intro: [
      'El desarrollo MERN consiste en construir una aplicación web completamente en JavaScript: MongoDB para los datos, Express y Node.js para la API y React para la interfaz. Desarrollamos aplicaciones MERN de principio a fin, desde el modelo de datos y la API hasta el frontend en React y el despliegue.',
      'MERN encaja con productos que necesitan tiempo real (chat, actualizaciones en vivo, notificaciones) y con proyectos que planifican una app web y una app React Native a la vez.',
    ],
    whoFor: [
      'Startups que construyen un producto o SaaS basado en JavaScript',
      'Productos con chat, actualizaciones en vivo o notificaciones',
      'Equipos que planifican una app web y una app React Native juntas',
      'Apps MERN o Node.js existentes que necesitan funciones, correcciones o rendimiento',
    ],
    includes: [
      { title: 'Aplicaciones MERN completas', body: 'Del modelo de datos al despliegue, con un solo equipo.' },
      { title: 'APIs con Node.js y Express', body: 'APIs REST seguras y documentadas con autenticación JWT.' },
      { title: 'Frontends en React', body: 'Interfaces rápidas y responsivas con una gestión de estado clara.' },
      { title: 'Apps en tiempo real con Socket.io', body: 'Chat, notificaciones y paneles en vivo.' },
      { title: 'Modelado de datos en MongoDB', body: 'Estructura de documentos e índices adaptados a sus consultas.' },
      { title: 'MVP y SaaS con MERN', body: 'Lanzar rápido una primera versión y hacerla crecer.' },
    ],
    faq: [
      {
        q: '¿Qué es el desarrollo MERN?',
        a: 'El desarrollo de una aplicación web con MongoDB, Express, React y Node.js, es decir, JavaScript en todas las capas, de la base de datos a la interfaz.',
      },
      {
        q: '¿Cuándo elegir MERN en lugar de Laravel?',
        a: 'MERN conviene para apps en tiempo real y productos que comparten código con una app React Native. Laravel conviene para aplicaciones de negocio con muchas relaciones entre datos. Le ayudamos a decidir.',
      },
      {
        q: '¿Trabajan con apps Node.js o React existentes?',
        a: 'Sí. Primero revisamos el código actual y luego añadimos funciones, corregimos errores o mejoramos el rendimiento por prioridad.',
      },
    ],
    keywords: [
      'desarrollador MERN',
      'desarrollo MERN stack',
      'contratar desarrollador Node.js',
      'desarrollador React',
      'desarrollo JavaScript',
      'empresa MERN',
    ],
  },

  'computer-vision-development': {
    name: 'Visión artificial',
    metaTitle: 'Desarrollo de visión artificial | Detección de objetos YOLO',
    metaDescription:
      'Sistemas de visión artificial a medida: detección de objetos con YOLO, reconocimiento de imágenes, análisis de vídeo, OCR y control de calidad, vía API.',
    h1: 'Desarrollo de visión artificial',
    summary: 'Detección de objetos YOLO a medida, reconocimiento de imágenes y análisis de vídeo, desplegados como API.',
    intro: [
      'Desarrollamos sistemas de visión artificial a medida que detectan, cuentan y siguen objetos en imágenes y vídeo. Con YOLO y OpenCV etiquetamos sus datos, entrenamos un modelo, medimos su precisión con ejemplos reales y lo desplegamos detrás de una API o en un dispositivo.',
      'Usos habituales: control de calidad visual en producción, análisis de vídeo y lectura automática de documentos. El sistema puede alimentar alertas, paneles o su software actual.',
    ],
    whoFor: [
      'Empresas que necesitan detectar objetos, defectos o eventos automáticamente',
      'Equipos que hoy revisan grabaciones de cámaras a mano',
      'Productos que añaden reconocimiento de imágenes como función',
      'Investigadores y startups que convierten un prototipo en un sistema utilizable',
    ],
    includes: [
      { title: 'Recopilación y etiquetado de datos', body: 'Reunir y anotar imágenes con precisión para el entrenamiento.' },
      { title: 'Entrenamiento de modelos YOLO a medida', body: 'Un modelo de detección entrenado con sus datos y con precisión medida.' },
      { title: 'Control de calidad visual', body: 'Detectar defectos y anomalías en producción automáticamente.' },
      { title: 'Análisis de vídeo', body: 'Contar y seguir personas, vehículos y eventos en vídeo en directo.' },
      { title: 'OCR e IA documental', body: 'Leer el texto de documentos, carteles e imágenes.' },
      { title: 'Despliegue en la nube o en el edge', body: 'Ejecución vía API o en dispositivos cerca de las cámaras.' },
    ],
    faq: [
      {
        q: '¿Qué es el desarrollo de visión artificial?',
        a: 'La creación de sistemas que entienden imágenes y vídeo: detectar, contar y seguir objetos, leer texto, y desplegar esa capacidad como API o en un dispositivo.',
      },
      {
        q: '¿Qué es la detección de objetos con YOLO?',
        a: 'YOLO es una familia de modelos rápidos que determinan la posición y el tipo de cada objeto de una imagen en un solo paso, en tiempo real sobre vídeo.',
      },
      {
        q: '¿Cuántas imágenes necesito para entrenar un modelo?',
        a: 'Depende de la dificultad y del número de clases. Solemos empezar con un conjunto pequeño, medir la precisión y decidir después cuántos datos más hacen falta.',
      },
    ],
    keywords: [
      'visión artificial',
      'detección de objetos YOLO',
      'reconocimiento de imágenes con IA',
      'control de calidad con IA',
      'análisis de vídeo con IA',
      'desarrollo OCR',
    ],
  },
}
