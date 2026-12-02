//Trae de la base de datos (Supabase) el whatsApp, correo, horario, redes y los paquetes con sus precios,
//los pone en CONFIG y PRODUCTOS ANTES de que main.js dibuje la pagina, se carga despues de productos.js
//Como funciona:
//-Aplica al instante la copia guardada en el navegador (localStorage) de la ultima visita
//-Pide los datos frescos a la base de datos (maximo 6 segundos de espera)
//-Si cambiaron respecto a lo que se está mostrando, guarda la copia y recarga la página una vez
//-Si algo falla (sin internet, proyecto pausado, error), se ignora en silencio y el sitio sigue con los datos estaticos.
(function () {
  if (typeof SUPABASE === "undefined" || !SUPABASE.url || !SUPABASE.clave) return;   //modo estatico

  const CLAVE_CACHE = "dinoaventura_datos_v1";
  const CLAVE_RECARGA = "dinoaventura_recarga";
  const CATEGORIAS = ["cumpleaños", "baby shower", "temática"];

  //Limpieza y validacion (no se confia ciegamente en lo que llega de la red)
  const seguro = (t, max) => String(t ?? "").replace(/[<>"`]/g, "").trim().slice(0, max);   //main.js usa innerHTML: se quitan < > " `
  const esEnlace = (u) => u === "#" || /^https:\/\//.test(u);
  const esRuta = (r) => r === "" || /^img\//.test(r) || /^https:\/\//.test(r);

  function normalizar(filasAjustes, filasProductos) {
    const a = {};
    for (const f of filasAjustes || []) {
      const k = f.clave, v = String(f.valor ?? "").trim();
      if (k === "whatsapp" && /^\d{10,15}$/.test(v)) a.whatsapp = v;
      else if ((k === "correo" || k === "horario" || k === "zona") && v) a[k] = seguro(v, 120);
      else if (["instagram", "facebook", "tiktok"].includes(k) && esEnlace(v)) a[k] = v;
    }
    const p = [];
    for (const f of filasProductos || []) {
      const precio = Number(f.precio), id = Number(f.id);
      if (!Number.isInteger(id) || !Number.isInteger(precio) || precio < 0 || !CATEGORIAS.includes(f.categoria) || !seguro(f.nombre, 60)) continue;
      p.push({ id, nombre: seguro(f.nombre, 60), categoria: f.categoria, descripcion: seguro(f.descripcion, 220), precio, imagen: esRuta(String(f.imagen || "")) ? String(f.imagen || "") : "" });
    }
    return { ajustes: a, productos: p };
  }

  //Foto de lo que se muestra ahora (sirve para saber si hay algo nuevo)
  const instantanea = () => JSON.stringify({ c: [CONFIG.whatsapp, CONFIG.correo, CONFIG.horario, CONFIG.zona, CONFIG.redes], p: PRODUCTOS });

  function aplicar(datos) {
    const a = datos.ajustes;
    for (const k of ["whatsapp", "correo", "horario", "zona"]) if (a[k]) CONFIG[k] = a[k];
    for (const k of ["instagram", "facebook", "tiktok"]) if (a[k]) CONFIG.redes[k] = a[k];
    if (datos.productos.length) PRODUCTOS.splice(0, PRODUCTOS.length, ...datos.productos);   //si la base esta vacia, quedan los estaticos
  }

  const huella = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); };

  //Copia de la ultima visita
  let cache = null;
  try { cache = JSON.parse(localStorage.getItem(CLAVE_CACHE)); } catch (e) { cache = null; }
  if (cache && cache.ajustes && Array.isArray(cache.productos)) aplicar(cache);
  const mostrado = instantanea();

  //Datos frescos
  const control = new AbortController();
  const plazo = setTimeout(() => control.abort(), 6000);
  const pedir = (ruta) => fetch(`${SUPABASE.url}/rest/v1/${ruta}`, { headers: { apikey: SUPABASE.clave }, signal: control.signal })
    .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });

  Promise.all([
    pedir("ajustes?select=clave,valor"),
    pedir("productos?select=id,nombre,categoria,descripcion,precio,imagen&order=orden.asc,id.asc")
  ]).then(([filasAjustes, filasProductos]) => {
    clearTimeout(plazo);
    const frescos = normalizar(filasAjustes, filasProductos);
    try { localStorage.setItem(CLAVE_CACHE, JSON.stringify(frescos)); } catch (e) { /*sin almacenamiento*/ }

    //Si hay algo nuevo recargar una vez
    aplicar(frescos);
    const nuevo = instantanea();
    if (nuevo === mostrado) return;
    const h = huella(nuevo);
    try {
      if (sessionStorage.getItem(CLAVE_RECARGA) === h) return;
      sessionStorage.setItem(CLAVE_RECARGA, h);
    } catch (e) { return; }
    location.reload();
  }).catch((e) => { clearTimeout(plazo); console.warn("DinoAventura: se usan los datos estáticos (", e.message, ")"); });
})();
