--Base de datos de DinoAventura en Supabase (PostgreSQL)

--TABLAS
create table if not exists public.ajustes (
  clave       text primary key,                  -- whatsapp, correo, horario, zona, instagram,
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

create table if not exists public.admins (       -- quien puede editar (por correo)
  email text primary key
);

--SEGURIDAD sin esto, cualquiera con la clave publica podria editar
alter table public.ajustes   enable row level security;
alter table public.productos enable row level security;
alter table public.admins    enable row level security;   -- sin politicas: nadie la lee desde el navegador

--Funcion que dice si quien hace la peticion es administrador (corre con permisos propios para poder leer "admins")
create or replace function public.es_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
grant execute on function public.es_admin() to anon, authenticated;

--Lectura publica: los visitantes ven los ajustes y los paquetes ACTIVOS
drop policy if exists "ajustes_lectura_publica" on public.ajustes;
create policy "ajustes_lectura_publica" on public.ajustes for select to anon, authenticated using (true);

drop policy if exists "productos_lectura_publica" on public.productos;
create policy "productos_lectura_publica" on public.productos for select to anon, authenticated using (activo = true);

--Escritura (y lectura completa de productos): solo administradores
drop policy if exists "ajustes_admin" on public.ajustes;
create policy "ajustes_admin" on public.ajustes for all to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "productos_admin" on public.productos;
create policy "productos_admin" on public.productos for all to authenticated using (public.es_admin()) with check (public.es_admin());

--ADMINISTRADOR
insert into public.admins (email) values ('estiben4287@gmail.com') on conflict do nothing;
