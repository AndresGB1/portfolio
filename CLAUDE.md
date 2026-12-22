# Portafolio de Andrés Galvis

Sitio público: https://andresgb1.github.io/portfolio/ (Three.js y Vite, sin React). Repo público: no poner aquí datos privados.

## Cómo se trabaja
- `npm install`, `npm run dev` para verlo, `npm run build` para compilar.
- **Se publica solo** al hacer push a `master` (`.github/workflows/deploy.yml`, tarda cerca de un minuto). La rama `gh-pages` es del método viejo.

## La idea
El backend no se ve, así que se muestra como una ciudad de ladrillo bogotano. Cada taxi es una petición y cada trabajo es un edificio:
- Portería (AgileEngine / Mark43): control de acceso. El taxi pirata recibe un 401 y se devuelve.
- Bodega (Digital Profit / Seguros Bolívar): cola asíncrona. El taxi suelta el paquete y sigue; si llega mucho, salen más casetas.
- Archivo (Bioagrícola): consulta lenta contra consulta directa. La lenta hace trancón de verdad en la calle.
- Obra (JalaSoft): cada despliegue pone un piso con la grúa.
- Taller: los cuatro proyectos públicos. Luego la plaza (herramientas y estudios).
- Contacto: Andrés como muñequito, con su camisa a cuadros y el computador, sentado en el muro de la plaza (como en su foto de GitHub), con un tinto y un gato siamés al lado.
Siempre es de noche. Al llegar a cada parada se prende una luz cálida sobre ese edificio y lo demás queda en penumbra.

## Dónde está cada cosa
- `index.html`: los textos, en español e inglés juntos (`lang="es"` / `lang="en"`). Un cambio va en los dos.
- `src/site.css`: tarjetas, menú y celular (menos de 900 px: tarjeta abajo).
- `src/city.js`: lo quieto (calles, cerros, edificios, lotes) y el material que dibuja ladrillo, teja y ventanas.
- `src/life.js`: lo que se mueve (tráfico, paquetes, cajones, grúa y objetos del taller).
- `src/andres.js`: el muñequito (escribe, saluda, parpadea). `src/gato.js`: el gato (cola, orejas, parpadeo). Los dos siguen el cursor; en celular miran al frente y el gato a veces mira a Andrés.
- `src/main.js`: cámara, luces y botones. Los encuadres están en `CAM` (ancho) y `SLIM` (celular); la luz de cada parada, en `SPOT`, y la luna, en `SKY`. En la consola, `city.go(3)` salta a una parada.
- `public/ciudad.jpg`: la imagen que sale al compartir el enlace (1200 x 630). `public/Andres-Galvis-CV-*.pdf`: las hojas de vida. El perfil de GitHub enlaza esos PDF: no cambiarles el nombre.

## Decisiones (22 dic 2026)
- **Diseño vigente: la ciudad.** El usuario la pidió "de cero, sin contexto", le gustó y pidió publicarla en lugar de la anterior.
- Para volver a la anterior (la ilustración de Bogotá, hecha con GPT) está completa en el commit `2d5ae9a`.
- Los dos primeros diseños de Claude (azul oscuro con ámbar, y foto recortada sobre tela a cuadros) no le gustaron: no volver a ellos.
- **Siempre oscura.** La primera versión amanecía al bajar (commit `5f9d688`). Al usuario le gustó más la ciudad de noche y aprobó dejarla así de principio a fin.
- Va sin foto: la de GitHub mide 460 px y se vería pegada. Por eso el muñequito. No usar la de LinkedIn, que no le gusta.
- El gato siamés es el del usuario, hecho según sus fotos: robusto, máscara casi negra, lomo oscuro, pecho claro, ojos azul hielo y collar rojo con puntas. Las fotos no van en el repo.
- Letra Overpass, la familia de las señales de tránsito. La Alegreya Sans no le gustó.
- La frase de la portada la aprobó tal cual. "I build… and keep them running" no le gustó.
- Los datos de la experiencia salen de las hojas de vida; no inventar cifras. Los números de la ciudad son del dibujo.
- Proyectos: solo repos públicos con enlace. No nombrar los privados.
- La IA va como "herramientas de IA", no como experto en machine learning.

## Antes de publicar
- Mirar todas las paradas en 320, 390, 720, 1024 y 1440 px, en los dos idiomas, y ver que ningún texto quede encimado o cortado.
- Con el panel del navegador oculto los cuadros por segundo salen bajísimos: no es la página.

## Pendiente
- El sitio dice "EF SET 64/100" en inglés porque falta que el usuario elija entre B2 y C1 (las hojas de vida dicen C1).
