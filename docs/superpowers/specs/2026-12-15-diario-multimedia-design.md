# Diario multimedia: diseño

## Objetivo
Una biblioteca personal online para recordar videojuegos, anime, películas, series, manga y libros. La aplicación se alojará en Render y usará Supabase para cuentas y almacenamiento.

## Enfoques
- React y Supabase directamente: menos piezas y autenticación y persistencia integradas. Elegido para la primera versión.
- React, servidor Node y Supabase: permite un backend propio, pero añade complejidad operativa; se puede añadir más adelante si una API lo necesita.

## Funcionalidad
- Registro e inicio de sesión; cada usuario solo puede acceder a sus propios datos mediante políticas de seguridad de Supabase.
- Biblioteca global con búsqueda y filtros por categoría y año; una obra puede existir sin año conocido.
- Una ficha por obra y varios registros independientes de experiencias, con año opcional, estado, puntuación y notas; se permite repetir una obra en distintos años o en el mismo.
- Crear y editar obras manualmente, incluyendo título, categoría, descripción y portada opcional. Editar y eliminar registros y obras con confirmación cuando corresponda.
- Búsqueda externa cuando esté disponible para completar datos; la creación manual no depende de ella. Tratar errores de red y resultados vacíos.
- Diseño atractivo en español, adaptable a móvil y escritorio, con estados vacíos, carga y errores claros.

## Entrega
Código de aplicación, esquema SQL con políticas de acceso, variables de entorno de ejemplo e instrucciones para ejecutar localmente y desplegar en Render y Supabase. No se publicará ni se configurarán cuentas externas sin acceso autorizado. Las claves privadas no deben exponerse en el navegador.

## Decisiones de implementación
React con Vite; cliente público de Supabase y políticas por usuario. Elegir proveedores de búsqueda pública viables durante la implementación y documentar cualquier clave o límite. Registro abierto de cuentas, con datos privados por usuario; la disponibilidad del registro puede controlarse desde Supabase.
