-- Contact form enquiries from the keyword landing pages (and anywhere else the form is used).
-- Visitors can only add an enquiry through submit_enquiry(); admins read and manage them.

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 80),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  email text check (email is null or email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  interest text not null default '' check (length(interest) <= 120),
  message text not null default '' check (length(message) <= 1500),
  page text not null default '' check (length(page) <= 200),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);
create index on public.enquiries (created_at desc);
alter table public.enquiries enable row level security;
create policy "admins read enquiries" on public.enquiries for select to authenticated using ((select public.is_admin()));
create policy "admins update enquiries" on public.enquiries for update to authenticated using ((select public.is_admin()));
create policy "admins delete enquiries" on public.enquiries for delete to authenticated using ((select public.is_admin()));

create or replace function public.submit_enquiry(p jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_phone text := right(regexp_replace(coalesce(p->>'phone', ''), '\D', '', 'g'), 10);
  v_name text := trim(coalesce(p->>'name', ''));
  v_email text := nullif(lower(trim(coalesce(p->>'email', ''))), '');
begin
  if length(v_name) < 2 then raise exception 'Please enter your name'; end if;
  if v_phone !~ '^[6-9][0-9]{9}$' then raise exception 'Enter a valid 10-digit mobile number'; end if;
  if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Enter a valid email, or leave it empty'; end if;
  -- simple flood guard: at most 5 enquiries per number per day
  if (select count(*) from public.enquiries where phone = v_phone and created_at > now() - interval '1 day') >= 5 then
    raise exception 'We already have your enquiry. We''ll call you soon.';
  end if;
  insert into public.enquiries (name, phone, email, interest, message, page)
  values (left(v_name, 80), v_phone, v_email, left(trim(coalesce(p->>'interest', '')), 120),
          left(trim(coalesce(p->>'message', '')), 1500), left(coalesce(p->>'page', ''), 200));
end;
$$;
revoke all on function public.submit_enquiry(jsonb) from public;
grant execute on function public.submit_enquiry(jsonb) to anon, authenticated;
