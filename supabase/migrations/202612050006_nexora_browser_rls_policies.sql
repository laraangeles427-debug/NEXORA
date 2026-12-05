-- Minimum-privilege browser policies for user-owned state, consent and opt-in leaderboard.
-- Assessment questions, sessions and attempts remain inaccessible to browser roles;
-- authenticated Edge Functions use the service role for those tables.
create policy nexora_user_state_select_own on public.nexora_user_state
for select to authenticated using (auth.uid() = user_id);
create policy nexora_user_state_insert_own on public.nexora_user_state
for insert to authenticated with check (auth.uid() = user_id);
create policy nexora_user_state_update_own on public.nexora_user_state
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy nexora_user_state_delete_own on public.nexora_user_state
for delete to authenticated using (auth.uid() = user_id);

create policy nexora_privacy_consents_select_own on public.nexora_privacy_consents
for select to authenticated using (auth.uid() = user_id);
create policy nexora_privacy_consents_insert_own on public.nexora_privacy_consents
for insert to authenticated with check (auth.uid() = user_id);
grant update on public.nexora_privacy_consents to authenticated;
create policy nexora_privacy_consents_update_own on public.nexora_privacy_consents
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy nexora_leaderboard_select_opted_in on public.nexora_leaderboard
for select to authenticated using (opted_in = true or auth.uid() = user_id);
create policy nexora_leaderboard_insert_own on public.nexora_leaderboard
for insert to authenticated with check (auth.uid() = user_id);
create policy nexora_leaderboard_update_own on public.nexora_leaderboard
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy nexora_leaderboard_delete_own on public.nexora_leaderboard
for delete to authenticated using (auth.uid() = user_id);
