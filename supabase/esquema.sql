-- esquema.sql : base de datos de DinoAventura en Supabase (PostgreSQL).
-- Se pega COMPLETO en Supabase > SQL Editor > New query > Run. Se puede ejecutar varias veces sin dañar nada.
-- ANTES de ejecutar: cambia TU_CORREO_DE_ADMIN@ejemplo.com (última sección) por el correo con el que vas a entrar al panel.

-- 1) TABLAS ---------------------------------------------------------------------------------------------------
create table if not exists public.ajustes (
  clave       text primary key,                  -- whatsapp, correo, horario, zona, instagram, facebook, tiktok
  valor       text not null default '',
  actualizado timestamptz not null default now()
);

create table if not exists public.productos (
  id          integer primary key,               -- el panel asigna el siguiente número
  nombre      text    not null check (char_length(nombre) between 2 and 60),
  categoria   text    not null check (categoria in ('cumpleaños', 'baby shower', 'temática')),
  descripcion text    not null default '' check (char_length(descripcion) <= 220),
  precio      integer not null check (precio >= 0),
  imagen      text    not null default '',       -- ruta como "img/productos/dino-basico.webp"
  orden       integer not null default 0,
  activo      boolean not null default true,     -- false = oculto en el sitio
  actualizado timestamptz not null default now()
);

create table if not exists public.admins (       -- quién puede editar (por correo)
  email text primary key
);

-- 2) SEGURIDAD (RLS): sin esto, cualquiera con la clave pública podría editar --------------------------------------
alter table public.ajustes   enable row level security;
alter table public.productos enable row level security;
alter table public.admins    enable row level security;   -- sin políticas: nadie la lee desde el navegador

-- Función que dice si quien hace la petición es administrador (corre con permisos propios para poder leer "admins").
create or replace function public.es_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
grant execute on function public.es_admin() to anon, authenticated;

-- Permisos de las tablas (en versiones nuevas de Supabase las tablas creadas con SQL pueden no quedar accesibles por la API
-- hasta que se otorgan). Es seguro repetirlos: lo que protege los datos son las políticas RLS de más abajo.
grant usage on schema public to anon, authenticated;
grant select on public.ajustes, public.productos to anon, authenticated;
grant insert, update, delete on public.ajustes, public.productos to authenticated;

-- Lectura pública: los visitantes ven los ajustes y los paquetes ACTIVOS.
drop policy if exists "ajustes_lectura_publica" on public.ajustes;
create policy "ajustes_lectura_publica" on public.ajustes for select to anon, authenticated using (true);

drop policy if exists "productos_lectura_publica" on public.productos;
create policy "productos_lectura_publica" on public.productos for select to anon, authenticated using (activo = true);

-- Escritura (y lectura completa de productos): solo administradores.
drop policy if exists "ajustes_admin" on public.ajustes;
create policy "ajustes_admin" on public.ajustes for all to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "productos_admin" on public.productos;
create policy "productos_admin" on public.productos for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- 3) ADMINISTRADOR ----------------------------------------------------------------------------------------------
-- Cambia el correo por el tuyo (el mismo con el que crearás el usuario en Authentication > Users).
insert into public.admins (email) values ('TU_CORREO_DE_ADMIN@ejemplo.com') on conflict do nothing;

-- 4) Refrescar la API para que reconozca las tablas y permisos nuevos
notify pgrst, 'reload schema';
