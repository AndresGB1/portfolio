# Portafolio de Andrés Galvis

Sitio público: https://andresgb1.github.io/portfolio/ (React 19, Vite, Tailwind 4). Repo público: no poner aquí datos privados.

## Cómo se trabaja
- `npm install`, `npm run dev` para verlo, `npm run build` para compilar.
- **Se publica solo** al hacer push a `master` (`.github/workflows/deploy.yml`, tarda cerca de un minuto). La rama `gh-pages` es del método viejo.

## Dónde está cada cosa
- `src/i18n.jsx`: todos los textos, en español e inglés. Un cambio va en los dos.
- `src/index.css`: los colores (variables, modo claro y oscuro según el sistema).
- `src/links.js`: correo, GitHub y LinkedIn.
- `src/components/`: una sección por archivo. `EventDiagram.jsx` es el dibujo animado de Kafka.
- `public/assets/profile/andres-galvis.jpg`: la foto, la misma de GitHub (460 px, el máximo que da GitHub).
- `public/Andres-Galvis-CV-*.pdf`: las hojas de vida que se descargan.

## Decisiones (22 dic 2026)
- Foto de GitHub en vez de la de LinkedIn: al usuario no le gusta la de LinkedIn.
- Mismos colores que la portada del perfil de GitHub (repo `AndresGB1/AndresGB1`): azul tinta, azul para el rol y ámbar de acento.
- Experiencia alineada a la izquierda, con la fecha a un lado. Los datos salen de las hojas de vida; no inventar cifras.
- Proyectos: solo repos públicos con enlace. No nombrar los privados.
- La IA va como "herramientas de IA", no como experto en machine learning.
- Se quitó `framer-motion`: la única animación es la del diagrama y se apaga si el sistema pide menos movimiento.

## Pendiente
- El sitio dice inglés B2 y las hojas de vida dicen C1 (EF SET 64/100). Falta que el usuario elija uno.
