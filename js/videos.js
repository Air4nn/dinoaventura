// videos.js : dibuja la sección "Dino te presenta" de galeria.html con la lista VIDEOS (videos-datos.js).
// Los videos usan preload="metadata" (no se descargan completos hasta darle play, para no gastar datos en celular)
// y playsinline (se reproducen dentro de la página en iPhone).
(function () {
  const seccion = document.getElementById("seccionVideos"), lista = document.getElementById("listaVideos");
  if (!seccion || !lista || typeof VIDEOS === "undefined" || !VIDEOS.length) return;
  VIDEOS.forEach((v) => {
    const fig = document.createElement("figure"); fig.className = "video-caja";
    const vid = document.createElement("video");
    vid.controls = true; vid.playsInline = true; vid.preload = "metadata";
    if (v.poster) vid.poster = v.poster;
    vid.setAttribute("aria-label", v.titulo || "Video de DinoAventura");
    const fuente = document.createElement("source"); fuente.src = v.archivo; fuente.type = "video/mp4"; vid.append(fuente);
    if (v.subtitulos) { const t = document.createElement("track"); t.kind = "captions"; t.src = v.subtitulos; t.srclang = "es"; t.label = "Español"; t.default = true; vid.append(t); }
    vid.append("Tu navegador no puede reproducir este video.");
    const pie = document.createElement("figcaption");
    const titulo = document.createElement("span"); titulo.className = "video-titulo"; titulo.textContent = v.titulo || "";
    pie.append(titulo);
    if (v.nota) { const n = document.createElement("p"); n.className = "nota"; n.textContent = v.nota; pie.append(n); }
    fig.append(vid, pie); lista.append(fig);
  });
  seccion.hidden = false;
})();
