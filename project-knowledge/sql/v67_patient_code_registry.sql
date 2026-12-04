-- v67 (APPLIED 2026-12-04; owner's request): one short code per person + owner registry.
-- 1) Every account gets a short, easy code: IL-10001, IL-10002 ... (family members too). Shown in "My health record" with a QR.
-- 2) registry_search / registry_get: the owner finds any person by code, name, phone, civil ID or email and sees everything.
--    Every search and every opened record is written to security_audit.
-- 3) registry_new: new sign-ups with exact time (the app shows Muscat time).
-- 4) Demo admin: only demo people, simplified and masked (enforced here, not in the browser).
-- 5) owner_backup: the real owner downloads a JSON backup (no passwords, sessions or secrets). Audited.

create sequence if not exists public.pcode_seq start 10001;
alter table public.app_users add column if not exists pcode text;
create unique index if not exists app_users_pcode_uq on public.app_users(pcode) where pcode is not null;

do $b$ declare r record; begin
  for r in select id from public.app_users where pcode is null order by created_at, id loop
    update public.app_users set pcode = 'IL-' || nextval('public.pcode_seq') where id = r.id;
  end loop;
end $b$;

create or replace function public._pcode_set() returns trigger language plpgsql set search_path = public as $$
begin if new.pcode is null then new.pcode := 'IL-' || nextval('public.pcode_seq'); end if; return new; end $$;
drop trigger if exists app_users_pcode on public.app_users;
create trigger app_users_pcode before insert on public.app_users for each row execute function public._pcode_set();

create or replace function public._pub(u app_users, mask boolean default false) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object('id',u.id,'role',u.role,'full_name',u.full_name,'pcode',u.pcode,
    'email', case when mask and u.email is not null then regexp_replace(u.email,'^(.).*(@.*)$','\1•••\2') else u.email end,
    'phone', case when mask and u.phone is not null then left(u.phone,4)||'••••'||right(u.phone,2) else u.phone end,
    'civil_id', case when u.civil_id is null then null when mask then '••••'||right(u.civil_id,4) else u.civil_id end,
    'status',u.status,'governorate',u.governorate,'wilayat',u.wilayat,'address',u.address,'lat',u.lat,'lng',u.lng,
    'meta',u.meta,'is_demo',u.is_demo,'email_verified',u.email_verified_at is not null,'available',u.available,'created_at',u.created_at)
$$;

-- one row of the registry: fl for the owner, simplified + masked for the demo admin
create or replace function public._reg_row(u app_users, fl boolean) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_strip_nulls(jsonb_build_object('id', u.id, 'pcode', u.pcode, 'role', u.role, 'status', u.status,
    'name', case when fl then u.full_name else split_part(u.full_name, ' ', 1) || coalesce(' ' || left(nullif(split_part(u.full_name, ' ', 2), ''), 1) || '.', '') end,
    'wilayat', u.wilayat, 'gender', u.meta->>'gender', 'created_at', u.created_at,
    'relation', u.meta->>'relation', 'guardian', (select g.full_name from public.app_users g where g.id::text = u.meta->>'guardian_id'),
    'phone', case when fl then u.phone when u.phone is not null then left(u.phone,4)||'••••' end,
    'email', case when fl then u.email when u.email is not null then regexp_replace(u.email,'^(.).*(@.*)$','\1•••\2') end,
    'civil_id', case when fl then u.civil_id when u.civil_id is not null then '••••'||right(u.civil_id,3) end,
    'dob', case when fl then u.meta->>'dob' end, 'address', case when fl then u.address end,
    'email_verified', case when fl then u.email_verified_at is not null end,
    'source', case when u.meta ? 'guardian_id' then 'family' when u.meta ? 'google' then 'google' else 'form' end,
    'orders', (select count(*) from public.orders o where o.patient_id = u.id)))
$$;

create or replace function public.registry_search(p_token text, q text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token); fl boolean; s text := btrim(coalesce(q, '')); dg text; res jsonb;
begin
  if v.id is null or v.role is distinct from 'admin' then raise exception 'FORBIDDEN'; end if;
  fl := public._is_owner(v);
  if length(s) < 2 or length(s) > 60 then raise exception 'BAD_INPUT'; end if;
  dg := regexp_replace(s, '\D', '', 'g');
  select coalesce(jsonb_agg(public._reg_row(u, fl) order by u.created_at desc), '[]'::jsonb) into res from (
    select * from public.app_users u
     where u.status <> 'deleted' and (not v.is_demo or u.is_demo) and (v.is_demo or fl)
       and (upper(u.pcode) = upper(s) or upper(u.pcode) = 'IL-' || dg and length(dg) >= 4
            or u.full_name ilike '%' || replace(replace(s, '%', ''), '_', '') || '%'
            or (length(dg) >= 4 and (coalesce(u.phone, '') like '%' || dg || '%' or coalesce(u.civil_id, '') = dg))
            or (fl and position('@' in s) > 0 and u.email ilike s))
     order by u.created_at desc limit 30) u;
  insert into public.security_audit(actor, action, target, detail) values (v.id, 'registry_search', null, jsonb_build_object('q', left(s, 40), 'n', jsonb_array_length(res)));
  return res;
