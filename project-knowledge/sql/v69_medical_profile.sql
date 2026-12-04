-- APPLIED 2026-12-04 as migrations v69a_med_rules_tables + v69b_med_profile_rpcs + v69c_order_med_self_only (dry run passed first).
-- v69 (owner's request 2026-12-04): medical profile, suggested tests, booking warnings, nurse/doctor alerts,
-- rules reviewed by an assigned doctor and the owner, chronic reminders.
-- Safety: every rule starts as 'draft'. Patients see a rule only after the assigned doctor or the owner approves it.
-- The rules are general reminders, not a diagnosis; wording always sends the patient to their own doctor.

-- 1) rules
create table if not exists public.med_rules (
  id text primary key,
  kind text not null check (kind in ('suggest', 'warn')),
  cond text not null,                 -- a condition or medicine key from the medical profile
  tests text[] not null default '{}', -- suggest: tests to suggest; warn: tests that trigger the warning ('*' = any nurse visit)
  every_days int,                     -- suggest: how often (reminders)
  msg_en text not null, msg_ar text not null,
  nurse_alert boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'approved', 'off')),
  review_note text, reviewed_by uuid, reviewed_at timestamptz,
  sort int not null default 100, updated_at timestamptz not null default now()
);
alter table public.med_rules enable row level security;
create table if not exists public.med_acks (
  id bigserial primary key, order_id uuid not null, user_id uuid not null, rules text[] not null, at timestamptz not null default now()
);
alter table public.med_acks enable row level security;
create index if not exists med_acks_order on public.med_acks(order_id);

