-- @ the 22 PUBLIC-executable definers in public: fn | returns | proconfig | prosrc (first 160)
select p.oid::regprocedure, p.prorettype::regtype, p.proconfig, left(regexp_replace(p.prosrc,'\s+',' ','g'),160) from pg_proc p where p.pronamespace='public'::regnamespace and p.prosecdef and has_function_privilege('os_engine', p.oid, 'EXECUTE') and p.prorettype<>'trigger'::regtype order by 1;
-- @ of the 22: return trigger
select count(*) from pg_proc p where p.pronamespace='public'::regnamespace and p.prosecdef and has_function_privilege('os_engine', p.oid, 'EXECUTE') and p.prorettype='trigger'::regtype;
-- @ the 23 old invoker functions (public, owner postgres, not extension members) PUBLIC may execute: list
select string_agg(p.oid::regprocedure::text, ', ' order by 1) from pg_proc p where p.pronamespace='public'::regnamespace and not p.prosecdef and pg_get_userbyid(p.proowner)='postgres' and has_function_privilege('os_engine', p.oid, 'EXECUTE');
-- @ old invoker functions owned by postgres NOT executable by PUBLIC
select count(*) from pg_proc p where p.pronamespace='public'::regnamespace and not p.prosecdef and pg_get_userbyid(p.proowner)='postgres' and not has_function_privilege('os_engine', p.oid, 'EXECUTE');
-- @ public: extension (vector) functions executable by PUBLIC
select count(*) from pg_proc p join pg_depend d on d.classid='pg_proc'::regclass and d.objid=p.oid and d.deptype='e' where p.pronamespace='public'::regnamespace and has_function_privilege('os_engine', p.oid, 'EXECUTE');
-- @ net functions: name | definer | PUBLIC execute
select p.oid::regprocedure, p.prosecdef, has_function_privilege('os_engine', p.oid, 'EXECUTE') from pg_proc p where p.pronamespace='net'::regnamespace order by 1;
