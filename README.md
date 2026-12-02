
# 🦖 DinoAventura Decoraciones

Sitio web de **DinoAventura Decoraciones**, empresa de decoración de fiestas infantiles en Bogotá y su área metropolitana. Su especialidad son las temáticas de dinosaurios, pero también realiza eventos con la temática que imaginen sus clientes.

**Eslogan:** ¡Diversión Prehistórica!

🌐 **Sitio web:** https://air4nn.github.io/dinoaventura/

## Sobre el proyecto

Este proyecto reúne en un solo sitio la información de DinoAventura, sus servicios y paquetes de decoración. Los visitantes pueden consultar el catálogo, armar un pedido y solicitar cotizaciones o información por WhatsApp.

También cuenta con un panel privado para administrar los datos de contacto y los paquetes, además de un flujo independiente que genera videos promocionales mediante inteligencia artificial.

## Funcionalidades

### Sitio público

- Secciones de Inicio, Quiénes somos, Servicios, Catálogo, Mi pedido, Galería, Cotizar y Contacto.
- Consulta de paquetes con fotografías, descripciones y precios.
- Filtro de paquetes por categoría.
- Carrito para reunir varios paquetes y enviar el pedido en un solo mensaje de WhatsApp.
- Formulario para solicitar cotizaciones.
- Galería de fotografías y videos.
- Diseño adaptable a celulares y computadores.

### Panel de administración

- Acceso mediante inicio de sesión.
- Edición de datos de contacto, horarios y redes sociales.
- Creación, edición, ocultamiento y eliminación de paquetes.
- Actualización de precios, descripciones y fotografías.

El panel se encuentra en [`/admin.html`](https://air4nn.github.io/dinoaventura/admin.html). El acceso está restringido y las credenciales no se publican en este repositorio.

### Videos promocionales

El proyecto incluye un flujo independiente desarrollado en **n8n**. Utiliza publicaciones de Instagram para generar un guion y crear un video promocional con servicios de inteligencia artificial. El video resultante se incorpora a la galería del sitio.

## Tecnologías utilizadas

| Área | Tecnologías |
|---|---|
| Sitio web | HTML5, CSS3 y JavaScript |
| Interfaz de servicios | React 18 |
| Base de datos y autenticación | Supabase y PostgreSQL |
| Publicación | GitHub Pages |
| Contacto y pedidos | WhatsApp |
| Generación de videos | n8n, Instagram Graph API, Groq y D-ID |

## Estructura del repositorio

```text
dinoaventura/
├── index.html
├── nosotros.html
├── servicios.html
├── catalogo.html
├── pedido.html
├── galeria.html
├── cotizar.html
├── contacto.html
├── admin.html
├── css/
│   ├── estilos.css
│   └── admin-videos.css
├── js/
│   ├── config.js
│   ├── productos.js
│   ├── galeria.js
│   ├── servicios-datos.js
│   ├── videos-datos.js
│   ├── supabase-config.js
│   ├── main.js
│   ├── pedido.js
│   ├── carrusel.js
│   ├── servicios.js
│   ├── videos.js
│   ├── datos-remotos.js
│   └── admin.js
├── img/
│   ├── logo-principal.png
│   ├── logo-palabra.png
│   ├── galeria/
│   └── productos/
├── video/
├── supabase/
│   └── esquema.sql
└── docs/
    └── GUIA-PUBLICACION-BD-VIDEO.md
```

## Ejecutar el proyecto localmente

1. Clona el repositorio:

   ```bash
   git clone https://github.com/Air4nn/dinoaventura.git
   ```

2. Abre la carpeta del proyecto en Visual Studio Code.
3. Abre `index.html` en el navegador. También puedes utilizar la extensión Live Server.

El sitio utiliza Google Fonts y React desde CDN, por lo que algunas funciones requieren conexión a internet.

## Base de datos

La información editable del sitio se almacena en **Supabase**. El archivo `supabase/esquema.sql` contiene la estructura de las tablas y sus políticas de acceso.

Los datos de conexión se configuran en `js/supabase-config.js`. Si Supabase no está configurado o no está disponible, el sitio utiliza los datos locales de `js/config.js` y `js/productos.js`.

El panel de administración requiere una cuenta autorizada. En el repositorio solo debe incluirse la clave pública de Supabase; nunca se deben publicar claves secretas o credenciales de administrador.

## Autoría

**Proyecto:** DinoAventura Decoraciones  
**Desarrollo:** Sitio web y flujo de generación de videos promocionales  
**Asignatura:** Programación Avanzada, 2026  
**Autor:** Airann Estiben Yepes Barrera

La marca, el nombre y la identidad visual pertenecen a DinoAventura Decoraciones.
