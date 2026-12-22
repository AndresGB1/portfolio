import { createContext, useContext, useEffect, useState } from 'react'

/* Todos los textos del sitio, en los dos idiomas.
   El idioma se detecta del navegador (inglés por defecto para
   cualquiera que no tenga el navegador en español) y se recuerda.
   Los hechos salen de las hojas de vida de public/ y de los README de cada repo. */

const es = {
  cvFile: 'Andres-Galvis-CV-ES.pdf',
  nav: {
    label: 'Secciones', work: 'Experiencia', projects: 'Proyectos', skills: 'Habilidades', contact: 'Contacto',
    light: 'Activar modo claro', dark: 'Activar modo oscuro', close: 'Cerrar', skip: 'Ir a la experiencia',
  },
  hero: {
    statement: 'Ingeniero senior de backend y cloud',
    now: 'Llevo más de cinco años desarrollando servicios en Java y Spring Boot sobre AWS. En AgileEngine lidero la seguridad de la autenticación y el control de acceso para Mark43.',
    cv: 'Hoja de vida', email: 'Correo',
    view: 'Ver foto original',
    drawing: 'Ilustración de Andrés con Monserrate y el centro de Bogotá al fondo',
    photoAlt: 'Andrés, de camisa a cuadros azul, sentado en un muro de piedra frente a un edificio antiguo con cúpula',
  },
  experience: {
    heading: 'Experiencia', expand: 'Ver todo', collapse: 'Cerrar todo',
    jobs: [
      { company: 'AgileEngine', client: 'para Mark43', title: 'Software Engineer', place: 'remoto', period: 'jun 2026 – hoy',
        text: 'Mark43 es una plataforma de seguridad pública para agencias de policía. Lidero las mejoras de seguridad en la autenticación y el control de acceso. También mantengo servicios en Java, desarrollo interfaces en React y Redux y gestiono aplicaciones en AWS y Kubernetes.' },
      { company: 'Digital Profit', client: 'para Seguros Bolívar', title: 'Software Engineer', place: 'Bogotá', period: 'feb – jul 2026',
        text: 'Trabajé en el frontend y el backend de El Libertador, una plataforma de gestión de pólizas. Pasé las tareas más pesadas a procesos asíncronos con Lambda, SQS y S3, definí la infraestructura con Terraform y configuré el monitoreo en CloudWatch.' },
      { company: 'Bioagrícola del Llano', title: 'Full-Stack / Backend Engineer', place: 'remoto', period: 'ene 2023 – feb 2026',
        text: 'Durante tres años desarrollé microservicios en Spring Boot. Reduje los tiempos de respuesta de las API al rediseñar el modelo de datos y las consultas. Usé GraphQL para que los servicios internos pidieran solo los datos necesarios y estabilicé los despliegues con control de versiones y pruebas automáticas.' },
      { company: 'JalaSoft', title: 'DevOps / Cloud Engineer', place: 'remoto', period: 'sep 2022 – feb 2023',
        text: 'Automaticé la integración y el despliegue de aplicaciones en React, Python y Spring Boot con GitHub Actions. Creé módulos de Terraform que redujeron el tiempo de despliegue y el costo de la infraestructura en AWS.' },
    ],
    earlier: [
      { company: 'SkillNet IT Experts', title: 'Backend Developer', period: 'ago – oct 2022' },
      { company: 'Roland Impresores', title: 'Full-Stack Developer', period: 'may 2021 – jul 2022' },
    ],
  },
  projects: {
    heading: 'Proyectos', more: 'Más en GitHub', preview: 'Ampliar captura',
    others: [
      ['workLinker-Back', 'WorkLinker', 'API para publicar y consultar ofertas de empleo.', 'Java, Spring Boot, JPA'],
      ['tf-aws-ci-homework', 'Red en AWS', 'Configuración de una VPC con una subred pública y una instancia EC2.', 'Terraform, AWS'],
      ['chat-socket', 'Chat en tiempo real', 'Mensajes, usuarios conectados y avisos de escritura.', 'React, Socket.IO'],
    ],
    keyboard: { repo: 'redmi-pad-pro-keyboard-fix', tech: 'Python', title: 'Un teclado que se desconectaba cada 30 segundos',
        text: ['Le puse el teclado de una Redmi Pad 2 Pro a una Redmi Pad Pro. La tableta lo veía desactualizado, trataba de instalarle el firmware equivocado, fallaba y volvía a empezar.',
          'Cambié el número de versión dentro del firmware oficial y corregí su CRC. Ahora la tableta dice «Keyboard unnecessary upgrade» y lo deja quieto, sin root.'] },
    switcher: { repo: 'alt-tab-libre', tech: 'Swift, macOS', title: 'AltTab sin ventanas fantasma',
        text: ['AltTab pasó varias funciones a su versión de pago y la última versión libre dejó de estar para descargar. Mantengo un fork de esa versión, la 10.12.0.',
          'De paso le quité las ventanas fantasma: las que algunas apps dejan invisibles y aun así salían en el selector.'] },
    mail: { repo: 'thunderbird-modern-theme', tech: 'CSS y JavaScript', title: 'Thunderbird, pero agradable de ver',
        imageAlt: 'Thunderbird en macOS con el tema: bandeja de entrada y una conversación abierta, con datos de ejemplo',
        text: ['Moví el buscador a la parte superior, simplifiqué la lista de mensajes y añadí etiquetas de color. También rediseñé la ventana de redacción para poder ver el borrador y la bandeja de entrada al mismo tiempo.'] },
    wifi: { repo: 'arkon_data', tech: 'FastAPI, PostGIS y Docker', title: 'WiFi gratis en Ciudad de México',
        text: ['Creé una API para encontrar puntos de WiFi público cerca de cualquier ubicación en Ciudad de México. PostGIS calcula la distancia en metros y ordena los resultados. También puedes filtrar por alcaldía e importar puntos desde CSV o Excel.'] },
  },
  demos: {
    apply: 'Aplicar el arreglo',
    undo: 'Quitar el arreglo',
    keyboard: {
      tablet: 'La tableta trae', keyboard: 'El teclado dice', more: 'es mayor que', less: 'es menor que',
      loop: ['Actualizando teclado…', 'Desconectado. Reintentando…'],
    },
    switcher: { ghosts: 'Selector de ventanas con siete recuadros, cuatro de ellos vacíos', clean: 'Selector de ventanas con las tres ventanas reales' },
    map: { move: 'Cambiar de lugar', sample: 'Mapa de ejemplo', alt: 'Mapa de ejemplo: desde el punto elegido salen líneas a los cuatro puntos de WiFi más cercanos, numerados por distancia' },
  },
  footer: { call: '¿Hablamos?', copy: 'Copiar correo', copied: '¡Copiado!', failed: 'Selecciona el correo para copiarlo', top: 'Volver arriba', open: 'Estoy abierto a trabajo remoto como ingeniero backend o cloud.' },
  about: {
    tools: {
      heading: 'Habilidades',
      groups: [
        ['Backend', 'Java, Spring Boot, Hibernate, APIs REST, GraphQL, microservicios'],
        ['Nube', 'AWS (EC2, S3, Lambda, SQS, IAM), Terraform, Docker, Kubernetes, GitHub Actions'],
        ['Datos y eventos', 'PostgreSQL, MySQL, Redis, Kafka'],
        ['Monitoreo', 'CloudWatch, Datadog'],
        ['También', 'React, Python y herramientas de IA'],
        ['Idiomas', 'Español nativo, inglés B2'],
      ],
    },
    studies: {
      heading: 'Estudios',
      items: [
        ['2020 a 2024', 'Ingeniería de Sistemas', 'Universidad El Bosque, con beca'],
        ['2022', 'Alkemy Acceleration', 'programa de desarrollo de software'],
        ['2022', 'Programación Backend Profesional', 'Platzi'],
        ['2022', 'EF SET English Certificate', '64/100'],
        ['2021', 'Entorno de Desarrollo en Linux', 'Platzi'],
        ['2021', 'Organización y Productividad con Notion', 'Platzi'],
      ],
    },
  },
}

