-- Harden NEXORA Pulso: aggregate through an authenticated Edge Function, not a public SECURITY DEFINER RPC.
drop function if exists public.nexora_community_pulse(text[]);

drop policy if exists nexora_community_votes_select_own on public.nexora_community_votes;
drop policy if exists nexora_community_votes_insert_own on public.nexora_community_votes;
drop policy if exists nexora_community_votes_update_own on public.nexora_community_votes;
drop policy if exists nexora_community_votes_delete_own on public.nexora_community_votes;

create policy nexora_community_votes_select_own on public.nexora_community_votes
for select to authenticated using ((select auth.uid()) = user_id);
create policy nexora_community_votes_insert_own on public.nexora_community_votes
for insert to authenticated with check (
  (select auth.uid()) = user_id
  and exists (select 1 from public.nexora_privacy_consents c where c.user_id = (select auth.uid()) and c.policy_version = '2026-12-05-v3')
);
create policy nexora_community_votes_update_own on public.nexora_community_votes
for update to authenticated using ((select auth.uid()) = user_id) with check (
  (select auth.uid()) = user_id
  and exists (select 1 from public.nexora_privacy_consents c where c.user_id = (select auth.uid()) and c.policy_version = '2026-12-05-v3')
);
create policy nexora_community_votes_delete_own on public.nexora_community_votes
for delete to authenticated using ((select auth.uid()) = user_id);
