# Armando Meabe

*Escribo sobre las cosas que me hacen detener un rato.*

Blog en Astro y Markdown. Con Node 24, ejecutar `npm ci` y `npm run dev`. Para verificar el sitio se usa `npm run build && node scripts/check.mjs`.

## Edición desde GitHub

Copiar una carpeta de `src/content/posts/` y cambiar el nombre de la carpeta para definir la URL. Evitar los nombres de las secciones actuales y anteriores, archivo y autor. Editar el encabezado de index.md y escribir el cuerpo en Markdown. Guardar la imagen en `public/img/`.

```yaml
---
title: "Mi próxima nota"
description: "Una introducción breve."
date: "2026-12-18"
section: Vicios de Caballero
image: reloj.webp
alt: "Cronógrafo de esfera negra"
film: color
featured: false
draft: true
---
```

Las secciones admitidas son Historias, Aficiones, Reflexiones y Vicios de Caballero. Se definen en `src/editorial.ts`. La sección de una nota se puede cambiar sin modificar su URL. Las rutas de las secciones anteriores se redirigen desde `astro.config.mjs`.

Quitar `draft` para mostrar la nota. Los borradores en repositorios públicos son visibles en GitHub. Dejar siempre una nota publicada. La portada abre con la destacada más reciente y permite recorrer hasta tres notas con `featured: true`. Si no hay destacadas, abre con la última publicada. Las imágenes iniciales son ilustraciones generadas con IA.

## Fotografía

Elegir un tratamiento con el campo opcional `film` de la nota. El blog aplica una curva de tonos y una textura de grano al mostrar la imagen, también al ampliarla. Los archivos originales y las imágenes que reciben las redes sociales se mantienen intactos.

| Valor | Uso |
| --- | --- |
| `color` | Color moderado, sombras frías y luces cálidas. Es el valor predeterminado. |
| `mono` | Blanco y negro con grano más marcado. |
| `plata` | Compensación de la iluminación amarilla sobre el Mercedes del Museo Fangio. Conserva el rojo del número 18. |

Para las destacadas, elegir una foto horizontal y comprobar el recorte en celular y en escritorio. El titular ocupa el lado izquierdo en escritorio y la parte inferior en celular. En la nota, un clic abre el encuadre completo.

Para sumar fotos a la galería dentro del texto, usar un bloque como el siguiente. Poner dos enlaces dentro del mismo `figure` para mostrar fotos lado a lado. Indicar el tamaño real y describir la imagen en `alt`.

```html
<figure>
<a class="photo" data-film="mono" href="../img/reloj.webp"><img src="../img/reloj.webp" width="1536" height="1024" alt="Cronógrafo de esfera negra sobre un escritorio" loading="lazy" decoding="async"></a>
</figure>
```

## Publicación

En Settings → Pages seleccionar GitHub Actions. La integración valida los pull requests y publica main. La compilación usa https://viciosdecaballero.com.ar y la raíz /. En Pages, guardar viciosdecaballero.com.ar como dominio personalizado. Configurar el DNS del dominio y www. Activar HTTPS cuando el certificado esté disponible. Para otra ubicación se pueden definir SITE_URL y BASE_PATH en las variables de Actions.

La tertulia se muestra al definir la variable pública PUBLIC_COMMENTBOX_ID con el ID del proyecto de CommentBox y recompilar. El lector elige cargar el servicio. Configurar moderación y dominios permitidos en el proveedor antes de habilitarlo.
