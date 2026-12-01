# Guía: publicar en GitHub Pages, subir el video y activar la base de datos con modo administrador

Orden recomendado: **A (publicar) → B (video) → C (base de datos y admin)**. Cada parte funciona sola: si C no queda lista a tiempo, el sitio sigue funcionando con los datos de `config.js` y `productos.js`.

---

## A. Conectar el repositorio con GitHub Pages

1. Entra a tu repositorio en github.com (debe ser **Public**; el plan gratuito de Pages lo exige).
2. **Settings > Pages**.
3. En *Build and deployment > Source* elige **Deploy from a branch**. En *Branch* elige `main` y la carpeta `/ (root)`. Toca **Save**.
4. Espera 1 o 2 minutos. En la pestaña **Actions** verás un proceso "pages build and deployment"; cuando esté en verde, el sitio está publicado.
5. La dirección aparece arriba en Settings > Pages: `https://TU_USUARIO.github.io/dinoaventura/`. Ábrela en el celular.
6. Después de cada cambio: `git add .`, `git commit -m "mensaje"`, `git push`; espera 1 o 2 minutos y recarga con `Ctrl + F5`.

**Si algo falla:** página en blanco o 404 → `index.html` debe estar en la raíz del repositorio. Sin estilos o fotos → los nombres deben coincidir exactamente (GitHub distingue mayúsculas de minúsculas). Un cambio que no se ve → espera el proceso de Actions y recarga con `Ctrl + F5`.

---

## B. Subir el video hecho con tu agente de n8n

1. **Descarga el MP4 ya.** Si usaste D-ID, el enlace del video que entrega el flujo vence a las 24 horas (por eso el manual lo descarga en el último nodo). Guarda el archivo en tu computador.
2. **Reduce el peso.** Apunta a menos de 25 MB para que cargue rápido en celular (GitHub rechaza archivos de más de 100 MB; verifica los límites vigentes en su documentación). Con HandBrake usa el preset "Web optimized"/"Fast 720p30", o con ffmpeg:
   ```bash
   ffmpeg -i video-original.mp4 -vf "scale=-2:720" -c:v libx264 -crf 28 -preset medium -c:a aac -b:a 96k -movflags +faststart dino-presenta.mp4
   ```
3. **Cópialo** a la carpeta `video/` del proyecto (créala si no existe). Nombre en minúsculas, sin espacios ni tildes.
4. **Regístralo** en `js/videos-datos.js`: quita las `//` de la línea de ejemplo y ajusta:
   ```js
   const VIDEOS = [
     { archivo: "video/dino-presenta.mp4", titulo: "Dino te presenta nuestras fiestas", poster: "img/logo-principal.png", subtitulos: "", nota: "Video creado con inteligencia artificial" }
   ];
   ```
   La sección "Dino te presenta" aparece sola en `galeria.html` cuando la lista tiene al menos un video.
5. `git add .`, `git commit -m "feat: video de Dino"`, `git push`.

**Recomendaciones:** deja la nota de que el video fue creado con IA; si puedes, agrega un archivo de subtítulos `.vtt` en `subtitulos` (accesibilidad); y no publiques videos con niños sin permiso de las familias.

---

## C. Base de datos y modo administrador (Supabase)

### Qué se agregó
| Archivo | Para qué sirve |
|---|---|
| `supabase/esquema.sql` | Crea las tablas `ajustes`, `productos` y `admins` y las reglas de seguridad (RLS). |
| `js/supabase-config.js` | Dirección y clave pública de tu proyecto en Supabase. |
| `js/datos-remotos.js` | Trae de la base el WhatsApp, correo, horario, redes y los paquetes con sus precios antes de dibujar la página. |
| `admin.html` + `js/admin.js` | Panel para iniciar sesión y editar precios, paquetes y datos de contacto. |
| `css/admin-videos.css` | Estilos del panel y de los videos. |

