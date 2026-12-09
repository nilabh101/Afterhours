-- AFTERHOURS core data. Social access requires a trusted age-assurance callback.
create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[a-zA-Z0-9_]{3,24}$'),
  display_name text not null check (char_length(display_name) between 1 and 40),
  bio text not null default '' check (char_length(bio) <= 160),
  avatar_url text,
  interests text[] not null default '{}',
  visibility text not null default 'private' check (visibility in ('private','public')),
  age_band text not null default 'unverified' check (age_band in ('unverified','16_17','18_25')),
  age_assurance_status text not null default 'pending' check (age_assurance_status in ('pending','verified','denied')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_username_search on public.profiles using btree (lower(username));

create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  followed_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followed_id),
  check (follower_id <> followed_id)
);
create index follows_followed_idx on public.follows(followed_id);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  removed_at timestamptz
);
create index posts_feed_idx on public.posts(created_at desc) where removed_at is null;
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  removed_at timestamptz
);
create index comments_post_idx on public.comments(post_id,created_at);
create table public.likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(post_id,user_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('profile','post','comment','room')),
  target_id uuid not null,
  reason text not null check (reason in ('harassment','sexual_content','violence','spam','underage_safety','other')),
  details text check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now()
);
create index reports_queue_idx on public.reports(status,created_at);

create table public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id text not null check (game_id in ('reaction-rush','daily-word','trivia-blitz','memory-match','emoji-decode')),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  client_score integer check (client_score between 0 and 100000),
  validation_status text not null default 'local_only' check(validation_status in ('local_only','pending','verified','rejected'))
);
create index game_sessions_user_idx on public.game_sessions(user_id,started_at desc);

alter table public.profiles enable row level security;
alter table public.blocks enable row level security;
alter table public.follows enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.reports enable row level security;
alter table public.game_sessions enable row level security;

-- SECURITY DEFINER avoids recursive RLS when a profile policy needs the viewer's age band.
create or replace function public.current_verified_age_band()
returns text language sql stable security definer set search_path=public,pg_temp as $$
  select p.age_band from public.profiles p where p.id=(select auth.uid()) and p.age_assurance_status='verified' limit 1
$$;
revoke all on function public.current_verified_age_band() from public,anon;
grant execute on function public.current_verified_age_band() to authenticated;

-- Default-private: no user can provision or elevate their own age assurance.
create policy profiles_read_self on public.profiles for select to authenticated using(id=auth.uid());
create policy profiles_public_verified on public.profiles for select to authenticated using (
  visibility='public' and age_assurance_status='verified'
  and age_band=public.current_verified_age_band()
  and not exists (
    select 1 from public.blocks b where (b.blocker_id=auth.uid() and b.blocked_id=id) or (b.blocker_id=id and b.blocked_id=auth.uid())
  )
);
create policy profiles_insert_self_pending on public.profiles for insert to authenticated with check(id=auth.uid() and age_assurance_status='pending' and age_band='unverified');
create policy profiles_update_self on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());

