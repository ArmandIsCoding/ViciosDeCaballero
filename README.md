# Vicios de Caballero

*Una colección de placeres innecesarios.*

Revista estática en Astro y Markdown. Con Node 24, ejecutar `npm ci` y `npm run dev`. Para verificar el sitio se usa `npm run build && node scripts/check.mjs`.

## Edición desde GitHub

Copiar una carpeta de `src/content/posts/` y cambiar el nombre de la carpeta para definir la URL. Evitar los nombres de las secciones, archivo y autor. Editar el encabezado de index.md y escribir el cuerpo en Markdown. Guardar la imagen en `public/img/`.

```yaml
---
title: "Mi próxima nota"
description: "Una introducción breve."
date: "2026-12-18"
section: Relojería
image: reloj.webp
alt: "Cronógrafo de esfera negra"
featured: false
draft: true
---
```

Las secciones admitidas son Relojería, Escritura, Objetos de deseo, El buen beber y Meditaciones. Quitar draft para mostrar la nota. Los borradores en repositorios públicos son visibles en GitHub. Dejar siempre una nota publicada. La portada elige la destacada más reciente o, en su defecto, la última publicada. Revisar las cinco notas iniciales, sus fechas y la biografía antes del lanzamiento. Las imágenes iniciales son ilustraciones generadas con IA.

## Publicación

En Settings → Pages seleccionar GitHub Actions. La integración valida los pull requests y publica main. La compilación usa https://viciosdecaballero.com.ar y la raíz /. En Pages, guardar viciosdecaballero.com.ar como dominio personalizado. Configurar el DNS del dominio y www. Activar HTTPS cuando el certificado esté disponible. Para otra ubicación se pueden definir SITE_URL y BASE_PATH en las variables de Actions.

La tertulia se muestra al definir la variable pública PUBLIC_COMMENTBOX_ID con el ID del proyecto de CommentBox y recompilar. El lector elige cargar el servicio. Configurar moderación y dominios permitidos en el proveedor antes de habilitarlo.
