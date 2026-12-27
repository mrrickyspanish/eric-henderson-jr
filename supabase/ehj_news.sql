-- Eric's news ticker. One public table plus a private schema for sign-in codes.
-- Visitors can only read approved stories. Every write goes through ehj_news_* and needs a code.
create schema if not exists ehj_private;
revoke all on schema ehj_private from public, anon, authenticated;

create table ehj_private.editors (name text primary key, key_hash text not null unique, can_edit boolean not null default true);

create table public.ehj_news (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'press' check (type in ('press','film','social','award')),
  title text not null check (char_length(title) between 3 and 220),
  source text not null check (char_length(source) between 1 and 80),
  url text not null unique check (url ~ '^https://' and char_length(url) <= 2000),
  published_on date,
  status text not null default 'pending' check (status in ('pending','approved','declined')),
  added_by text not null,
  decided_by text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
alter table public.ehj_news enable row level security;
revoke all on public.ehj_news from public, anon, authenticated;
grant select (id, type, title, source, url, published_on, status) on public.ehj_news to anon, authenticated;
create policy "Anyone can read approved news" on public.ehj_news for select to anon, authenticated using (status = 'approved');

create function ehj_private.who(p_key text) returns ehj_private.editors language plpgsql security definer set search_path = '' as $$
declare e ehj_private.editors;
begin
  select * into e from ehj_private.editors where key_hash = encode(sha256(convert_to(coalesce(p_key,''),'UTF8')),'hex');
  if e.name is null then perform pg_sleep(0.6); raise exception 'not_allowed' using errcode = '42501'; end if;
  return e;
end $$;

create function public.ehj_news_queue(p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare e ehj_private.editors := ehj_private.who(p_key);
begin
  if not e.can_edit then raise exception 'not_allowed' using errcode = '42501'; end if;
  return jsonb_build_object('name', e.name, 'items', coalesce((select jsonb_agg(to_jsonb(n) order by n.published_on desc nulls last, n.created_at desc) from public.ehj_news n where n.status <> 'declined'), '[]'::jsonb));
end $$;

create function public.ehj_news_add(p_key text, p_type text, p_title text, p_source text, p_url text, p_date date) returns void language plpgsql security definer set search_path = '' as $$
declare e ehj_private.editors := ehj_private.who(p_key);
begin
  if not e.can_edit then raise exception 'not_allowed' using errcode = '42501'; end if;
  insert into public.ehj_news (type,title,source,url,published_on,status,added_by,decided_by,decided_at)
  values (p_type, btrim(p_title), btrim(p_source), btrim(p_url), p_date, 'approved', e.name, e.name, now())
  on conflict (url) do update set type=excluded.type, title=excluded.title, source=excluded.source, published_on=excluded.published_on, status='approved', decided_by=e.name, decided_at=now();
end $$;

create function public.ehj_news_decide(p_key text, p_id uuid, p_status text, p_title text default null) returns void language plpgsql security definer set search_path = '' as $$
declare e ehj_private.editors := ehj_private.who(p_key);
begin
  if not e.can_edit then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.ehj_news set status=p_status, title=coalesce(nullif(btrim(p_title),''),title), decided_by=e.name, decided_at=now() where id=p_id;
end $$;

create function public.ehj_news_found(p_key text, p_items jsonb) returns integer language plpgsql security definer set search_path = '' as $$
declare e ehj_private.editors := ehj_private.who(p_key); n integer;
begin
  insert into public.ehj_news (title, source, url, published_on, added_by)
  select left(i->>'title',220), left(coalesce(nullif(i->>'source',''),'Unknown'),80), i->>'url', (i->>'date')::date, 'Finder'
  from jsonb_array_elements(p_items) with ordinality t(i,o)
  where o <= 40 and i->>'url' ~ '^https://' and char_length(i->>'url') <= 2000 and char_length(i->>'title') >= 3
    and not exists (select 1 from public.ehj_news x where lower(x.title) = lower(left(i->>'title',220)))
  on conflict (url) do nothing;
  get diagnostics n = row_count; return n;
end $$;

revoke all on function ehj_private.who(text) from public, anon, authenticated;
revoke all on function public.ehj_news_queue(text), public.ehj_news_add(text,text,text,text,text,date), public.ehj_news_decide(text,uuid,text,text), public.ehj_news_found(text,jsonb) from public, authenticated;
grant execute on function public.ehj_news_queue(text), public.ehj_news_add(text,text,text,text,text,date), public.ehj_news_decide(text,uuid,text,text), public.ehj_news_found(text,jsonb) to anon;

-- Stories found so far. The Tribune and Sun-Times stories start approved.
insert into public.ehj_news (type,title,source,url,published_on,status,added_by,decided_by,decided_at) values
 ('press','As Eric Henderson tries to ‘make a name’ for Bulls Prep, Carnell Tate gives Division I prospect hope for more','Chicago Tribune','https://www.chicagotribune.com/2026/10/08/high-school-football-chicago-bulls-prep-eric-henderson/','2026-10-08','approved','RJ','RJ',now()),
 ('press','Bulls Prep''s young defense grows up in win against Lincoln Park','Chicago Sun-Times','https://chicago.suntimes.com/high-school-football/2026/09/24/bulls-prep-football-chicago-lincoln-park','2026-09-25','approved','RJ','RJ',now()),
 ('press','Eric Henderson leads Bulls College Prep to win','MaxPreps','https://www.maxpreps.com/news/WKTZ-vzCDkKWsWvzcMYR3g/football-recap-eric-henderson-leads-bulls-college-prep-to-win.htm','2026-10-18','pending','Finder',null,null),
 ('press','Eric Henderson game report vs. Taft','MaxPreps','https://www.maxpreps.com/news/IZRc6VXjnkW-hKmEUA_aQQ/eric-henderson-game-report-vs-taft.htm','2026-10-22','pending','Finder',null,null),
 ('press','Eric Henderson game report at Lincoln Park','MaxPreps','https://www.maxpreps.com/news/4DjQuF574kuhJk7SU6xUDA/eric-henderson-game-report-%40-lincoln-park.htm','2026-09-30','pending','Finder',null,null),
 ('award','Player of the Game against Taft','MaxPreps','https://www.maxpreps.com/il/chicago/taft-eagles/athletes/eric-henderson/media/awards/?careerid=60tptpil8soh1&highlightid=8ae91e63-fd8f-4deb-8494-f430e3132196','2026-10-19','pending','Finder',null,null);
