import { createContext, useContext, useEffect, useState } from 'react'

/* Contenido del sitio en los dos idiomas.
   El idioma se detecta del navegador (inglés por defecto para
   cualquiera que no tenga el navegador en español) y se recuerda. */

const es = {
  nav: { home: 'Inicio', skills: 'Habilidades', experience: 'Experiencia', projects: 'Proyectos', contact: 'Contacto', cv: 'Descargar CV' },
  cvFile: 'Andres-Galvis-CV-ES.pdf',
  hero: {
    greeting: '¡Hola! 👋 Soy',
    role: 'Senior Backend / Cloud Engineer',
    pitch: 'Más de 5 años construyendo servicios backend en Java y Spring Boot sobre AWS. Diseño APIs REST y microservicios, optimizo bases de datos relacionales y construyo pipelines orientados a eventos con Kafka, SQS y Lambda.',
    chips: ['Java · Spring Boot', 'AWS · Terraform', 'Microservicios · Kafka'],
    ctaContact: 'Contáctame',
    ctaProjects: 'Ver Proyectos',
  },
  skills: {
    heading: 'Habilidades Técnicas',
    sub: 'Stack enfocado en backend Java, APIs y arquitectura cloud sobre AWS.',
    categories: [
      { title: 'Backend', icon: '⚙️', skills: ['Java', 'Spring Boot', 'Hibernate', 'APIs REST', 'GraphQL', 'Microservicios'] },
      { title: 'Cloud e Infraestructura', icon: '☁️', skills: ['AWS (EC2, S3, Lambda, SQS, IAM)', 'Terraform', 'Docker', 'Kubernetes', 'CI/CD'] },
      { title: 'Datos y Mensajería', icon: '🗄️', skills: ['MySQL', 'PostgreSQL', 'Kafka', 'Redis'] },
      { title: 'Observabilidad y Otros', icon: '📈', skills: ['CloudWatch', 'Datadog', 'Python', 'React'] },
    ],
    statRole: '🎯 Senior Backend / Cloud',
    statYears: 'Años de experiencia',
    statRemote: '100% Remoto',
    statEnglish: 'Inglés B2',
  },
  experience: {
    heading: 'Experiencia Laboral',
    sub: 'Cinco años construyendo y operando servicios backend en producción.',
    current: 'Actual',
    earlier: 'Antes: Backend Developer — SkillNet IT Experts (Ago – Oct 2022) · FullStack Developer — Roland Impresores (May 2021 – Jul 2022)',
    educationHeading: 'Educación',
    certificationsHeading: 'Certificaciones',
    jobs: [
      { title: 'Software Engineer', company: 'AgileEngine — cliente: Mark43', location: 'Remoto', period: 'Jun 2026 - Presente', current: true,
        description: ['Servicios backend en Java para Mark43, plataforma SaaS de seguridad pública usada por agencias de policía a gran escala', 'Endurecimiento de seguridad en los flujos de autenticación y control de acceso', 'Interfaces React/Redux sobre las APIs de la plataforma', 'Operación de cargas de trabajo sobre AWS y Kubernetes'],
        technologies: ['Java', 'Spring Boot', 'AWS', 'Kubernetes', 'React', 'Redux'] },
      { title: 'Software Engineer', company: 'Digital Profit — cliente: Seguros Bolívar', location: 'Bogotá, Colombia', period: 'Feb 2026 - Jul 2026', current: false,
        description: ['Ingeniero full-stack en El Libertador, una de las plataformas core de pólizas de la aseguradora', 'Servicios sobre AWS con Lambda, SQS y S3 para mover carga pesada a pipelines asíncronos', 'Infraestructura cloud aprovisionada de forma declarativa con Terraform', 'Observabilidad de los servicios con AWS CloudWatch'],
        technologies: ['Java', 'AWS Lambda', 'SQS', 'S3', 'Terraform', 'CloudWatch'] },
      { title: 'FullStack / Backend Engineer', company: 'Bioagrícola del Llano', location: 'Remoto', period: 'Ene 2023 - Feb 2026', current: false,
        description: ['Microservicios backend en Java Spring Boot con la lógica de negocio core', 'APIs REST construidas y optimizadas; menores tiempos de respuesta vía modelo de datos y queries', 'GraphQL integrado en servicios internos para reducir el overfetching', 'Mayor estabilidad de despliegues con versionado estandarizado y pruebas automatizadas'],
        technologies: ['Java', 'Spring Boot', 'GraphQL', 'React', 'PostgreSQL', 'MySQL'] },
      { title: 'DevOps / Cloud Engineer', company: 'JalaSoft', location: 'Remoto', period: 'Sep 2022 - Feb 2023', current: false,
        description: ['Pipelines CI/CD con GitHub Actions para aplicaciones React, Python y Spring Boot', 'Infraestructura AWS: EC2, S3, Lambda, Security Groups e IAM', 'Módulos Terraform para automatizar el aprovisionamiento', 'Menores tiempos de despliegue y menor costo de infraestructura'],
        technologies: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'CI/CD', 'Python'] },
    ],
    education: [
      { title: 'Ingeniería de Sistemas', institution: 'Universidad El Bosque', period: '2020 - 2024', description: 'Ingeniero de Sistemas graduado. Becado.' },
      { title: 'Alkemy Acceleration', institution: 'Alkemy', period: 'Feb 2022 - Sep 2022', description: 'Programa de aceleración en desarrollo de software' },
    ],
    certifications: [
      { name: 'Programación Backend Profesional', platform: 'Platzi', date: 'Mar 2022' },
      { name: 'EF SET English Certificate — 64/100', platform: 'EF SET', date: 'Mar 2022' },
      { name: 'Entorno de Desarrollo en Linux', platform: 'Platzi', date: 'Ene 2021' },
      { name: 'Organización y Productividad con Notion', platform: 'Platzi', date: 'Ene 2021' },
    ],
  },
  projects: {
    heading: 'Proyectos Destacados',
    sub: 'Una selección de proyectos en backend, infraestructura cloud y APIs.',
    more: 'Ver más proyectos en GitHub',
    demo: 'Demo', code: 'Código',
    items: [
      { title: 'Infraestructura AWS con Terraform', category: 'Cloud',
        description: 'Infraestructura cloud en AWS gestionada como código. Aprovisionamiento automatizado de EC2, S3 y Lambda, con políticas IAM versionadas.',
        highlights: ['Infraestructura como código, reproducible entre entornos', 'Funciones serverless con Lambda', 'Menor tiempo de aprovisionamiento y menor costo'] },
      { title: 'Microservicios con Spring Boot', category: 'Backend',
        description: 'Arquitectura de microservicios en Java y Spring Boot. APIs REST documentadas, contenerizadas y desplegadas con pipelines automatizados.',
        highlights: ['Diseño y separación de servicios', 'Contenerización con Docker', 'CI/CD con GitHub Actions'] },
    ],
  },
  contact: {
    heading: 'Contacto',
    sub: '¿Tienes un proyecto en mente o una oportunidad laboral? ¡Me encantaría escucharte!',
    talkHeading: 'Hablemos',
    talkBody: 'Estoy abierto a oportunidades remotas como ingeniero backend o cloud: Java, Spring Boot, AWS, microservicios y APIs REST.',
    labels: { email: 'Email', location: 'Ubicación', linkedin: 'LinkedIn', github: 'GitHub' },
    location: 'Bogotá, Colombia',
    available: 'Disponible para trabajo remoto',
    form: { name: 'Nombre', email: 'Email', message: 'Mensaje', send: 'Enviar mensaje', sent: '¡Abriendo tu correo!', placeholder: 'Cuéntame sobre el rol o el proyecto...' },
  },
  footer: { rights: 'Todos los derechos reservados.', built: 'Hecho con React y Tailwind' },
}

