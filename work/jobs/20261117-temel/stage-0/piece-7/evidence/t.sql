-- @ x
select count(*) from pg_largeobject_metadata;
-- @ y
select count(*) from pg_parameter_acl;
-- @ z
select proname from pg_proc where proname like 'has_largeobject%';
