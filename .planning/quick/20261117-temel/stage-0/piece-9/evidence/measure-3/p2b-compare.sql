select realtime.send('{"mark":"b-platform"}'::jsonb, 'look', 'os:probe', true);
select realtime.send('{"mark":"b-platform-ownid","id":"given-by-caller"}'::jsonb, 'look', 'os:probe', true);
\x on
select tableoid::regclass part, * , (payload->>'id') = id::text as payload_id_is_row_id from realtime.messages where payload->>'mark' like 'b-%' order by inserted_at, payload->>'mark';
\x off
\echo == columns of realtime.messages
select attnum, attname, format_type(atttypid, atttypmod), attnotnull, pg_get_expr(d.adbin, d.adrelid) dflt from pg_attribute a left join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum where attrelid='realtime.messages'::regclass and attnum>0 and not attisdropped order by attnum;
\echo == door vs platform, same input: columns besides id, timestamps, payload.id
select (a.topic=b.topic) topic_same, (a.extension=b.extension) ext_same, (a.event=b.event) event_same, (a.private is not distinct from b.private) private_same, ((a.payload - 'id')=(b.payload - 'id')) payload_minus_id_same, a.tableoid=b.tableoid same_partition from realtime.messages a, realtime.messages b where a.payload->>'mark'='b-door' and b.payload->>'mark'='b-platform';
