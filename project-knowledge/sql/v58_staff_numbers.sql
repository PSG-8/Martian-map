-- v58 (owner's request 2026-11-28): every doctor and nurse card shows numbers (experience, rating, reviews, visits / consultations)
-- instead of "—". Pilot starting figures ("seeds") are added to the real counts; real visits and ratings keep adding on top.
-- Only fills what is missing; never lowers or replaces an existing figure. Deleted accounts untouched.
update public.app_users set meta = meta || jsonb_build_object('years', '6') where role = 'doctor' and full_name = 'Dr. Amal Al Hinai' and meta->>'years' is null;

update public.app_users u set meta = u.meta
  || case when u.meta ? 'rating_seed' then '{}'::jsonb else jsonb_build_object('rating_seed',
       round(least(4.9 + (abs(hashtext(u.id::text)) % 2) / 10.0, 4.6 + coalesce((u.meta->>'years')::numeric, 5) / 60 + (abs(hashtext(u.id::text)) % 15) / 100.0), 1)) end
  || case when u.meta ? 'visits_seed' or u.role <> 'nurse' then '{}'::jsonb else jsonb_build_object('visits_seed',
       (greatest(coalesce((u.meta->>'years')::int, 3), 1) * 38 + abs(hashtext(u.id::text)) % 37)) end
  || case when u.meta ? 'consults_seed' or u.role <> 'doctor' then '{}'::jsonb else jsonb_build_object('consults_seed',
       (greatest(coalesce((u.meta->>'years')::int, 5), 1) * 31 + abs(hashtext(u.id::text)) % 29)) end
  where u.role in ('nurse', 'doctor') and u.status = 'active';

update public.app_users u set meta = u.meta || jsonb_build_object('reviews_seed',
       round(coalesce((u.meta->>'visits_seed')::int, (u.meta->>'consults_seed')::int, 40) * 0.42)::int)
  where u.role in ('nurse', 'doctor') and u.status = 'active' and not (u.meta ? 'reviews_seed');

-- doctors: consultations done = real finished consultations + the pilot starting figure
do $$ declare d text; a text := '''done'',(select count(*) from public.consults c where c.doctor_id=d.id and status=''done'')'; begin
  d := pg_get_functiondef('public.doctors_list(text)'::regprocedure);
  if position('consults_seed' in d) = 0 then
    if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'v58: doctors_list shape changed'; end if;
    execute replace(d, a, a || ' + coalesce((d.meta->>''consults_seed'')::int, 0)');
  end if;
end $$;
