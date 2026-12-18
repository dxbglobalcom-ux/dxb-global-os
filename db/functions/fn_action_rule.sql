create or replace function os.fn_action_rule(effect pg_catalog.text) returns pg_catalog.text
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
select case when pg_catalog.count(*) = 1 then pg_catalog.max(r.class) end
    from os.action_rules r where r.effect = $1 and r.revision = 1
      and ((r.effect = 'delivery' and r.risk = 'locked' and r.class = 'gated')
        or (r.effect = 'probe' and r.risk = 'ordinary' and r.class = 'autonomous'))
$door$;
revoke all on function os.fn_action_rule(pg_catalog.text) from public;
comment on function os.fn_action_rule(pg_catalog.text) is 'door of doors: resolve the closed policy for the actual effect';
