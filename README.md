# Trama

Trama es una aplicación web para organizar una biblioteca personal de videojuegos, anime, películas, series, manga y libros. Permite guardar cada obra una sola vez y registrar varias experiencias con fechas, valoraciones y notas opcionales.

## Funcionalidades

- Biblioteca con búsqueda, categorías, etiquetas, favoritos y listas personalizadas.
- Línea de tiempo, estadísticas, resumen anual y seguimiento de pendientes y obras abandonadas.
- Agenda de anime en emisión con información de AniList y seguimiento de episodios.
- Notas personales y cuadernos de videojuegos con listas de tareas y cantidades.
- Importación de títulos desde texto o HTML y búsqueda opcional en catálogos externos.
- Aplicación web instalable como PWA, adaptable a dispositivos móviles.
- Autenticación y almacenamiento por usuario con Supabase.

Las consultas y los cambios requieren conexión a internet. Los horarios y resultados de catálogos dependen de servicios externos.

## Tecnologías

React, Vite y Supabase. La interfaz se puede publicar como sitio estático en Render.

## Desarrollo local

Requisitos: Node.js 20 o posterior y un proyecto de Supabase.

1. Ejecuta el contenido de `supabase/schema.sql` una vez en el editor SQL de un proyecto nuevo de Supabase.
2. Copia `.env.example` a `.env.local` y configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con la URL y la clave pública de Supabase.
3. Instala las dependencias e inicia el servidor de desarrollo:

```bash
npm install
npm run dev
```

Usa únicamente la clave publicable o `anon` en la aplicación cliente; las claves secretas y `service_role` no deben exponerse en el navegador ni subirse al repositorio.

Para ejecutar las pruebas y generar la compilación de producción:

```bash
npm test
npm run build
```

## Despliegue

Para publicar en Render, crea un **Static Site** con `npm install && npm run build` como comando de compilación y `dist` como directorio de publicación. Configura las mismas variables públicas de Supabase en Render y añade la URL publicada a la configuración de autenticación de Supabase.

Si ya creaste la base de datos antes de que existiera el campo de temporada, ejecuta una vez `supabase/add-experience-season.sql` en el SQL Editor de Supabase antes de desplegar esta versión. Para proyectos nuevos basta con `supabase/schema.sql`.

Las notificaciones push son opcionales y requieren una Edge Function, una tarea programada y claves VAPID. Su código de configuración se encuentra en `supabase/functions/` y `supabase/schedule-notifications.sql`.
