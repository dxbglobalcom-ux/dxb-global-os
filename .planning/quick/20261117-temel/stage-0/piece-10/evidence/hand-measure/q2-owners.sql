\echo == schema
select nspname, pg_get_userbyid(nspowner) owner, nspacl from pg_namespace where nspname='os_clock';
\echo == relations (tables, partitions, indexes) by kind and owner
select c.relkind, pg_get_userbyid(c.relowner) owner, count(*) from pg_class c where c.relnamespace='os_clock'::regnamespace group by 1,2 order by 1,2;
\echo == every relation
select c.relname, c.relkind, c.relispartition part, pg_get_userbyid(c.relowner) owner, c.relacl from pg_class c where c.relnamespace='os_clock'::regnamespace order by c.relkind, c.relname;
\echo == types
select t.typname, t.typtype, pg_get_userbyid(t.typowner) owner, t.typacl from pg_type t where t.typnamespace='os_clock'::regnamespace and t.typtype in ('e','d','b','r','m') order by 1;
select t.typtype, pg_get_userbyid(t.typowner) owner, count(*) from pg_type t where t.typnamespace='os_clock'::regnamespace group by 1,2 order by 1;
\echo == functions
select p.proname, pg_get_function_identity_arguments(p.oid) args, pg_get_userbyid(p.proowner) owner, p.prosecdef secdef, p.proacl, p.provolatile from pg_proc p where p.pronamespace='os_clock'::regnamespace order by 1;
\echo == anything in os_clock NOT owned by os_owner (pg_class, pg_type, pg_proc)
select 'class' k, relname n, pg_get_userbyid(relowner) o from pg_class where relnamespace='os_clock'::regnamespace and pg_get_userbyid(relowner) <> 'os_owner'
union all select 'type', typname, pg_get_userbyid(typowner) from pg_type where typnamespace='os_clock'::regnamespace and pg_get_userbyid(typowner) <> 'os_owner'
union all select 'proc', proname, pg_get_userbyid(proowner) from pg_proc where pronamespace='os_clock'::regnamespace and pg_get_userbyid(proowner) <> 'os_owner';
\echo == pg_depend: objects depending on os_clock schema, by class
select classid::regclass, count(*) from pg_depend where refclassid='pg_namespace'::regclass and refobjid='os_clock'::regnamespace group by 1;
\echo == version row
select * from os_clock.version;
\echo == extensions in the database (none created by the text)
select extname, extnamespace::regnamespace from pg_extension order by 1;
