-- v60 (owner's request 2026-12-03): family accounts for everyone.
-- 1) Any account (patient, nurse, doctor, courier, lab, company, staff, owner) can add family members:
--    child, spouse, mother or father. No age limit any more (adults too), with the adder's consent recorded.
-- 2) Accounts that are not patients get a personal "booking profile": a linked patient account with their own
--    name, gender and date of birth. They open it with one tap to book a test for themselves, then go back.
--    This keeps order rules unchanged: only patient accounts place orders.
-- Same switch rules as v59: guardian <-> member, and between members of the same family. Every switch is audited.

create or replace function public.family_add(p_token text, p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v public.app_users := public._uid(p_token); c public.app_users; n int;
  rel text := coalesce(p->>'relation', 'child'); g text := p->>'gender'; d date; nm text := btrim(coalesce(p->>'full_name', ''));
begin
  if v.meta ? 'guardian_id' then raise exception 'FAMILY_NESTED'; end if;
  if rel not in ('child', 'spouse', 'mother', 'father') then raise exception 'BAD_RELATION'; end if;
  if rel = 'mother' then g := 'female'; elsif rel = 'father' then g := 'male'; end if;
  if nm = '' or length(nm) > 80 then raise exception 'NEED_NAME'; end if;
  if g is null or g not in ('male', 'female') then raise exception 'NEED_GENDER'; end if;
  begin d := (p->>'dob')::date; exception when others then raise exception 'BAD_DOB'; end;
  if d is null or d > public._today() or d < (public._today() - interval '120 years')::date then raise exception 'BAD_DOB'; end if;
  select count(*) into n from public.app_users
   where meta->>'guardian_id' = v.id::text and status = 'active' and coalesce(meta->>'relation', 'child') <> 'self';
  if n >= 10 then raise exception 'FAMILY_FULL'; end if;
  insert into public.app_users(role, full_name, pass_hash, status, governorate, wilayat, address, lat, lng, meta, is_demo)
  values ('patient', nm, extensions.crypt(encode(extensions.gen_random_bytes(24), 'hex'), extensions.gen_salt('bf')), 'active',
          v.governorate, v.wilayat, v.address, v.lat, v.lng,
          jsonb_build_object('guardian_id', v.id, 'relation', rel, 'gender', g, 'dob', d::text, 'dependent', true, 'consent_at', now(), 'consent_by', v.id),
          v.is_demo)
  returning * into c;
  insert into public.security_audit(actor, action, target, detail) values (v.id, 'family_add', c.id, jsonb_build_object('relation', rel));
  return public._pub(c);
end $$;

-- Open (create once) the personal booking profile of a non-patient account, and switch into it.
create or replace function public.family_self(p_token text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v public.app_users := public._uid(p_token); c public.app_users;
begin
  if v.meta ? 'guardian_id' then raise exception 'FAMILY_NESTED'; end if;
  if v.role = 'patient' then raise exception 'ALREADY_PATIENT'; end if;
  select * into c from public.app_users
   where meta->>'guardian_id' = v.id::text and meta->>'relation' = 'self' and status = 'active' order by created_at limit 1;
  if not found then
    insert into public.app_users(role, full_name, phone, pass_hash, status, governorate, wilayat, address, lat, lng, meta, is_demo)
    values ('patient', v.full_name, null, extensions.crypt(encode(extensions.gen_random_bytes(24), 'hex'), extensions.gen_salt('bf')), 'active',
            v.governorate, v.wilayat, v.address, v.lat, v.lng,
            jsonb_strip_nulls(jsonb_build_object('guardian_id', v.id, 'relation', 'self', 'gender', v.meta->>'gender', 'dob', v.meta->>'dob',
              'dependent', true, 'consent_at', now(), 'consent_by', v.id)),
            v.is_demo)
    returning * into c;
  end if;
  insert into public.security_audit(actor, action, target, detail) values (v.id, 'family_switch', c.id, '{"self":true}'::jsonb);
  delete from public.sessions where token = p_token;
  return jsonb_build_object('token', public._session(c.id), 'user', public._pub(c));
end $$;

create or replace function public.family_list(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token); gid uuid; g public.app_users;
begin
  gid := coalesce((v.meta->>'guardian_id')::uuid, v.id);
  select * into g from public.app_users where id = gid;
  return jsonb_build_object(
    'guardian', jsonb_build_object('id', g.id, 'name', g.full_name, 'role', g.role),
    'me', v.id, 'dependent', v.meta ? 'guardian_id',
    'children', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.full_name, 'gender', c.meta->>'gender', 'dob', c.meta->>'dob',
         'relation', coalesce(c.meta->>'relation', 'child'),
         'active', (select count(*) from public.orders o where o.patient_id = c.id and o.status not in ('completed', 'cancelled')),
         'results', (select count(*) from public.orders o where o.patient_id = c.id and o.status = 'completed')) order by c.created_at)
       from public.app_users c where c.meta->>'guardian_id' = gid::text and c.status = 'active'), '[]'::jsonb));
end $$;

revoke all on function public.family_self(text) from public;
grant execute on function public.family_self(text) to anon, authenticated;