### Pasos
1. **Crea el proyecto.** En supabase.com crea una cuenta gratuita y un proyecto nuevo (nombre `dinoaventura`, una contraseña de base de datos que guardes, y la región más cercana). Espera a que termine de crearse.
2. **Crea las tablas.** Abre `supabase/esquema.sql`, **cambia `TU_CORREO_DE_ADMIN@ejemplo.com` por tu correo real**, pégalo completo en *SQL Editor > New query* y ejecuta (*Run*). Se puede ejecutar varias veces sin problema.
3. **Crea tu usuario administrador.** En *Authentication > Users* agrega un usuario con ese mismo correo y una contraseña fuerte (marca la opción de confirmar el correo automáticamente si aparece).
4. **Cierra el registro abierto.** En los ajustes de *Authentication* desactiva *Allow new users to sign up* (el nombre y el lugar pueden variar). Así nadie más puede crearse una cuenta.
5. **Copia las claves públicas.** En *Project Settings > API* copia la **Project URL** y la clave **anon / publishable** a `js/supabase-config.js`:
   ```js
   const SUPABASE = { url: "https://abcdefgh.supabase.co", clave: "tu-clave-publica" };
   ```
   **Jamás** copies aquí la clave `service_role` ni `secret`.
6. `git add .`, `git commit -m "feat: base de datos y panel de administración"`, `git push`.
7. **Entra al panel:** `https://TU_USUARIO.github.io/dinoaventura/admin.html`. Inicia sesión y toca **Cargar datos iniciales** (copia a la base lo que hoy está en `config.js` y `productos.js`, una sola vez).
8. **Edita:** WhatsApp, correo, horario, redes, y para cada paquete su nombre, descripción, precio, foto, orden y si está visible. También puedes agregar y eliminar paquetes.
9. **Compruébalo** abriendo el sitio en otro navegador: los cambios se ven en la visita siguiente (el sitio se actualiza solo en segundos, recargando una vez).

### Cómo funciona (para la sustentación)
- **Dos capas de datos:** `config.js` y `productos.js` son el respaldo; Supabase es la fuente en línea. `datos-remotos.js` aplica primero la copia guardada en el navegador, pide los datos frescos (máximo 6 segundos) y, si hay algo nuevo, recarga una sola vez. Si la base falla, se queda con el respaldo.
- **Seguridad:** la clave pública va en el navegador por diseño. Lo que protege la base son las políticas RLS: cualquiera puede **leer** ajustes y paquetes activos, pero **escribir** solo lo puede quien inicia sesión **y** está en la tabla `admins`. Se probó que escribir solo con la clave pública es rechazado.
- **Datos limpios:** los textos de la base se limpian antes de dibujarlos (se quitan `<`, `>`, comillas), el WhatsApp debe ser solo números y los enlaces deben empezar con `https://`.
- **Requerimientos que cubre:** RF-12 (editar precios y productos sin tocar el código), RF-17 en parte (persistencia de productos y ajustes) y RF-18 (panel de administración protegido).

### Límites que debes conocer
- **Un proyecto gratuito de Supabase se pausa si recibe muy poca actividad durante una semana.** Ábrelo desde su panel antes de la entrega (cuenta como actividad) y avisa en la sustentación. Si se pausa, el sitio sigue funcionando con los datos de respaldo, pero el admin no podrá guardar hasta reanudar el proyecto.
- Los **pedidos y cotizaciones todavía no se guardan** en la base (solo van por WhatsApp). Es la siguiente mejora natural.
- Hay un solo rol de administrador y no hay historial de cambios.
- Los cambios del admin llegan a los visitantes en su siguiente visita, no en el mismo instante.

### Si algo falla
| Síntoma | Qué revisar |
|---|---|
| "La base de datos no está configurada" en el admin | `js/supabase-config.js` tiene `url` y `clave` vacías o no se subió a GitHub. |
| "Correo o contraseña incorrectos" | El usuario debe existir en *Authentication > Users* con ese correo exacto. |
| Inicias sesión pero no puedes guardar ("row-level security") | El correo no está en la tabla `admins`: revisa el último `insert` de `esquema.sql`. |
| "No hay conexión con la base de datos" | Internet, la URL de `supabase-config.js`, o el proyecto está pausado (Supabase > Resume project). |
| Los precios del sitio no cambian | Recarga con `Ctrl + F5`; revisa que el paquete esté marcado "Visible"; abre la consola del navegador (F12) y busca mensajes de DinoAventura. |
| El WhatsApp no se actualiza | Debe ser solo números con el 57 al inicio, sin `+` ni espacios. |

### Lo que se probó y lo que no
Se ejecutaron 26 pruebas automáticas en un navegador contra un servidor que **imita** a Supabase (inicio de sesión, edición, rechazo de escrituras sin sesión, renovación de sesión, contenido malicioso, base caída y videos). **No se probó contra un proyecto real de Supabase** ni se ejecutó `esquema.sql` en PostgreSQL real: hazlo el martes y, si algo falla, pásame el mensaje exacto.