create policy blocks_read_own on public.blocks for select to authenticated using(blocker_id=auth.uid());
create policy blocks_add_own on public.blocks for insert to authenticated with check(blocker_id=auth.uid());
create policy blocks_remove_own on public.blocks for delete to authenticated using(blocker_id=auth.uid());
create policy follows_read_verified on public.follows for select to authenticated using(
  (follower_id=auth.uid() or followed_id=auth.uid())
  and not exists(select 1 from public.blocks b where (b.blocker_id=auth.uid() and b.blocked_id=follower_id) or (b.blocker_id=follower_id and b.blocked_id=auth.uid()))
  and not exists(select 1 from public.blocks b where (b.blocker_id=auth.uid() and b.blocked_id=followed_id) or (b.blocker_id=followed_id and b.blocked_id=auth.uid()))
  and exists(select 1 from public.profiles p where p.id=auth.uid() and p.age_assurance_status='verified')
);
create policy follows_add_verified on public.follows for insert to authenticated with check(
  follower_id=auth.uid()
  and exists(select 1 from public.profiles a join public.profiles b on b.id=followed_id where a.id=auth.uid() and a.age_assurance_status='verified' and b.age_assurance_status='verified' and a.age_band=b.age_band)
  and not exists(select 1 from public.blocks b where (b.blocker_id=auth.uid() and b.blocked_id=followed_id) or (b.blocker_id=followed_id and b.blocked_id=auth.uid()))
);
create policy follows_remove_own on public.follows for delete to authenticated using(follower_id=auth.uid());
create policy posts_read_verified on public.posts for select to authenticated using(removed_at is null and (author_id=auth.uid() or (exists(select 1 from public.profiles p join public.profiles viewer on viewer.id=auth.uid() where p.id=author_id and p.age_assurance_status='verified' and p.visibility='public' and viewer.age_assurance_status='verified' and p.age_band=viewer.age_band) and not exists(select 1 from public.blocks b where (b.blocker_id=auth.uid() and b.blocked_id=author_id) or (b.blocker_id=author_id and b.blocked_id=auth.uid())))));
create policy posts_add_own_verified on public.posts for insert to authenticated with check(author_id=auth.uid() and exists(select 1 from public.profiles p where p.id=auth.uid() and p.age_assurance_status='verified'));
create policy posts_edit_own on public.posts for update to authenticated using(author_id=auth.uid()) with check(author_id=auth.uid());
create policy posts_remove_own on public.posts for delete to authenticated using(author_id=auth.uid());
create policy comments_read_verified on public.comments for select to authenticated using(removed_at is null and exists(select 1 from public.posts post join public.profiles author on author.id=post.author_id join public.profiles viewer on viewer.id=auth.uid() where post.id=comments.post_id and post.removed_at is null and post.author_id=comments.author_id and author.visibility='public' and author.age_assurance_status='verified' and viewer.age_assurance_status='verified' and author.age_band=viewer.age_band and not exists(select 1 from public.blocks b where (b.blocker_id=auth.uid() and b.blocked_id=comments.author_id) or (b.blocker_id=comments.author_id and b.blocked_id=auth.uid()) or (b.blocker_id=auth.uid() and b.blocked_id=author.id) or (b.blocker_id=author.id and b.blocked_id=auth.uid()))));
create policy comments_add_own_verified on public.comments for insert to authenticated with check(author_id=auth.uid() and exists(select 1 from public.posts post join public.profiles author on author.id=post.author_id join public.profiles viewer on viewer.id=auth.uid() where post.id=post_id and post.removed_at is null and author.visibility='public' and author.age_assurance_status='verified' and viewer.age_assurance_status='verified' and author.age_band=viewer.age_band and not exists(select 1 from public.blocks b where (b.blocker_id=auth.uid() and b.blocked_id=author.id) or (b.blocker_id=author.id and b.blocked_id=auth.uid()))));
create policy comments_remove_own on public.comments for delete to authenticated using(author_id=auth.uid());
create policy likes_read_verified on public.likes for select to authenticated using(exists(select 1 from public.posts post join public.profiles author on author.id=post.author_id join public.profiles viewer on viewer.id=auth.uid() where post.id=likes.post_id and post.removed_at is null and author.visibility='public' and author.age_assurance_status='verified' and viewer.age_assurance_status='verified' and author.age_band=viewer.age_band and not exists(select 1 from public.blocks b where (b.blocker_id=auth.uid() and b.blocked_id=author.id) or (b.blocker_id=author.id and b.blocked_id=auth.uid()) or (b.blocker_id=auth.uid() and b.blocked_id=likes.user_id) or (b.blocker_id=likes.user_id and b.blocked_id=auth.uid()))));
create policy likes_add_own_verified on public.likes for insert to authenticated with check(user_id=auth.uid() and exists(select 1 from public.posts post join public.profiles author on author.id=post.author_id join public.profiles viewer on viewer.id=auth.uid() where post.id=post_id and post.removed_at is null and author.visibility='public' and author.age_assurance_status='verified' and viewer.age_assurance_status='verified' and author.age_band=viewer.age_band and not exists(select 1 from public.blocks b where (b.blocker_id=auth.uid() and b.blocked_id=author.id) or (b.blocker_id=author.id and b.blocked_id=auth.uid()))));
create policy likes_remove_own on public.likes for delete to authenticated using(user_id=auth.uid());
create policy reports_add_self on public.reports for insert to authenticated with check(reporter_id=auth.uid());
create policy reports_read_reporter on public.reports for select to authenticated using(reporter_id=auth.uid());
create policy game_sessions_read_self on public.game_sessions for select to authenticated using(user_id=auth.uid());
create policy game_sessions_add_local on public.game_sessions for insert to authenticated with check(user_id=auth.uid() and validation_status='local_only' and client_score is null);

-- Never expose trust fields to clients for writes; tables are only granted through RLS.
revoke all on public.profiles,public.blocks,public.follows,public.posts,public.comments,public.likes,public.reports,public.game_sessions from anon;
grant select(id,username,display_name,bio,avatar_url,interests,visibility,created_at,updated_at) on public.profiles to authenticated;
grant insert(id,username,display_name,bio,avatar_url,interests,visibility) on public.profiles to authenticated;
grant update(username,display_name,bio,avatar_url,interests,visibility) on public.profiles to authenticated;
grant select,insert,delete on public.blocks,public.follows,public.likes to authenticated;
grant select on public.posts to authenticated;
grant insert(author_id,body),update(body),delete on public.posts to authenticated;
grant select on public.comments to authenticated;
grant insert(post_id,author_id,body),delete on public.comments to authenticated;
grant select,insert(reporter_id,target_type,target_id,reason,details) on public.reports to authenticated;
grant select,insert(user_id,game_id) on public.game_sessions to authenticated;
