# 🦖 DinoAventura Decoraciones

Sitio web de **DinoAventura Decoraciones**, una empresa de decoración infantil de Bogotá y su área metropolitana (cumpleaños, baby showers y fiestas temáticas, con especialidad en dinosaurios). Eslogan: **¡Diversión Prehistórica!**

El sitio muestra los servicios y el catálogo, capta clientes y facilita la venta por **WhatsApp**. Incluye una **base de datos con panel de administración** para que la empresa cambie precios, paquetes y datos de contacto sin tocar el código, y un **agente de IA** que genera videos promocionales para Instagram.

> Proyecto académico de **Programación Avanzada 2026**.
> **Sitio publicado:** https://TU_USUARIO.github.io/dinoaventura/ ← *(reemplaza TU_USUARIO por tu usuario de GitHub)*
> **Panel de administración:** `/admin.html` (acceso restringido; las credenciales no se publican en este repositorio).

---

## Contenido

1. [Qué puede hacer](#qué-puede-hacer)
2. [Tecnologías](#tecnologías)
3. [Arquitectura](#arquitectura)
4. [Estructura del repositorio](#estructura-del-repositorio)
5. [Cómo ejecutarlo en tu computador](#cómo-ejecutarlo-en-tu-computador)
6. [Dónde se cambia cada cosa](#dónde-se-cambia-cada-cosa)
7. [Base de datos y panel de administración](#base-de-datos-y-panel-de-administración)
8. [Publicación en GitHub Pages](#publicación-en-github-pages)
9. [Agente de IA (n8n)](#agente-de-ia-n8n)
10. [Estado del proyecto](#estado-del-proyecto)
11. [Decisiones de diseño](#decisiones-de-diseño)
12. [Seguridad y privacidad](#seguridad-y-privacidad)
13. [Recorrido rápido para revisar el proyecto](#recorrido-rápido-para-revisar-el-proyecto)
14. [Problemas frecuentes](#problemas-frecuentes)
15. [Trabajo futuro](#trabajo-futuro)
16. [Créditos](#créditos)

---

## Qué puede hacer

### Para el visitante
- **Inicio, Quiénes somos, Servicios, Catálogo, Mi pedido, Galería, Cotizar y Contacto**: 8 páginas con menú común y la página actual marcada.
- **Servicios** hecho con **React**: una tarjeta por tipo de evento con el número de paquetes, el precio "desde", la lista de paquetes que se despliega y un botón para agregarlos al pedido.
- **Catálogo** con foto, descripción y precio de cada paquete, **filtro por categoría** y botón de WhatsApp con el mensaje ya escrito.
- **Mi pedido**: junta varios paquetes con sus cantidades, muestra un total de referencia y los envía en **un solo mensaje de WhatsApp**. El pedido se conserva al cambiar de página.
- **Cotizar**: formulario (evento, fecha, invitados, idea) que arma el mensaje de WhatsApp.
- **Galería** con carrusel de fotos y la sección de video **"Dino te presenta"**.
- Botón flotante de WhatsApp en todas las páginas y diseño pensado primero para el **celular**.

### Para el administrador
- **Inicio de sesión** con correo y contraseña.
- Editar **WhatsApp, correo, horario, zona y redes sociales**.
- **Crear, editar, ocultar y eliminar paquetes**, con su precio, descripción, foto y orden.
- Los cambios llegan al sitio público automáticamente.

### Con inteligencia artificial
- Un **agente en n8n** lee las últimas publicaciones de Instagram, genera un guion con IA y produce un video con avatar, listo para descargar. Ver [Agente de IA](#agente-de-ia-n8n).

---

## Tecnologías

| Parte | Tecnología |
|---|---|
| Sitio | HTML5, CSS3 y JavaScript sin compilador ni dependencias |
| Servicios | React 18 (cargado por CDN, sin JSX ni compilación) |
| Tipografías | Lilita One (títulos) y Nunito (texto), de Google Fonts |
| Base de datos y autenticación | Supabase (PostgreSQL, Auth y reglas RLS) |
| Publicación | GitHub Pages (HTTPS) |
| Ventas | WhatsApp mediante enlaces `wa.me` con mensaje prellenado |
| Agente de IA | n8n, Instagram Graph API, Groq (guion) y D-ID (video) |

**Paleta de la marca** (tomada del logo): verde oscuro `#1d5a22`, verde `#4caf2a`, lima `#9ad940`, amarillo `#ffd84a`, naranja `#ff9a1f`, crema `#fffbe6` y, para los textos de lectura, un tono tierra `#6b4423`.

---

## Arquitectura

```mermaid
flowchart LR
  V[Visitante] --> S["Sitio estático en GitHub Pages"]
  A[Administrador] --> P["Panel admin.html"]
  S -->|lee precios y datos| DB[("Supabase - PostgreSQL y Auth")]
  P -->|inicia sesión y edita| DB
  S -->|si la base falla| R["Datos de respaldo - config.js y productos.js"]
  S -->|mensaje prellenado| W[WhatsApp]
  N["Agente de IA en n8n"] -->|video MP4 subido a mano| S
```

Puntos clave:

- **El sitio nunca depende de la base de datos para funcionar.** `config.js` y `productos.js` son un respaldo: si Supabase no responde o no está configurado, el sitio se ve igual con esos datos.
- `js/datos-remotos.js` aplica primero la copia guardada en el navegador, pide los datos frescos (máximo 6 segundos) y, si hay cambios, recarga la página **una sola vez**.
- La seguridad la dan las **reglas RLS** de la base de datos, no el código del navegador (ver [Seguridad](#seguridad-y-privacidad)).

Los diagramas completos (arquitectura, casos de uso, modelo de datos, secuencias y flujos) están en el **documento de requerimientos y diagramas** entregado con el proyecto.

---

## Estructura del repositorio

```text
dinoaventura/
├── index.html · nosotros.html · servicios.html · catalogo.html
├── pedido.html · galeria.html · cotizar.html · contacto.html
├── admin.html                    Panel de administración (acceso con sesión)
├── css/
│   ├── estilos.css               Diseño del sitio (paleta en :root)
│   └── admin-videos.css          Estilos del panel y de los videos
├── js/
│   ├── config.js                 WhatsApp, correo, horario y redes (respaldo)
│   ├── productos.js              Catálogo y precios (respaldo)
│   ├── galeria.js                Lista de fotos del carrusel
│   ├── servicios-datos.js        Datos de la página de servicios
│   ├── videos-datos.js           Lista de videos de la galería
│   ├── supabase-config.js        URL y clave pública de Supabase
│   ├── main.js                   Menú, catálogo, filtros, WhatsApp y cotización
│   ├── pedido.js                 Carrito "Mi pedido" (localStorage)
│   ├── carrusel.js               Carrusel de la galería
│   ├── servicios.js              Página de servicios con React
│   ├── videos.js                 Sección de video de la galería
│   ├── datos-remotos.js          Carga de datos desde Supabase con respaldo
│   └── admin.js                  Lógica del panel de administración
├── img/
│   ├── logo-principal.png · logo-palabra.png
│   ├── galeria/                  Fotos del carrusel
│   └── productos/                Fotos de los paquetes
├── video/                        Videos de la galería (.mp4)
├── supabase/
│   └── esquema.sql               Tablas, permisos y reglas de seguridad
├── docs/
│   └── GUIA-PUBLICACION-BD-VIDEO.md
└── GUIA.md                       Guía de uso (fotos, GitHub, descarga)
```

**Regla de organización:** los archivos de **datos** (`config`, `productos`, `galeria`, `servicios-datos`, `videos-datos`) están separados de los de **lógica** (`main`, `pedido`, `carrusel`, `servicios`, `videos`, `admin`). Así se cambian precios, fotos o textos sin riesgo de dañar el funcionamiento.

---

## Cómo ejecutarlo en tu computador

No hay nada que instalar ni compilar.

1. Descarga el repositorio (**Code > Download ZIP**) o clónalo:
   ```bash
   git clone https://github.com/TU_USUARIO/dinoaventura.git
   ```
2. Abre `index.html` con doble clic. Para editar, abre la carpeta en **VS Code**.
3. Si quieres un servidor local, la extensión *Live Server* de VS Code sirve.

Notas:
- **Sin internet** no cargan las fuentes de Google ni React (la página de Servicios mostraría su versión estática de respaldo).
- **Sin configurar Supabase** (archivo `js/supabase-config.js` con `url` y `clave` vacías) el sitio funciona en **modo estático**, con los datos de `config.js` y `productos.js`.

---

## Dónde se cambia cada cosa

| Quiero cambiar... | Dónde |
|---|---|
| WhatsApp, correo, horario o redes | Panel de administración (o `js/config.js` como respaldo). El WhatsApp va con el 57 al inicio, solo números, sin `+` |
| Precios, descripciones o visibilidad de un paquete | Panel de administración (o `js/productos.js` como respaldo) |
| Fotos de los paquetes | Copiarlas a `img/productos/` y escribir la ruta en el paquete |
| Fotos de la galería | Copiarlas a `img/galeria/` y agregar una línea en `js/galeria.js` |
| Un video | Copiarlo a `video/` y agregarlo en `js/videos-datos.js` |
| Tarjetas de la página de servicios | `js/servicios-datos.js` |
| Colores y tipografía | Variables al inicio de `css/estilos.css` |

**Recomendaciones para las fotos:** `.jpg` o `.webp`, unos 1200 px de ancho y menos de 300 KB, con nombres en minúsculas, sin espacios ni tildes. **No se publican fotos con niños sin permiso de las familias.** GitHub distingue mayúsculas de minúsculas, así que el nombre del archivo debe coincidir exactamente con el escrito en el código.

**Videos:** idealmente menos de 25 MB, en `.mp4` (H.264 y AAC). GitHub rechaza archivos de más de 100 MB.

---

## Base de datos y panel de administración

La base de datos tiene tres tablas (definidas en [`supabase/esquema.sql`](supabase/esquema.sql)):

| Tabla | Contenido | Lectura | Escritura |
|---|---|---|---|
| `ajustes` | WhatsApp, correo, horario, zona y redes | Pública | Solo administradores |
| `productos` | Paquetes, precios, fotos, orden y visibilidad | Pública (solo los activos) | Solo administradores |
| `admins` | Correos autorizados para editar | Sin acceso desde el navegador | Solo desde el panel de Supabase |

### Puesta en marcha (resumen)

1. Crear un proyecto gratuito en [supabase.com](https://supabase.com).
2. En **SQL Editor**, pegar y ejecutar `supabase/esquema.sql`, cambiando antes `TU_CORREO_DE_ADMIN@ejemplo.com` por el correo del administrador.
3. En **Authentication > Users**, crear el usuario administrador con ese mismo correo y una contraseña fuerte, con el correo confirmado. Desactivar el registro abierto de nuevos usuarios.
4. En **Project Settings > API**, copiar la *Project URL* y la clave pública (*anon* o *publishable*) en `js/supabase-config.js`.
5. Abrir `admin.html`, iniciar sesión y usar **Cargar datos iniciales** (copia a la base lo que hay en `config.js` y `productos.js`, una sola vez).

La guía detallada paso a paso está en [`docs/GUIA-PUBLICACION-BD-VIDEO.md`](docs/GUIA-PUBLICACION-BD-VIDEO.md).

> **Importante:** en `supabase-config.js` solo va la clave **pública**. Nunca se pega la clave `service_role` ni la `secret`.

**Limitación del plan gratuito:** un proyecto de Supabase puede **pausarse** tras una semana con muy poca actividad. Si pasa, el sitio sigue funcionando con los datos de respaldo, pero el panel no guarda cambios hasta reanudar el proyecto desde su dashboard.

---

## Publicación en GitHub Pages

1. El repositorio debe ser **público** (requisito del plan gratuito).
2. **Settings > Pages > Build and deployment > Deploy from a branch**, rama `main`, carpeta `/ (root)`, **Save**.
3. En 1 o 2 minutos aparece la dirección `https://TU_USUARIO.github.io/dinoaventura/` (la pestaña **Actions** muestra el avance).
4. Para actualizar: `git add .`, `git commit -m "mensaje"`, `git push`, y recargar con `Ctrl + F5`.

`index.html` debe estar en la **raíz** del repositorio.

---

## Agente de IA (n8n)

El agente es un flujo de **n8n** que convierte las publicaciones de la cuenta de Instagram en un video promocional. **Vive fuera de este repositorio** (se ejecuta en n8n) y sus claves nunca se guardan aquí.

| Etapa | Nodos | Qué hace |
|---|---|---|
| 1. Leer Instagram | 1 a 5 | Obtiene las últimas publicaciones con la Instagram Graph API, las separa, deja las 10 más recientes y las junta |
| 2. Generar el guion | 6 a 8 | Arma el prompt, llama a **Groq** y convierte la respuesta en JSON (guion, descripción visual, caption y hashtags) |
| 3. Crear el video | 9 a 13 | Envía el guion a **D-ID**, espera 30 segundos y consulta el estado, hasta que el video esté listo (máximo 20 intentos) |
| 4. Entregar | 14 y 15 | Extrae la URL del video y descarga el archivo MP4 |

**Cómo se usa su resultado:** el MP4 descargado se comprime, se guarda en `video/` y se registra en `js/videos-datos.js`; así aparece en la galería. Hoy ese paso es **manual**.

**Para tener en cuenta:**
- Requiere cuenta de Instagram Business, una app en Meta for Developers, claves de Groq y de D-ID.
- El enlace temporal del video de D-ID **vence a las 24 horas**: hay que descargarlo de inmediato.
- Los planes gratuitos y las versiones de las APIs cambian; conviene revisar su documentación vigente.
- El contenido generado con IA se **revisa antes de publicarlo** y se etiqueta como tal.

---

## Estado del proyecto

| Área | Estado |
|---|---|
| Sitio público (8 páginas, catálogo, Mi pedido, cotización, WhatsApp) | ✅ Implementado |
| Servicios con React | ✅ Implementado |
| Galería con carrusel y sección de video | ✅ Implementado |
| Base de datos y panel de administración | ✅ Implementado |
| Agente de IA que genera videos (n8n) | ✅ Implementado, flujo independiente del sitio |
| Enlaces de redes sociales | 🟡 Configurables; dependen de que las cuentas existan |
| Testimonios de clientes | ⬜ Pendiente |
| Pedidos y cotizaciones guardados en la base de datos | ⬜ Pendiente |
| Integración del agente con el panel y publicación automática en redes | ⬜ Pendiente |
| Cuentas de cliente y dominio propio | ⬜ Pendiente |

El detalle completo (requerimientos funcionales y no funcionales con su estado y criterios de aceptación) está en el **documento de requerimientos y diagramas**.

---

## Decisiones de diseño

- **Sitio estático:** gratis, simple y fácil de publicar y de sustentar. No requiere servidor propio.
- **Base de datos opcional en tiempo de ejecución:** si falla, el sitio sigue funcionando. Se eligió un servicio listo (Supabase) por rapidez y costo cero.
- **Sin pagos en línea:** las ventas se cierran por WhatsApp, que es como ya trabaja la empresa.
- **Mobile first:** el diseño parte del celular y tiene un único punto de cambio a 760 px.
- **Datos separados de la lógica:** cambiar un precio o una foto no exige tocar código.
- **React solo donde aporta:** únicamente en Servicios, cargado por CDN sin compilar, para no complicar el resto del sitio.
- **`productos.js` y no `productos.json`:** los navegadores bloquean leer JSON cuando la página se abre con doble clic.

---

## Seguridad y privacidad

- **Escritura protegida por la base de datos:** solo quien inicia sesión **y** figura en la tabla `admins` puede modificar `ajustes` y `productos`. Una petición con solo la clave pública es rechazada.
- **Sin registro abierto:** el único usuario administrador se crea a mano en Supabase.
- **Claves:** el navegador solo conoce la clave pública. Las claves del agente de IA viven dentro de n8n y no se guardan en el repositorio. No subas archivos `.env` ni workflows exportados con claves escritas.
- **Datos limpios:** los textos que llegan de la base se limpian antes de mostrarse, el WhatsApp debe ser numérico, los enlaces deben empezar con `https://` y los precios deben ser enteros no negativos.
- **Sesión:** se guarda solo en la pestaña del navegador y se renueva sola.
- **Datos personales:** esta versión **no guarda datos personales de clientes**; los pedidos y cotizaciones solo viajan por WhatsApp. Si en el futuro se guardan, se deberá informar su uso y pedir autorización (en Colombia aplica la Ley 1581 de 2012; verifica los requisitos vigentes en una fuente oficial).
- **Fotos de niños:** no se publican sin permiso de las familias.

---

## Recorrido rápido para revisar el proyecto

1. Abre el sitio publicado desde un celular o con el modo celular del navegador (`F12`, luego `Ctrl + Shift + M`).
2. En **Servicios**, toca "Ver paquetes" y "Agregar al pedido".
3. En **Catálogo**, filtra por categoría y toca el botón de WhatsApp de un paquete.
4. En **Mi pedido**, cambia cantidades, navega a otra página y confirma que el pedido se conserva.
5. En **Galería**, recorre el carrusel y reproduce el video.
6. Abre `/admin.html` (con las credenciales entregadas aparte), cambia el precio de un paquete y confírmalo en el catálogo, recargando con `Ctrl + F5`.
7. Para ver el **modo de respaldo**, deja vacías `url` y `clave` en `js/supabase-config.js`: el sitio sigue funcionando con `config.js` y `productos.js`.

---

## Problemas frecuentes

| Síntoma | Qué revisar |
|---|---|
| Página en blanco o error 404 en GitHub Pages | `index.html` debe estar en la raíz del repositorio |
| Sin estilos o sin fotos | Los nombres deben coincidir exactamente, con las mismas mayúsculas |
| Los cambios no se ven | Esperar a que termine el proceso en la pestaña **Actions** y recargar con `Ctrl + F5` |
| El admin dice "No se encontró js/supabase-config.js" | Crear o subir ese archivo a la carpeta `js/` |
| El admin dice "La base de datos no está configurada" | Completar `url` y `clave` en `js/supabase-config.js` |
| Entras al admin pero no se cargan datos | Ejecutar el bloque de permisos de `supabase/esquema.sql` en el SQL Editor y revisar que tu correo esté en `admins` |
| El WhatsApp no cambia | Debe ser solo números con el 57 al inicio, sin `+` ni espacios |
| Las tipografías se ven distintas | Las fuentes vienen de Google Fonts y necesitan internet |

---

## Trabajo futuro

1. Guardar **pedidos y cotizaciones** en la base de datos y mostrarlos en el panel.
2. **Integrar el agente de IA con el panel** para solicitar videos desde el sitio y guardar los generados.
3. **Publicación automática** en Instagram, Facebook y TikTok por API, con aprobación humana.
4. **Dominio propio**, testimonios reales y cuentas de cliente.
5. Más pruebas en otros navegadores y en celulares físicos, y revisión de protección de datos antes de guardar información de clientes.

---

## Créditos

- **Proyecto:** DinoAventura Decoraciones, sitio web y agente de IA para Instagram.
- **Autor:** *(tu nombre)* · Programación Avanzada 2026
- **Marca:** el logo, el nombre y la identidad visual pertenecen a DinoAventura Decoraciones.
- **Licencia:** proyecto académico. Si decides compartirlo para que otros lo reutilicen, agrega un archivo `LICENSE` con la licencia que prefieras.