end $$;

create or replace function public.registry_get(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token); fl boolean; u public.app_users; gid uuid;
begin
  if v.id is null or v.role is distinct from 'admin' then raise exception 'FORBIDDEN'; end if;
  fl := public._is_owner(v);
  if not (v.is_demo or fl) then raise exception 'FORBIDDEN'; end if;
  select * into u from public.app_users where id = p_id and status <> 'deleted';
  if not found or (v.is_demo and not u.is_demo) then raise exception 'NOT_FOUND'; end if;
  gid := coalesce((u.meta->>'guardian_id')::uuid, u.id);
  insert into public.security_audit(actor, action, target, detail) values (v.id, 'registry_view', u.id, jsonb_build_object('pcode', u.pcode));
  return public._reg_row(u, fl) || jsonb_build_object(
    'meta', case when fl then u.meta - array['consent_by'] else jsonb_strip_nulls(jsonb_build_object('gender', u.meta->>'gender', 'relation', u.meta->>'relation')) end,
    'family', coalesce((select jsonb_agg(public._reg_row(f, fl) order by f.created_at) from public.app_users f
                        where (f.id = gid or f.meta->>'guardian_id' = gid::text) and f.id <> u.id and f.status <> 'deleted'), '[]'::jsonb),
    'orders', coalesce((select jsonb_agg(jsonb_build_object('code', o.code, 'status', o.status, 'slot_date', o.slot_date, 'slot_time', o.slot_time,
                 'created_at', o.created_at, 'tests', (select jsonb_agg(i->>'name_en') from jsonb_array_elements(o.items) i),
                 'tests_ar', (select jsonb_agg(i->>'name_ar') from jsonb_array_elements(o.items) i),
                 'total', case when fl then o.total end, 'person', case when fl then o.person->>'name' end, 'mode', o.mode) order by o.created_at desc)
               from public.orders o where o.patient_id = u.id), '[]'::jsonb),
    'views', case when fl then coalesce((select jsonb_agg(jsonb_build_object('at', a.at, 'action', a.action, 'by', (select x.full_name from public.app_users x where x.id = a.actor)) order by a.at desc)
               from (select * from public.security_audit a where a.target = u.id order by a.at desc limit 15) a), '[]'::jsonb) end);
end $$;

create or replace function public.registry_new(p_token text, p_days int default 7) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token); fl boolean; d int := least(greatest(coalesce(p_days, 7), 1), 90);
begin
  if v.id is null or v.role is distinct from 'admin' then raise exception 'FORBIDDEN'; end if;
  fl := public._is_owner(v);
  if not (v.is_demo or fl) then raise exception 'FORBIDDEN'; end if;
  return jsonb_build_object('days', d,
    'today', (select count(*) from public.app_users u where (not v.is_demo or u.is_demo) and u.created_at >= date_trunc('day', now() at time zone 'Asia/Muscat') at time zone 'Asia/Muscat'),
    'rows', coalesce((select jsonb_agg(public._reg_row(u, fl) order by u.created_at desc) from (
        select * from public.app_users u where u.status <> 'deleted' and (not v.is_demo or u.is_demo) and u.created_at > now() - make_interval(days => d)
        order by u.created_at desc limit 200) u), '[]'::jsonb));
end $$;

create or replace function public.owner_backup(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token); res jsonb;
begin
  if not public._is_owner(v) then raise exception 'FORBIDDEN'; end if;
  res := jsonb_build_object('made_at', now(), 'by', v.pcode, 'note', 'iLab@home backup. No passwords, sessions or secrets inside. Keep it private.',
    'app_users', (select coalesce(jsonb_agg(to_jsonb(u) - 'pass_hash'), '[]') from public.app_users u),
    'orders', (select coalesce(jsonb_agg(to_jsonb(o)), '[]') from public.orders o),
    'order_events', (select coalesce(jsonb_agg(to_jsonb(e)), '[]') from public.order_events e),
    'consults', (select coalesce(jsonb_agg(to_jsonb(c)), '[]') from public.consults c),
    'consult_messages', (select coalesce(jsonb_agg(to_jsonb(c)), '[]') from public.consult_messages c),
    'tests', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.tests t),
    'packages', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.packages t),
    'programs', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.programs t),
    'coupons', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.coupons t),
    'coupon_uses', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.coupon_uses t),
    'sample_scans', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.sample_scans t),
    'support_tickets', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.support_tickets t),
    'privacy_requests', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.privacy_requests t),
    'kit_requests', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.kit_requests t),
    'security_audit', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.security_audit t));
  insert into public.security_audit(actor, action, target, detail) values (v.id, 'owner_backup', null, '{}'::jsonb);
  return res;
end $$;

revoke all on function public.registry_search(text, text), public.registry_get(text, uuid), public.registry_new(text, int), public.owner_backup(text) from public;
grant execute on function public.registry_search(text, text), public.registry_get(text, uuid), public.registry_new(text, int), public.owner_backup(text) to anon, authenticated;
revoke all on function public._reg_row(app_users, boolean), public._pcode_set() from public, anon, authenticated;
