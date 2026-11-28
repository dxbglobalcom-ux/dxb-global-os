-- @ !r
set role anon;
-- @ column names of os_chain.ledger via join (no regclass)
select string_agg(a.attname, ',' order by attnum) from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='os_chain' and c.relname='ledger' and attnum>0;
-- @ pg_stat_user_tables seq_scan visible and app/usename/backend of os sessions in pg_stat_activity
select count(*) from pg_stat_activity where usename like 'os\_%';
