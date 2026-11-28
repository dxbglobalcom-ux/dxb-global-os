-- @ bodies
select proname, prosrc, proconfig::text from pg_proc where pronamespace='public'::regnamespace and proname in ('broadcast_chat_messages','broadcast_approvals','fn_org_actor','fn_setting_numeric','fn_library_usage');
-- @ chat_messages columns: name | type | notnull | default
select attname, format_type(atttypid, atttypmod), attnotnull, pg_get_expr(d.adbin, d.adrelid) from pg_attribute a left join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum where attrelid='public.chat_messages'::regclass and attnum>0 and not attisdropped order by attnum;
-- @ chat_messages: rls | relacl | other triggers
select c.relrowsecurity, c.relforcerowsecurity, c.relacl::text, (select string_agg(tgname||':'||tgfoid::regproc::text, ', ') from pg_trigger where tgrelid=c.oid and not tgisinternal) from pg_class c where c.oid='public.chat_messages'::regclass;
-- @ chat_messages policies
select polname, polcmd, polroles::regrole[]::text, pg_get_expr(polqual, polrelid), pg_get_expr(polwithcheck, polrelid) from pg_policy where polrelid='public.chat_messages'::regclass;
-- @ chat_messages and realtime.messages row counts
select (select count(*) from public.chat_messages), (select count(*) from realtime.messages);
-- @ fk of chat_messages
select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid='public.chat_messages'::regclass;
