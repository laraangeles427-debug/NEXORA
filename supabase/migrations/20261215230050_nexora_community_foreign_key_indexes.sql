-- Supporting indexes for foreign-key lookups in NEXORA community tables.
-- Additive and non-destructive; existing RLS policies and grants are unchanged.
create index if not exists nexora_global_comments_user_id_idx
  on public.nexora_global_comments (user_id);

create index if not exists nexora_global_posts_user_id_idx
  on public.nexora_global_posts (user_id);

create index if not exists nexora_global_reports_comment_id_idx
  on public.nexora_global_reports (comment_id);

create index if not exists nexora_global_reports_post_id_idx
  on public.nexora_global_reports (post_id);

create index if not exists nexora_global_reports_reporter_id_idx
  on public.nexora_global_reports (reporter_id);