insert into public.med_rules(id, kind, cond, tests, every_days, msg_en, msg_ar, nurse_alert, sort) values
 ('s_dm_a1c', 'suggest', 'diabetes', '{hba1c}', 90, 'People with diabetes usually check HbA1c every 3 months, or as their doctor advises.', 'مرضى السكري عادةً يفحصون السكر التراكمي كل ٣ شهور، أو حسب نصيحة طبيبهم.', false, 10),
 ('s_dm_kid', 'suggest', 'diabetes', '{kft,uacr}', 365, 'A yearly kidney check (blood and urine) is part of routine diabetes care.', 'فحص الكلى السنوي (دم وبول) جزء من متابعة السكري المعتادة.', false, 11),
 ('s_dm_lip', 'suggest', 'diabetes', '{lipid}', 365, 'A yearly cholesterol check is usually advised with diabetes.', 'فحص الدهون السنوي يُنصح فيه عادةً مع السكري.', false, 12),
 ('s_htn', 'suggest', 'hypertension', '{kft,lytes}', 365, 'With high blood pressure, a yearly kidney and salts check is common.', 'مع ضغط الدم المرتفع، فحص الكلى والأملاح سنوياً شي معتاد.', false, 20),
 ('s_htn_lip', 'suggest', 'hypertension', '{lipid}', 365, 'A yearly cholesterol check helps protect the heart.', 'فحص الدهون السنوي يساعد في حماية القلب.', false, 21),
 ('s_thy', 'suggest', 'thyroid', '{tsh}', 180, 'Thyroid patients usually check TSH every 6 to 12 months, or as their doctor advises.', 'مرضى الغدة عادةً يفحصون TSH كل ٦ إلى ١٢ شهر، أو حسب نصيحة طبيبهم.', false, 30),
 ('s_ckd', 'suggest', 'kidney', '{kft,lytes,cbc}', 90, 'Kidney patients are often followed every 3 months, as their doctor advises.', 'مرضى الكلى غالباً يتابعون كل ٣ شهور حسب نصيحة طبيبهم.', false, 40),
 ('s_heart', 'suggest', 'heart', '{lipid}', 180, 'Heart patients usually keep cholesterol checked regularly.', 'مرضى القلب عادةً يتابعون الدهون بانتظام.', false, 50),
 ('s_anemia', 'suggest', 'anemia', '{cbc,ferritin}', 90, 'With anaemia, a blood count and iron stores check is a common follow-up.', 'مع فقر الدم، فحص الدم الشامل ومخزون الحديد متابعة معتادة.', false, 60),
 ('s_metf', 'suggest', 'metformin', '{b12}', 365, 'Long use of metformin can lower vitamin B12; a yearly check is often advised.', 'استخدام الميتفورمين لفترة طويلة ممكن ينزّل فيتامين B12؛ يُنصح غالباً بفحصه سنوياً.', false, 70),
 ('w_fast_insulin', 'warn', 'insulin', '{fbs,lipid}', null, 'This booking needs fasting. With insulin, fasting can drop your sugar. Do not stop or change your insulin unless your doctor tells you. Pick an early time and tell the nurse.', 'هذا الحجز يحتاج صيام. مع الإنسولين، الصيام ممكن ينزّل السكر. لا توقف ولا تغيّر جرعة الإنسولين إلا بكلام طبيبك. اختر وقت مبكر وبلّغ الممرضة.', true, 10),
 ('w_fast_su', 'warn', 'sulfonylurea', '{fbs,lipid}', null, 'This booking needs fasting. Some sugar tablets (like gliclazide) can drop sugar while fasting. Ask your doctor before changing a dose, and pick an early time.', 'هذا الحجز يحتاج صيام. بعض حبوب السكر (مثل الجليكلازايد) ممكن تنزّل السكر وقت الصيام. اسأل طبيبك قبل تغيير الجرعة، واختر وقت مبكر.', true, 11),
 ('w_biotin', 'warn', 'biotin', '{tsh,thyroid}', null, 'Biotin (hair and nail supplements) can change thyroid results. Ask your doctor if you should pause it before the test.', 'البيوتين (مكملات الشعر والأظافر) ممكن يغيّر نتيجة الغدة. اسأل طبيبك إذا لازم توقفه قبل الفحص.', false, 20),
 ('w_iron', 'warn', 'iron', '{iron,ferritin}', null, 'Iron tablets can change iron results. Ask your doctor if you should skip the dose on the test day.', 'حبوب الحديد ممكن تغيّر نتيجة الحديد. اسأل طبيبك إذا تترك جرعة يوم الفحص.', false, 21),
 ('w_anticoag', 'warn', 'anticoagulant', '{*}', null, 'You take a blood thinner. The nurse will press longer after the needle. Keep taking it as your doctor prescribed.', 'تاخذ دواء مميّع للدم. الممرضة بتضغط مدة أطول بعد الإبرة. استمر عليه مثل ما وصفه طبيبك.', true, 30),
 ('w_preg', 'warn', 'pregnancy', '{*}', null, 'You are pregnant. Tell the nurse. Some results are different in pregnancy, so share them with your antenatal doctor.', 'أنتِ حامل. بلّغي الممرضة. بعض النتائج تختلف وقت الحمل، فشاركيها مع طبيبة متابعة الحمل.', true, 40)
on conflict (id) do nothing;
revoke all on public.med_rules, public.med_acks from anon, authenticated;

-- 2) who may review: the owner, and doctors the owner marks with meta.rules_reviewer = true
create or replace function public._rules_reviewer(v public.app_users) returns boolean language sql stable set search_path = public as $$
  select v.id is not null and not v.is_demo and v.status = 'active' and (public._is_owner(v) or (v.role = 'doctor' and coalesce((v.meta->>'rules_reviewer')::boolean, false)))
$$;

-- 3) approved rules for everyone (the app works out suggestions and warnings on the device)
create or replace function public.med_rules_public() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'kind', kind, 'cond', cond, 'tests', tests, 'every_days', every_days, 'msg_en', msg_en, 'msg_ar', msg_ar, 'nurse_alert', nurse_alert) order by kind, sort), '[]'::jsonb)
  from public.med_rules where status = 'approved'
$$;