const en = {
  cvFile: 'Andres-Galvis-CV-EN.pdf',
  nav: {
    label: 'Sections', work: 'Experience', projects: 'Projects', skills: 'Skills', contact: 'Contact',
    light: 'Switch to light mode', dark: 'Switch to dark mode', close: 'Close', skip: 'Skip to experience',
  },
  hero: {
    statement: 'Senior Backend & Cloud Engineer',
    now: 'I’ve spent over five years building Java and Spring Boot services on AWS. At AgileEngine, I lead security work on authentication and access control for Mark43.',
    cv: 'Résumé', email: 'Email',
    view: 'View original photo',
    drawing: 'Illustration of Andrés in front of Monserrate and downtown Bogotá',
    photoAlt: 'Andrés in a blue plaid shirt, sitting on a stone wall in front of an old domed building',
  },
  experience: {
    heading: 'Experience', expand: 'Expand all', collapse: 'Collapse all',
    jobs: [
      { company: 'AgileEngine', client: 'for Mark43', title: 'Software Engineer', place: 'remote', period: 'Jun 2026 – Present',
        text: 'Mark43 is a public-safety platform for law-enforcement agencies. I lead work to make sign-in and access controls more secure. I also maintain Java services, build interfaces in React and Redux, and run applications on AWS and Kubernetes.' },
      { company: 'Digital Profit', client: 'for Seguros Bolívar', title: 'Software Engineer', place: 'Bogotá', period: 'Feb – Jul 2026',
        text: 'I worked across the stack on El Libertador, an insurance policy platform. I moved time-consuming tasks into asynchronous pipelines with Lambda, SQS and S3, defined infrastructure in Terraform, and added monitoring with CloudWatch.' },
      { company: 'Bioagrícola del Llano', title: 'Full-Stack / Backend Engineer', place: 'remote', period: 'Jan 2023 – Feb 2026',
        text: 'I spent three years building Spring Boot microservices. I cut API response times by redesigning the data model and queries, used GraphQL to limit how much data internal services fetched, and made deployments more reliable with versioning and automated tests.' },
      { company: 'JalaSoft', title: 'DevOps / Cloud Engineer', place: 'remote', period: 'Sep 2022 – Feb 2023',
        text: 'I built CI/CD pipelines in GitHub Actions for React, Python and Spring Boot applications. My Terraform modules reduced deployment time and infrastructure costs on AWS.' },
    ],
    earlier: [
      { company: 'SkillNet IT Experts', title: 'Backend Developer', period: 'Aug – Oct 2022' },
      { company: 'Roland Impresores', title: 'Full-Stack Developer', period: 'May 2021 – Jul 2022' },
    ],
  },
  projects: {
    heading: 'Projects', more: 'More on GitHub', preview: 'Enlarge screenshot',
    others: [
      ['workLinker-Back', 'WorkLinker', 'An API for posting and browsing job openings.', 'Java, Spring Boot, JPA'],
      ['tf-aws-ci-homework', 'AWS network', 'A Terraform setup for a VPC, a public subnet and an EC2 instance.', 'Terraform, AWS'],
      ['chat-socket', 'Real-time chat', 'Live messages, an online user list and typing indicators.', 'React, Socket.IO'],
    ],
    keyboard: { repo: 'redmi-pad-pro-keyboard-fix', tech: 'Python', title: 'A keyboard that disconnected every 30 seconds',
        text: ['I paired a Redmi Pad 2 Pro keyboard with a Redmi Pad Pro. The tablet thought it was out of date, tried to flash the wrong firmware, failed, and started over.',
          'I changed the version number inside the official firmware and fixed its CRC. Now the tablet logs “Keyboard unnecessary upgrade” and leaves it alone, no root needed.'] },
    switcher: { repo: 'alt-tab-libre', tech: 'Swift, macOS', title: 'AltTab without the ghost windows',
        text: ['AltTab moved several features to its paid version, and the last fully free release was no longer available to download. I maintain a fork of that release, 10.12.0.',
          'I also got rid of its ghost windows: the invisible ones some apps leave behind, which still showed up in the switcher.'] },
    mail: { repo: 'thunderbird-modern-theme', tech: 'CSS and JavaScript', title: 'Thunderbird, but nice to look at',
        imageAlt: 'Thunderbird on macOS with the theme: an inbox and an open conversation, with sample data',
        text: ['I moved search to the top, simplified the message list and added color-coded tags. I also redesigned the compose window so the draft stays in view alongside the inbox.'] },
    wifi: { repo: 'arkon_data', tech: 'FastAPI, PostGIS and Docker', title: 'Finding free WiFi in Mexico City',
        text: ['I built an API that finds the closest public WiFi hotspots to any point in Mexico City. PostGIS calculates the distance in meters and sorts the results. You can also filter by borough or import locations from CSV and Excel files.'] },
  },
  demos: {
    apply: 'Apply the fix',
    undo: 'Undo the fix',
    keyboard: {
      tablet: 'The tablet has', keyboard: 'The keyboard says', more: 'is greater than', less: 'is less than',
      loop: ['Updating keyboard…', 'Disconnected. Retrying…'],
    },
    switcher: { ghosts: 'Window switcher with seven tiles, four of them empty', clean: 'Window switcher with only the three real windows' },
    map: { move: 'Try another spot', sample: 'Sample map', alt: 'Sample map: lines run from the chosen spot to the four closest WiFi points, numbered by distance' },
  },
  footer: { call: 'Let’s talk', copy: 'Copy email', copied: 'Copied!', failed: 'Select the address to copy it', top: 'Back to top', open: 'I’m open to remote backend or cloud engineering work.' },
  about: {
    tools: {
      heading: 'Skills',
      groups: [
        ['Backend', 'Java, Spring Boot, Hibernate, REST APIs, GraphQL, microservices'],
        ['Cloud', 'AWS (EC2, S3, Lambda, SQS, IAM), Terraform, Docker, Kubernetes, GitHub Actions'],
        ['Data and events', 'PostgreSQL, MySQL, Redis, Kafka'],
        ['Monitoring', 'CloudWatch, Datadog'],
        ['Also', 'React, Python and AI tools'],
        ['Languages', 'Native Spanish, English B2'],
      ],
    },
    studies: {
      heading: 'Education',
      items: [
        ['2020 to 2024', 'BSc in Systems Engineering', 'Universidad El Bosque, on a scholarship'],
        ['2022', 'Alkemy Acceleration', 'software development program'],
        ['2022', 'Professional Backend Programming', 'Platzi'],
        ['2022', 'EF SET English Certificate', '64/100'],
        ['2021', 'Linux Development Environment', 'Platzi'],
        ['2021', 'Organization & Productivity with Notion', 'Platzi'],
      ],
    },
  },
}

const dictionaries = { es, en }
const LangContext = createContext(null)

function detectLang() {
  try {
    const saved = localStorage.getItem('lang')
    if (saved === 'es' || saved === 'en') return saved
  } catch { /* localStorage bloqueado */ }
  const nav = (navigator.languages?.[0] || navigator.language || 'en').toLowerCase()
  return nav.startsWith('es') ? 'es' : 'en'
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(detectLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try { localStorage.setItem('lang', lang) } catch { /* noop */ }
  }, [lang])

  return (
    <LangContext.Provider value={{ lang, setLang, t: dictionaries[lang] }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang debe usarse dentro de <LangProvider>')
  return ctx
}
