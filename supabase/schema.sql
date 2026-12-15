create extension if not exists pgcrypto;

create table public.works (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (length(trim(title)) > 0),
 category text not null check (category in ('videojuego','anime','pelicula','serie','manga','libro')),
 cover_url text, description text, anilist_id integer, recommended_by text, recommendation_note text,
 tags text[] not null default '{}', genre text, platform text,
 favorite boolean not null default false,
 created_at timestamptz not null default now()
);

create table public.experiences (
 id uuid primary key default gen_random_uuid(),
 work_id uuid not null references public.works(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 year integer check (year between 1800 and 2100),
 season text check (season in ('invierno','primavera','verano','otoño')),
 status text not null default 'Completado',
 rating integer check (rating between 1 and 10), notes text,
 progress numeric check (progress >= 0),
 progress_total numeric check (progress_total > 0),
 start_date date, end_date date, companions text,
 created_at timestamptz not null default now()
);

create table public.collections (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 name text not null check (length(trim(name)) > 0),
 work_ids uuid[] not null default '{}',
 created_at timestamptz not null default now()
);

create table public.notes (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (length(trim(title)) > 0), body text not null default '',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.notes enable row level security;
create policy "own notes" on public.notes for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.notes to authenticated;

alter table public.works enable row level security;
alter table public.experiences enable row level security;
alter table public.collections enable row level security;

create policy "own works" on public.works for all to authenticated
 using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own experiences" on public.experiences for all to authenticated
 using (auth.uid() = user_id)
 with check (auth.uid() = user_id and exists (select 1 from public.works where works.id = work_id and works.user_id = auth.uid()));
create policy "own collections" on public.collections for all to authenticated
 using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update, delete on public.works, public.experiences, public.collections to authenticated;
create table public.push_subscriptions (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 endpoint text not null unique, subscription jsonb not null, created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
create policy "own push subscriptions" on public.push_subscriptions for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.push_subscriptions to authenticated;
create table public.push_deliveries (
 subscription_id uuid not null references public.push_subscriptions(id) on delete cascade,
 work_id uuid not null references public.works(id) on delete cascade,
 episode integer not null, created_at timestamptz not null default now(),
 primary key (subscription_id, work_id, episode)
);
alter table public.push_deliveries enable row level security;

grant all on public.works, public.experiences, public.collections, public.notes, public.push_subscriptions, public.push_deliveries to service_role;

-- Inserta la ficha y su primer recuerdo en una única transacción.
create function public.import_anime(p_title text, p_status text, p_anilist_id integer, p_cover_url text, p_description text)
returns uuid language plpgsql security invoker set search_path = public as $$
declare new_id uuid;
begin
 if auth.uid() is null then raise exception 'Se requiere una sesión'; end if;
 if p_status not in ('Completado','En progreso','Pendiente','Dropeado','Revisitando') then raise exception 'Estado inválido'; end if;
 insert into public.works(user_id,title,category,anilist_id,cover_url,description)
 values(auth.uid(),p_title,'anime',p_anilist_id,p_cover_url,p_description) returning id into new_id;
 insert into public.experiences(user_id,work_id,status) values(auth.uid(),new_id,p_status);
 return new_id;
end $$;
revoke all on function public.import_anime(text,text,integer,text,text) from public;
grant execute on function public.import_anime(text,text,integer,text,text) to authenticated;

-- Cuadernos privados vinculados a la ficha de un videojuego.
create table public.game_notebooks (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 work_id uuid not null references public.works(id) on delete cascade,
 title text not null check (length(trim(title)) > 0), body text not null default '',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.game_tasks (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 notebook_id uuid not null references public.game_notebooks(id) on delete cascade,
 title text not null check (length(trim(title)) > 0), done boolean not null default false,
 amount numeric check (amount >= 0), target numeric check (target > 0), created_at timestamptz not null default now()
);
alter table public.game_notebooks enable row level security;
alter table public.game_tasks enable row level security;
create policy "own game notebooks" on public.game_notebooks for all to authenticated
 using (auth.uid() = user_id)
 with check (auth.uid() = user_id and exists (select 1 from public.works where id = work_id and user_id = auth.uid() and category = 'videojuego'));
create policy "own game tasks" on public.game_tasks for all to authenticated
 using (auth.uid() = user_id)
 with check (auth.uid() = user_id and exists (select 1 from public.game_notebooks where id = notebook_id and user_id = auth.uid()));
grant select, insert, update, delete on public.game_notebooks, public.game_tasks to authenticated;
grant all on public.game_notebooks, public.game_tasks to service_role;
