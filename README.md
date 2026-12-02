# Confetti · Cumpleaños del equipo

Calendario responsive con cumpleaños de hoy, próximos, búsqueda y filtro por mes. Sin Google Cloud ni OAuth. El formulario de altas guarda cumpleaños compartidos con el alojamiento de Sites y Cloudflare D1; GitHub Pages conserva la interfaz estática.

## Datos y actualizaciones

La lista combina `dist/birthdays.json` con las altas compartidas en la tabla `birthday_additions` de D1. Los correos se incluyen en los datos públicos con autorización del usuario; el repositorio y la web son públicos. No incluye años de nacimiento. El formulario pide nombre, apellido, mail y fecha de nacimiento: valida la fecha completa y descarta el año antes de persistir. Las altas aparecen directamente para todos, según lo solicitado el 02/12/2026. No hay sincronización automática con Google.

El botón «Agregar cumpleaños» abre el formulario de alta. Los cuatro campos son obligatorios; se rechazan fechas inexistentes o futuras y duplicados por mail normalizado o nombre completo/día/mes. Las correcciones se siguen solicitando desde el chat. La lista se vuelve a consultar al regresar a la página y cada minuto mientras esté visible. No se guardan cumpleaños en localStorage. Solo hay dos vistas: Cumpleaños y Calendario.

El flujo de Power Automate conserva una lista independiente en su acción `Equipo`: las altas de esta web NO actualizan ese flujo automáticamente. Al mantener los avisos desde el chat, consultar `/api/birthdays` e incorporar los nuevos registros también en Power Automate. La lista del flujo debe conservar las correcciones amrios@arredo.com.ar, mllavallol@arredo.com.ar y mgomez@arredo.com.ar. Las altas web permanecen en D1 entre publicaciones; no reemplazar esa tabla con la lista estática.

Para actualizar desde el chat se puede leer la hoja conectada de Google o entregar los datos. Antes de publicar, transformar cada registro a `id`, `name`, `email`, `day`, `month`; excluir marca temporal y año de nacimiento. Unificar también con las altas compartidas consultando la API. Las credenciales y respuestas originales nunca deben guardarse en Git. Las migraciones generadas en `drizzle/` son solo de esquema; Sites las aplica al publicar. No crear tablas durante las solicitudes.

Los saludos permiten copiar texto, abrir el correo con destinatario y mensaje o abrir el chat de Teams por correo con el mensaje preparado. No se envía nada automáticamente. La apertura del chat requiere una cuenta de Teams con acceso a esa persona. Los correos se muestran al preparar el saludo; la lista principal conserva el texto Equipo Arredo.

## Publicación

Repositorio público: https://github.com/alvaroguzmandg/cumpleArredo

Web principal: https://alvaroguzmandg.github.io/cumpleArredo/

Copia en Sites: https://cumples-equipo-ag-2026.alvaroguzmandg.chatgpt.site

GitHub Pages publica la raíz de `gh-pages`. Su formulario usa la API pública de la misma aplicación en Sites, con CORS limitado al origen de GitHub y al origen del servicio. El código fuente está en `main`. Publicar primero el Worker de Sites y luego los archivos públicos de `dist/` en `gh-pages`, excluyendo `server/` y `.openai/`. El Worker se genera con los mismos archivos de la interfaz embebidos y la lista base. GitHub Pages necesita que el servicio de Sites esté disponible para leer y guardar altas compartidas. Si la API falla, se muestra la última lista disponible y un aviso.

## Desarrollo y verificación

Node 22.13+ (incluye `node:sqlite`) para desarrollo y tests. `npm install` instala solo las herramientas de generación de migraciones. `npm run db:generate` genera SQL y metadatos después de cambiar `db/schema.ts`. `npm run build` genera el Worker en `dist/server/index.js`; los archivos de la interfaz permanecen en la raíz de `dist/`. `npm run dev` abre http://127.0.0.1:4173 con una base SQLite local en `.local/preview.sqlite`, separada de producción. `npm test` verifica fechas, validación de las altas, persistencia compartida, duplicados, CORS y que no se guarden años de nacimiento.

Los saludos se eligen al azar entre cinco mensajes y se personalizan con el nombre. Al abrir de nuevo un saludo o pulsar “Otro saludo”, se elige una variante distinta de la anterior para esa persona durante la sesión. El texto se puede editar antes de copiarlo o abrir el correo. Los botones abren borradores: vos revisás y enviás.
