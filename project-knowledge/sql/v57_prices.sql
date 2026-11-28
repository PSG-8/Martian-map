-- v57 (owner's request 2026-11-28): the owner sets every price from the site; a package can never cost more than its tests.
-- 1) vitamin package was 22.000 while its three tests cost 16.000 (a negative "saving"): set to 14.000 (owner can change it)
update public.packages set price = 14.000 where id = 'vitamins' and price = 22.000;

-- 2) safety net at checkout: a package is charged at most the sum of its tests' prices
do $$ declare d text; a text := 'v_sub := v_sub + pk.price;'; begin
  d := pg_get_functiondef('public.order_create(text,jsonb)'::regprocedure);
  if position('/* v57 */' in d) = 0 then
    if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'v57: order_create shape changed'; end if;
    execute replace(d, a, 'pk.price := least(pk.price, coalesce((select sum(x.price) from public.tests x where x.id = any(pk.test_ids)), pk.price)); /* v57 */ ' || a);
  end if;
end $$;

-- 3) owner edits package prices (and can hide a package)
create or replace function public.admin_package_update(p_token text, p_id text, p_price numeric, p_active boolean)
returns void language plpgsql security definer set search_path = public as $$
declare v public.app_users := public._uid(p_token);
begin
  if not public._is_owner(v) then raise exception 'FORBIDDEN'; end if;
  if p_price is null or p_price < 0 or p_price > 1000 then raise exception 'BAD_PRICE'; end if;
  update public.packages set price = round(p_price, 3), active = coalesce(p_active, active) where id = p_id;
  if not found then raise exception 'NOT_FOUND'; end if;
end $$;
revoke all on function public.admin_package_update(text, text, numeric, boolean) from public;
grant execute on function public.admin_package_update(text, text, numeric, boolean) to anon, authenticated;

-- 4) owner edits every customer fee (home visit, self kit, consultations, dental home visit, referral reward)
create or replace function public.admin_setting_set(p_token text, p_key text, p_value jsonb)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v public.app_users := public._uid(p_token); n numeric;
begin
  if not public._is_owner(v) then raise exception 'FORBIDDEN'; end if;
  if p_key not in ('home_fee','nurse_fee','auto_step_minutes','auto_accept_minutes','fasting_last_slot','auto_mode','demo_results',
                   'self_fee','consult_fee','consult_post_fee','dental_home_fee','ref_reward') then raise exception 'BAD_ACTION'; end if;
  if p_key='demo_results' and (p_value#>>'{}') not in ('mixed','normal','review','urgent') then raise exception 'BAD_INPUT'; end if;
  if p_key in ('home_fee','nurse_fee','self_fee','consult_fee','consult_post_fee','dental_home_fee','ref_reward') then
    begin n := (p_value#>>'{}')::numeric; exception when others then raise exception 'BAD_PRICE'; end;
    if n is null or n < 0 or n > 200 then raise exception 'BAD_PRICE'; end if;
    p_value := to_jsonb(round(n, 3));
  end if;
  insert into public.settings(key,value) values (p_key,p_value) on conflict (key) do update set value=excluded.value;
end $$;

-- 5) every price change goes into the audit log (who, which item, old → new)
create or replace function public._audit_price() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.price is distinct from old.price or new.active is distinct from old.active then
    insert into public.security_audit(actor, action, detail)
    values (nullif(current_setting('lah.actor', true), '')::uuid, 'price_change',
            jsonb_build_object('item', TG_TABLE_NAME || ':' || new.id, 'price', jsonb_build_array(old.price, new.price), 'active', new.active));
  end if;
  return new;
end $$;
revoke all on function public._audit_price() from public, anon, authenticated;
drop trigger if exists audit_tests_price on public.tests;
create trigger audit_tests_price after update on public.tests for each row execute function public._audit_price();
drop trigger if exists audit_packages_price on public.packages;
create trigger audit_packages_price after update on public.packages for each row execute function public._audit_price();

-- 6) (v57b) sign-up needs the user's consent, checked in the database too. Already true (auth_register raises NEED_CONSENT),
--    so this block found it and changed nothing; kept so a fresh database gets the same rule.
do $$ declare d text; a text := 'then raise exception ''BAD_ROLE''; end if;'; begin
  d := pg_get_functiondef('public.auth_register(jsonb)'::regprocedure);
  if position('NEED_CONSENT' in d) = 0 then
    if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'v57b: auth_register shape changed'; end if;
    execute replace(d, a, a || ' /* v57 */ if coalesce(p->>''consent'', '''') <> ''true'' then raise exception ''NEED_CONSENT''; end if;');
  end if;
end $$;