const en = {
  nav: { home: 'Home', skills: 'Skills', experience: 'Experience', projects: 'Projects', contact: 'Contact', cv: 'Download CV' },
  cvFile: 'Andres-Galvis-CV-EN.pdf',
  hero: {
    greeting: "Hi! 👋 I'm",
    role: 'Senior Backend / Cloud Engineer',
    pitch: 'Over 5 years building backend services in Java and Spring Boot on AWS. I design REST APIs and microservices, optimize relational databases, and build event-driven pipelines with Kafka, SQS and Lambda.',
    chips: ['Java · Spring Boot', 'AWS · Terraform', 'Microservices · Kafka'],
    ctaContact: 'Get in touch',
    ctaProjects: 'View projects',
  },
  skills: {
    heading: 'Technical Skills',
    sub: 'A stack focused on Java backend, APIs and cloud architecture on AWS.',
    categories: [
      { title: 'Backend', icon: '⚙️', skills: ['Java', 'Spring Boot', 'Hibernate', 'REST APIs', 'GraphQL', 'Microservices'] },
      { title: 'Cloud & Infrastructure', icon: '☁️', skills: ['AWS (EC2, S3, Lambda, SQS, IAM)', 'Terraform', 'Docker', 'Kubernetes', 'CI/CD'] },
      { title: 'Data & Messaging', icon: '🗄️', skills: ['MySQL', 'PostgreSQL', 'Kafka', 'Redis'] },
      { title: 'Observability & Other', icon: '📈', skills: ['CloudWatch', 'Datadog', 'Python', 'React'] },
    ],
    statRole: '🎯 Senior Backend / Cloud',
    statYears: 'Years of experience',
    statRemote: '100% Remote',
    statEnglish: 'English B2',
  },
  experience: {
    heading: 'Work Experience',
    sub: 'Five years building and operating backend services in production.',
    current: 'Current',
    earlier: 'Earlier: Backend Developer — SkillNet IT Experts (Aug – Oct 2022) · FullStack Developer — Roland Impresores (May 2021 – Jul 2022)',
    educationHeading: 'Education',
    certificationsHeading: 'Certifications',
    jobs: [
      { title: 'Software Engineer', company: 'AgileEngine — client: Mark43', location: 'Remote', period: 'Jun 2026 - Present', current: true,
        description: ['Java backend services for Mark43, a public-safety SaaS platform serving law-enforcement agencies at scale', 'Security hardening across authentication and access-control paths', 'React/Redux interfaces on top of the platform APIs', 'Running and operating workloads on AWS and Kubernetes'],
        technologies: ['Java', 'Spring Boot', 'AWS', 'Kubernetes', 'React', 'Redux'] },
      { title: 'Software Engineer', company: 'Digital Profit — client: Seguros Bolívar', location: 'Bogotá, Colombia', period: 'Feb 2026 - Jul 2026', current: false,
        description: ['Full-stack engineer on El Libertador, one of the insurer’s core policy platforms', 'AWS services with Lambda, SQS and S3 to move heavy work into asynchronous pipelines', 'Cloud infrastructure provisioned declaratively with Terraform', 'Service observability with AWS CloudWatch'],
        technologies: ['Java', 'AWS Lambda', 'SQS', 'S3', 'Terraform', 'CloudWatch'] },
      { title: 'FullStack / Backend Engineer', company: 'Bioagrícola del Llano', location: 'Remote', period: 'Jan 2023 - Feb 2026', current: false,
        description: ['Backend microservices in Java Spring Boot carrying core business logic', 'Built and optimized REST APIs; cut response times through data-model and query optimization', 'Integrated GraphQL into internal services to reduce over-fetching', 'Increased deployment stability with standardized versioning and automated testing'],
        technologies: ['Java', 'Spring Boot', 'GraphQL', 'React', 'PostgreSQL', 'MySQL'] },
      { title: 'DevOps / Cloud Engineer', company: 'JalaSoft', location: 'Remote', period: 'Sep 2022 - Feb 2023', current: false,
        description: ['CI/CD pipelines with GitHub Actions for React, Python and Spring Boot applications', 'AWS infrastructure: EC2, S3, Lambda, Security Groups and IAM', 'Terraform modules to automate provisioning', 'Reduced deployment times and infrastructure cost'],
        technologies: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'CI/CD', 'Python'] },
    ],
    education: [
      { title: 'Systems Engineering', institution: 'Universidad El Bosque', period: '2020 - 2024', description: 'BSc in Systems Engineering. Scholarship recipient.' },
      { title: 'Alkemy Acceleration', institution: 'Alkemy', period: 'Feb 2022 - Sep 2022', description: 'Software development acceleration program' },
    ],
    certifications: [
      { name: 'Professional Backend Programming', platform: 'Platzi', date: 'Mar 2022' },
      { name: 'EF SET English Certificate — 64/100', platform: 'EF SET', date: 'Mar 2022' },
      { name: 'Linux Development Environment', platform: 'Platzi', date: 'Jan 2021' },
      { name: 'Organization & Productivity with Notion', platform: 'Platzi', date: 'Jan 2021' },
    ],
  },
  projects: {
    heading: 'Featured Projects',
    sub: 'A selection of work across backend, cloud infrastructure and APIs.',
    more: 'See more projects on GitHub',
    demo: 'Demo', code: 'Code',
    items: [
      { title: 'AWS Infrastructure with Terraform', category: 'Cloud',
        description: 'Cloud infrastructure on AWS managed as code. Automated provisioning of EC2, S3 and Lambda, with versioned IAM policies.',
        highlights: ['Infrastructure as code, reproducible across environments', 'Serverless functions with Lambda', 'Faster provisioning and lower cost'] },
      { title: 'Spring Boot Microservices', category: 'Backend',
        description: 'Microservice architecture in Java and Spring Boot. Documented REST APIs, containerized and shipped through automated pipelines.',
        highlights: ['Service design and boundaries', 'Containerization with Docker', 'CI/CD with GitHub Actions'] },
    ],
  },
  contact: {
    heading: 'Contact',
    sub: 'Have a project in mind or a role to fill? I’d love to hear from you.',
    talkHeading: "Let's talk",
    talkBody: 'I’m open to remote backend or cloud engineering roles: Java, Spring Boot, AWS, microservices and REST APIs.',
    labels: { email: 'Email', location: 'Location', linkedin: 'LinkedIn', github: 'GitHub' },
    location: 'Bogotá, Colombia',
    available: 'Available for remote work',
    form: { name: 'Name', email: 'Email', message: 'Message', send: 'Send message', sent: 'Opening your mail app!', placeholder: 'Tell me about the role or project...' },
  },
  footer: { rights: 'All rights reserved.', built: 'Built with React and Tailwind' },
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
