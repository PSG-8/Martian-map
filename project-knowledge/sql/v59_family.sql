-- v59 (owner's request 2026-12-03): family accounts. A parent (patient account) adds children (under 18) as their own
-- accounts and opens them with one tap, no password. Each child has its own profile, bookings, results and consultations.
-- Children cannot sign in by themselves (no email/phone, random password). Every switch is in the audit log.
-- Notifications for a child are also sent to the parent (without the order link, which belongs to the child's account).

create or replace function public.family_add(p_token text, p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v public.app_users := public._uid(p_token); c public.app_users; n int; g text := p->>'gender'; d date; nm text := btrim(coalesce(p->>'full_name', ''));
begin
  if v.role <> 'patient' then raise exception 'ONLY_PATIENTS'; end if;
  if v.meta ? 'guardian_id' then raise exception 'FAMILY_NESTED'; end if;
  if nm = '' or length(nm) > 80 then raise exception 'NEED_NAME'; end if;
  if g is null or g not in ('male', 'female') then raise exception 'NEED_GENDER'; end if;
  begin d := (p->>'dob')::date; exception when others then raise exception 'BAD_DOB'; end;
  if d is null or d > public._today() then raise exception 'BAD_DOB'; end if;
  if d <= (public._today() - interval '18 years')::date then raise exception 'DEP_ADULT'; end if;
  select count(*) into n from public.app_users where meta->>'guardian_id' = v.id::text and status = 'active';
  if n >= 10 then raise exception 'FAMILY_FULL'; end if;
  insert into public.app_users(role, full_name, pass_hash, status, governorate, wilayat, address, lat, lng, meta, is_demo)
  values ('patient', nm, extensions.crypt(encode(extensions.gen_random_bytes(24), 'hex'), extensions.gen_salt('bf')), 'active',
          v.governorate, v.wilayat, v.address, v.lat, v.lng,
          jsonb_build_object('guardian_id', v.id, 'gender', g, 'dob', d::text, 'dependent', true, 'consent_at', now(), 'consent_by', v.id),
          v.is_demo)
  returning * into c;
  return public._pub(c);
end $$;

create or replace function public.family_list(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token); gid uuid; g public.app_users;
begin
  gid := coalesce((v.meta->>'guardian_id')::uuid, v.id);
  select * into g from public.app_users where id = gid;
  return jsonb_build_object(
    'guardian', jsonb_build_object('id', g.id, 'name', g.full_name),
    'me', v.id, 'dependent', v.meta ? 'guardian_id',
    'children', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.full_name, 'gender', c.meta->>'gender', 'dob', c.meta->>'dob',
         'active', (select count(*) from public.orders o where o.patient_id = c.id and o.status not in ('completed', 'cancelled')),
         'results', (select count(*) from public.orders o where o.patient_id = c.id and o.status = 'completed')) order by c.created_at)
       from public.app_users c where c.meta->>'guardian_id' = gid::text and c.status = 'active'), '[]'::jsonb));
end $$;

-- v59b: the first version let any account through (NULL in an OR made "not (...)" NULL, so the check never raised).
-- Found by the rolled-back test before any child account existed; fixed with coalesce + "is not true".
create or replace function public.family_switch(p_token text, p_to uuid) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v public.app_users := public._uid(p_token); t public.app_users; ok boolean;
begin
  select * into t from public.app_users where id = p_to and status = 'active';
  if not found then raise exception 'NOT_FOUND'; end if;
  ok := coalesce(t.meta->>'guardian_id' = v.id::text, false)
     or coalesce(v.meta->>'guardian_id' = t.id::text, false)
     or (coalesce(v.meta->>'guardian_id', '') <> '' and coalesce(t.meta->>'guardian_id' = v.meta->>'guardian_id', false));
  if ok is not true then raise exception 'FORBIDDEN'; end if;
  insert into public.security_audit(actor, action, target, detail) values (v.id, 'family_switch', t.id, '{}'::jsonb);
  delete from public.sessions where token = p_token;
  return jsonb_build_object('token', public._session(t.id), 'user', public._pub(t));
end $$;

create or replace function public._notify_guardian() returns trigger
language plpgsql security definer set search_path = public as $$
declare g uuid; nm text;
begin
  select (meta->>'guardian_id')::uuid, full_name into g, nm from public.app_users where id = new.user_id;
  if g is not null then
    insert into public.notifications(user_id, order_id, kind, title_en, title_ar, body_en, body_ar)
    values (g, null, new.kind, nm || ': ' || coalesce(new.title_en, ''), nm || ': ' || coalesce(new.title_ar, ''), new.body_en, new.body_ar);
  end if;
  return null;
end $$;
revoke all on function public._notify_guardian() from public, anon, authenticated;
drop trigger if exists notifications_guardian on public.notifications;
create trigger notifications_guardian after insert on public.notifications for each row execute function public._notify_guardian();
