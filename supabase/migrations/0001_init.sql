create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.contents (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('ARTICLE', 'MEDIA_EMBED')),
  slug text not null unique,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  summary text check (summary is null or char_length(summary) <= 500),
  body text,
  media_provider text check (
    media_provider is null
    or media_provider in ('xiaoyuzhou', 'youtube', 'bilibili', 'apple_podcast')
  ),
  media_external_url text,
  media_cover_url text,
  media_duration_sec integer check (media_duration_sec is null or media_duration_sec >= 0),
  media_show_name text,
  media_episode_title text,
  status text not null default 'DRAFT' check (status in ('DRAFT', 'PUBLIC', 'LINK_ONLY')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint contents_article_shape check (
    (
      type = 'ARTICLE'
      and body is not null
      and char_length(btrim(body)) > 0
      and media_provider is null
      and media_external_url is null
      and media_cover_url is null
      and media_duration_sec is null
      and media_show_name is null
      and media_episode_title is null
    )
    or (
      type = 'MEDIA_EMBED'
      and media_provider is not null
      and media_external_url is not null
      and body is null
    )
  ),
  constraint contents_published_shape check (
    status = 'DRAFT'
    or published_at is not null
  )
);

create index contents_status_published_at_idx
  on public.contents (status, published_at desc, id);

create index contents_type_status_published_at_idx
  on public.contents (type, status, published_at desc, id);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(btrim(name)) between 1 and 30),
  slug text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(btrim(name)) between 1 and 30),
  slug text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.content_tags (
  content_id uuid not null references public.contents (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (content_id, tag_id)
);

create index content_tags_tag_id_idx on public.content_tags (tag_id);

create table public.podcast_shows (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('xiaoyuzhou', 'youtube', 'bilibili', 'apple_podcast')),
  external_url text not null unique,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  author text,
  cover_url text,
  subscribed boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index podcast_shows_subscribed_idx on public.podcast_shows (subscribed, title);

create table public.profiles (
  id smallint primary key default 1 check (id = 1),
  title text not null default 'About',
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger contents_set_updated_at
  before update on public.contents
  for each row execute function public.set_updated_at();

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create trigger tags_set_updated_at
  before update on public.tags
  for each row execute function public.set_updated_at();

create trigger podcast_shows_set_updated_at
  before update on public.podcast_shows
  for each row execute function public.set_updated_at();

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.contents enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.content_tags enable row level security;
alter table public.podcast_shows enable row level security;
alter table public.profiles enable row level security;

create policy contents_public_read on public.contents
  for select using (status = 'PUBLIC');

create policy categories_public_read on public.categories
  for select using (true);

create policy tags_public_read on public.tags
  for select using (true);

create policy content_tags_public_read on public.content_tags
  for select using (
    exists (
      select 1
      from public.contents
      where contents.id = content_tags.content_id
        and contents.status = 'PUBLIC'
    )
  );

create policy podcast_shows_public_read on public.podcast_shows
  for select using (subscribed);

create policy profiles_public_read on public.profiles
  for select using (true);
