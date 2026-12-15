# Ampliación de Trama

**Objetivo:** Añadir línea de tiempo, listas mixtas, etiquetas, progreso, estadísticas, pendientes, detalles y estado dropeado sin perder datos existentes.

**Diseño:** Las etiquetas, género, plataforma y favorito pertenecen a la obra. Cada recuerdo conserva su propio estado, progreso, fechas y acompañantes; el estado más reciente determina las vistas Pendientes y Dropeados. La línea de tiempo agrupa cada recuerdo por año, incluyendo los que no tienen fecha. Las estadísticas cuentan obras únicas completadas por año y el promedio de puntuaciones de recuerdos. Las listas son privadas y contienen identificadores de obras del usuario. Una migración SQL conserva registros existentes y establece políticas de acceso.

**Plan:**
1. Probar agrupación, estados, etiquetas y estadísticas con fechas ausentes y repeticiones.
2. Añadir migración compatible y protección por usuario para las listas.
3. Crear vistas y formularios conectados a Supabase y adaptados a móvil.
4. Documentar actualización y comprobar pruebas y compilación.
