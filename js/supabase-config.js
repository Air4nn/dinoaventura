// supabase-config.js : conexión con la base de datos (Supabase). Mientras "url" esté vacía, el sitio usa solo
// los datos de config.js y productos.js (modo estático) y todo funciona igual que antes.
// Estos dos datos son PÚBLICOS por diseño (van en el navegador): lo que protege la base de datos son las
// reglas RLS de supabase/esquema.sql. NUNCA pegues aquí la clave "service_role" ni "secret".
// Los encuentras en Supabase > Project Settings > API (Project URL y la clave pública "anon" o "publishable").
const SUPABASE = {
  url: "https://dcsjcxxsgtwfwyemjrsh.supabase.co",     // ejemplo: "https://abcdefgh.supabase.co"
  clave: "sb_publishable_AsCkyfwSS7Kv7SU_X23fnw_-zWPcEDs"    // clave pública (anon / publishable)
};
