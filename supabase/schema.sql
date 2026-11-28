create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  grade text not null default 'Class 10',
  board text not null default 'CBSE',
  exam_target text not null default 'School',
  subjects text[] not null default '{}',
  theme text not null default 'system',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_papers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  config jsonb not null default '{}'::jsonb,
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.saved_papers enable row level security;

create policy "Students can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Students can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Students can update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "Students can view own papers" on public.saved_papers for select using (auth.uid() = user_id);
create policy "Students can save own papers" on public.saved_papers for insert with check (auth.uid() = user_id);
create policy "Students can delete own papers" on public.saved_papers for delete using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', 'Student'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
