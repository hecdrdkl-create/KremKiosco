# Krem Essentia · Kiosco Digital de Perfumería

Experiencia de kiosco para una casa de perfumes: un recorrido editorial por **10 familias olfativas**, con escenografías dibujadas en SVG, un colibrí como guía y una cámara olfativa para descubrir cada fragancia.

## El recorrido

- **Hero** — diez universos olfativos que rotan con barrido de luz, partículas ambientales y un colibrí que hereda el acento de cada familia.
- **Novedades** — selección editorial con hornacinas iluminadas y micro-moción.
- **Explorador** — catálogo de **446 perfumes** y **102 marcas** con búsqueda y filtros por familia, género, ocasión, estación y precio.
- **Cámara olfativa** — ficha inmersiva con pirámide de notas, acordes, estela y el colibrí libando el aroma.
- **Atelier** — recomendador guiado para encontrar una fragancia afín.
- **Pantalla de espera** — se activa tras 5 minutos de inactividad y devuelve el kiosco a la portada.

## Diseño

- Identidad Art Déco/joya en marfil, tinta y oro.
- Escenografías SVG originales para Floral, Maderas, Acuático, Ámbar, Cítrico, Oud, Gourmand, Especiada, Almizclada y Cuero.
- Animación con Motion, GSAP y Lenis; partículas deterministas por familia.
- Tipografía Cinzel Decorative, Cormorant Garamond y Jost (empaquetadas con Fontsource).
- Adaptado a kiosco vertical 9:16, escritorio y móvil.
- Respeta `prefers-reduced-motion`: sin auto-avance, barrido, partículas ni vuelo de entrada.

## Stack

React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · Motion · GSAP · Lenis.

## Puesta en marcha

Requiere Node.js 20 o superior.

```bash
npm install
npm run dev
```

La build de producción genera un único `dist/index.html` con todo el JS y CSS embebidos:

```bash
npm run build
npm run preview
```

Para probar la pantalla de espera sin esperar cinco minutos, añade `?idle=10` a la URL (mínimo 5 segundos).

## Estructura

```
src/
  components/
    art/         Escenografías, colibrí, frascos, ornamento y partículas
    atelier/     Recomendador olfativo
    explorer/    Catálogo, filtros y búsqueda
    perfume/     Tarjetas, cámara olfativa y notas
    ui/          Piezas de interfaz compartidas
  data/          Perfumes, marcas, familias y taxonomía
  lib/           Lenis, dibujo SVG y utilidades de animación
```

## Contenido

Los datos del catálogo viven en `src/data/`. Este repositorio **no incluye imágenes**. Las imágenes de producto se resuelven desde `public/perfumes/<Marca>/` y las de notas desde `public/assets/notas/` en tu entorno local; puedes añadir tus propios recursos ahí. Si una imagen falta o no puede decodificarse, la tarjeta muestra el frasco SVG del diseño como respaldo.
