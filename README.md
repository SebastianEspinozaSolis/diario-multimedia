# Trama

Tu biblioteca personal de videojuegos, anime, películas, series, manga y libros. Cada obra puede tener varios recuerdos, con año opcional.

## Configurar Supabase

1. Crea un proyecto en [Supabase](https://supabase.com/).
2. En SQL Editor ejecuta **una sola vez** el contenido de `supabase/schema.sql` en un proyecto nuevo. El script crea tablas y políticas que limitan cada cuenta a sus propios datos.
3. En Project Settings → API / Connect busca la URL del proyecto y la clave **publishable** (o la antigua clave `anon`). No uses la clave `service_role` ni una clave secreta en el frontend.
4. En Authentication → URL Configuration configura Site URL con la URL pública de Render y añade las URLs de redirección necesarias. Comprueba las opciones de correo y confirmación en Authentication. Si no quieres que nadie más se registre, crea tu usuario primero y desactiva el registro público en las opciones de Auth.
5. Copia `.env.example` a `.env.local` y rellena `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con los valores públicos.

## Ejecutar en tu computador

Necesitas Node.js 20 o posterior. Desde esta carpeta:

```bash
npm install
npm run dev
```

Abre la dirección que muestra Vite. En PowerShell, si `npm` está bloqueado por la política de ejecución, usa `npm.cmd` en su lugar. `npm test` ejecuta las pruebas y `npm run build` genera la versión de producción en `dist/`.

## Publicar en Render

1. Sube esta carpeta a un repositorio Git y conecta el repositorio en Render.
2. Crea un **Static Site**. Si el proyecto está dentro de un repositorio más grande, configura su Root Directory para apuntar a esta carpeta.
3. Build command: `npm install && npm run build`. Publish directory: `dist`.
4. Añade las variables de entorno `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con los mismos valores públicos. Render debe recompilar cuando cambien estas variables.
5. Después de publicar, añade la dirección HTTPS de Render en la configuración de Auth de Supabase descrita arriba.

La configuración de Supabase y Render debe hacerse en tus propias cuentas. El código no crea ni publica proyectos automáticamente.

## Instalar en el teléfono

Abre la URL HTTPS en el teléfono. En Android usa «Instalar aplicación» o «Añadir a pantalla de inicio» en el menú del navegador; en iPhone usa Compartir → «Añadir a pantalla de inicio». La disponibilidad exacta depende del navegador. Tras haberla abierto con conexión, la interfaz puede quedar en caché, pero **los datos privados no se guardan para uso sin conexión**: necesitas internet para cargarlos o modificarlos. No hay cola de sincronización offline.

## Catálogos

La búsqueda opcional usa AniList para anime/manga, Open Library para libros y iTunes para películas, series y software. Los catálogos pueden no cubrir todas las obras o no estar disponibles; para videojuegos la búsqueda de software no es un catálogo completo de juegos. Puedes completar cualquier obra manualmente. Los resultados y portadas proceden de terceros.

## Cómo se organizan los datos

Las vistas Pendientes y Dropeados usan el recuerdo creado más recientemente de cada obra; «Abandonado» de versiones anteriores se muestra como «Dropeado». El año de la línea de tiempo se indica en el campo año del recuerdo y puede quedar vacío, independientemente de las fechas de inicio y fin. Las estadísticas cuentan obras únicas con recuerdos en el período, y el promedio usa todos los recuerdos puntuados de ese período. Las listas se editan en «Mis listas» y las obras se agregan o retiran desde su ficha.


## Anime en emisión

Busca un anime en AniList al crear o editar su ficha y guarda un recuerdo con estado «En progreso» o «Revisitando». Aparecerá en «En emisión» con su próximo episodio cuando AniList facilite un horario. El horario se muestra según la zona horaria del dispositivo; puede cambiar y no garantiza disponibilidad en servicios de streaming. Para vincular una ficha manual, edítala y selecciona el anime en los resultados de AniList. La vista requiere conexión y su disponibilidad depende del servicio externo.

## Avisos de episodios con el plan gratuito (opcional)

El sitio sigue alojado como Static Site en Render. Los avisos usan una Edge Function y una tarea de Supabase Cron, sin crear un cron de pago en Render. El plan gratuito de Supabase tiene límites de uso y los proyectos gratuitos pueden pausarse por inactividad; si el proyecto está pausado o se agota una cuota, los avisos no se enviarán. Un cron cada media hora supone unas 1.500 invocaciones mensuales, además del resto de tu uso. Consulta las cuotas vigentes en Supabase.

1. Ejecuta `schema.sql` en tu proyecto nuevo. La función y el programador no son tablas nuevas que debas migrar después.
2. Ejecuta `npx web-push generate-vapid-keys` para generar un par VAPID. No subas la clave privada a Git. Genera también un secreto aleatorio largo para `TRAMA_CRON_SECRET`, por ejemplo con `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
3. En el sitio estático de Render añade `VITE_VAPID_PUBLIC_KEY` con la clave pública y vuelve a compilar. Nunca pongas claves privadas en variables `VITE_`.
4. Con Supabase CLI, vincula el proyecto y despliega la función desde esta carpeta con `supabase functions deploy send-notifications`. El archivo `supabase/config.toml` desactiva la comprobación automática de JWT para esta función: el código exige en su lugar la cabecera secreta `x-trama-cron-secret`. Configura como secretos de la función `TRAMA_CRON_SECRET`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` y `VAPID_SUBJECT` (por ejemplo `mailto:tu@correo.com`). Supabase proporciona a las Edge Functions las variables `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`; son privadas y nunca deben ir al cliente.
5. En Supabase activa las extensiones `pg_cron` y `pg_net`. En Vault crea los secretos `trama_project_url` (URL de tu proyecto) y `trama_cron_secret` (el mismo valor de `TRAMA_CRON_SECRET`). Ejecuta una vez `supabase/schedule-notifications.sql` en SQL Editor para programar la llamada cada media hora. No incluyas los secretos literalmente en un archivo del repositorio. El proceso de cola de `pg_net` puede contener temporalmente la cabecera descifrada; no concedas acceso a usuarios no confiables a esa cola.
6. Abre Trama por HTTPS en cada dispositivo y pulsa «Activar avisos» en la agenda. En iPhone instala primero la PWA en la pantalla de inicio. Para cambiar de cuenta en un dispositivo compartido, desactiva antes los avisos.

Se intenta enviar un aviso por episodio y dispositivo durante la hora anterior a su emisión. El sistema depende de AniList, Supabase, el servicio push y el navegador; no garantiza entrega exacta. Si la función falla, revisa sus registros y los de Supabase Cron. Los horarios de emisión pueden cambiar y no garantizan disponibilidad en streaming.

## Importar anime desde una lista

Abre «Importar anime» en Trama. Puedes pegar nombres separados por líneas o cargar un archivo `.txt` / página `.html` guardada desde JKanime. Si la lista tiene varias páginas o categorías, procesa cada una por separado. El reconocimiento de HTML es orientativo: comprueba los títulos detectados y desmarca los que no correspondan. No se necesita ni se solicita contraseña o cookie de JKanime. Puedes buscar coincidencias en AniList; las aproximadas requieren selección manual. Elige el estado de cada entrada y confirma. Las fichas se crean con un recuerdo sin año en una transacción por título; se omiten coincidencias exactas de nombre o identificador AniList que ya existan. Para corregir otros duplicados o coincidencias, revisa la vista previa. Las páginas guardadas se procesan localmente; solo se envían a AniList los títulos que decidas buscar.

## Cuadernos de videojuegos

Abre la ficha de un videojuego y crea uno o más cuadernos con el título que prefieras. Cada cuaderno admite notas y una lista de tareas marcables con cantidades y objetivos opcionales. Marcar una tarea es independiente de alcanzar el objetivo. Los datos se guardan en tu cuenta; eliminar un cuaderno elimina sus tareas.
