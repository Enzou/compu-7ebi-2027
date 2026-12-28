# Ciencias de la Computación · 7.º EBI · 2027

Sitio estático del curso: Planificación, Cronograma, Recursos y Mochila (con los simuladores incluidos).
No necesita instalar nada ni compilar: son archivos HTML, CSS y JS.

## Publicarlo en GitHub Pages

1. En GitHub, creá un repositorio nuevo (por ejemplo `compu-7ebi-2027`). Puede ser público.
2. Tocá **Add file → Upload files** y arrastrá **todo el contenido** de esta carpeta (no la carpeta en sí):
   `index.html`, `planificacion.html`, `cronograma.html`, `recursos.html`, `.nojekyll` y las carpetas
   `assets`, `mochila`, `recursos` y `simuladores`. Tocá **Commit changes**.
   (El archivo `.nojekyll` puede quedar oculto en tu compu; si no lo ves, no pasa nada.)
3. Entrá a **Settings → Pages**. En *Build and deployment* elegí **Deploy from a branch**,
   rama **main** y carpeta **/ (root)**. Guardá.
4. Esperá uno o dos minutos. La dirección queda así:
   `https://TU-USUARIO.github.io/compu-7ebi-2027/`

## Estructura

- `index.html` — portada, con un aviso automático de la semana en curso.
- `planificacion.html` — la planificación anual completa, con índice e impresión a PDF.
- `cronograma.html` — Gantt, cronograma semana a semana con filtro por módulo, calendario ANEP y feriados.
- `recursos.html` — herramientas y materiales por módulo.
- `mochila/` — los 5 espacios de la Mochila (capturas, formatos, correo, carpetas, Drive).
- `simuladores/` — los simuladores que abren los botones de la Mochila.
- `assets/` — estilos y script.
- `mundo/` — Isla Bit, el mundo 3D de misiones. Para cambiar textos y preguntas se edita solo `mundo/misiones.js`.
  `mundo/guia.html` tiene el enlace directo de cada misión. Usa three.js r160 (licencia MIT, en `mundo/lib`).

## Para pegar en Schoology

Los espacios de la Mochila también existen como HTML con estilos en línea, listos para Schoology,
en la carpeta `plantilla-schoology` del proyecto. Ahí el botón puede apuntar al simulador publicado:
`https://TU-USUARIO.github.io/compu-7ebi-2027/simuladores/drive.html`.
