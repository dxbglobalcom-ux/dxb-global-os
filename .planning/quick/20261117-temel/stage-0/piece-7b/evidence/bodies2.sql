-- @ bodies
select proname, prosrc, proconfig::text from pg_proc where pronamespace='public'::regnamespace and proname in ('fn_hook_violation_alert','fn_alerts_broadcast');
-- @ hook_violations columns
select attname, format_type(atttypid, atttypmod), attnotnull, pg_get_expr(d.adbin, d.adrelid) from pg_attribute a left join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum where attrelid='public.hook_violations'::regclass and attnum>0 and not attisdropped order by attnum;
-- @ hook_violations constraints + triggers
select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid='public.hook_violations'::regclass;
select tgname, tgfoid::regproc::text, tgtype from pg_trigger where tgrelid='public.hook_violations'::regclass and not tgisinternal;
-- @ alerts triggers
select tgname, tgfoid::regproc::text, tgtype from pg_trigger where tgrelid='public.alerts'::regclass and not tgisinternal;
-- @ counts
select (select count(*) from public.hook_violations), (select count(*) from public.alerts), (select count(*) from realtime.messages);
