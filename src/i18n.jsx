import { createContext, useContext, useEffect, useState } from 'react'

/* Contenido del sitio en los dos idiomas.
   El idioma se detecta del navegador (inglés por defecto para
   cualquiera que no tenga el navegador en español) y se recuerda.
   La experiencia sale de las hojas de vida de public/: si cambia una, cambiar la otra. */

const es = {
  nav: { label: 'Principal', open: 'Abrir menú', close: 'Cerrar menú', skills: 'Habilidades', experience: 'Experiencia', projects: 'Proyectos', contact: 'Contacto', cv: 'Descargar CV' },
  cvFile: 'Andres-Galvis-CV-ES.pdf',
  hero: {
    role: 'Senior Backend / Cloud Engineer',
    pitch: 'Llevo más de 5 años construyendo y operando servicios backend en Java y Spring Boot sobre AWS. Me hago cargo de un servicio de punta a punta: diseño de la API, Terraform, CI/CD, seguridad y observabilidad.',
    ctaContact: 'Contáctame',
    ctaExperience: 'Ver experiencia',
    photoAlt: 'Andrés Galvis sentado frente a un edificio histórico de cúpula, en Bogotá',
    facts: [
      ['Más de 5 años', 'Backend en producción'],
      ['100% remoto', 'Desde Bogotá, Colombia'],
      ['Inglés B2', 'Español nativo'],
    ],
  },
  skills: {
    heading: 'Habilidades técnicas',
    sub: 'Backend en Java, APIs y arquitectura cloud sobre AWS.',
    categories: [
      { title: 'Backend', skills: ['Java', 'Spring Boot', 'Hibernate', 'APIs REST', 'GraphQL', 'Microservicios'] },
      { title: 'Cloud e infraestructura', skills: ['AWS (EC2, S3, Lambda, SQS, IAM)', 'Terraform', 'Docker', 'Kubernetes', 'GitHub Actions'] },
      { title: 'Datos y mensajería', skills: ['PostgreSQL', 'MySQL', 'Kafka', 'Redis'] },
      { title: 'Observabilidad', skills: ['CloudWatch', 'Datadog'] },
      { title: 'También uso', skills: ['React', 'Python', 'herramientas de IA'] },
    ],
    diagramAlt: 'Diagrama: una API envía eventos a Kafka, que los entrega a Lambda, PostgreSQL y S3',
    diagramCaption: 'Pipelines orientados a eventos: la API responde rápido y el trabajo pesado corre aparte.',
  },
  experience: {
    heading: 'Experiencia',
    current: 'Trabajo actual',
    earlierHeading: 'Antes',
    educationHeading: 'Educación',
    certificationsHeading: 'Certificaciones',
    jobs: [
      { title: 'Software Engineer', company: 'AgileEngine', location: 'Remoto', period: 'Jun 2026 – Presente', current: true,
        context: 'Para Mark43, plataforma SaaS de seguridad pública que usan agencias de policía a gran escala.',
        description: ['Lidero el endurecimiento de seguridad en autenticación y control de acceso', 'Construyo y mantengo servicios backend en Java', 'Desarrollo interfaces en React y Redux sobre las APIs de la plataforma', 'Opero cargas de trabajo en AWS y Kubernetes'],
        technologies: ['Java', 'Spring Boot', 'AWS', 'Kubernetes', 'React', 'Redux'] },
      { title: 'Software Engineer', company: 'Digital Profit', location: 'Bogotá, Colombia', period: 'Feb 2026 – Jul 2026', current: false,
        context: 'Para Seguros Bolívar, como full-stack en El Libertador, una de sus plataformas core de pólizas.',
        description: ['Pasé carga pesada a pipelines asíncronos con Lambda, SQS y S3', 'Aprovisioné y mantuve la infraestructura cloud con Terraform', 'Incorporé observabilidad en los servicios con CloudWatch'],
        technologies: ['Java', 'AWS Lambda', 'SQS', 'S3', 'Terraform', 'CloudWatch'] },
      { title: 'Full-Stack / Backend Engineer', company: 'Bioagrícola del Llano', location: 'Remoto', period: 'Ene 2023 – Feb 2026', current: false,
        description: ['Diseñé e implementé los microservicios en Spring Boot con la lógica central del negocio', 'Reduje los tiempos de respuesta de las APIs REST optimizando el modelo de datos y las consultas', 'Integré GraphQL en servicios internos para no traer datos de más', 'Hice más estables los despliegues con versionado estandarizado y pruebas automatizadas'],
        technologies: ['Java', 'Spring Boot', 'GraphQL', 'React', 'PostgreSQL', 'MySQL'] },
      { title: 'DevOps / Cloud Engineer', company: 'JalaSoft', location: 'Remoto', period: 'Sep 2022 – Feb 2023', current: false,
        description: ['Escribí módulos de Terraform que bajaron los tiempos de despliegue y el costo de infraestructura', 'Construí pipelines de CI/CD con GitHub Actions para aplicaciones React, Python y Spring Boot', 'Administré infraestructura AWS: EC2, S3, Lambda, Security Groups e IAM'],
        technologies: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'GitHub Actions', 'Python'] },
    ],
    earlier: [
      { title: 'Backend Developer', company: 'SkillNet IT Experts', period: 'Ago – Oct 2022' },
      { title: 'Full-Stack Developer', company: 'Roland Impresores', period: 'May 2021 – Jul 2022' },
    ],
    education: [
      { title: 'Ingeniería de Sistemas', institution: 'Universidad El Bosque', period: '2020 – 2024', description: 'Graduado, con beca.' },
      { title: 'Alkemy Acceleration', institution: 'Alkemy', period: 'Feb – Sep 2022', description: 'Programa de aceleración en desarrollo de software.' },
    ],
    certifications: [
      { name: 'Programación Backend Profesional', platform: 'Platzi', date: 'mar 2022' },
      { name: 'EF SET English Certificate, 64/100', platform: 'EF SET', date: 'mar 2022' },
      { name: 'Entorno de Desarrollo en Linux', platform: 'Platzi', date: 'ene 2021' },
      { name: 'Organización y Productividad con Notion', platform: 'Platzi', date: 'ene 2021' },
    ],
  },
  projects: {
    heading: 'Proyectos',
    sub: 'En mi tiempo libre arreglo las apps y los aparatos que uso a diario, y publico el código.',
    code: 'Ver el código',
    items: {
      thunderbird: { title: 'Tema moderno para Thunderbird', description: 'Un rediseño limpio y redondeado del cliente de correo: lista de mensajes más clara, buscador tipo píldora, etiquetas de color y una ventana de redacción sin recuadros.', imageAlt: 'Thunderbird en macOS con el tema: bandeja de entrada y una conversación abierta' },
      alttab: { title: 'AltTab Libre', description: 'Fork no oficial de AltTab 10.12.0 para macOS. Oculta las ventanas fantasma que algunas apps dejan en el selector.' },
      redmi: { title: 'Teclado Redmi', description: 'Hace funcionar el teclado de la Redmi Pad 2 Pro en la Redmi Pad Pro original, sin root, ajustando la versión de su firmware.' },
      wifi: { title: 'API WiFi CDMX', description: 'Encuentra los puntos de WiFi gratis más cercanos en Ciudad de México con consultas geográficas.' },
    },
  },
  contact: {
    heading: 'Contacto',
    sub: 'Estoy abierto a oportunidades remotas como ingeniero backend o cloud. Escríbeme y cuéntame del rol o del proyecto.',
    labels: { email: 'Correo', location: 'Ubicación' },
    location: 'Bogotá, Colombia',
    available: 'Disponible para trabajo remoto',
    form: { subject: 'Contacto desde el portafolio', name: 'Nombre', email: 'Correo', message: 'Mensaje', send: 'Enviar mensaje', sent: 'Abriendo tu correo', placeholder: 'Cuéntame sobre el rol o el proyecto' },
  },
}