-- 4) save my medical profile (works for the signed-in person, family members included via their own session)
create or replace function public.med_profile_save(p_token text, p jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token); c text[]; m text[]; e jsonb; med jsonb;
  okc text[] := '{diabetes,hypertension,thyroid,kidney,heart,anemia,asthma,pregnancy}';
  okm text[] := '{insulin,sulfonylurea,metformin,anticoagulant,biotin,iron,thyroxine,steroid}';
begin
  if v.id is null then raise exception 'AUTH_REQUIRED'; end if;
  select coalesce(array_agg(distinct x), '{}') into c from jsonb_array_elements_text(coalesce(p->'conditions', '[]')) x where x = any(okc);
  select coalesce(array_agg(distinct x), '{}') into m from jsonb_array_elements_text(coalesce(p->'meds', '[]')) x where x = any(okm);
  if 'pregnancy' = any(c) and coalesce(v.meta->>'gender', '') = 'male' then c := array_remove(c, 'pregnancy'); end if;
  e := jsonb_strip_nulls(jsonb_build_object('name', nullif(left(btrim(coalesce(p#>>'{emergency,name}', '')), 60), ''),
        'phone', nullif(left(regexp_replace(coalesce(p#>>'{emergency,phone}', ''), '[^0-9+]', '', 'g'), 16), ''),
        'relation', nullif(left(btrim(coalesce(p#>>'{emergency,relation}', '')), 30), '')));
  if e ? 'phone' and length(regexp_replace(e->>'phone', '\D', '', 'g')) < 8 then raise exception 'BAD_PHONE'; end if;
  med := jsonb_build_object('conditions', to_jsonb(c), 'meds', to_jsonb(m), 'other', nullif(left(btrim(coalesce(p->>'other', '')), 200), ''), 'emergency', e, 'updated_at', now());
  update public.app_users set meta = coalesce(meta, '{}') || jsonb_build_object('med', jsonb_strip_nulls(med)) where id = v.id returning * into v;
  insert into public.security_audit(actor, action, target, detail) values (v.id, 'med_profile_save', v.id, jsonb_build_object('n', cardinality(c) + cardinality(m)));
  return public._pub(v, false);
end $$;

-- 5) booking warnings the patient has read
create or replace function public.med_ack(p_token text, p_order uuid, p_rules text[]) returns boolean language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token);
begin
  if v.id is null then raise exception 'AUTH_REQUIRED'; end if;
  if not exists (select 1 from public.orders where id = p_order and patient_id = v.id) then raise exception 'NOT_FOUND'; end if;
  insert into public.med_acks(order_id, user_id, rules) select p_order, v.id, coalesce(array_agg(r), '{}') from unnest(p_rules) r where r in (select id from public.med_rules);
  return true;
end $$;

-- 6) medical notes on an order for whoever may see the order (patient, assigned nurse, doctor, lab, owner)
-- v69c: family orders (person.relation <> 'self') use no medical profile: the profile belongs to the account holder, not the family member.
create or replace function public.order_med(p_token text, p_id uuid) returns jsonb language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token); o public.orders; u public.app_users; med jsonb; w jsonb; self boolean;
begin
  select * into o from public.orders where id = p_id;
  if not found or v.id is null or not public._can_see(o, v) then raise exception 'NOT_FOUND'; end if;
  select * into u from public.app_users where id = o.patient_id;
  self := coalesce(o.person->>'relation', 'self') = 'self';
  med := case when self then coalesce(u.meta->'med', '{}') else '{}' end;
  select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'msg_en', r.msg_en, 'msg_ar', r.msg_ar, 'nurse_alert', r.nurse_alert) order by r.sort), '[]') into w
    from public.med_rules r where r.status = 'approved' and r.kind = 'warn'
     and (r.cond in (select jsonb_array_elements_text(coalesce(med->'conditions', '[]'))) or r.cond in (select jsonb_array_elements_text(coalesce(med->'meds', '[]'))))
     and ('*' = any(r.tests) or r.tests && coalesce(o.test_ids, '{}'));
  return jsonb_build_object('self', self, 'conditions', coalesce(med->'conditions', '[]'), 'meds', coalesce(med->'meds', '[]'), 'other', med->'other',
    'allergies', case when self then u.meta->'allergies' end, 'emergency', case when v.role in ('nurse', 'doctor', 'admin', 'staff') or v.id = u.id then med->'emergency' end,
    'warnings', w, 'acks', coalesce((select jsonb_agg(jsonb_build_object('rules', a.rules, 'at', a.at)) from public.med_acks a where a.order_id = o.id), '[]'));
end $$;

-- 7) review page: owner + assigned doctors edit, demo admin reads
create or replace function public.med_rules_admin(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token);
begin
  if v.id is null or not (public._rules_reviewer(v) or (v.role = 'admin' and v.is_demo)) then raise exception 'FORBIDDEN'; end if;
  return jsonb_build_object('can_edit', public._rules_reviewer(v), 'is_owner', public._is_owner(v),
    'rules', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'kind', r.kind, 'cond', r.cond, 'tests', r.tests, 'every_days', r.every_days, 'msg_en', r.msg_en, 'msg_ar', r.msg_ar,
        'nurse_alert', r.nurse_alert, 'status', r.status, 'review_note', r.review_note, 'reviewed_at', r.reviewed_at, 'reviewed_by', (select x.full_name from public.app_users x where x.id = r.reviewed_by)) order by r.kind, r.sort), '[]') from public.med_rules r),
    'doctors', case when public._is_owner(v) then (select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'name', d.full_name, 'reviewer', coalesce((d.meta->>'rules_reviewer')::boolean, false)) order by d.full_name), '[]')
        from public.app_users d where d.role = 'doctor' and d.status = 'active' and not d.is_demo) end);
