// videos-datos.js : DATOS de los videos de la galería (sin lógica). videos.js los dibuja en galeria.html.
// Cómo agregar un video:
//   1) Guarda el archivo en la carpeta video/ (formato .mp4, idealmente menos de 25 MB; GitHub no acepta archivos de más de 100 MB).
//   2) Quita las // de las líneas de ejemplo y ajusta las rutas.
//   3) Opcional: "poster" = imagen que se ve antes de darle play; "subtitulos" = archivo .vtt para quienes no pueden oír el video.
// Mientras la lista esté vacía, la sección de videos no se muestra.
const VIDEOS = [
   { archivo: "video/vid-dinoaventura.mp4", titulo: "Dino te presenta nuestras fiestas", poster: "img/logo-principal.png", subtitulos: "", nota: "Video creado con inteligencia artificial" },
];
