-- Verifiable educational certificates. Access is service-role only;
-- the public verification endpoint exposes a masked holder name and non-sensitive metadata.
create table if not exists public.nexora_certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_code text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  certificate_type text not null check (certificate_type in ('level','area','integral')),
  area text null check (area is null or area in ('finanzas','contabilidad','tributacion','tecnologia','inclusion')),
  level text null check (level is null or level in ('basico','intermedio','avanzado','integrador','nivel_04','nivel_05','nivel_06','nivel_07','nivel_08','nivel_09','nivel_10','nivel_11','nivel_12','nivel_13','nivel_14','nivel_15','nivel_16','nivel_17','nivel_18','nivel_19','nivel_20')),
  score smallint not null check (score between 70 and 100),
  holder_name text not null check (char_length(holder_name) between 1 and 80),
  issued_at timestamptz not null default now(),
  revoked_at timestamptz null,
  created_at timestamptz not null default now(),
  constraint nexora_certificates_scope_check check (
    (certificate_type = 'level' and area is not null and level is not null)
    or (certificate_type = 'area' and area is not null and level is null)
    or (certificate_type = 'integral' and area is null and level is null)
  )
);
create unique index if not exists nexora_certificates_unique_level on public.nexora_certificates(user_id, area, level) where certificate_type = 'level';
create unique index if not exists nexora_certificates_unique_area on public.nexora_certificates(user_id, area) where certificate_type = 'area';
create unique index if not exists nexora_certificates_unique_integral on public.nexora_certificates(user_id) where certificate_type = 'integral';
create index if not exists nexora_certificates_code_lookup on public.nexora_certificates(certificate_code);
alter table public.nexora_certificates enable row level security;
revoke all on public.nexora_certificates from anon, authenticated;
grant all on public.nexora_certificates to service_role;
