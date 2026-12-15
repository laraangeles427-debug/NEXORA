-- Remove authored feed posts when an account is deleted, matching comment and rating retention.
alter table public.nexora_global_posts
  drop constraint if exists nexora_global_posts_user_id_fkey;
alter table public.nexora_global_posts
  add constraint nexora_global_posts_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete cascade;
