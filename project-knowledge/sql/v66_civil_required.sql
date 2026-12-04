-- v66 (owner's request 2026-12-04): civil ID is required for everyone, so nobody can make duplicate or fake profiles.
-- 1) family_add: civil ID required, 6-10 digits, unique across all accounts (CIVIL_FAMILY if already used).
-- 2) order_create: booking for a family member (not self) needs that person's civil ID (NEED_CIVIL).
-- 3) auth_register: doctors also need a civil ID (patients, nurses, couriers already did).

create or replace function public.family_add(p_token text, p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare v public.app_users := public._uid(p_token); c public.app_users; n int;
  rel text := coalesce(p->>'relation', 'child'); g text := p->>'gender'; d date; nm text := btrim(coalesce(p->>'full_name', ''));
  civ text;
begin
  if v.meta ? 'guardian_id' then raise exception 'FAMILY_NESTED'; end if;
  if rel not in ('child', 'spouse', 'mother', 'father') then raise exception 'BAD_RELATION'; end if;
  if rel = 'mother' then g := 'female'; elsif rel = 'father' then g := 'male'; end if;
  if nm = '' or length(nm) > 80 then raise exception 'NEED_NAME'; end if;
  if g is null or g not in ('male', 'female') then raise exception 'NEED_GENDER'; end if;
  begin d := (p->>'dob')::date; exception when others then raise exception 'BAD_DOB'; end;
  if d is null or d > public._today() or d < (public._today() - interval '120 years')::date then raise exception 'BAD_DOB'; end if;
  begin civ := public._check_civil(p->>'civil_id');
  exception when raise_exception then
    if sqlerrm = 'CIVIL_TAKEN' then raise exception 'CIVIL_FAMILY'; end if; raise;
  end;
  if civ is null then raise exception 'NEED_CIVIL'; end if;
  select count(*) into n from public.app_users
   where meta->>'guardian_id' = v.id::text and status = 'active' and coalesce(meta->>'relation', 'child') <> 'self';
  if n >= 10 then raise exception 'FAMILY_FULL'; end if;
  insert into public.app_users(role, full_name, pass_hash, status, governorate, wilayat, address, lat, lng, meta, is_demo, civil_id)
  values ('patient', nm, extensions.crypt(encode(extensions.gen_random_bytes(24), 'hex'), extensions.gen_salt('bf')), 'active',
          v.governorate, v.wilayat, v.address, v.lat, v.lng,
          jsonb_build_object('guardian_id', v.id, 'relation', rel, 'gender', g, 'dob', d::text, 'dependent', true, 'consent_at', now(), 'consent_by', v.id),
          v.is_demo, civ)
  returning * into c;
  insert into public.security_audit(actor, action, target, detail) values (v.id, 'family_add', c.id, jsonb_build_object('relation', rel));
  return public._pub(c);
end $$;

do $m$
declare d text;
begin
  d := pg_get_functiondef('public.order_create(text,jsonb)'::regprocedure);
  if position($o$coalesce(v_person->>'relation','self') <> 'self' and coalesce(v_person->>'civil_id','') <> '' then$o$ in d) = 0 then raise exception 'ORDER_PATCH_MISS'; end if;
  d := replace(d, $o$coalesce(v_person->>'relation','self') <> 'self' and coalesce(v_person->>'civil_id','') <> '' then$o$,
                  $n$coalesce(v_person->>'relation','self') <> 'self' then
    if coalesce(btrim(v_person->>'civil_id'),'') = '' then raise exception 'NEED_CIVIL'; end if; /* v66 */$n$);
  execute d;
  d := pg_get_functiondef('public.auth_register(jsonb)'::regprocedure);
  if position($o$v_role in ('patient','nurse','courier') and v_civil is null$o$ in d) = 0 then raise exception 'REG_PATCH_MISS'; end if;
  d := replace(d, $o$v_role in ('patient','nurse','courier') and v_civil is null$o$, $n$v_role in ('patient','nurse','courier','doctor') and v_civil is null$n$);
  execute d;
end $m$;
