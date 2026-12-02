// admin.js : panel de administración (admin.html). Habla con Supabase por HTTP (fetch), sin librerías.
//   - Inicio de sesión con correo y contraseña (Supabase Auth). La sesión vive solo en esta pestaña (sessionStorage).
//   - Edita la tabla "ajustes" (WhatsApp, correo, horario, redes) y la tabla "productos" (nombre, precio, foto...).
//   - Quién puede escribir lo decide la base de datos (RLS en supabase/esquema.sql), no este archivo.
// Los textos que vienen de la base se escriben con .value/.textContent (nunca innerHTML) para evitar inyección de código.
(function () {
  const $id = (x) => document.getElementById(x);
  const cargando = $id("cargandoAdmin"); if (cargando) cargando.hidden = true;     // si llegamos aquí, el archivo sí cargó
  if (typeof SUPABASE === "undefined") { const a = $id("avisoSinConfig"); a.hidden = false; a.textContent = "No se encontró js/supabase-config.js: súbelo al sitio junto con los demás archivos y recarga con Ctrl + F5."; return; }
  const CLAVE_SESION = "dinoaventura_admin_sesion";
  const CATEGORIAS = ["cumpleaños", "baby shower", "temática"];
  const CAMPOS_AJUSTES = ["whatsapp", "correo", "horario", "zona", "instagram", "facebook", "tiktok"];
  let sesion = null, productos = [];
  const baseUrl = () => String(SUPABASE.url || "").trim().replace(/\/+$/, "");   // tolera espacios y una "/" final
  const claveApi = () => String(SUPABASE.clave || "").trim();

  // ---------- Mensajes ----------
  function avisar(texto, tipo) {
    const m = $id("mensaje");
    m.textContent = texto; m.className = "aviso " + (tipo || ""); m.hidden = !texto;
    if (texto) m.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  // ---------- Conexión con Supabase ----------
  async function pedir(ruta, { metodo = "GET", cuerpo, prefer, reintento = true, publico = false } = {}) {
    const cab = { apikey: claveApi() };
    if (sesion && !publico) cab.Authorization = "Bearer " + sesion.token;
    if (cuerpo !== undefined) cab["Content-Type"] = "application/json";
    if (prefer) cab.Prefer = prefer;
    let r;
    try { r = await fetch(baseUrl() + ruta, { method: metodo, headers: cab, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) }); }
    catch (e) { throw new Error("No hay conexión con la base de datos. Revisa tu internet o si el proyecto de Supabase está pausado."); }
    if (r.status === 401 && sesion && reintento && !publico && await renovar()) return pedir(ruta, { metodo, cuerpo, prefer, reintento: false });
    if (!r.ok) {
      let msg = "Error " + r.status, codigo = "";
      try { const j = await r.json(); msg = j.msg || j.message || j.error_description || msg; codigo = j.code || j.error_code || ""; } catch (e) { /* sin cuerpo */ }
      const err = new Error(msg); err.estado = r.status; err.codigo = String(codigo); throw err;
    }
    const texto = await r.text();
    return texto ? JSON.parse(texto) : null;
  }

  function guardarSesion(datos, correo) {
    sesion = { token: datos.access_token, refresco: datos.refresh_token, correo: correo || (datos.user && datos.user.email) || "" };
    try { sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion)); } catch (e) { /* sin almacenamiento */ }
  }
  async function renovar() {                                    // la sesión dura 1 hora: se renueva sola con el token de refresco
    if (!sesion || !sesion.refresco) return false;
    try {
      const d = await pedir("/auth/v1/token?grant_type=refresh_token", { metodo: "POST", cuerpo: { refresh_token: sesion.refresco }, reintento: false, publico: true });
      guardarSesion(d, sesion.correo); return true;
    } catch (e) { return false; }
  }
  function cerrarSesion() { sesion = null; try { sessionStorage.removeItem(CLAVE_SESION); } catch (e) { /* nada */ } mostrarVista(); }

  // ---------- Validación (antes de enviar nada a la base) ----------
  const limpio = (t) => String(t || "").replace(/[<>"`]/g, "").trim();
  function validarAjustes(v) {
    if (!/^\d{10,15}$/.test(v.whatsapp)) return "El WhatsApp debe tener solo números, con el 57 al inicio (ejemplo: 573001234567).";
    if (v.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.correo)) return "El correo no parece válido.";
    for (const red of ["instagram", "facebook", "tiktok"]) if (v[red] && v[red] !== "#" && !/^https:\/\//.test(v[red])) return `El enlace de ${red} debe empezar con https://`;
    return "";
  }
  function validarProducto(p) {
    if (p.nombre.length < 2 || p.nombre.length > 60) return "El nombre debe tener entre 2 y 60 caracteres.";
    if (!CATEGORIAS.includes(p.categoria)) return "Elige una categoría válida.";
    if (!Number.isInteger(p.precio) || p.precio < 0 || p.precio > 99999999) return "El precio debe ser un número entero, sin puntos ni comas.";
    if (p.descripcion.length > 220) return "La descripción puede tener máximo 220 caracteres.";
    if (p.imagen && !/^(img\/|https:\/\/)/.test(p.imagen)) return 'La foto debe ser una ruta como "img/productos/foto.webp" o un enlace https://';
    return "";
  }

  // ---------- Datos de la empresa ----------
  async function cargarAjustes() {
    const filas = await pedir("/rest/v1/ajustes?select=clave,valor");
    const mapa = Object.fromEntries((filas || []).map((f) => [f.clave, f.valor]));
    for (const k of CAMPOS_AJUSTES) $id("aj-" + k).value = mapa[k] !== undefined ? mapa[k] : "";
    return filas ? filas.length : 0;
  }
  async function guardarAjustes(e) {
    e.preventDefault();
    const v = {}; for (const k of CAMPOS_AJUSTES) v[k] = limpio($id("aj-" + k).value);
    const error = validarAjustes(v);
    if (error) return avisar(error, "error");
    try {
      await pedir("/rest/v1/ajustes?on_conflict=clave", { metodo: "POST", prefer: "resolution=merge-duplicates,return=minimal", cuerpo: CAMPOS_AJUSTES.map((k) => ({ clave: k, valor: v[k], actualizado: new Date().toISOString() })) });
      avisar("Datos guardados. El sitio los mostrará en la próxima visita (se actualiza solo en segundos).", "ok");
    } catch (err) { avisar("No se pudo guardar: " + err.message, "error"); }
  }

  // ---------- Paquetes ----------
  function campo(etiqueta, el) { const l = document.createElement("label"); l.append(etiqueta + " ", el); return l; }
  function entrada(tipo, valor, extra) { const i = document.createElement("input"); i.type = tipo; i.value = valor; Object.assign(i, extra || {}); return i; }

  function filaProducto(p) {                                    // p = {id|null, nombre, ...}
    const f = document.createElement("form"); f.className = "tarjeta admin-caja admin-fila"; f.noValidate = true;
    const nombre = entrada("text", p.nombre || "", { maxLength: 60 });
    const cat = document.createElement("select"); for (const c of CATEGORIAS) cat.add(new Option(c, c, false, c === p.categoria));
    const desc = document.createElement("textarea"); desc.rows = 2; desc.maxLength = 220; desc.value = p.descripcion || "";
    const precio = entrada("number", p.precio ?? "", { min: 0, step: 1000, inputMode: "numeric" });
    const imagen = entrada("text", p.imagen || "", { placeholder: "img/productos/mi-foto.webp" });
    const orden = entrada("number", p.orden ?? 0, { step: 1 });
    const activo = entrada("checkbox", "", { checked: p.activo !== false });
    const acciones = document.createElement("div"); acciones.className = "admin-acciones";
    const guardar = document.createElement("button"); guardar.type = "submit"; guardar.className = "btn"; guardar.textContent = p.id ? "Guardar cambios" : "Crear paquete";
    acciones.append(guardar);
    if (p.id) { const borrar = document.createElement("button"); borrar.type = "button"; borrar.className = "btn btn-peligro"; borrar.textContent = "Eliminar"; borrar.addEventListener("click", () => eliminar(p)); acciones.append(borrar); }
    const titulo = document.createElement("h3"); titulo.textContent = p.id ? `Paquete ${p.id}` : "Nuevo paquete";
    f.append(titulo, campo("Nombre", nombre), campo("Categoría", cat), campo("Descripción", desc), campo("Precio (COP, solo números)", precio), campo("Foto (ruta o enlace)", imagen), campo("Orden (menor sale primero)", orden), campo("Visible en el sitio", activo), acciones);
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      guardarProducto(p, { nombre: limpio(nombre.value), categoria: cat.value, descripcion: limpio(desc.value), precio: Number(precio.value), imagen: limpio(imagen.value), orden: parseInt(orden.value, 10) || 0, activo: activo.checked });
    });
    return f;
  }

  function dibujarProductos() {
    const caja = $id("listaAdmin"); caja.replaceChildren(...productos.map(filaProducto));
  }
  async function cargarProductos() {
    productos = (await pedir("/rest/v1/productos?select=*&order=orden.asc,id.asc")) || [];
    dibujarProductos();
    return productos.length;
  }
  async function guardarProducto(original, datos) {
    const error = validarProducto(datos);
    if (error) return avisar(error, "error");
    try {
      if (original.id) await pedir(`/rest/v1/productos?id=eq.${original.id}`, { metodo: "PATCH", prefer: "return=minimal", cuerpo: { ...datos, actualizado: new Date().toISOString() } });
      else await pedir("/rest/v1/productos", { metodo: "POST", prefer: "return=minimal", cuerpo: { id: productos.reduce((m, x) => Math.max(m, x.id), 0) + 1, ...datos } });
      await cargarProductos();
      avisar(original.id ? `Paquete "${datos.nombre}" guardado.` : `Paquete "${datos.nombre}" creado.`, "ok");
    } catch (err) { avisar("No se pudo guardar el paquete: " + err.message, "error"); }
  }
  async function eliminar(p) {
    if (!confirm(`¿Eliminar "${p.nombre}" para siempre? Si solo quieres ocultarlo, desmarca "Visible en el sitio".`)) return;
    try { await pedir(`/rest/v1/productos?id=eq.${p.id}`, { metodo: "DELETE", prefer: "return=minimal" }); await cargarProductos(); avisar(`Paquete "${p.nombre}" eliminado.`, "ok"); }
    catch (err) { avisar("No se pudo eliminar: " + err.message, "error"); }
  }

  // ---------- Carga inicial desde config.js y productos.js ----------
  async function importar() {
    if (!confirm("¿Copiar a la base de datos los datos actuales de config.js y productos.js?")) return;
    try {
      const ajustes = { whatsapp: CONFIG.whatsapp, correo: CONFIG.correo, horario: CONFIG.horario, zona: CONFIG.zona, instagram: CONFIG.redes.instagram, facebook: CONFIG.redes.facebook, tiktok: CONFIG.redes.tiktok };
      await pedir("/rest/v1/ajustes?on_conflict=clave", { metodo: "POST", prefer: "resolution=merge-duplicates,return=minimal", cuerpo: CAMPOS_AJUSTES.map((k) => ({ clave: k, valor: String(ajustes[k] || "") })) });
      await pedir("/rest/v1/productos?on_conflict=id", { metodo: "POST", prefer: "resolution=merge-duplicates,return=minimal", cuerpo: PRODUCTOS.map((p, i) => ({ id: p.id, nombre: p.nombre, categoria: p.categoria, descripcion: p.descripcion || "", precio: p.precio, imagen: p.imagen || "", orden: i + 1, activo: true })) });
      await entrarAlPanel(); avisar("Datos iniciales cargados.", "ok");
    } catch (err) { avisar("No se pudieron cargar los datos iniciales: " + err.message, "error"); }
  }

  // ---------- Vistas ----------
  function mostrarVista() {
    $id("formLogin").hidden = !!sesion; $id("panel").hidden = !sesion;
    if (sesion) $id("quienSoy").textContent = sesion.correo;
  }
  async function entrarAlPanel() {
    mostrarVista();
    try {
      const nAj = await cargarAjustes(), nProd = await cargarProductos();
      $id("cajaImportar").hidden = nAj > 0 || nProd > 0;
    } catch (err) {
      const detalle = `${err.message}${err.codigo ? " (código " + err.codigo + ")" : ""} [HTTP ${err.estado || "?"}]`;
      console.error("DinoAventura admin:", err);
      const m = String(err.message).toLowerCase();
      let pista = "";
      if (err.codigo === "42501" || m.includes("permission denied")) pista = " Falta dar permisos a las tablas: ejecuta en Supabase (SQL Editor) el bloque de permisos de supabase/esquema.sql.";
      else if (err.estado === 404 || m.includes("schema cache") || m.includes("could not find the table")) pista = " Las tablas no existen o no están expuestas: ejecuta supabase/esquema.sql completo en el SQL Editor.";
      if (err.estado === 401) { cerrarSesion(); avisar("La base rechazó la sesión: " + detalle + ". Inicia sesión de nuevo.", "error"); }
      else avisar("Entraste, pero no se pudieron cargar los datos: " + detalle + "." + pista, "error");   // la sesión se queda abierta
    }
  }
  async function iniciarSesion(e) {
    e.preventDefault();
    const correo = $id("loginCorreo").value.trim(), clave = $id("loginClave").value;
    if (!correo || !clave) return avisar("Escribe tu correo y tu contraseña.", "error");
    try {
      const d = await pedir("/auth/v1/token?grant_type=password", { metodo: "POST", cuerpo: { email: correo, password: clave }, publico: true });
      guardarSesion(d, correo); $id("loginClave").value = ""; avisar("", ""); await entrarAlPanel();
    } catch (err) {
      const m = String(err.message || "").toLowerCase();
      let texto;
      if (m.includes("not confirmed")) texto = "El usuario existe pero no está confirmado. En Supabase (Authentication > Users) bórralo y créalo de nuevo marcando \"Auto Confirm User\".";
      else if (m.includes("invalid login") || m.includes("invalid_grant")) texto = "Correo o contraseña incorrectos.";
      else if (m.includes("api key") || m.includes("apikey")) texto = "La clave pública de js/supabase-config.js no es válida. Copia de nuevo la clave anon / publishable de Supabase (Project Settings > API).";
      else texto = "No se pudo iniciar sesión: " + err.message;
      avisar(texto, "error");
    }
  }

  // ---------- Arranque ----------
  if (!baseUrl() || !claveApi()) { $id("avisoSinConfig").hidden = false; return; }
  try { sesion = JSON.parse(sessionStorage.getItem(CLAVE_SESION)); } catch (e) { sesion = null; }
  $id("formLogin").addEventListener("submit", iniciarSesion);
  $id("formAjustes").addEventListener("submit", guardarAjustes);
  $id("btnSalir").addEventListener("click", cerrarSesion);
  $id("btnNuevo").addEventListener("click", () => { const f = filaProducto({ id: null, categoria: "cumpleaños", activo: true, orden: productos.length + 1 }); $id("listaAdmin").prepend(f); f.scrollIntoView({ behavior: "smooth", block: "center" }); });
  $id("btnImportar").addEventListener("click", importar);
  if (sesion) entrarAlPanel(); else mostrarVista();
})();
