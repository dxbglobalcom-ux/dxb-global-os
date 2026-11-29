select table_schema, table_name from information_schema.tables where table_schema='_realtime' order by 2;
select column_name from information_schema.columns where table_schema='_realtime' and table_name='tenants' order by ordinal_position;
