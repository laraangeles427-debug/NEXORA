-- Keep one permissive policy per table/action. Existing own-user policies are retained;
-- the privacy-consent update policy is made initplan-safe.
drop policy if exists nexora_user_state_select_own on public.nexora_user_state;
drop policy if exists nexora_user_state_insert_own on public.nexora_user_state;
drop policy if exists nexora_user_state_update_own on public.nexora_user_state;
drop policy if exists nexora_user_state_delete_own on public.nexora_user_state;
drop policy if exists nexora_privacy_consents_select_own on public.nexora_privacy_consents;
drop policy if exists nexora_privacy_consents_insert_own on public.nexora_privacy_consents;
drop policy if exists nexora_leaderboard_select_opted_in on public.nexora_leaderboard;
drop policy if exists nexora_leaderboard_insert_own on public.nexora_leaderboard;
drop policy if exists nexora_leaderboard_update_own on public.nexora_leaderboard;
drop policy if exists nexora_leaderboard_delete_own on public.nexora_leaderboard;
alter policy nexora_privacy_consents_update_own on public.nexora_privacy_consents
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
