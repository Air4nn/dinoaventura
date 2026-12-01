// supabase-config.js : conexión con la base de datos (Supabase). Mientras "url" esté vacía, el sitio usa solo
// los datos de config.js y productos.js (modo estático) y todo funciona igual que antes.
// Estos dos datos son PÚBLICOS por diseño (van en el navegador): lo que protege la base de datos son las
// reglas RLS de supabase/esquema.sql. NUNCA pegues aquí la clave "service_role" ni "secret".
// Los encuentras en Supabase > Project Settings > API (Project URL y la clave pública "anon" o "publishable").
const SUPABASE = {
  url: "",     // ejemplo: "https://abcdefgh.supabase.co"
  clave: ""    // clave pública (anon / publishable)
};
