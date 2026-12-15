-- NEXORA Conecta: global educational feed, comments, reports and ratings.
-- All user-generated content is accessed only through the authenticated Edge Function.
create table if not exists public.nexora_global_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  author_alias text not null default 'Equipo NEXORA',
  category text not null check (category in ('Educación financiera','Contabilidad','Tributación','Emprendimiento','Tecnología educativa','Inclusión digital')),
  title varchar(100) not null check (char_length(btrim(title)) between 5 and 100),
  body varchar(1800) not null check (char_length(btrim(body)) between 20 and 1800),
  status text not null default 'pending' check (status in ('pending','published','rejected','hidden')),
  created_at timestamptz not null default now(),
  moderated_at timestamptz
);
create index if not exists nexora_global_posts_feed_idx on public.nexora_global_posts(status, created_at desc);

create table if not exists public.nexora_global_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.nexora_global_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_alias text not null default '',
  body varchar(900) not null check (char_length(btrim(body)) between 2 and 900),
  status text not null default 'pending' check (status in ('pending','published','rejected','hidden')),
  created_at timestamptz not null default now(),
  moderated_at timestamptz
);
create index if not exists nexora_global_comments_post_idx on public.nexora_global_comments(post_id, status, created_at asc);

create table if not exists public.nexora_global_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid references public.nexora_global_posts(id) on delete cascade,
  comment_id uuid references public.nexora_global_comments(id) on delete cascade,
  reason text not null check (reason in ('spam','personal_data','harassment','inappropriate','misinformation','other')),
  details varchar(500),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  constraint nexora_global_report_one_target check ((post_id is not null)::integer + (comment_id is not null)::integer = 1)
);
create index if not exists nexora_global_reports_open_idx on public.nexora_global_reports(status, created_at desc);

create table if not exists public.nexora_ratings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  feedback varchar(700),
  feedback_status text not null default 'pending' check (feedback_status in ('pending','published','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.nexora_community_assign_alias()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.user_id is not null then
    new.author_alias := 'Nexo-' || upper(substr(md5(new.user_id::text), 1, 6));
  elsif coalesce(new.author_alias, '') = '' then
    new.author_alias := 'Equipo NEXORA';
  end if;
  return new;
end;
$$;
drop trigger if exists nexora_global_posts_assign_alias on public.nexora_global_posts;
create trigger nexora_global_posts_assign_alias before insert on public.nexora_global_posts
for each row execute function public.nexora_community_assign_alias();
drop trigger if exists nexora_global_comments_assign_alias on public.nexora_global_comments;
create trigger nexora_global_comments_assign_alias before insert on public.nexora_global_comments
for each row execute function public.nexora_community_assign_alias();

alter table public.nexora_global_posts enable row level security;
alter table public.nexora_global_comments enable row level security;
alter table public.nexora_global_reports enable row level security;
alter table public.nexora_ratings enable row level security;

revoke all on table public.nexora_global_posts from public, anon, authenticated;
revoke all on table public.nexora_global_comments from public, anon, authenticated;
revoke all on table public.nexora_global_reports from public, anon, authenticated;
revoke all on table public.nexora_ratings from public, anon, authenticated;
grant all on table public.nexora_global_posts to service_role;
grant all on table public.nexora_global_comments to service_role;
grant all on table public.nexora_global_reports to service_role;
grant all on table public.nexora_ratings to service_role;

-- Editorial launch posts are authored by NEXORA, not by fictitious participants.
insert into public.nexora_global_posts (author_alias, category, title, body, status)
values
('Equipo NEXORA','Educación financiera','La utilidad y el efectivo no son lo mismo','Un negocio puede registrar utilidad y aun así tener dificultades para pagar a tiempo. Para entender su situación, revisa cuándo cobra, cuándo paga y qué obligaciones vencen. La liquidez y la rentabilidad responden preguntas distintas.','published'),
('Equipo NEXORA','Contabilidad','Una decisión empieza con información ordenada','Registrar cada operación con documentos de respaldo permite revisar qué ocurrió, cuándo ocurrió y cómo afecta a las cuentas. La calidad de una decisión contable depende también de la calidad de sus registros.','published'),
('Equipo NEXORA','Tributación','Consulta siempre la fuente tributaria vigente','Las obligaciones y tarifas pueden cambiar. Antes de tomar una decisión, contrasta la información con los canales oficiales del Servicio de Rentas Internas y verifica la fecha de actualización del material.','published'),
('Equipo NEXORA','Emprendimiento','Primero calcula, después decide','Antes de fijar el precio de un producto, identifica los costos variables, los gastos fijos y el margen de contribución. El punto de equilibrio es una herramienta de análisis, no una garantía de ventas.','published');