end $$;

create or replace function public.med_rule_review(p_token text, p_id text, p_status text, p_note text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token);
begin
  if not public._rules_reviewer(v) then raise exception 'FORBIDDEN'; end if;
  if p_status not in ('draft', 'approved', 'off') then raise exception 'BAD_INPUT'; end if;
  update public.med_rules set status = p_status, review_note = nullif(left(btrim(coalesce(p_note, '')), 300), ''), reviewed_by = v.id, reviewed_at = now(), updated_at = now() where id = p_id;
  if not found then raise exception 'NOT_FOUND'; end if;
  insert into public.security_audit(actor, action, target, detail) values (v.id, 'med_rule_review', null, jsonb_build_object('rule', p_id, 'status', p_status));
  return public.med_rules_admin(p_token);
end $$;

create or replace function public.med_reviewer_set(p_token text, p_user uuid, p_on boolean) returns jsonb language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token);
begin
  if not public._is_owner(v) then raise exception 'FORBIDDEN'; end if;
  update public.app_users set meta = coalesce(meta, '{}') || jsonb_build_object('rules_reviewer', coalesce(p_on, false)) where id = p_user and role = 'doctor' and not is_demo;
  if not found then raise exception 'NOT_FOUND'; end if;
  insert into public.security_audit(actor, action, target, detail) values (v.id, 'med_reviewer_set', p_user, jsonb_build_object('on', p_on));
  return public.med_rules_admin(p_token);
end $$;

revoke all on function public.med_rules_public(), public.med_profile_save(text, jsonb), public.med_ack(text, uuid, text[]), public.order_med(text, uuid),
  public.med_rules_admin(text), public.med_rule_review(text, text, text, text), public.med_reviewer_set(text, uuid, boolean) from public;
grant execute on function public.med_rules_public(), public.med_profile_save(text, jsonb), public.med_ack(text, uuid, text[]), public.order_med(text, uuid),
  public.med_rules_admin(text), public.med_rule_review(text, text, text, text), public.med_reviewer_set(text, uuid, boolean) to anon, authenticated;
revoke all on function public._rules_reviewer(public.app_users) from public, anon, authenticated;
