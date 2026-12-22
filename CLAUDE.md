# Portafolio de Andrés Galvis

Sitio público: https://andresgb1.github.io/portfolio/ (React 19, Vite, Tailwind 4). Repo público: no poner aquí datos privados.

## Cómo se trabaja
- `npm install`, `npm run dev` para verlo, `npm run build` para compilar.
- **Se publica solo** al hacer push a `master` (`.github/workflows/deploy.yml`, tarda cerca de un minuto). La rama `gh-pages` es del método viejo.

## Dónde está cada cosa
- `src/i18n.jsx`: todos los textos, en español e inglés. Un cambio va en los dos.
- `src/index.css`: colores y tipografía local. El tema sigue el sistema hasta que se elige uno en la barra. El pie de página lleva un fondo azul liso en ambos temas. Las demostraciones usan `src/components/projects.css`.
- `src/links.js`: correo, GitHub y LinkedIn.
- `src/components/`: `Hero` (portada), `Projects` y `Demos` (los dibujos con botón), `Experience`, `About` (herramientas y estudios), `Footer`.
- `src/assets/andres-bogota.avif` y `src/assets/andres-bogota-night.avif` son las ilustraciones de la portada. Al pulsar la ilustración se abre la foto original de GitHub (`public/assets/profile/andres-galvis.jpg`).
- `src/components/UI.jsx` contiene los enlaces de contacto, el visor de imágenes y los iconos compartidos.
- `public/Andres-Galvis-CV-*.pdf`: las hojas de vida que se descargan.

## Decisiones (22 dic 2026)
- **Diseño vigente: el de la ilustración de Bogotá (`e2b35b5`), que el usuario hizo con GPT.** Los dos anteriores de Claude (azul oscuro con ámbar y foto recortada sobre tela a cuadros) no le gustaron: no volver a ellos ni rediseñar sin que lo pida.
- Portada: fondo crema, azul marino y un acento naranja, con la ilustración a tinta de Andrés frente a Monserrate; de noche, luna y ventanas encendidas.
- Foto de GitHub en vez de la de LinkedIn: al usuario no le gusta la de LinkedIn.
- **Que no parezca plantilla ni "vibecodeado"** (lo dijo el usuario de la versión azul oscuro con ámbar).
- Letra: Instrument Sans (la Alegreya Sans no le gustó).
- La experiencia va antes que los proyectos: es lo que busca quien contrata.
- La frase de la portada dice qué es, sin eslogan ("I build… and keep them running" no le gustó).
- Los cuatro proyectos principales se cuentan en primera persona y el visitante aplica el arreglo con un botón. Los datos de los dibujos (0116, 010b, 0199) son los del README del teclado.
- Los datos de la experiencia salen de las hojas de vida; no inventar cifras.
- Proyectos: solo repos públicos con enlace. No nombrar los privados.
- La IA va como "herramientas de IA", no como experto en machine learning.

## Antes de publicar
- Mirar la página entera en 320, 390, 820, 1024 y 1440 px, en los dos idiomas, y ver que ningún texto quede encimado o cortado.

## Pendiente
- El sitio dice inglés B2 y las hojas de vida dicen C1 (EF SET 64/100). Falta que el usuario elija uno.
