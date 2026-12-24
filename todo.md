# TODO — Showcase de Email Templates

## Base

- [x] Ruta estática `/showcase-email-templates/` con `noindex, nofollow, noarchive`
- [x] Página showcase bilingüe con hero, filtros, grid, header y footer
- [x] Modal de preview con toggle Desktop/Mobile y accesibilidad
- [x] Sin enlaces desde el home
- [x] Thumbnails WebP, imagen Open Graph y script de generación

## Reglas de publicación

### Regla 1 — El código no se expone; previews solo como imágenes sin links

- [x] Generar capturas full-page Desktop y Mobile desde los HTML originales (fuera del repo)
- [x] Eliminar los HTML de previews del repo (las fuentes quedan solo en el workspace externo)
- [x] Confirmar que el bundle final tampoco incluya HTML de emails
- [x] Reemplazar el iframe por imágenes estáticas no interactivas en la modal
- [x] Actualizar manifiesto, textos y script de assets para previews en imagen
- [x] Verificar que `dist` no contenga HTML de emails, iframes ni enlaces del preview

### Regla 2 — Sin clic derecho ni animaciones de hover / zoom

- [x] Bloquear el menú contextual en toda la página showcase y en la modal
- [x] Quitar hover, lift, transiciones y zoom de las tarjetas
- [x] Quitar hover y transiciones del hero, filtros, header, footer y modal
- [x] Verificar que las tarjetas y miniaturas no cambien de tamaño ni posición al pasar el cursor

### Regla 3 — 4 emails por cliente, sin timer de Sendtric

- [x] Seleccionar 4 plantillas por cada uno de los 5 clientes originales (20 en total), todas sin Sendtric
- [x] Verificar que cada plantilla carga todas sus imágenes y no muestra tokens de plantilla
- [x] Regenerar el payload cifrado con las 20 plantillas y 4 variantes por cliente en el filtro
- [x] Verificar las 20 tarjetas y sus 20 modales en Desktop y Mobile
- [x] Dejar anotado el acceso con `#k` en `README.md` y en la nota local `showcase-access.local.md`

### Ampliación del showcase

- [x] Añadir 4 plantillas de Goldpaw, 4 de Bird Rock Coffee Roasters y 4 de Aloft (12 nuevas, 32 en total)
- [x] Soportar recursos locales y tokens de año en el generador de assets
- [x] Añadir la categoría `tech` (Tecnología) a las traducciones del showcase
- [x] Regenerar el payload cifrado (129 archivos) y verificar manifiesto, imágenes y build

## Endurecimiento de la página showcase

- [x] Quitar OG/Twitter/description/canonical del HTML y dejar título genérico
- [x] Añadir meta robots/googlebot/referrer y CSP meta en build
- [x] Configurar cabeceras y 404 por User-Agent en middleware Vite (dev/preview) y `_headers` edge
- [x] CSS de impresión en blanco, `user-select: none` y drag bloqueado
- [x] Crear `previewGuard` aislado por env (contextmenu, copy/cut/dragstart, atajos, blur)
- [x] Cifrar manifiesto e imágenes con AES-GCM y clave en fragmento `#k=`
- [x] Runtime: desbloqueo en memoria, 404 genérico sin clave, sin localStorage/sessionStorage
- [x] Actualizar generador a payload cifrado y borrar assets en claro
- [x] Verificar `curl -i`, 404 por UA de bot, HTML/bundle sin texto sensible y limitaciones reales

### Detalles visuales

- [x] Bloqueo de clic derecho independiente del env (activo también en desarrollo)
- [x] Sustituir el favicon de rayito por el icono de GitHub en `public/favicon-github.svg`

### Privacidad del CV

- [x] Ocultar los botones de descarga de CV (header y hero) con `SHOW_CV_DOWNLOAD = false`
- [x] Retirar los PDFs de `public/` y guardarlos localmente en `resumes.local/` (gitignored)
- [x] Verificar que el sitio compilado no sirva los PDFs ni muestre la descarga
- [x] Ocultar el número de WhatsApp del footer, quitándolo de los datos y ajustando el grid a 2 columnas

### Verificación final

- [x] Build, lint en archivos nuevos/modificados y prueba visual Desktop/Mobile
- [x] Revisar checklist final y estado de git

## Verificación

- `npm run build` genera `dist/showcase-email-templates/index.html`; el bundle de showcase pesa ~30 KB y no contiene HTML de emails, iframes, scripts, nombres de clientes, campañas ni descripciones.
- Los 32 templates (4 por cada uno de los 8 clientes, todos sin timer de Sendtric) usan imágenes WebP full-page cifradas (AES-256-GCM) que se descifran en memoria y se muestran como blob URLs; el toggle Desktop/Mobile cambia la imagen y vuelve al inicio del scroll.
- Sin clave válida en el fragmento `#k=...` la página muestra un 404 genérico sin header, footer, imágenes ni pistas; una clave inválida produce el mismo resultado.
- La clave no aparece en el HTML, bundle, requests, localStorage ni sessionStorage; solo se lee de `location.hash` y se mantiene en memoria.
- El clic derecho (`contextmenu`) queda bloqueado siempre, en desarrollo y producción. El resto de `previewGuard` (copy, cut, dragstart, atajos de DevTools/guardar/imprimir y difuminado al perder foco) está activo en producción vía `.env.production` y desactivado en desarrollo.
- `@media print` oculta el body; `user-select: none` aplica al contenedor y a la modal; las imágenes tienen `draggable=false` y `-webkit-user-drag: none`.
- Middleware Vite (dev/preview) añade `X-Robots-Tag`, `X-Frame-Options`, CSP, `Cache-Control`, `Referrer-Policy` y devuelve 404 a User-Agents de preview/crawler. `_headers` queda listo para hosts edge que lo soporten.
- Probado en 1440×1000, 390×844 y 360×740: sin overflow horizontal, las 32 modales abren y cierran en Desktop/Mobile, Escape y restauración de foco funcionando.
- El acceso con `#k` quedó documentado en `README.md` y, con el enlace completo, en la nota local ignorada por git `showcase-access.local.md`.
- `npx eslint` pasa en todos los archivos nuevos/modificados. `npm run lint` global mantiene errores previos en archivos no relacionados.
- El script `scripts/generate-showcase-assets.mjs` regenera el payload cifrado desde el workspace externo; las fuentes y metadatos locales (`scripts/showcase-sources.local.json`, `.env.local`) están en `.gitignore` y no se copian al repo.
