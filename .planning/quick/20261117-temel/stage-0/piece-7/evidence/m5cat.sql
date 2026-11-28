-- @ pg_has_role TRUE where x or y is os_*: x | y | MEMBER | USAGE | SET
select x.rolname, y.rolname, pg_has_role(x.oid,y.oid,'MEMBER'), pg_has_role(x.oid,y.oid,'USAGE'), pg_has_role(x.oid,y.oid,'SET')
from pg_roles x cross join pg_roles y where x.oid<>y.oid and (x.rolname like 'os\_%' or y.rolname like 'os\_%')
and (pg_has_role(x.oid,y.oid,'MEMBER') or pg_has_role(x.oid,y.oid,'USAGE') or pg_has_role(x.oid,y.oid,'SET')) order by 1,2;
-- @ pairs asked
select count(*) from pg_roles x cross join pg_roles y where x.oid<>y.oid and (x.rolname like 'os\_%' or y.rolname like 'os\_%');
