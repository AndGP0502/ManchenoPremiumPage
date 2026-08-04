# Grupo Mancheno · Seguro de Desgravamen

Landing estática. HTML + CSS + JS vanilla. Sin build, sin bundlers, sin backend.

## Deploy en Netlify (plan Free)

Arrastrar esta carpeta a Netlify Drop, o conectar el repo dejando:

- Build command: *(vacío)*
- Publish directory: `.`

## Estructura

```
index.html
robots.txt
assets/
  css/styles.css
  js/main.js
  img/logo-grupo-mancheno.svg
  img/favicon.svg
  img/hero-proteccion.jpg
  img/act-plazos.jpg
  img/contacto-asesoria.jpg
  img/og-cover.jpg
```

## Dirección visual

- Papel frío (`#f6f8fc`) como base, con **un solo acto** en navy profundo (plazos de aviso) y una banda numérica navy. El tema no alterna sección a sección.
- **Un único acento**: naranja `#ff5c00`. El azul es estructura, no acento.
- Tipografía: **Sora** (display, números) + **Manrope** (texto). Ambas por Google Fonts.
- Radios: 0–4px en superficies, pill en todo lo interactivo. Sin tarjetas con sombra: fileteado de 1px y espacio negativo.
- Familias de layout, cada una usada una sola vez: hero partido · ticker · filas con filete · trío asimétrico · narrativa con columna fija · acordeón · pestañas · banda numérica · formulario partido.

## Movimiento

Todo en `transform`, `opacity` y `clip-path`. Cero listeners de `scroll`.

- Entrada del hero: revelado por línea con máscara + `clip-path` sobre la imagen.
- Revelado escalonado al entrar en viewport (`IntersectionObserver`, 50–70ms entre elementos).
- Parallax del hero y relleno del riel de plazos con `animation-timeline: view()` (mejora progresiva; hay respaldo por JS).
- Plazos: cada paso se ilumina al entrar; el riel avanza con el scroll.
- Pestañas de edades: el indicador es una copia recortada con `clip-path` (transición de color exacta, no cruce de opacidades).
- Acordeón con altura explícita e interrumpible; contadores numéricos; foco que sigue al puntero en el acto navy; barrido de luz en el botón principal; cambio de estado del botón de envío con desenfoque.
- `prefers-reduced-motion: reduce` desactiva movimiento y deja todo visible.

## Pendientes del cliente

1. **Logo**: `assets/img/logo-grupo-mancheno.svg` es un monograma provisional con la paleta de marca. Reemplazar por el oficial manteniendo el nombre del archivo.
2. **Fotografía**: las 3 imágenes (`hero-proteccion`, `act-plazos`, `contacto-asesoria`) son placas de marca provisionales. Reemplazar por fotografía real en 1200×1440, 1920×1100 y 1200×1200 respectivamente, manteniendo los nombres.
3. **WhatsApp**: reemplazar `593999999999` en `index.html` (2 apariciones) por el número real del asesor.
4. **Redes**: verificar la URL de LinkedIn (`/company/grupo-mancheno/`).
5. **Formulario**: hoy valida y confirma en el cliente, no envía datos. Para recibir los envíos en Netlify Forms: agregar el atributo `netlify` al `<form id="form">` y quitar el `e.preventDefault()` señalado en `assets/js/main.js`.

## Notas técnicas

- Todas las imágenes con `loading="lazy"`, dimensiones explícitas y rutas relativas.
- Grano fijo con `pointer-events: none` (nunca sobre contenedores con scroll).
- Foco visible, skip link, `aria-*` en menú, acordeón, pestañas y formulario; pestañas navegables con flechas.
- Breakpoints: 1320 / 1120 / 1023 / 720 / 420.
