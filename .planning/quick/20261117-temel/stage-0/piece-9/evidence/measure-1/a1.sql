\echo == A1 table
select c.relname, pg_get_userbyid(c.relowner) owner, c.relkind, c.relrowsecurity rls, c.relforcerowsecurity forced, c.relacl
  from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='realtime' and c.relname='messages';
\echo == partitions count and owners
select pg_get_userbyid(c.relowner) owner, count(*), bool_and(c.relrowsecurity) rls_all from pg_inherits i join pg_class c on c.oid=i.inhrelid where i.inhparent='realtime.messages'::regclass group by 1;
\echo == policies
select policyname, cmd, roles, permissive, qual, with_check from pg_policies where schemaname='realtime' and tablename='messages' order by policyname;
\echo == policies on partitions
select tablename, count(*) from pg_policies where schemaname='realtime' and tablename<>'messages' group by 1;
\echo == schema realtime acl
select nspname, pg_get_userbyid(nspowner), nspacl from pg_namespace where nspname='realtime';
\echo == columns
select column_name, data_type, is_nullable, column_default from information_schema.columns where table_schema='realtime' and table_name='messages' order by ordinal_position;
\echo == A2 functions
select p.oid::regprocedure sig, pg_get_function_result(p.oid) result, pg_get_userbyid(p.proowner) owner, p.prosecdef secdef, p.proconfig, p.proacl, p.provolatile
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='realtime' and p.proname in ('send','broadcast_changes','topic') order by 1;
\echo == all realtime functions
select p.oid::regprocedure, pg_get_userbyid(p.proowner), p.prosecdef, p.proacl from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='realtime' order by 1;
\echo == send body
select pg_get_functiondef('realtime.send(jsonb,text,text,boolean)'::regprocedure);
\echo == broadcast_changes body
select pg_get_functiondef(p.oid) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='realtime' and p.proname='broadcast_changes';
\echo == topic body
select pg_get_functiondef(p.oid) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='realtime' and p.proname='topic';
\echo == triggers on messages
select tgname, tgrelid::regclass, tgfoid::regproc, tgenabled from pg_trigger where tgrelid in (select 'realtime.messages'::regclass union select inhrelid from pg_inherits where inhparent='realtime.messages'::regclass) and not tgisinternal;
\echo == publications
select pubname, pg_get_userbyid(pubowner) from pg_publication; select pubname, schemaname, tablename from pg_publication_tables where schemaname='realtime' order by 1,3 limit 5;
