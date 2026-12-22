import { createContext, useContext, useEffect, useState } from 'react'

/* Todos los textos del sitio, en los dos idiomas.
   El idioma se detecta del navegador (inglés por defecto para
   cualquiera que no tenga el navegador en español) y se recuerda.
   Los hechos salen de las hojas de vida de public/ y de los README de cada repo. */

const es = {
  cvFile: 'Andres-Galvis-CV-ES.pdf',
  nav: { label: 'Secciones', work: 'Experiencia', projects: 'Proyectos', contact: 'Contacto' },
  hero: {
    statement: 'Ingeniero backend y cloud senior, en Bogotá.',
    now: 'Llevo más de cinco años construyendo servicios en Java y Spring Boot sobre AWS. Hoy trabajo en AgileEngine para Mark43, una plataforma que usan agencias de policía, y lidero la seguridad del inicio de sesión y el control de acceso.',
    cv: 'Hoja de vida (PDF)',
    photoAlt: 'Andrés, de camisa a cuadros azul, sentado en un muro de piedra frente a un edificio antiguo con cúpula',
  },
  experience: {
    heading: 'Dónde he trabajado',
    jobs: [
      { company: 'AgileEngine', client: 'para Mark43', title: 'Software Engineer', place: 'remoto', period: 'jun 2026 a hoy',
        text: 'Mark43 es una plataforma de seguridad pública para agencias de policía. Lidero el endurecimiento de seguridad en autenticación y control de acceso, y mantengo servicios backend en Java. También hago pantallas en React y Redux sobre las APIs y opero cargas en AWS y Kubernetes.' },
      { company: 'Digital Profit', client: 'para Seguros Bolívar', title: 'Software Engineer', place: 'Bogotá', period: 'feb a jul 2026',
        text: 'Full-stack en El Libertador, una de las plataformas core de pólizas de la aseguradora. Pasé el trabajo pesado a procesos asíncronos con Lambda, SQS y S3, dejé la infraestructura en Terraform y puse observabilidad con CloudWatch.' },
      { company: 'Bioagrícola del Llano', title: 'Full-Stack / Backend Engineer', place: 'remoto', period: 'ene 2023 a feb 2026',
        text: 'Tres años con los microservicios en Spring Boot que llevan la lógica central del negocio. Bajé los tiempos de respuesta de las APIs rehaciendo el modelo de datos y las consultas, metí GraphQL en servicios internos para que no trajeran datos de más, y los despliegues se volvieron más estables con versionado y pruebas automáticas.' },
      { company: 'JalaSoft', title: 'DevOps / Cloud Engineer', place: 'remoto', period: 'sep 2022 a feb 2023',
        text: 'Pipelines de CI/CD en GitHub Actions para aplicaciones en React, Python y Spring Boot, y módulos de Terraform que bajaron el tiempo de despliegue y el costo de la infraestructura en AWS.' },
    ],
    earlier: [
      { company: 'SkillNet IT Experts', title: 'Backend Developer', period: 'ago a oct 2022' },
      { company: 'Roland Impresores', title: 'Full-Stack Developer', period: 'may 2021 a jul 2022' },
    ],
  },
  projects: {
    heading: 'Cosas que he arreglado',
    intro: 'Cuando algo que uso todos los días me molesta, termino abriéndolo. Estas quedaron públicas.',
    keyboard: { repo: 'redmi-pad-pro-keyboard-fix', tech: 'Python', title: 'Un teclado que se desconectaba cada 30 segundos',
        text: ['Le puse el teclado de una Redmi Pad 2 Pro a una Redmi Pad Pro. La tableta lo veía desactualizado, trataba de instalarle el firmware equivocado, fallaba y volvía a empezar.',
          'Cambié el número de versión dentro del firmware oficial y corregí su CRC. Ahora la tableta dice «Keyboard unnecessary upgrade» y lo deja quieto, sin root.'] },
    switcher: { repo: 'alt-tab-libre', tech: 'Swift, macOS', title: 'El último AltTab gratis',
        text: ['AltTab pasó varias funciones a su versión de pago y la última versión libre dejó de estar para descargar. Mantengo un fork de esa versión, la 10.12.0.',
          'De paso le quité las ventanas fantasma: las que algunas apps dejan invisibles y aun así salían en el selector.'] },
    mail: { repo: 'thunderbird-modern-theme', tech: 'CSS y JavaScript', title: 'Thunderbird, pero agradable de ver',
        imageAlt: 'Thunderbird en macOS con el tema: bandeja de entrada y una conversación abierta, con datos de ejemplo',
        text: ['Un tema que le cambia la cara al correo: lista limpia, buscador arriba, etiquetas de color y una ventana para redactar sin tanto recuadro.'] },
    wifi: { repo: 'arkon_data', tech: 'FastAPI, PostGIS y Docker', title: 'WiFi gratis en Ciudad de México',
        text: ['Una API a la que le das una ubicación y te devuelve los puntos de acceso públicos más cercanos, ordenados por distancia.'] },
  },
  demos: {
    apply: 'Aplicar el arreglo',
    undo: 'Quitar el arreglo',
    keyboard: {
      tablet: 'La tableta trae', keyboard: 'El teclado dice', more: 'es mayor que', less: 'es menor que',
      loop: ['Actualizando teclado', 'Desconectado', 'Actualizando teclado', 'Desconectado'],
    },
    switcher: { ghosts: 'Selector de ventanas con siete recuadros, cuatro de ellos vacíos', clean: 'Selector de ventanas con las tres ventanas reales' },
    map: { move: 'Cambiar de lugar', alt: 'Mapa de ejemplo: desde el punto elegido salen líneas a los cuatro puntos de WiFi más cercanos, numerados por distancia' },
  },
  footer: { call: '¿Hablamos?', open: 'Estoy abierto a trabajo remoto como ingeniero backend o cloud.' },
  about: {
    tools: {
      heading: 'Con qué trabajo',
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
  nav: { label: 'Sections', work: 'Experience', projects: 'Projects', contact: 'Contact' },
  hero: {
    statement: 'Senior backend and cloud engineer, based in Bogotá.',
    now: 'I’ve spent more than five years building Java and Spring Boot services on AWS. Today I’m at AgileEngine working on Mark43, a platform used by law-enforcement agencies, where I lead security for login and access control.',
    cv: 'Résumé (PDF)',
    photoAlt: 'Andrés in a blue plaid shirt, sitting on a stone wall in front of an old domed building',
  },
  experience: {
    heading: 'Where I’ve worked',
    jobs: [
      { company: 'AgileEngine', client: 'for Mark43', title: 'Software Engineer', place: 'remote', period: 'Jun 2026 to now',
        text: 'Mark43 is a public-safety platform for law-enforcement agencies. I lead security hardening across authentication and access control, and maintain Java backend services. I also build React and Redux screens on top of the APIs and run workloads on AWS and Kubernetes.' },
      { company: 'Digital Profit', client: 'for Seguros Bolívar', title: 'Software Engineer', place: 'Bogotá', period: 'Feb to Jul 2026',
        text: 'Full-stack on El Libertador, one of the insurer’s core policy platforms. I moved the heavy work into asynchronous pipelines with Lambda, SQS and S3, kept the infrastructure in Terraform, and added observability with CloudWatch.' },
      { company: 'Bioagrícola del Llano', title: 'Full-Stack / Backend Engineer', place: 'remote', period: 'Jan 2023 to Feb 2026',
        text: 'Three years on the Spring Boot microservices that carry the core business logic. I cut API response times by reworking the data model and the queries, brought GraphQL into internal services so they stopped over-fetching, and made deployments steadier with versioning and automated tests.' },
      { company: 'JalaSoft', title: 'DevOps / Cloud Engineer', place: 'remote', period: 'Sep 2022 to Feb 2023',
        text: 'CI/CD pipelines in GitHub Actions for React, Python and Spring Boot applications, and Terraform modules that brought down deployment time and infrastructure cost on AWS.' },
    ],
    earlier: [
      { company: 'SkillNet IT Experts', title: 'Backend Developer', period: 'Aug to Oct 2022' },
      { company: 'Roland Impresores', title: 'Full-Stack Developer', period: 'May 2021 to Jul 2022' },
    ],
  },
  projects: {
    heading: 'Things I’ve fixed',
    intro: 'When something I use every day bothers me, I end up opening it. These ones are public.',
    keyboard: { repo: 'redmi-pad-pro-keyboard-fix', tech: 'Python', title: 'A keyboard that disconnected every 30 seconds',
        text: ['I paired a Redmi Pad 2 Pro keyboard with a Redmi Pad Pro. The tablet thought it was out of date, tried to flash the wrong firmware, failed, and started over.',
          'I changed the version number inside the official firmware and fixed its CRC. Now the tablet logs “Keyboard unnecessary upgrade” and leaves it alone, no root needed.'] },
    switcher: { repo: 'alt-tab-libre', tech: 'Swift, macOS', title: 'The last free AltTab',
        text: ['AltTab moved several features to its paid version, and the last fully free release was no longer available to download. I maintain a fork of that release, 10.12.0.',
          'I also got rid of its ghost windows: the invisible ones some apps leave behind, which still showed up in the switcher.'] },
    mail: { repo: 'thunderbird-modern-theme', tech: 'CSS and JavaScript', title: 'Thunderbird, but nice to look at',
        imageAlt: 'Thunderbird on macOS with the theme: an inbox and an open conversation, with sample data',
        text: ['A theme that gives the mail client a new face: a clean message list, search at the top, colored tags, and a compose window without all the boxes.'] },
    wifi: { repo: 'arkon_data', tech: 'FastAPI, PostGIS and Docker', title: 'Free WiFi in Mexico City',
        text: ['An API that takes a location and returns the closest public access points, sorted by distance.'] },
  },
  demos: {
    apply: 'Apply the fix',
    undo: 'Undo the fix',
    keyboard: {
      tablet: 'The tablet has', keyboard: 'The keyboard says', more: 'is greater than', less: 'is less than',
      loop: ['Updating keyboard', 'Disconnected', 'Updating keyboard', 'Disconnected'],
    },
    switcher: { ghosts: 'Window switcher with seven tiles, four of them empty', clean: 'Window switcher with only the three real windows' },
    map: { move: 'Try another spot', alt: 'Sample map: lines run from the chosen spot to the four closest WiFi points, numbered by distance' },
  },
  footer: { call: 'Let’s talk', open: 'I’m open to remote backend or cloud engineering work.' },
  about: {
    tools: {
      heading: 'What I work with',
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

  const toggle = () => setLang((l) => (l === 'es' ? 'en' : 'es'))

  return (
    <LangContext.Provider value={{ lang, setLang, toggle, t: dictionaries[lang] }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang debe usarse dentro de <LangProvider>')
  return ctx
}
