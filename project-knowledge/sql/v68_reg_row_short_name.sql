-- v68 (applied 2026-12-04): demo registry shortens names cleanly ("Operations (demo)" -> "Operations d." not "Operations (."),
-- and the demo view shows only the guardian's first name. Owner view unchanged.
create or replace function public._reg_row(u app_users, fl boolean) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_strip_nulls(jsonb_build_object('id', u.id, 'pcode', u.pcode, 'role', u.role, 'status', u.status,
    'name', case when fl then u.full_name else split_part(u.full_name, ' ', 1) || coalesce(' ' || nullif(left(regexp_replace(split_part(u.full_name, ' ', 2), '[^[:alpha:]]', '', 'g'), 1), '') || '.', '') end,
    'wilayat', u.wilayat, 'gender', u.meta->>'gender', 'created_at', u.created_at,
    'relation', u.meta->>'relation', 'guardian', (select case when fl then g.full_name else split_part(g.full_name, ' ', 1) end from public.app_users g where g.id::text = u.meta->>'guardian_id'),
    'phone', case when fl then u.phone when u.phone is not null then left(u.phone,4)||'••••' end,
    'email', case when fl then u.email when u.email is not null then regexp_replace(u.email,'^(.).*(@.*)$','\1•••\2') end,
    'civil_id', case when fl then u.civil_id when u.civil_id is not null then '••••'||right(u.civil_id,3) end,
    'dob', case when fl then u.meta->>'dob' end, 'address', case when fl then u.address end,
    'email_verified', case when fl then u.email_verified_at is not null end,
    'source', case when u.meta ? 'guardian_id' then 'family' when u.meta ? 'google' then 'google' else 'form' end,
    'orders', (select count(*) from public.orders o where o.patient_id = u.id)))
$$;
revoke all on function public._reg_row(app_users, boolean) from public, anon, authenticated;
