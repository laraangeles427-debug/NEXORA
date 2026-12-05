-- Assessment questions, sessions, attempts and certificate records are server-only.
-- The service-role Edge Functions bypass RLS; browser roles are explicitly denied.
create policy nexora_assessment_questions_client_deny on public.nexora_assessment_questions
for all to anon, authenticated using (false) with check (false);
create policy nexora_assessment_sessions_client_deny on public.nexora_assessment_sessions
for all to anon, authenticated using (false) with check (false);
create policy nexora_assessment_attempts_client_deny on public.nexora_assessment_attempts
for all to anon, authenticated using (false) with check (false);
create policy nexora_certificates_client_deny on public.nexora_certificates
for all to anon, authenticated using (false) with check (false);
-- The UNIQUE constraint on certificate_code already supplies an index.
drop index if exists public.nexora_certificates_code_lookup;
-- Session idempotency is covered by the unique (user_id, request_id) constraint.
drop index if exists public.nexora_assessment_sessions_user_created_idx;