const en = {
  nav: { label: 'Main', open: 'Open menu', close: 'Close menu', skills: 'Skills', experience: 'Experience', projects: 'Projects', contact: 'Contact', cv: 'Download CV' },
  cvFile: 'Andres-Galvis-CV-EN.pdf',
  hero: {
    role: 'Senior Backend / Cloud Engineer',
    pitch: 'I’ve spent over 5 years building and running backend services in Java and Spring Boot on AWS. I own a service end to end: API design, Terraform, CI/CD, security and observability.',
    ctaContact: 'Get in touch',
    ctaExperience: 'See my experience',
    photoAlt: 'Andrés Galvis sitting in front of a historic domed building in Bogotá',
    facts: [
      ['5+ years', 'Backend in production'],
      ['100% remote', 'From Bogotá, Colombia'],
      ['English B2', 'Native Spanish'],
    ],
  },
  skills: {
    heading: 'Technical skills',
    sub: 'Java backend, APIs and cloud architecture on AWS.',
    categories: [
      { title: 'Backend', skills: ['Java', 'Spring Boot', 'Hibernate', 'REST APIs', 'GraphQL', 'Microservices'] },
      { title: 'Cloud and infrastructure', skills: ['AWS (EC2, S3, Lambda, SQS, IAM)', 'Terraform', 'Docker', 'Kubernetes', 'GitHub Actions'] },
      { title: 'Data and messaging', skills: ['PostgreSQL', 'MySQL', 'Kafka', 'Redis'] },
      { title: 'Observability', skills: ['CloudWatch', 'Datadog'] },
      { title: 'I also use', skills: ['React', 'Python', 'AI tools'] },
    ],
    diagramAlt: 'Diagram: an API sends events to Kafka, which delivers them to Lambda, PostgreSQL and S3',
    diagramCaption: 'Event-driven pipelines: the API answers fast and the heavy work runs separately.',
  },
  experience: {
    heading: 'Experience',
    current: 'Current job',
    earlierHeading: 'Earlier',
    educationHeading: 'Education',
    certificationsHeading: 'Certifications',
    jobs: [
      { title: 'Software Engineer', company: 'AgileEngine', location: 'Remote', period: 'Jun 2026 – Present', current: true,
        context: 'For Mark43, a public-safety SaaS platform serving law-enforcement agencies at scale.',
        description: ['Lead security hardening across authentication and access control', 'Build and maintain Java backend services', 'Develop React and Redux interfaces on top of the platform APIs', 'Run and operate workloads on AWS and Kubernetes'],
        technologies: ['Java', 'Spring Boot', 'AWS', 'Kubernetes', 'React', 'Redux'] },
      { title: 'Software Engineer', company: 'Digital Profit', location: 'Bogotá, Colombia', period: 'Feb 2026 – Jul 2026', current: false,
        context: 'For Seguros Bolívar, as a full-stack engineer on El Libertador, one of the insurer’s core policy platforms.',
        description: ['Moved heavy work into asynchronous pipelines with Lambda, SQS and S3', 'Provisioned and maintained the cloud infrastructure with Terraform', 'Added observability across services with CloudWatch'],
        technologies: ['Java', 'AWS Lambda', 'SQS', 'S3', 'Terraform', 'CloudWatch'] },
      { title: 'Full-Stack / Backend Engineer', company: 'Bioagrícola del Llano', location: 'Remote', period: 'Jan 2023 – Feb 2026', current: false,
        description: ['Designed and built the Spring Boot microservices that carry the core business logic', 'Cut REST API response times by optimizing the data model and queries', 'Integrated GraphQL into internal services to reduce over-fetching', 'Made deployments more stable with standardized versioning and automated tests'],
        technologies: ['Java', 'Spring Boot', 'GraphQL', 'React', 'PostgreSQL', 'MySQL'] },
      { title: 'DevOps / Cloud Engineer', company: 'JalaSoft', location: 'Remote', period: 'Sep 2022 – Feb 2023', current: false,
        description: ['Wrote Terraform modules that cut deployment times and infrastructure cost', 'Built CI/CD pipelines with GitHub Actions for React, Python and Spring Boot applications', 'Managed AWS infrastructure: EC2, S3, Lambda, Security Groups and IAM'],
        technologies: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'GitHub Actions', 'Python'] },
    ],
    earlier: [
      { title: 'Backend Developer', company: 'SkillNet IT Experts', period: 'Aug – Oct 2022' },
      { title: 'Full-Stack Developer', company: 'Roland Impresores', period: 'May 2021 – Jul 2022' },
    ],
    education: [
      { title: 'BSc in Systems Engineering', institution: 'Universidad El Bosque', period: '2020 – 2024', description: 'Scholarship recipient.' },
      { title: 'Alkemy Acceleration', institution: 'Alkemy', period: 'Feb – Sep 2022', description: 'Software development acceleration program.' },
    ],
    certifications: [
      { name: 'Professional Backend Programming', platform: 'Platzi', date: 'Mar 2022' },
      { name: 'EF SET English Certificate, 64/100', platform: 'EF SET', date: 'Mar 2022' },
      { name: 'Linux Development Environment', platform: 'Platzi', date: 'Jan 2021' },
      { name: 'Organization & Productivity with Notion', platform: 'Platzi', date: 'Jan 2021' },
    ],
  },
  projects: {
    heading: 'Projects',
    sub: 'In my free time I fix the apps and gadgets I use every day, and publish the code.',
    code: 'View the code',
    items: {
      thunderbird: { title: 'Modern theme for Thunderbird', description: 'A clean, rounded redesign of the email client: a clearer message list, a pill-shaped search box, colored tags and a compose window without boxes.', imageAlt: 'Thunderbird on macOS with the theme: an inbox and an open conversation' },
      alttab: { title: 'AltTab Libre', description: 'Unofficial fork of AltTab 10.12.0 for macOS. It hides the ghost windows some apps leave in the switcher.' },
      redmi: { title: 'Redmi keyboard fix', description: 'Makes the Redmi Pad 2 Pro keyboard work on the original Redmi Pad Pro, without root, by adjusting its firmware version.' },
      wifi: { title: 'WiFi CDMX API', description: 'Finds the closest free WiFi spots in Mexico City with geographic queries.' },
    },
  },
  contact: {
    heading: 'Contact',
    sub: 'I’m open to remote backend or cloud engineering roles. Write to me about the role or the project.',
    labels: { email: 'Email', location: 'Location' },
    location: 'Bogotá, Colombia',
    available: 'Available for remote work',
    form: { subject: 'Contact from the portfolio', name: 'Name', email: 'Email', message: 'Message', send: 'Send message', sent: 'Opening your mail app', placeholder: 'Tell me about the role or project' },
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
