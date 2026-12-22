# Portafolio de Andrés Galvis

Sitio público: https://andresgb1.github.io/portfolio/ (React 19, Vite, Tailwind 4). Repo público: no poner aquí datos privados.

## Cómo se trabaja
- `npm install`, `npm run dev` para verlo, `npm run build` para compilar.
- **Se publica solo** al hacer push a `master` (`.github/workflows/deploy.yml`, tarda cerca de un minuto). La rama `gh-pages` es del método viejo.

## Dónde está cada cosa
- `src/i18n.jsx`: todos los textos, en español e inglés. Un cambio va en los dos.
- `src/index.css`: los colores (variables, modo claro y oscuro según el sistema) y la tela a cuadros (`.cloth`), hecha solo con CSS.
- `src/links.js`: correo, GitHub y LinkedIn.
- `src/components/`: `Hero` (portada), `Projects` y `Demos` (los dibujos con botón), `Experience`, `About` (herramientas y estudios), `Footer`.
- `public/assets/profile/andres-galvis.jpg`: la foto, la misma de GitHub (460 px, el máximo que da GitHub). `src/assets/andres-recorte.webp` (ahí para que Vite le cambie el nombre y no quede la vieja guardada en el navegador) es esa foto sin el cielo ni el edificio de la izquierda, ampliada; la portada usa el recorte. Con la foto original en alta se vería más nítida.
- `public/Andres-Galvis-CV-*.pdf`: las hojas de vida que se descargan.

## Decisiones (22 dic 2026)
- Foto de GitHub en vez de la de LinkedIn: al usuario no le gusta la de LinkedIn.
- **Que no parezca plantilla ni "vibecodeado"** (lo dijo el usuario de una versión azul oscuro con ámbar). Quedaron por fuera: fondo oscuro con un acento, nombre con dos botones, fila de datos, tarjetas redondeadas, iconos sueltos, diagramas decorativos y el formulario que solo abría el correo.
- La identidad sale de la foto: la tela de su camisa a cuadros, la piedra de los edificios y el verde del pasto. Letra: Instrument Sans (la Alegreya Sans no le gustó).
- La tela va casi lisa y sin hilos: la versión con contraste competía con el texto y la foto. El nombre se tiene que leer entero; la cúpula apenas lo toca.
- La experiencia va antes que los proyectos: es lo que busca quien contrata.
- La frase de la portada dice qué es, sin eslogan ("I build… and keep them running" no le gustó).
- Los proyectos se cuentan como historias en primera persona ("Cosas que he arreglado") y el visitante aplica el arreglo con un botón. Los datos de los dibujos (0116, 010b, 0199) son los del README del teclado.
- Los datos de la experiencia salen de las hojas de vida; no inventar cifras.
- Proyectos: solo repos públicos con enlace. No nombrar los privados.
- La IA va como "herramientas de IA", no como experto en machine learning.

## Antes de publicar
- Mirar la página entera en 320, 390, 820, 1024 y 1440 px, en los dos idiomas, y ver que ningún texto quede encimado o cortado.

## Pendiente
- El sitio dice inglés B2 y las hojas de vida dicen C1 (EF SET 64/100). Falta que el usuario elija uno.
