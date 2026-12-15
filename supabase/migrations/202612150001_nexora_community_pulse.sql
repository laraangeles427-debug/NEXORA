-- NEXORA Pulso: participación colaborativa mediante respuestas agregadas.
-- No se almacenan publicaciones abiertas, perfiles públicos, correos ni mensajes privados.
create table if not exists public.nexora_community_votes (
  user_id uuid not null references auth.users(id) on delete cascade,
  prompt_id text not null check (prompt_id in ('cashflow-priority', 'finance-habit')),
  choice_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, prompt_id),
  constraint nexora_community_votes_valid_choice check (
    (prompt_id = 'cashflow-priority' and choice_key in ('cash-flow', 'sales', 'inventory', 'profit'))
    or
    (prompt_id = 'finance-habit' and choice_key in ('record-expenses', 'save-leftover', 'plan-purchases', 'ignore-balance'))
  )
);

alter table public.nexora_community_votes enable row level security;
revoke all on table public.nexora_community_votes from public, anon;
grant select, insert, update, delete on table public.nexora_community_votes to authenticated;

create policy nexora_community_votes_select_own on public.nexora_community_votes
for select to authenticated using (auth.uid() = user_id);
create policy nexora_community_votes_insert_own on public.nexora_community_votes
for insert to authenticated with check (auth.uid() = user_id);
create policy nexora_community_votes_update_own on public.nexora_community_votes
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy nexora_community_votes_delete_own on public.nexora_community_votes
for delete to authenticated using (auth.uid() = user_id);

create or replace function public.nexora_community_pulse(p_prompt_ids text[])
returns table(prompt_id text, choice_key text, vote_count bigint, total_votes bigint)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with allowed_prompts as (
    select requested.prompt_id
    from unnest(coalesce(p_prompt_ids, array[]::text[])) as requested(prompt_id)
    where requested.prompt_id in ('cashflow-priority', 'finance-habit')
  ),
  counts as (
    select votes.prompt_id, votes.choice_key, count(*)::bigint as vote_count
    from public.nexora_community_votes as votes
    join allowed_prompts as allowed on allowed.prompt_id = votes.prompt_id
    where auth.uid() is not null
    group by votes.prompt_id, votes.choice_key
  ),
  totals as (
    select votes.prompt_id, count(*)::bigint as total_votes
    from public.nexora_community_votes as votes
    join allowed_prompts as allowed on allowed.prompt_id = votes.prompt_id
    where auth.uid() is not null
    group by votes.prompt_id
  )
  select counts.prompt_id, counts.choice_key, counts.vote_count, totals.total_votes
  from counts
  join totals using (prompt_id)
  where totals.total_votes >= 3
  order by counts.prompt_id, counts.choice_key;
$$;

revoke all on function public.nexora_community_pulse(text[]) from public, anon;
grant execute on function public.nexora_community_pulse(text[]) to authenticated;
