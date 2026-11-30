create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 160),
  category text not null default 'Coleção',
  status text not null default 'Briefing'
    check (status in ('Briefing', 'Em andamento', 'Em revisão')),
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.brand_profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  manifesto text not null default '',
  history text not null default '',
  positioning text not null default '',
  personality text not null default '',
  audience text not null default '',
  brand_values text not null default '',
  tone text not null default '',
  signatures text not null default '',
  creative_guidelines text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.brand_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category text not null check (
    category in (
      'Logotipos', 'Fontes', 'Fotografia', 'Referências',
      'Elementos gráficos', 'Moldes de camisetas'
    )
  ),
  name text not null check (char_length(trim(name)) between 1 and 255),
  detail text not null default '',
  file_name text,
  file_path text,
  content_type text,
  file_size bigint check (file_size is null or file_size >= 0),
  official boolean not null default false,
  source text not null default '',
  tags text[] not null default '{}',
  added_at timestamptz not null default now(),
  constraint brand_assets_id_user_id_unique unique (id, user_id),
  constraint brand_assets_file_metadata_check check (
    (file_path is null and file_name is null and content_type is null and file_size is null)
    or (file_path is not null and file_name is not null and content_type is not null and file_size is not null)
  )
);

create table if not exists public.brand_moodboards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 160),
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint brand_moodboards_id_user_id_unique unique (id, user_id)
);

create table if not exists public.brand_moodboard_items (
  moodboard_id uuid not null,
  asset_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (moodboard_id, asset_id),
  foreign key (moodboard_id, user_id)
    references public.brand_moodboards (id, user_id) on delete cascade,
  foreign key (asset_id, user_id)
    references public.brand_assets (id, user_id) on delete cascade
);

create table if not exists public.brand_colors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  hex text not null check (hex ~ '^#[0-9A-Fa-f]{6}$'),
  rgb text not null default '',
  cmyk text not null default '',
  category text not null default '',
  recommended_application text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_created_idx
  on public.projects (user_id, created_at desc);
create index if not exists brand_assets_user_category_added_idx
  on public.brand_assets (user_id, category, added_at desc);
create index if not exists brand_colors_user_created_idx
  on public.brand_colors (user_id, created_at desc);
create index if not exists brand_moodboards_user_created_idx
  on public.brand_moodboards (user_id, created_at desc);
create index if not exists brand_moodboard_items_user_idx
  on public.brand_moodboard_items (user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists brand_profiles_set_updated_at on public.brand_profiles;
create trigger brand_profiles_set_updated_at
before update on public.brand_profiles
for each row execute function public.set_updated_at();

drop trigger if exists brand_colors_set_updated_at on public.brand_colors;
create trigger brand_colors_set_updated_at
before update on public.brand_colors
for each row execute function public.set_updated_at();

drop trigger if exists brand_moodboards_set_updated_at on public.brand_moodboards;
create trigger brand_moodboards_set_updated_at
before update on public.brand_moodboards
for each row execute function public.set_updated_at();

alter table public.projects enable row level security;
alter table public.brand_profiles enable row level security;
alter table public.brand_assets enable row level security;
alter table public.brand_colors enable row level security;
alter table public.brand_moodboards enable row level security;
alter table public.brand_moodboard_items enable row level security;

drop policy if exists "Users manage their own projects" on public.projects;
create policy "Users manage their own projects"
on public.projects for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own brand profile" on public.brand_profiles;
create policy "Users manage their own brand profile"
on public.brand_profiles for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own brand assets" on public.brand_assets;
create policy "Users manage their own brand assets"
on public.brand_assets for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own brand colors" on public.brand_colors;
create policy "Users manage their own brand colors"
on public.brand_colors for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own moodboards" on public.brand_moodboards;
create policy "Users manage their own moodboards"
on public.brand_moodboards for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own moodboard items" on public.brand_moodboard_items;
create policy "Users manage their own moodboard items"
on public.brand_moodboard_items for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update, delete on public.brand_profiles to authenticated;
grant select, insert, update, delete on public.brand_assets to authenticated;
grant select, insert, update, delete on public.brand_colors to authenticated;
grant select, insert, update, delete on public.brand_moodboards to authenticated;
grant select, insert, update, delete on public.brand_moodboard_items to authenticated;

insert into storage.buckets (id, name, public, file_size_limit)
values ('brand-assets', 'brand-assets', false, 52428800)
on conflict (id) do update
set public = false, file_size_limit = excluded.file_size_limit;

drop policy if exists "Users read their own brand files" on storage.objects;
create policy "Users read their own brand files"
on storage.objects for select to authenticated
using (
  bucket_id = 'brand-assets'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Users upload their own brand files" on storage.objects;
create policy "Users upload their own brand files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'brand-assets'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Users update their own brand files" on storage.objects;
create policy "Users update their own brand files"
on storage.objects for update to authenticated
using (
  bucket_id = 'brand-assets'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'brand-assets'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Users delete their own brand files" on storage.objects;
create policy "Users delete their own brand files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'brand-assets'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
